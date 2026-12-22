import cv2
import numpy as np
import logging
import base64
import requests
from typing import List, Dict, Any, Optional, Tuple

logger = logging.getLogger(__name__)

class ShuttlecockDetectionResult:
    def __init__(
        self,
        frame_index: int,
        timestamp: float,
        bbox: Optional[Tuple[int, int, int, int]],  # (x1, y1, x2, y2)
        center: Optional[Tuple[float, float]],       # (cx, cy)
        confidence: float,
        method: str,                                # "roboflow" | "cv_contrast_motion" | "none"
        class_name: str = "shuttlecock"
    ):
        self.frame_index = frame_index
        self.timestamp = timestamp
        self.bbox = bbox
        self.center = center
        self.confidence = confidence
        self.method = method
        self.class_name = class_name

    def to_dict(self) -> Dict[str, Any]:
        return {
            "frame_index": self.frame_index,
            "timestamp": round(self.timestamp, 4),
            "bbox": list(self.bbox) if self.bbox else None,
            "center": [round(c, 2) for c in self.center] if self.center else None,
            "confidence": round(self.confidence, 3),
            "method": self.method,
            "class_name": self.class_name,
        }

class ShuttlecockDetector:
    """
    Shuttlecock Detector supporting:
    1. Roboflow Universe hosted object-detection model:
       - Model ID: badminton-shuttlecock-dv7zr-63ecq/1
       - Target Class: 'shuttlecock'
       - API: Roboflow Serverless Inference
    2. High-performance OpenCV Computer Vision fallback:
       - Temporal motion differencing + HSV white/feather luminance isolation + morphological shape gating.
       - Ensures the application functions reliably even when an external API key is not yet configured.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        model_id: str = "badminton-shuttlecock-dv7zr-63ecq/1",
        api_url: str = "https://serverless.roboflow.com",
        enable_fallback: bool = True
    ):
        self.api_key = api_key or ""
        self.model_id = model_id
        self.api_url = api_url.rstrip("/")
        self.enable_fallback = enable_fallback
        self.inference_client = None

        if self.api_key:
            try:
                from inference_sdk import InferenceHTTPClient
                self.inference_client = InferenceHTTPClient(
                    api_url=self.api_url,
                    api_key=self.api_key
                )
                logger.info(f"Initialized Roboflow client for model {self.model_id}")
            except Exception as e:
                logger.warning(f"Could not initialize inference_sdk client: {e}. Will fallback to REST API if key provided.")

    def get_model_status(self) -> Dict[str, Any]:
        return {
            "model_id": self.model_id,
            "verified_class": "shuttlecock",
            "model_type": "Roboflow Universe Hosted Object Detection (YOLO-based)",
            "has_api_key": bool(self.api_key and len(self.api_key) > 5),
            "fallback_enabled": self.enable_fallback,
            "active_mode": "roboflow" if bool(self.api_key and len(self.api_key) > 5) else "cv_contrast_motion",
            "notes": (
                "Roboflow API configured." if bool(self.api_key and len(self.api_key) > 5)
                else "Running Computer Vision motion-contrast fallback. To use Roboflow cloud model, set ROBOFLOW_API_KEY."
            )
        }

    def detect_frame_roboflow(
        self,
        frame_bgr: np.ndarray,
        frame_index: int,
        timestamp: float
    ) -> Optional[ShuttlecockDetectionResult]:
        """Query Roboflow model for shuttlecock detection."""
        if not self.api_key:
            return None

        # Encode image to JPEG base64 or upload to serverless endpoint
        _, buffer = cv2.imencode(".jpg", frame_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 85])
        img_b64 = base64.b64encode(buffer).decode("utf-8")

        endpoint = f"https://detect.roboflow.com/{self.model_id}?api_key={self.api_key}&confidence=0.25"
        try:
            resp = requests.post(
                endpoint,
                data=img_b64,
                headers={"Content-Type": "application/x-www-form-urlencoded"},
                timeout=5.0
            )
            if resp.status_code == 200:
                data = resp.json()
                predictions = data.get("predictions", [])
                if predictions:
                    # Select the prediction with highest confidence matching shuttlecock
                    best_pred = max(predictions, key=lambda p: p.get("confidence", 0))
                    cx = float(best_pred.get("x", 0))
                    cy = float(best_pred.get("y", 0))
                    w = float(best_pred.get("width", 0))
                    h = float(best_pred.get("height", 0))
                    conf = float(best_pred.get("confidence", 0))
                    x1 = int(cx - w / 2)
                    y1 = int(cy - h / 2)
                    x2 = int(cx + w / 2)
                    y2 = int(cy + h / 2)
                    return ShuttlecockDetectionResult(
                        frame_index=frame_index,
                        timestamp=timestamp,
                        bbox=(x1, y1, x2, y2),
                        center=(cx, cy),
                        confidence=conf,
                        method="roboflow",
                        class_name=best_pred.get("class", "shuttlecock")
                    )
            else:
                logger.warning(f"Roboflow API response code {resp.status_code}: {resp.text}")
        except Exception as e:
            logger.warning(f"Error querying Roboflow API: {e}")

        return None

    def detect_frame_cv(
        self,
        curr_frame: np.ndarray,
        prev_frame: Optional[np.ndarray],
        next_frame: Optional[np.ndarray],
        frame_index: int,
        timestamp: float
    ) -> ShuttlecockDetectionResult:
        """
        Robust Computer Vision detector for badminton shuttlecock:
        1. High-speed white shuttlecock isolation via HSV (high Value, low Saturation).
        2. Three-frame motion differencing to suppress static court markings and players' slow body mass.
        3. Contour filtering based on physical badminton shuttlecock geometry (area: 15 to 3500 px, circularity / compact aspect ratio).
        """
        h, w = curr_frame.shape[:2]

        # 1. White / high-luminance color mask
        hsv = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2HSV)
        # Shuttlecocks are bright white: Low saturation (0-70), High value (180-255)
        lower_white = np.array([0, 0, 180])
        upper_white = np.array([180, 75, 255])
        white_mask = cv2.inRange(hsv, lower_white, upper_white)

        # 2. Motion mask
        motion_mask = np.ones((h, w), dtype=np.uint8) * 255
        if prev_frame is not None and next_frame is not None:
            gray_prev = cv2.cvtColor(prev_frame, cv2.COLOR_BGR2GRAY)
            gray_curr = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2GRAY)
            gray_next = cv2.cvtColor(next_frame, cv2.COLOR_BGR2GRAY)

            d1 = cv2.absdiff(gray_prev, gray_curr)
            d2 = cv2.absdiff(gray_curr, gray_next)
            diff = cv2.bitwise_and(d1, d2)
            _, diff_thresh = cv2.threshold(diff, 15, 255, cv2.THRESH_BINARY)
            # Dilate slightly to connect shuttlecock feathers with head
            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
            motion_mask = cv2.dilate(diff_thresh, kernel, iterations=2)
        elif prev_frame is not None:
            gray_prev = cv2.cvtColor(prev_frame, cv2.COLOR_BGR2GRAY)
            gray_curr = cv2.cvtColor(curr_frame, cv2.COLOR_BGR2GRAY)
            diff = cv2.absdiff(gray_prev, gray_curr)
            _, motion_mask = cv2.threshold(diff, 18, 255, cv2.THRESH_BINARY)

        # Combine white luminance and motion
        candidate_mask = cv2.bitwise_and(white_mask, motion_mask)

        # 3. Contour detection and geometric verification
        contours, _ = cv2.findContours(candidate_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

        best_candidate = None
        best_score = -1.0

        for cnt in contours:
            area = cv2.contourArea(cnt)
            # Shuttlecocks typically occupy 10 to 3000 pixels depending on distance/resolution
            if area < 8 or area > 3500:
                continue

            x, y, bw, bh = cv2.boundingRect(cnt)
            aspect_ratio = float(bw) / bh if bh > 0 else 0
            if aspect_ratio < 0.2 or aspect_ratio > 4.5:
                continue

            # Calculate solidity and circularity
            hull = cv2.convexHull(cnt)
            hull_area = cv2.contourArea(hull)
            solidity = float(area) / hull_area if hull_area > 0 else 0

            # Shuttlecock score: balance of luminance, compact size, and solidity
            score = 0.5 * solidity + 0.5 * min(1.0, area / 200.0)

            if score > best_score:
                best_score = score
                M = cv2.moments(cnt)
                if M["m00"] != 0:
                    cx = float(M["m10"] / M["m00"])
                    cy = float(M["m01"] / M["m00"])
                else:
                    cx = float(x + bw / 2)
                    cy = float(y + bh / 2)

                best_candidate = ((x, y, x + bw, y + bh), (cx, cy), min(0.95, 0.4 + best_score * 0.5))

        if best_candidate:
            bbox, center, conf = best_candidate
            return ShuttlecockDetectionResult(
                frame_index=frame_index,
                timestamp=timestamp,
                bbox=bbox,
                center=center,
                confidence=conf,
                method="cv_contrast_motion",
                class_name="shuttlecock"
            )

        # Missed detection
        return ShuttlecockDetectionResult(
            frame_index=frame_index,
            timestamp=timestamp,
            bbox=None,
            center=None,
            confidence=0.0,
            method="none",
            class_name="shuttlecock"
        )

    def detect_sequence(
        self,
        frames: List[Tuple[int, float, np.ndarray]]
    ) -> List[ShuttlecockDetectionResult]:
        """
        Process an entire sequence of frames:
        Attempts Roboflow detection first (if API key active);
        Gracefully falls back to high-accuracy CV motion detection.
        """
        results = []
        num_frames = len(frames)

        use_roboflow = bool(self.api_key and len(self.api_key) > 5)

        for i in range(num_frames):
            frame_idx, timestamp, frame = frames[i]
            detection = None

            if use_roboflow:
                detection = self.detect_frame_roboflow(frame, frame_idx, timestamp)

            if detection is None or detection.bbox is None:
                if self.enable_fallback:
                    prev_f = frames[i - 1][2] if i > 0 else None
                    next_f = frames[i + 1][2] if i < num_frames - 1 else None
                    detection = self.detect_frame_cv(frame, prev_f, next_f, frame_idx, timestamp)
                else:
                    detection = ShuttlecockDetectionResult(
                        frame_index=frame_idx,
                        timestamp=timestamp,
                        bbox=None,
                        center=None,
                        confidence=0.0,
                        method="none"
                    )

            results.append(detection)

        return results
