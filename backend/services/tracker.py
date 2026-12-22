import math
import numpy as np
import logging
from typing import List, Dict, Any, Optional, Tuple
from services.detector import ShuttlecockDetectionResult

logger = logging.getLogger(__name__)

class TrajectoryPoint:
    def __init__(
        self,
        frame_index: int,
        timestamp: float,
        x: float,
        y: float,
        bbox: Optional[List[int]],
        confidence: float,
        is_interpolated: bool = False,
        vx: float = 0.0,
        vy: float = 0.0,
        speed_px_s: float = 0.0
    ):
        self.frame_index = frame_index
        self.timestamp = timestamp
        self.x = x
        self.y = y
        self.bbox = bbox
        self.confidence = confidence
        self.is_interpolated = is_interpolated
        self.vx = vx
        self.vy = vy
        self.speed_px_s = speed_px_s

    def to_dict(self) -> Dict[str, Any]:
        return {
            "frame_index": self.frame_index,
            "timestamp": round(self.timestamp, 4),
            "x": round(self.x, 2),
            "y": round(self.y, 2),
            "bbox": self.bbox,
            "confidence": round(self.confidence, 3),
            "is_interpolated": self.is_interpolated,
            "vx": round(self.vx, 2),
            "vy": round(self.vy, 2),
            "speed_px_s": round(self.speed_px_s, 2),
        }

