import os
from pathlib import Path
from dotenv import load_dotenv

# Base Directory
BASE_DIR = Path(__file__).resolve().parent

# Load .env file (optional in production; Render uses dashboard env vars)
load_dotenv(BASE_DIR / ".env")

class Config:
    # Server
    # FLASK_PORT (local .env) wins over PORT (set by Render)
    PORT = int(os.getenv("FLASK_PORT") or os.getenv("PORT") or 5000)
    HOST = os.getenv("FLASK_HOST", "0.0.0.0")
    DEBUG = os.getenv("FLASK_DEBUG", "False").lower() in ("true", "1", "yes")

    # Storage
    # DATA_DIR lets Render mount a persistent disk, e.g. DATA_DIR=/var/data
    DATA_DIR = Path(os.getenv("DATA_DIR", str(BASE_DIR)))
    UPLOAD_FOLDER = DATA_DIR / "uploads"
    PROCESSED_FOLDER = DATA_DIR / "processed"
    MAX_CONTENT_LENGTH = int(os.getenv("MAX_CONTENT_LENGTH_MB", 100)) * 1024 * 1024
    ALLOWED_EXTENSIONS = {"mp4", "mov", "m4v", "avi", "webm"}

    # Built frontend site served by this same server (next build with NEXT_OUTPUT=export)
    STATIC_DIR = Path(os.getenv("STATIC_DIR", str(BASE_DIR.parent / "frontend" / "out")))

    # CORS: comma-separated list of allowed frontend origins, or "*" for any
    CORS_ORIGINS = [
        o.strip() for o in os.getenv("CORS_ORIGINS", "*").split(",") if o.strip()
    ] or ["*"]

    # Roboflow Model Configuration
    # Verified Universe Model: "badminton-shuttlecock-dv7zr-63ecq/1"
    ROBOFLOW_API_KEY = os.getenv("ROBOFLOW_API_KEY", "").strip()
    ROBOFLOW_MODEL_ID = os.getenv("ROBOFLOW_MODEL_ID", "badminton-shuttlecock-dv7zr-63ecq/1").strip()
    ROBOFLOW_API_URL = os.getenv("ROBOFLOW_API_URL", "https://serverless.roboflow.com").strip()
    ENABLE_CV_FALLBACK = os.getenv("ENABLE_CV_FALLBACK", "True").lower() in ("true", "1", "yes")

    # Badminton Court Reference Standards (in meters)
    BADMINTON_STANDARDS = {
        "net_height": 1.55,          # Net height at edges (1.524m at center)
        "court_width_doubles": 6.10, # 6.10 m
        "court_width_singles": 5.18, # 5.18 m
        "court_length": 13.40,       # 13.40 m
        "service_court_length": 3.96,# Short service line to doubles long service line
        "racket_length": 0.68,       # Maximum standard racket length (680 mm)
    }

# Ensure directories exist
Config.UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
Config.PROCESSED_FOLDER.mkdir(parents=True, exist_ok=True)
