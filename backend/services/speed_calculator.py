import math
import logging
from typing import List, Dict, Any, Optional
from services.tracker import TrajectoryPoint
from services.hit_estimator import HitEstimationResult

logger = logging.getLogger(__name__)

class SpeedAnalysisResult:
    def __init__(
        self,
        is_calibrated: bool,
        calibrated_speed_status: str,
        calibration_method: Optional[str] = None,
        pixels_per_meter: Optional[float] = None,
        peak_speed_kmh: Optional[float] = None,
        peak_speed_mph: Optional[float] = None,
        average_speed_kmh: Optional[float] = None,
        peak_speed_px_s: float = 0.0,
        average_speed_px_s: float = 0.0,
        speed_profile: Optional[List[Dict[str, Any]]] = None,
        uncertainty_kmh: Optional[float] = None,
        message: str = ""
    ):
        self.is_calibrated = is_calibrated
        self.calibrated_speed_status = calibrated_speed_status
        self.calibration_method = calibration_method
        self.pixels_per_meter = pixels_per_meter
        self.peak_speed_kmh = peak_speed_kmh
        self.peak_speed_mph = peak_speed_mph
        self.average_speed_kmh = average_speed_kmh
        self.peak_speed_px_s = peak_speed_px_s
        self.average_speed_px_s = average_speed_px_s
        self.speed_profile = speed_profile or []
        self.uncertainty_kmh = uncertainty_kmh
        self.message = message

    def to_dict(self) -> Dict[str, Any]:
        return {
            "is_calibrated": self.is_calibrated,
            "calibrated_speed_status": self.calibrated_speed_status,
            "calibration_method": self.calibration_method,
            "pixels_per_meter": round(self.pixels_per_meter, 2) if self.pixels_per_meter else None,
            "peak_speed_kmh": round(self.peak_speed_kmh, 1) if self.peak_speed_kmh is not None else None,
            "peak_speed_mph": round(self.peak_speed_mph, 1) if self.peak_speed_mph is not None else None,
            "average_speed_kmh": round(self.average_speed_kmh, 1) if self.average_speed_kmh is not None else None,
            "peak_speed_px_s": round(self.peak_speed_px_s, 1),
            "average_speed_px_s": round(self.average_speed_px_s, 1),
            "speed_profile": self.speed_profile,
            "uncertainty_kmh": round(self.uncertainty_kmh, 1) if self.uncertainty_kmh is not None else None,
            "message": self.message,
        }

