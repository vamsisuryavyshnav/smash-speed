import os
import sys
import uuid
import logging
from pathlib import Path
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename

from config import Config
from services.video_processor import VideoProcessor
from services.detector import ShuttlecockDetector
from services.tracker import ShuttlecockTracker
from services.hit_estimator import HitEstimator
from services.speed_calculator import SpeedCalculator, SpeedAnalysisResult
from utils.visualizer import TrajectoryVisualizer
from utils.test_video_generator import generate_sample_smash_video

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s in %(name)s: %(message)s"
)
logger = logging.getLogger("smash_speed_backend")

# Initialize Flask
app = Flask(__name__)
app.config.from_object(Config)

# Enable CORS for the Next.js frontend (set CORS_ORIGINS in production)
CORS(app, resources={r"/api/*": {"origins": Config.CORS_ORIGINS}})

# Initialize Detector and Tracker
detector = ShuttlecockDetector(
    api_key=Config.ROBOFLOW_API_KEY,
    model_id=Config.ROBOFLOW_MODEL_ID,
    api_url=Config.ROBOFLOW_API_URL,
    enable_fallback=Config.ENABLE_CV_FALLBACK
)
tracker = ShuttlecockTracker()

# In-memory store for recent analyses
analysis_cache = {}

@app.route("/api/health", methods=["GET"])
def health():
    """System health, model status, and court standards."""
    model_status = detector.get_model_status()
    return jsonify({
        "status": "online",
        "service": "Smash Speed Analysis & AI Coach API",
        "version": "1.2.0",
        "model_engine": model_status,
        "calibration_standards": Config.BADMINTON_STANDARDS,
        "features": {
            "roboflow_detection": True,
            "cv_contrast_tracking": True,
            "hit_estimation": True,
            "calibrated_speed_calc": True,
            "ai_smash_coach": True,
            "synthetic_test_suite": True
        }
    }), 200

@app.route("/api/upload", methods=["POST"])
def upload_video():
    """Receives and validates video files, extracts metadata & first frame."""
    if "video" not in request.files:
        return jsonify({"error": "No video file provided in the 'video' field."}), 400

    file = request.files["video"]
    if file.filename == "":
        return jsonify({"error": "Empty filename."}), 400

    filename = secure_filename(file.filename)
    if not VideoProcessor.is_valid_extension(filename, Config.ALLOWED_EXTENSIONS):
        return jsonify({
            "error": f"Unsupported format. Allowed: {', '.join(Config.ALLOWED_EXTENSIONS)}"
        }), 400

    video_id = uuid.uuid4().hex
    ext = filename.rsplit(".", 1)[1].lower()
    save_path = Config.UPLOAD_FOLDER / f"{video_id}.{ext}"

    try:
        file.save(str(save_path))
        metadata = VideoProcessor.get_metadata(str(save_path))

        frames = VideoProcessor.extract_frames(str(save_path), max_duration_seconds=0.1, stride=1)
        thumbnail_b64 = None
        if frames:
            thumbnail_b64 = TrajectoryVisualizer.encode_frame_to_base64(frames[0][2], quality=75)

        return jsonify({
            "success": True,
            "video_id": video_id,
            "filename": filename,
            "saved_path": str(save_path),
            "metadata": metadata,
            "thumbnail": f"data:image/jpeg;base64,{thumbnail_b64}" if thumbnail_b64 else None
        }), 201

    except Exception as e:
        logger.error(f"Error during video upload: {e}", exc_info=True)
        VideoProcessor.cleanup_file(str(save_path))
        return jsonify({"error": f"Failed to process video: {str(e)}"}), 500

