import math
import logging
from typing import List, Dict, Any, Optional
from services.tracker import TrajectoryPoint

logger = logging.getLogger(__name__)

class HitEstimationResult:
    def __init__(
        self,
        hit_frame_index: Optional[int],
        hit_timestamp: Optional[float],
        hit_point: Optional[List[float]],
        confidence: float,
        detection_reason: str,
        uncertainty_window_seconds: float,
        acceleration_px_s2: float = 0.0
    ):
        self.hit_frame_index = hit_frame_index
        self.hit_timestamp = hit_timestamp
        self.hit_point = hit_point
        self.confidence = confidence
        self.detection_reason = detection_reason
        self.uncertainty_window_seconds = uncertainty_window_seconds
        self.acceleration_px_s2 = acceleration_px_s2

    @property
    def hit_detected(self) -> bool:
        return self.hit_frame_index is not None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "hit_detected": self.hit_detected,
            "hit_frame_index": self.hit_frame_index,
            "hit_timestamp": round(self.hit_timestamp, 4) if self.hit_timestamp is not None else None,
            "hit_point": [round(c, 2) for c in self.hit_point] if self.hit_point else None,
            "confidence": round(self.confidence, 3),
            "detection_reason": self.detection_reason,
            "uncertainty_window_seconds": round(self.uncertainty_window_seconds, 4),
            "acceleration_px_s2": round(self.acceleration_px_s2, 2),
        }

class HitEstimator:
    """
    Estimates the exact moment (frame and timestamp) of racket-shuttlecock contact:
    1. Analyzes temporal acceleration profiles: a smash hit exhibits a sharp impulse spike.
    2. Analyzes trajectory inflection angle: direction vector changes from upward/neutral to rapid downward/forward.
    3. Analyzes velocity derivative: identifies the inflection from minimum speed (apex/lift) to sudden peak launch speed.
    """

    def __init__(self, fps: float = 30.0):
        self.fps = fps if fps > 0 else 30.0
        self.frame_duration = 1.0 / self.fps

    def estimate_hit(self, trajectory: List[TrajectoryPoint]) -> HitEstimationResult:
        """
        Estimates racket contact moment from the smoothed trajectory points.
        """
        if len(trajectory) < 3:
            return HitEstimationResult(
                hit_frame_index=None,
                hit_timestamp=None,
                hit_point=None,
                confidence=0.0,
                detection_reason="Insufficient trajectory length to detect racket impact.",
                uncertainty_window_seconds=0.0
            )

        n = len(trajectory)
        scores = []

        for i in range(1, n - 1):
            p_prev = trajectory[i - 1]
            p_curr = trajectory[i]
            p_next = trajectory[i + 1]

            dt = max(0.001, p_next.timestamp - p_curr.timestamp)

            # 1. Acceleration metric (speed jump)
            dv = p_next.speed_px_s - p_prev.speed_px_s
            accel = dv / dt

            # 2. Angle change metric (directional deflection)
            v1 = (p_curr.x - p_prev.x, p_curr.y - p_prev.y)
            v2 = (p_next.x - p_curr.x, p_next.y - p_curr.y)
            mag1 = math.hypot(v1[0], v1[1])
            mag2 = math.hypot(v2[0], v2[1])

            angle_change_deg = 0.0
            if mag1 > 1.0 and mag2 > 1.0:
                dot = max(-1.0, min(1.0, (v1[0]*v2[0] + v1[1]*v2[1]) / (mag1 * mag2)))
                angle_change_deg = math.degrees(math.acos(dot))

            # 3. Downward acceleration characteristic of smash (positive dy)
            downward_bias = 1.0 if (p_next.y - p_curr.y) > 0 else 0.5

            # Combine scores: impact characterized by positive acceleration impulse and angle change
            hit_score = (max(0.0, accel) * 0.7) + (angle_change_deg * 5.0 * downward_bias)
            scores.append((i, hit_score, accel, angle_change_deg))

        if not scores:
            return HitEstimationResult(
                hit_frame_index=None,
                hit_timestamp=None,
                hit_point=None,
                confidence=0.0,
                detection_reason="No acceleration spikes detected.",
                uncertainty_window_seconds=self.frame_duration * 2
            )

        # Find best candidate
        best_candidate = max(scores, key=lambda s: s[1])
        idx, best_score, accel, angle = best_candidate
        hit_point = trajectory[idx]

        # Calculate confidence based on distinctness of the peak
        avg_score = sum(s[1] for s in scores) / len(scores)
        score_ratio = (best_score / (avg_score + 1e-5))

        if score_ratio > 2.0 or accel > 1500.0:
            confidence = min(0.92, 0.55 + 0.1 * min(3.5, score_ratio))
            reason = f"Detected acute impulse (acceleration: {accel:.0f} px/s², inflection: {angle:.1f}°)"
        else:
            # Fallback to initial launch frame of the trajectory if no violent spike exists
            confidence = max(0.40, min(0.65, 0.45 + 0.05 * score_ratio))
            reason = f"Estimated from trajectory inflection point (moderate impulse: {accel:.0f} px/s²)"

        # Physical uncertainty window is plus/minus one video frame
        uncertainty = self.frame_duration

        return HitEstimationResult(
            hit_frame_index=hit_point.frame_index,
            hit_timestamp=hit_point.timestamp,
            hit_point=[hit_point.x, hit_point.y],
            confidence=confidence,
            detection_reason=reason,
            uncertainty_window_seconds=uncertainty,
            acceleration_px_s2=accel
        )
