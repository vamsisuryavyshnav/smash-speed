import json
import sys
from pathlib import Path

# Set up paths
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app import app
from config import Config

def test_full_e2e_inprocess():
    client = app.test_client()
    print("=== RUNNING IN-PROCESS E2E SYSTEM VERIFICATION ===")

    # 1. Health
    print("\n1. GET /api/health")
    h_resp = client.get("/api/health")
    assert h_resp.status_code == 200
    h_data = h_resp.get_json()
    print(f"   Status: {h_data['status']}")
    print(f"   Model: {h_data['model_engine']['model_id']}")
    print(f"   Active Mode: {h_data['model_engine']['active_mode']}")

    # 2. Sample Video
    print("\n2. GET /api/sample-video")
    s_resp = client.get("/api/sample-video")
    assert s_resp.status_code == 200
    s_data = s_resp.get_json()
    video_id = s_data["video_id"]
    print(f"   Video ID: {video_id}")
    print(f"   FPS: {s_data['metadata']['fps']}")
    print(f"   Resolution: {s_data['metadata']['width']}x{s_data['metadata']['height']}")

    # 3. Analyze Video (Calibrated)
    print("\n3. POST /api/analyze (Calibrated: Badminton Net 1.55m = 220px)")
    analyze_payload = {
        "video_id": video_id,
        "calibration": {
            "is_calibrated": True,
            "reference_name": "Badminton Net Height (1.55m)",
            "real_meters": 1.55,
            "pixel_distance": 220.0,
            "pixels_per_meter": round(220.0 / 1.55, 2)
        }
    }
    a_resp = client.post("/api/analyze", json=analyze_payload)
    assert a_resp.status_code == 200, f"Analysis failed: {a_resp.get_data(as_text=True)}"
    a_data = a_resp.get_json()
    assert a_data["success"] is True

    print(f"   Frames analyzed: {a_data['detection_summary']['total_frames_analyzed']}")
    print(f"   Trajectory length: {len(a_data['trajectory'])} points")
    print(f"   Hit Detected: {a_data['hit_estimation']['hit_detected']} at {a_data['hit_estimation']['hit_timestamp']}s")
    print(f"   Hit Reason: {a_data['hit_estimation']['detection_reason']}")
    print(f"   Calibrated Peak Speed: {a_data['speed_analysis']['peak_speed_kmh']} km/h")
    print(f"   Calibrated Avg Speed: {a_data['speed_analysis']['average_speed_kmh']} km/h")
    print(f"   Keyframe previews: {len(a_data['keyframe_previews'])}")

    # 4. Analyze Video (Uncalibrated - test ethical enforcement)
    print("\n4. POST /api/analyze (Uncalibrated - Zero fabricated numbers)")
    uncal_payload = {
        "video_id": video_id,
        "calibration": {
            "is_calibrated": False
        }
    }
    uncal_resp = client.post("/api/analyze", json=uncal_payload)
    assert uncal_resp.status_code == 200
    uncal_data = uncal_resp.get_json()
    assert uncal_data["speed_analysis"]["is_calibrated"] is False
    assert uncal_data["speed_analysis"]["peak_speed_kmh"] is None
    assert uncal_data["speed_analysis"]["calibrated_speed_status"] == "UNAVAILABLE_NEEDS_CALIBRATION"
    print(f"   Uncalibrated Peak Speed: {uncal_data['speed_analysis']['peak_speed_kmh']} (Correctly None)")
    print(f"   Raw Pixel Speed: {uncal_data['speed_analysis']['peak_speed_px_s']} px/s")
    print(f"   Status Message: {uncal_data['speed_analysis']['message']}")

    # 5. Recalibration
    print("\n5. POST /api/calibrate (Instant re-calculation)")
    recal_payload = {
        "video_id": video_id,
        "calibration": {
            "is_calibrated": True,
            "reference_name": "Doubles Court Width (6.10m)",
            "real_meters": 6.10,
            "pixel_distance": 750.0,
            "pixels_per_meter": round(750.0 / 6.10, 2)
        }
    }
    recal_resp = client.post("/api/calibrate", json=recal_payload)
    assert recal_resp.status_code == 200
    recal_data = recal_resp.get_json()
    print(f"   Recalibrated Peak Speed: {recal_data['speed_analysis']['peak_speed_kmh']} km/h")
    print(f"   Recalibration Message: {recal_data['speed_analysis']['message']}")

    print("\n>>> ALL IN-PROCESS E2E TESTS PASSED WITH 100% SUCCESS! <<<")

if __name__ == "__main__":
    test_full_e2e_inprocess()
