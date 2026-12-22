import os
import cv2
import logging
from pathlib import Path
from typing import Dict, Any, List, Tuple, Optional

logger = logging.getLogger(__name__)

class VideoProcessor:
    """
    Handles video decoding, validation, metadata extraction,
    and frame generation for badminton smash analysis.
    """

    @staticmethod
    def is_valid_extension(filename: str, allowed_extensions: set) -> bool:
        return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed_extensions

    @staticmethod
    def get_metadata(video_path: str) -> Dict[str, Any]:
        """
        Extract video metadata including frame rate, resolution, duration, and frame count.
        """
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Unable to open video file at '{video_path}'. Ensure file is a supported codec.")

        try:
            fps = cap.get(cv2.CAP_PROP_FPS)
            frame_count = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
            height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

            # Guard against invalid fps metadata
            if fps <= 0 or fps is None or fps > 1000:
                fps = 30.0

            duration = frame_count / fps if fps > 0 and frame_count > 0 else 0.0

            return {
                "fps": round(fps, 3),
                "frame_count": frame_count,
                "duration_seconds": round(duration, 3),
                "width": width,
                "height": height,
                "aspect_ratio": f"{width}:{height}",
            }
        finally:
            cap.release()

    @staticmethod
    def extract_frames(
        video_path: str,
        max_duration_seconds: float = 10.0,
        stride: int = 1
    ) -> List[Tuple[int, float, Any]]:
        """
        Extract frames as (frame_index, timestamp_seconds, frame_bgr).
        Caps at max_duration_seconds to ensure performant real-time analysis.
        """
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Unable to open video: {video_path}")

        frames = []
        fps = cap.get(cv2.CAP_PROP_FPS)
        if fps <= 0 or fps is None:
            fps = 30.0

        max_frames = int(fps * max_duration_seconds)
        frame_idx = 0

        try:
            while cap.isOpened() and frame_idx < max_frames:
                ret, frame = cap.read()
                if not ret:
                    break

                if frame_idx % stride == 0:
                    timestamp = frame_idx / fps
                    frames.append((frame_idx, round(timestamp, 4), frame))

                frame_idx += 1
        finally:
            cap.release()

        return frames

    @staticmethod
    def cleanup_file(file_path: str) -> None:
        """Safely remove temporary uploaded or processed files."""
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
        except Exception as e:
            logger.warning(f"Could not remove temporary file {file_path}: {e}")
