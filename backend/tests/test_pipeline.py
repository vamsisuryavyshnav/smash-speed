    import os
import unittest
import numpy as np
from pathlib import Path
import sys

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from config import Config
from services.video_processor import VideoProcessor
from services.detector import ShuttlecockDetector
from services.tracker import ShuttlecockTracker
from services.hit_estimator import HitEstimator
from services.speed_calculator import SpeedCalculator
from utils.test_video_generator import generate_sample_smash_video
from app import app

class TestSmashSpeedPipeline(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.test_video_path = str(Config.PROCESSED_FOLDER / "test_smash_run.mp4")
        if os.path.exists(cls.test_video_path):
            os.remove(cls.test_video_path)
        generate_sample_smash_video(cls.test_video_path, fps=30, duration_seconds=1.5)

    def test_01_video_processor_metadata(self):
        metadata = VideoProcessor.get_metadata(self.test_video_path)
        self.assertIn("fps", metadata)
        self.assertEqual(metadata["width"], 1280)
        self.assertEqual(metadata["height"], 720)
        self.assertGreater(metadata["frame_count"], 30)

    def test_02_video_processor_frame_extraction(self):
        frames = VideoProcessor.extract_frames(self.test_video_path, max_duration_seconds=1.0)
        self.assertGreater(len(frames), 10)
        frame_idx, timestamp, frame_data = frames[0]
        self.assertEqual(frame_idx, 0)
        self.assertEqual(timestamp, 0.0)
        self.assertEqual(frame_data.shape, (720, 1280, 3))

    def test_03_shuttlecock_detector_and_tracker(self):
        detector = ShuttlecockDetector(enable_fallback=True)
        frames = VideoProcessor.extract_frames(self.test_video_path, max_duration_seconds=1.5)
        detections = detector.detect_sequence(frames)
        self.assertEqual(len(detections), len(frames))

        tracker = ShuttlecockTracker()
        trajectory = tracker.track(detections, frame_width=1280, frame_height=720)
        self.assertGreater(len(trajectory), 5, "Trajectory should track moving shuttlecock across frames.")

    def test_04_hit_estimation(self):
        detector = ShuttlecockDetector(enable_fallback=True)
        frames = VideoProcessor.extract_frames(self.test_video_path, max_duration_seconds=1.5)
        detections = detector.detect_sequence(frames)
        tracker = ShuttlecockTracker()
        trajectory = tracker.track(detections, frame_width=1280, frame_height=720)

        hit_estimator = HitEstimator(fps=30.0)
        hit_result = hit_estimator.estimate_hit(trajectory)
        self.assertTrue(hit_result.hit_detected, "Hit estimator should detect racket contact impulse.")
        self.assertIsNotNone(hit_result.hit_timestamp)

    def test_05_uncalibrated_speed_ethics(self):
        """Crucial test: Never fabricate km/h when uncalibrated."""
        detector = ShuttlecockDetector(enable_fallback=True)
        frames = VideoProcessor.extract_frames(self.test_video_path, max_duration_seconds=1.5)
        detections = detector.detect_sequence(frames)
        tracker = ShuttlecockTracker()
        trajectory = tracker.track(detections, frame_width=1280, frame_height=720)

        hit_estimator = HitEstimator(fps=30.0)
        hit_result = hit_estimator.estimate_hit(trajectory)

        speed_result = SpeedCalculator.calculate_speed(
            trajectory=trajectory,
            hit_result=hit_result,
            calibration=None,
            fps=30.0
        )
        self.assertFalse(speed_result.is_calibrated)
        self.assertIsNone(speed_result.peak_speed_kmh, "Uncalibrated speed must be None, never fabricated.")
        self.assertEqual(speed_result.calibrated_speed_status, "UNAVAILABLE_NEEDS_CALIBRATION")
        self.assertGreater(speed_result.peak_speed_px_s, 0.0, "Raw pixel speed should still be tracked.")

    def test_06_calibrated_speed(self):
        """Test with calibration: Net height = 1.55m = 220px -> PPM = 141.9 px/m"""
        detector = ShuttlecockDetector(enable_fallback=True)
        frames = VideoProcessor.extract_frames(self.test_video_path, max_duration_seconds=1.5)
        detections = detector.detect_sequence(frames)
        tracker = ShuttlecockTracker()
        trajectory = tracker.track(detections, frame_width=1280, frame_height=720)

        hit_estimator = HitEstimator(fps=30.0)
        hit_result = hit_estimator.estimate_hit(trajectory)

        calibration = {
            "is_calibrated": True,
            "pixels_per_meter": 220.0 / 1.55,
            "method_name": "Badminton Net Height (1.55m)"
        }
        speed_result = SpeedCalculator.calculate_speed(
            trajectory=trajectory,
            hit_result=hit_result,
            calibration=calibration,
            fps=30.0
        )
        self.assertTrue(speed_result.is_calibrated)
        self.assertIsNotNone(speed_result.peak_speed_kmh)
        self.assertGreater(speed_result.peak_speed_kmh, 50.0, "Smash speed should be significant in km/h.")

    def test_07_api_endpoints(self):
        client = app.test_client()
        # 1. Health
        health_resp = client.get("/api/health")
        self.assertEqual(health_resp.status_code, 200)
        data = health_resp.get_json()
        self.assertEqual(data["status"], "online")

        # 2. Sample Video
        sample_resp = client.get("/api/sample-video")
        self.assertEqual(sample_resp.status_code, 200)
        sample_data = sample_resp.get_json()
        self.assertEqual(sample_data["video_id"], "sample-badminton-smash")

        # 3. Analyze Sample Video
        analyze_resp = client.post("/api/analyze", json={
            "video_id": "sample-badminton-smash",
            "calibration": {
                "pixels_per_meter": 140.0,
                "method_name": "Court Calibration"
            }
        })
        self.assertEqual(analyze_resp.status_code, 200)
        analysis_data = analyze_resp.get_json()
        self.assertTrue(analysis_data["success"])
        self.assertIn("trajectory", analysis_data)
        self.assertIn("speed_analysis", analysis_data)

if __name__ == "__main__":
    unittest.main()
