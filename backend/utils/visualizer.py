import cv2
import numpy as np
import base64
from typing import List, Dict, Any, Optional
from services.tracker import TrajectoryPoint
from services.hit_estimator import HitEstimationResult
from services.speed_calculator import SpeedAnalysisResult

class TrajectoryVisualizer:
    """
    Renders visual overlays of the shuttlecock trajectory, detection bounding boxes,
    hit impact marker, and sports-tech telemetry HUD.
    """

    @staticmethod
    def draw_trajectory_on_frame(
        frame: np.ndarray,
        trajectory: List[TrajectoryPoint],
        current_idx: int,
        hit_result: HitEstimationResult,
        speed_result: Optional[SpeedAnalysisResult] = None
    ) -> np.ndarray:
        annotated = frame.copy()
        h, w = frame.shape[:2]

        # Draw trajectory history up to current_idx
        points_to_draw = [p for p in trajectory if p.frame_index <= current_idx]

        if len(points_to_draw) >= 2:
            pts = np.array([[int(p.x), int(p.y)] for p in points_to_draw], np.int32)
            # Draw glowing shadow/trail
            cv2.polylines(annotated, [pts], isClosed=False, color=(20, 60, 45), thickness=4, lineType=cv2.LINE_AA)
            cv2.polylines(annotated, [pts], isClosed=False, color=(70, 200, 140), thickness=2, lineType=cv2.LINE_AA)

        # Highlight current point
        curr_pt = next((p for p in trajectory if p.frame_index == current_idx), None)
        if curr_pt:
            cx, cy = int(curr_pt.x), int(curr_pt.y)

            # Draw outer ring
            cv2.circle(annotated, (cx, cy), 10, (70, 200, 140), 2, lineType=cv2.LINE_AA)
            cv2.circle(annotated, (cx, cy), 3, (255, 255, 255), -1, lineType=cv2.LINE_AA)

            if curr_pt.bbox:
                x1, y1, x2, y2 = curr_pt.bbox
                cv2.rectangle(annotated, (x1, y1), (x2, y2), (70, 200, 140), 1, lineType=cv2.LINE_AA)

        # Mark hit point if passed
        if hit_result.hit_frame_index is not None and hit_result.hit_point:
            if current_idx >= hit_result.hit_frame_index:
                hx, hy = int(hit_result.hit_point[0]), int(hit_result.hit_point[1])
                cv2.drawMarker(annotated, (hx, hy), (0, 180, 255), markerType=cv2.MARKER_STAR, markerSize=16, thickness=2)
                cv2.putText(
                    annotated,
                    f"HIT: {hit_result.hit_timestamp:.2f}s",
                    (hx + 12, hy - 8),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.5,
                    (0, 220, 255),
                    1,
                    cv2.LINE_AA
                )

        # Draw sleek HUD in top-left
        cv2.rectangle(annotated, (15, 15), (280, 85), (15, 17, 19), -1)
        cv2.rectangle(annotated, (15, 15), (280, 85), (40, 50, 45), 1)

        speed_text = "Speed: Calibrating..."
        if speed_result:
            if speed_result.is_calibrated and speed_result.peak_speed_kmh:
                speed_text = f"Peak: {speed_result.peak_speed_kmh:.1f} km/h"
            else:
                speed_text = f"Speed (px): {speed_result.peak_speed_px_s:.0f} px/s (Uncalibrated)"

        cv2.putText(annotated, "SMASH SPEED AI", (28, 38), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 2, cv2.LINE_AA)
        cv2.putText(annotated, speed_text, (28, 62), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (80, 220, 160), 1, cv2.LINE_AA)
        cv2.putText(annotated, f"Frame: {current_idx}", (28, 76), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (160, 160, 160), 1, cv2.LINE_AA)

        return annotated

    @staticmethod
    def encode_frame_to_base64(frame: np.ndarray, quality: int = 80) -> str:
        _, buffer = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), quality])
        return base64.b64encode(buffer).decode("utf-8")