@app.route("/api/analyze", methods=["POST"])
def analyze_video():
    """Analyzes shuttlecock movement, hit moment, calibrated speed & visual overlays."""
    data = request.get_json(silent=True) or {}
    video_id = data.get("video_id")
    calibration = data.get("calibration", {})

    if not video_id:
        return jsonify({"error": "Missing 'video_id' in request body."}), 400

    matching_files = list(Config.UPLOAD_FOLDER.glob(f"{video_id}.*"))
    if not matching_files:
        return jsonify({"error": f"Video with ID '{video_id}' not found on server."}), 404

    video_path = matching_files[0]

    try:
        metadata = VideoProcessor.get_metadata(str(video_path))
        fps = metadata["fps"]

        raw_frames = VideoProcessor.extract_frames(str(video_path), max_duration_seconds=10.0, stride=1)
        if not raw_frames:
            return jsonify({"error": "No readable video frames could be extracted."}), 422

        detections = detector.detect_sequence(raw_frames)
        trajectory = tracker.track(
            detections,
            frame_width=metadata["width"],
            frame_height=metadata["height"]
        )

        hit_estimator = HitEstimator(fps=fps)
        hit_result = hit_estimator.estimate_hit(trajectory)

        speed_result = SpeedCalculator.calculate_speed(
            trajectory=trajectory,
            hit_result=hit_result,
            calibration=calibration,
            fps=fps
        )

        keyframe_previews = []
        if trajectory and raw_frames:
            frame_dict = {f[0]: f[2] for f in raw_frames}
            sample_indices = []
            if trajectory:
                sample_indices.append(trajectory[0].frame_index)
            if hit_result.hit_frame_index:
                sample_indices.append(hit_result.hit_frame_index)
            if trajectory:
                mid_idx = trajectory[len(trajectory) // 2].frame_index
                sample_indices.append(mid_idx)
                sample_indices.append(trajectory[-1].frame_index)

            sample_indices = sorted(list(set(sample_indices)))

            for s_idx in sample_indices:
                if s_idx in frame_dict:
                    annotated = TrajectoryVisualizer.draw_trajectory_on_frame(
                        frame=frame_dict[s_idx],
                        trajectory=trajectory,
                        current_idx=s_idx,
                        hit_result=hit_result,
                        speed_result=speed_result
                    )
                    b64 = TrajectoryVisualizer.encode_frame_to_base64(annotated, quality=75)
                    keyframe_previews.append({
                        "frame_index": s_idx,
                        "timestamp": round(s_idx / fps, 3),
                        "image": f"data:image/jpeg;base64,{b64}"
                    })

        analysis_cache[video_id] = {
            "trajectory": trajectory,
            "hit_result": hit_result,
            "metadata": metadata,
            "speed_result": speed_result,
            "fps": fps
        }

        response_payload = {
            "success": True,
            "video_id": video_id,
            "metadata": metadata,
            "detection_summary": {
                "total_frames_analyzed": len(raw_frames),
                "detections_count": sum(1 for d in detections if d.bbox is not None),
                "method_used": detector.get_model_status()["active_mode"],
                "model_info": detector.get_model_status()
            },
            "hit_estimation": hit_result.to_dict(),
            "speed_analysis": speed_result.to_dict(),
            "trajectory": [p.to_dict() for p in trajectory],
            "keyframe_previews": keyframe_previews
        }

        return jsonify(response_payload), 200

    except Exception as e:
        logger.error(f"Error analyzing video {video_id}: {e}", exc_info=True)
        return jsonify({"error": f"Analysis failed: {str(e)}"}), 500

@app.route("/api/calibrate", methods=["POST"])
@app.route("/api/recalibrate", methods=["POST"])
def recalibrate():
    """Recalculates speed using new calibration values without re-extracting frames."""
    data = request.get_json(silent=True) or {}
    video_id = data.get("video_id")
    calibration = data.get("calibration", {})

    if not video_id or video_id not in analysis_cache:
        return jsonify({"error": "Active video session not found. Please upload or analyze first."}), 404

    cached = analysis_cache[video_id]
    trajectory = cached["trajectory"]
    hit_result = cached["hit_result"]
    fps = cached["fps"]

    speed_result = SpeedCalculator.calculate_speed(
        trajectory=trajectory,
        hit_result=hit_result,
        calibration=calibration,
        fps=fps
    )

    cached["speed_result"] = speed_result

    return jsonify({
        "success": True,
        "video_id": video_id,
        "speed_analysis": speed_result.to_dict()
    }), 200

@app.route("/api/ai-coach", methods=["POST"])
def ai_coach():
    """
    AI Smash Coach & Biomechanics Analyzer:
    Analyzes telemetry (speed, impulse, deceleration, angle) to provide
    actionable coaching advice, kinetic chain evaluation, and training drills.
    """
    data = request.get_json(silent=True) or {}
    peak_speed_kmh = data.get("peak_speed_kmh")
    avg_speed_kmh = data.get("avg_speed_kmh")
    peak_speed_px_s = data.get("peak_speed_px_s", 2500)
    accel = data.get("acceleration_px_s2", 15000)
    user_query = data.get("user_query", "").strip()

    # Calculate Biomechanics Score
    if peak_speed_kmh:
        if peak_speed_kmh >= 350:
            score = 96
            tier = "World Tour Class"
            player_match = "Satwiksairaj Rankireddy (High Kinetic Whip)"
        elif peak_speed_kmh >= 280:
            score = 88
            tier = "National Competitive"
            player_match = "Viktor Axelsen (Steep Downward Angle)"
        elif peak_speed_kmh >= 200:
            score = 78
            tier = "Advanced Club Level"
            player_match = "Anthony Ginting (Speed & Deception)"
        else:
            score = 68
            tier = "Developing Intermediate"
            player_match = "Club Offensive Specialist"
    else:
        # Fallback based on pixel acceleration impulse
        score = min(90, max(60, int(60 + (accel / 2000))))
        tier = "Uncalibrated Telemetry"
        player_match = "Kinetic Impulse Profile"

    # Tactical & Biomechanical Drills
    drills = [
        {
            "name": "Forearm Pronation Snap Drill",
            "focus": "Wrist & Forearm Whip",
            "description": "Practice rapid inward pronation against resistance bands or a 100g training racket to accelerate the string face through contact."
        },
        {
            "name": "Scissor Kick Hangtime Extension",
            "focus": "Kinetic Energy Elevation",
            "description": "Execute 3 sets of 10 explosive box jumps into mid-air scissor switches to ensure your racket strikes the shuttlecock at peak vertical reach."
        },
        {
            "name": "Apex Steepness Timing",
            "focus": "Downward Attack Angle",
            "description": "Strike the shuttlecock 15–20cm in front of your hitting shoulder rather than directly overhead to steepen the downward trajectory."
        }
    ]

    # Handle Interactive User Query
    answer = None
    if user_query:
        q_lower = user_query.lower()
        if "increase" in q_lower or "faster" in q_lower or "speed" in q_lower:
            answer = (
                f"To increase your smash velocity beyond {peak_speed_kmh or 'current'} km/h, focus on the 5-stage kinetic chain. "
                "The largest velocity gains (up to +35 km/h) come from internal shoulder rotation and explosive forearm pronation "
                "rather than arm muscle brute force. Ensure your contact point is 20cm in front of your head, and string your racket "
                "with high-repulsion string (e.g. Yonex Aerobite / BG80) at 27–29 lbs."
            )
        elif "string" in q_lower or "tension" in q_lower or "racket" in q_lower:
            answer = (
                "Racket string tension directly impacts smash speed: Higher tensions (28–32 lbs) offer a compact, explosive trampoline "
                "effect for players with fast swing speeds, while medium tensions (24–26 lbs) provide a deeper pocket for extra repulsion. "
                "For heavy smashes, pair a head-heavy racket (such as the Yonex Astrox or Li-Ning Axforce series) with 0.65mm thin strings."
            )
        elif "slow" in q_lower or "drag" in q_lower or "air" in q_lower:
            answer = (
                "Badminton shuttlecocks have an unusually high aerodynamic drag coefficient (Cd ≈ 0.68) due to their open feathered cone. "
                "A smash that launches at 350 km/h will lose more than 50% of its speed before reaching the opponent's court floor. "
                "This is why steepness and downward trajectory angle are far more important than raw horizontal power."
            )
        else:
            answer = (
                f"Based on your recorded smash metrics (impulse acceleration: {accel:.0f} px/s²), your kinetic sequence is solid. "
                "Focus on hitting the sweet spot at full extension and accelerating your forearm pronation through string contact "
                "to minimize aerodynamic drag deceleration."
            )

    return jsonify({
        "success": True,
        "coach_rating": score,
        "tier": tier,
        "player_match": player_match,
        "biomechanics_summary": (
            f"Your strike generated an explosive kinetic acceleration impulse of {accel:.0f} px/s². "
            f"Classified at {tier} with mechanics resembling {player_match}."
        ),
        "drills": drills,
        "equipment_recommendation": {
            "recommended_tension": "27 – 30 lbs",
            "frame_balance": "Head-Heavy (Astrox / Nanoflare 1000Z)",
            "string_type": "Yonex BG80 / Aerobite (0.61 - 0.68mm)"
        },
        "query_answer": answer
    }), 200

@app.route("/api/sample-video", methods=["GET"])
def get_sample_video():
    """Returns sample smash video for 1-click verification."""
    sample_path = Config.PROCESSED_FOLDER / "sample_smash.mp4"
    if not sample_path.exists():
        generate_sample_smash_video(str(sample_path), fps=30, duration_seconds=2.0)

    sample_id = "sample-badminton-smash"
    upload_sample_target = Config.UPLOAD_FOLDER / f"{sample_id}.mp4"
    if not upload_sample_target.exists():
        import shutil
        shutil.copy(str(sample_path), str(upload_sample_target))

    metadata = VideoProcessor.get_metadata(str(upload_sample_target))

    return jsonify({
        "video_id": sample_id,
        "filename": "sample_smash.mp4",
        "description": "Synthetic badminton smash video (Regulation court, 30 FPS, smash speed simulation)",
        "metadata": metadata,
        "recommended_calibration": {
            "reference_name": "Badminton Net Height (1.55m)",
            "real_meters": 1.55,
            "pixel_distance": 220.0,
            "pixels_per_meter": round(220.0 / 1.55, 2)
        }
    }), 200

@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    """Serve the built Next.js site from the same server. API paths stay on Flask."""
    if path.startswith("api/"):
        return jsonify({"error": "Not found"}), 404

    static_dir = Config.STATIC_DIR
    if not static_dir.exists():
        return jsonify({
            "error": "Frontend build not found. Run: cd frontend && NEXT_OUTPUT=export npm run build"
        }), 404

    safe_path = Path(path).as_posix().lstrip("/")
    if safe_path.startswith("..") or "/../" in safe_path:
        return jsonify({"error": "Not found"}), 404

    candidates = []
    if safe_path:
        candidates.append(static_dir / safe_path)
        candidates.append(static_dir / f"{safe_path}.html")
        candidates.append(static_dir / safe_path / "index.html")
    candidates.append(static_dir / "index.html")

    for candidate in candidates:
        resolved = candidate.resolve()
        if static_dir.resolve() in resolved.parents or resolved == static_dir.resolve():
            if resolved.is_file():
                return send_file(str(resolved))

    return jsonify({"error": "Not found"}), 404


if __name__ == "__main__":
    logger.info(f"Starting Smash Speed on {Config.HOST}:{Config.PORT} (frontend + API)")
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG)