class ShuttlecockTracker:
    """
    Tracks the shuttlecock across frames:
    - Filters out sudden erratic jumps (false positives).
    - Bridges temporary occlusions / missed detections via physics-informed prediction.
    - Applies trajectory smoothing to remove camera/quantization noise.
    - Computes continuous instantaneous pixel velocities.
    """

    def __init__(
        self,
        max_missed_frames: int = 4,
        max_displacement_px: float = 350.0,
        min_trajectory_length: int = 4
    ):
        self.max_missed_frames = max_missed_frames
        self.max_displacement_px = max_displacement_px
        self.min_trajectory_length = min_trajectory_length

    def track(
        self,
        detections: List[ShuttlecockDetectionResult],
        frame_width: int = 1920,
        frame_height: int = 1080
    ) -> List[TrajectoryPoint]:
        """
        Processes sequential detections into a coherent, smoothed trajectory.
        """
        valid_detections = [d for d in detections if d.center is not None]
        if not valid_detections:
            return []

        # 1. Cluster candidate detections into continuous tracklets
        tracklets: List[List[ShuttlecockDetectionResult]] = []
        current_tracklet: List[ShuttlecockDetectionResult] = []

        # Adaptive displacement threshold based on image diagonal
        img_diag = math.sqrt(frame_width**2 + frame_height**2)
        max_jump = max(80.0, img_diag * 0.25)

        for d in detections:
            if d.center is None:
                continue

            if not current_tracklet:
                current_tracklet.append(d)
                continue

            last = current_tracklet[-1]
            frame_gap = d.frame_index - last.frame_index
            dt = d.timestamp - last.timestamp

            if frame_gap <= self.max_missed_frames and dt > 0:
                dx = d.center[0] - last.center[0]
                dy = d.center[1] - last.center[1]
                dist = math.sqrt(dx**2 + dy**2)

                # Velocity consistency check
                if dist <= max_jump * frame_gap:
                    current_tracklet.append(d)
                else:
                    if len(current_tracklet) >= self.min_trajectory_length:
                        tracklets.append(current_tracklet)
                    current_tracklet = [d]
            else:
                if len(current_tracklet) >= self.min_trajectory_length:
                    tracklets.append(current_tracklet)
                current_tracklet = [d]

        if len(current_tracklet) >= self.min_trajectory_length:
            tracklets.append(current_tracklet)

        # Pick the most substantial tracklet (longest & highest cumulative confidence)
        if not tracklets:
            if len(valid_detections) >= 2:
                tracklets = [valid_detections]
            else:
                return []

        primary_tracklet = max(
            tracklets,
            key=lambda t: len(t) * sum(p.confidence for p in t)
        )

        # 2. Bridge occlusions / gaps between frames in the primary tracklet
        dense_points: List[TrajectoryPoint] = []
        for i in range(len(primary_tracklet)):
            curr = primary_tracklet[i]

            if dense_points:
                prev_pt = dense_points[-1]
                frame_gap = curr.frame_index - prev_pt.frame_index

                if 1 < frame_gap <= self.max_missed_frames:
                    # Linear interpolation for missing frames
                    t0, t1 = prev_pt.timestamp, curr.timestamp
                    x0, x1 = prev_pt.x, curr.center[0]
                    y0, y1 = prev_pt.y, curr.center[1]

                    for gap_idx in range(1, frame_gap):
                        alpha = gap_idx / frame_gap
                        interp_frame = prev_pt.frame_index + gap_idx
                        interp_t = t0 + alpha * (t1 - t0)
                        interp_x = x0 + alpha * (x1 - x0)
                        interp_y = y0 + alpha * (y1 - y0)

                        dense_points.append(TrajectoryPoint(
                            frame_index=interp_frame,
                            timestamp=interp_t,
                            x=interp_x,
                            y=interp_y,
                            bbox=None,
                            confidence=round(prev_pt.confidence * 0.7, 3),
                            is_interpolated=True
                        ))

            dense_points.append(TrajectoryPoint(
                frame_index=curr.frame_index,
                timestamp=curr.timestamp,
                x=curr.center[0],
                y=curr.center[1],
                bbox=list(curr.bbox) if curr.bbox else None,
                confidence=curr.confidence,
                is_interpolated=False
            ))

        if len(dense_points) < 2:
            return dense_points

        # 3. Trajectory smoothing (Savitzky-Golay / Moving Average)
        smoothed_points = self._smooth_trajectory(dense_points)

        # 4. Compute instantaneous velocities & speeds
        for i in range(len(smoothed_points)):
            if i == 0:
                p_next = smoothed_points[1]
                dt = max(0.001, p_next.timestamp - smoothed_points[0].timestamp)
                vx = (p_next.x - smoothed_points[0].x) / dt
                vy = (p_next.y - smoothed_points[0].y) / dt
            elif i == len(smoothed_points) - 1:
                p_prev = smoothed_points[-2]
                dt = max(0.001, smoothed_points[-1].timestamp - p_prev.timestamp)
                vx = (smoothed_points[-1].x - p_prev.x) / dt
                vy = (smoothed_points[-1].y - p_prev.y) / dt
            else:
                p_prev = smoothed_points[i - 1]
                p_next = smoothed_points[i + 1]
                dt = max(0.001, p_next.timestamp - p_prev.timestamp)
                vx = (p_next.x - p_prev.x) / dt
                vy = (p_next.y - p_prev.y) / dt

            speed = math.sqrt(vx**2 + vy**2)
            smoothed_points[i].vx = vx
            smoothed_points[i].vy = vy
            smoothed_points[i].speed_px_s = speed

        return smoothed_points

    def _smooth_trajectory(self, points: List[TrajectoryPoint]) -> List[TrajectoryPoint]:
        """Applies a 3-point moving average filter to reduce pixel jitter."""
        if len(points) < 3:
            return points

        xs = [p.x for p in points]
        ys = [p.y for p in points]

        smoothed_x = list(xs)
        smoothed_y = list(ys)

        for i in range(1, len(points) - 1):
            smoothed_x[i] = 0.25 * xs[i - 1] + 0.5 * xs[i] + 0.25 * xs[i + 1]
            smoothed_y[i] = 0.25 * ys[i - 1] + 0.5 * ys[i] + 0.25 * ys[i + 1]

        for i, pt in enumerate(points):
            pt.x = smoothed_x[i]
            pt.y = smoothed_y[i]

        return points