class SpeedCalculator:
    """
    Calculates shuttlecock speed with strict calibration ethics:
    Never converts pixel displacement to km/h without an explicit, verifiable
    scale factor (pixels per meter). When uncalibrated, explicitly labels speed
    as 'UNAVAILABLE_NEEDS_CALIBRATION' while providing pixel displacement telemetry.
    """

    @staticmethod
    def calculate_pixels_per_meter(
        pixel_distance: float,
        real_meters: float
    ) -> Optional[float]:
        if pixel_distance <= 0 or real_meters <= 0:
            return None
        return pixel_distance / real_meters

    @staticmethod
    def calculate_speed(
        trajectory: List[TrajectoryPoint],
        hit_result: HitEstimationResult,
        calibration: Optional[Dict[str, Any]] = None,
        fps: float = 30.0
    ) -> SpeedAnalysisResult:
        if not trajectory:
            return SpeedAnalysisResult(
                is_calibrated=False,
                calibrated_speed_status="NO_DATA",
                message="No trajectory points tracked to calculate speed."
            )

        # Determine start index for post-hit smash speed
        start_idx = 0
        if hit_result.hit_frame_index is not None:
            for i, p in enumerate(trajectory):
                if p.frame_index >= hit_result.hit_frame_index:
                    start_idx = i
                    break

        post_hit_points = trajectory[start_idx:] if start_idx < len(trajectory) else trajectory

        # Compute raw pixel speed statistics
        pixel_speeds = [p.speed_px_s for p in post_hit_points if p.speed_px_s > 0]
        if not pixel_speeds:
            pixel_speeds = [p.speed_px_s for p in trajectory if p.speed_px_s > 0] or [0.0]

        peak_px_s = max(pixel_speeds)
        avg_px_s = sum(pixel_speeds) / len(pixel_speeds) if pixel_speeds else 0.0

        # Check calibration
        is_calibrated = False
        ppm = None
        method_name = None

        if calibration:
            if "pixels_per_meter" in calibration and calibration["pixels_per_meter"]:
                val = float(calibration["pixels_per_meter"])
                if val > 0:
                    ppm = val
                    is_calibrated = True
                    method_name = calibration.get("method_name", "Direct PPM Calibration")
            elif "pixel_distance" in calibration and "real_meters" in calibration:
                px_dist = float(calibration["pixel_distance"])
                real_m = float(calibration["real_meters"])
                if px_dist > 0 and real_m > 0:
                    ppm = px_dist / real_m
                    is_calibrated = True
                    method_name = calibration.get("reference_name", f"Reference Distance ({real_m}m)")

        # Case 1: Uncalibrated (Honest sports science compliance)
        if not is_calibrated or ppm is None or ppm <= 0:
            return SpeedAnalysisResult(
                is_calibrated=False,
                calibrated_speed_status="UNAVAILABLE_NEEDS_CALIBRATION",
                calibration_method=None,
                pixels_per_meter=None,
                peak_speed_kmh=None,
                peak_speed_mph=None,
                average_speed_kmh=None,
                peak_speed_px_s=peak_px_s,
                average_speed_px_s=avg_px_s,
                speed_profile=[
                    {
                        "frame_index": p.frame_index,
                        "timestamp": round(p.timestamp, 4),
                        "speed_px_s": round(p.speed_px_s, 1),
                        "speed_kmh": None
                    }
                    for p in post_hit_points
                ],
                uncertainty_kmh=None,
                message="Calibrated speed in km/h is unavailable. Select a court reference line (e.g. 1.55m Net or 6.1m Width) to compute real-world velocity."
            )

        # Case 2: Calibrated
        # Speed profile in real-world units
        profile = []
        kmh_speeds = []

        for p in post_hit_points:
            v_mps = p.speed_px_s / ppm
            v_kmh = v_mps * 3.6
            kmh_speeds.append(v_kmh)
            profile.append({
                "frame_index": p.frame_index,
                "timestamp": round(p.timestamp, 4),
                "speed_px_s": round(p.speed_px_s, 1),
                "speed_kmh": round(v_kmh, 1),
                "speed_mph": round(v_kmh * 0.621371, 1),
            })

        # Smash speed physics: Peak speed occurs immediately after racket contact
        # before aerodynamic drag dissipates velocity
        initial_window = kmh_speeds[:min(6, len(kmh_speeds))]
        peak_kmh = max(initial_window) if initial_window else max(kmh_speeds)
        avg_kmh = sum(kmh_speeds) / len(kmh_speeds) if kmh_speeds else 0.0

        # Estimate measurement uncertainty based on shutter speed / fps
        # At 30fps uncertainty is higher (~6%) than at 120/240fps (~2%)
        fps_factor = max(0.02, min(0.08, 1.8 / fps))
        uncertainty = peak_kmh * fps_factor

        return SpeedAnalysisResult(
            is_calibrated=True,
            calibrated_speed_status="CALIBRATED",
            calibration_method=method_name,
            pixels_per_meter=ppm,
            peak_speed_kmh=peak_kmh,
            peak_speed_mph=peak_kmh * 0.621371,
            average_speed_kmh=avg_kmh,
            peak_speed_px_s=peak_px_s,
            average_speed_px_s=avg_px_s,
            speed_profile=profile,
            uncertainty_kmh=uncertainty,
            message=f"Calibrated successfully using {method_name} (Scale: {ppm:.1f} px/m)."
        )
