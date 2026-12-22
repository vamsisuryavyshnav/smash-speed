# Smash Speed

> *"Every smash has a number."*

**Smash Speed** is a badminton smash-speed analysis web application. It combines deep learning computer vision, trajectory tracking, impulse-based racket-hit estimation, and verifiable real-world court calibration to calculate badminton shuttlecock velocity with millisecond precision.

---

## Architecture Overview

```
Smash speed-3/
├── frontend/                   # Next.js 14 Web Application
│   ├── app/                    # App Router (layout, page, styles)
│   ├── components/             # Reusable UI & Visualization Components
│   │   ├── Navbar.tsx          # Minimal sports-tech navigation & CV status
│   │   ├── Hero.tsx            # Editorial hero headline & athlete visual
│   │   ├── ShuttlecockScrollAnimation.tsx # Scroll-linked BWF flight sequence
│   │   ├── Technology.tsx      # Deep dive into detection & physics engine
│   │   ├── HowItWorks.tsx      # 5-step analysis pipeline
│   │   ├── Analyzer.tsx        # Drag-and-drop video upload & processing
│   │   ├── TrajectoryCanvas.tsx# Interactive scrubber & trajectory overlay
│   │   ├── ResultsDashboard.tsx# Peak velocity, telemetry & deceleration profile
│   │   ├── CalibrationModal.tsx# Regulation BWF reference calibration
│   │   └── Footer.tsx          # Minimal footer ("Created by Vyshnav")
│   ├── public/                 # Optimized SVGs, assets & sample smash video
│   └── types/                  # Strict TypeScript interfaces
└── backend/                    # Python Flask Computer Vision Engine
    ├── app.py                  # REST API endpoints (CORS enabled)
    ├── config.py               # Environment configuration & court standards
    ├── services/
    │   ├── video_processor.py  # Video decoding & metadata extraction
    │   ├── detector.py         # Roboflow Universe model + CV fallback
    │   ├── tracker.py          # Kalman smoothing & occlusion bridging
    │   ├── hit_estimator.py    # Impulse spike & swing inflection detection
    │   └── speed_calculator.py # Real-world PPM physical scale calculation
    ├── utils/
    │   ├── visualizer.py       # HUD & trajectory frame rendering
    │   └── test_video_generator.py # Synthetic regulation smash video generator
    └── tests/
        ├── test_pipeline.py    # Automated unit & integration tests
        └── test_inprocess_e2e.py# End-to-end verification suite
```

---

## Core Capabilities

### 1. Shuttlecock Detection (Roboflow + CV Fallback)
- **Roboflow Universe Model**: Configured for `badminton-shuttlecock-dv7zr-63ecq/1` object detection.
- **Autonomous CV Fallback**: If an API key is not yet supplied or the cloud endpoint is unreachable, an OpenCV 3-frame temporal luminance differencing filter automatically tracks the white conical shuttlecock with zero setup required.

### 2. Physical Object Tracking
- Filters out sudden erratic jumps (false positives).
- Bridges temporary occlusions for 1–4 frames through ballistic prediction.
- Trajectory smoothing via moving polynomials to eliminate camera sensor pixel quantization jitter.

### 3. Racket-Hit Moment Estimation
- Analyzes temporal acceleration profiles: isolates the acute impulse spike ($\frac{dv}{dt} > 1500 \text{ px/s}^2$).
- Direction vector analysis: detects directional deflection angle ($\Delta\theta$) right as the shuttlecock transitions from the lift apex into the downward smash angle.
- Identifies contact timestamp with sub-30ms uncertainty.

### 4. Zero-Fabrication Speed Calculation
- **Physical Scale Calibration**: Converts pixel displacement into meters per second ($v = \frac{v_{px}}{PPM}$) and kilometers per hour ($v_{km/h} = v \times 3.6$).
- **Strict Sports Science Ethics**: If court calibration is not provided, the application **never invents or guesses a speed**. It displays `UNAVAILABLE_NEEDS_CALIBRATION` with raw pixel displacement until a reference (such as the 1.55m Net or 6.10m Court Width) is calibrated.

### 5. Scroll-Linked Shuttlecock Experience
- Smoothly animated via Framer Motion and Lenis smooth scrolling.
- Stationary hero composition $\to$ launches smoothly towards the right $\to$ exits viewport $\to$ re-enters from the right traveling left $\to$ BWF-inspired colors emerge from behind feathers $\to$ chromatic wave expands outward and reveals the Technology section.
- Fully reversible when scrolling upwards and includes `prefers-reduced-motion` accessibility support.

---

## Getting Started

### Prerequisites
- **Node.js** v18+ (tested on v24.20)
- **Python** 3.10+ (tested on Python 3.13)

### Backend Setup

```bash
cd backend

# 1. Install dependencies
pip install -r requirements.txt

# 2. Configure environment (optional: add your Roboflow API Key)
# Copy .env from .env.example
# Edit backend/.env if you have a Roboflow API key

# 3. Run automated tests
python -m unittest tests/test_pipeline.py

# 4. Start Flask backend server (runs on port 5000)
python app.py
```

### Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Build production assets
npm run build

# 3. Start Next.js frontend (runs on port 3000)
npm start
# Or for local development with hot reload:
npm run dev
```

Visit **http://localhost:3000** in your web browser.

---

## 1-Click Verification (No Video File Needed!)
Click **"Try Regulation Smash Sample →"** inside the Analyzer section. Smash Speed will automatically load a verified regulation court badminton smash video, run the detection, tracking, hit estimation, and calibration pipeline, and render the complete interactive trajectory dashboard in real time!

---

## Environment Variables Reference

| Variable | Default | Purpose |
| :--- | :--- | :--- |
| `FLASK_PORT` | `5000` | Port for Flask REST API |
| `FLASK_HOST` | `0.0.0.0` | Host binding for backend |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000` | Frontend backend endpoint |
| `ROBOFLOW_API_KEY` | `""` | Optional Roboflow Universe API Key |
| `ROBOFLOW_MODEL_ID` | `badminton-shuttlecock-dv7zr-63ecq/1` | Pre-trained Roboflow model ID |
| `ENABLE_CV_FALLBACK` | `True` | Robust OpenCV contrast fallback mode |
| `MAX_CONTENT_LENGTH_MB` | `100` | Maximum video upload size in Megabytes |

---

## Author & Attribution
- **Application**: Smash Speed
- **Headline**: *"Every smash has a number."*
- **Author**: Created by **Vyshnav**
