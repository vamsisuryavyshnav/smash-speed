import requests
import json
import sys

def run_e2e_live_tests():
    backend_url = "http://127.0.0.1:5000"
    frontend_url = "http://localhost:3000"

    print("=== LIVE END-TO-END SYSTEM TEST ===")

    # 1. Test Backend Health
    print("\n1. Testing Backend Health (/api/health)...")
    res = requests.get(f"{backend_url}/api/health", timeout=5)
    assert res.status_code == 200, f"Backend health failed: {res.status_code}"
    health_data = res.json()
    print(f"   Status: {health_data['status']}")
    print(f"   Model ID: {health_data['model_engine']['model_id']}")
    print(f"   Active Mode: {health_data['model_engine']['active_mode']}")

    # 2. Test Sample Video Endpoint
    print("\n2. Testing Sample Video Endpoint (/api/sample-video)...")
    res = requests.get(f"{backend_url}/api/sample-video", timeout=5)
    assert res.status_code == 200, f"Sample video endpoint failed: {res.status_code}"
    sample_data = res.json()
    video_id = sample_data["video_id"]
    print(f"   Video ID: {video_id}")
    print(f"   Resolution: {sample_data['metadata']['width']}x{sample_data['metadata']['height']}")
    print(f"   FPS: {sample_data['metadata']['fps']}")

    # 3. Test Full Analysis Pipeline
    print("\n3. Testing Full Analysis Pipeline (/api/analyze)...")
    payload = {
        "video_id": video_id,
        "calibration": {
            "is_calibrated": True,
            "reference_name": "Badminton Net Height (1.55m)",
            "real_meters": 1.55,
            "pixel_distance": 220.0,
            "pixels_per_meter": round(220.0 / 1.55, 2)
        }
    }
    res = requests.post(f"{backend_url}/api/analyze", json=payload, timeout=20)
    assert res.status_code == 200, f"Analysis failed: {res.status_code} - {res.text}"
    analysis = res.json()
    assert analysis["success"] is True
    print(f"   Total frames analyzed: {analysis['detection_summary']['total_frames_analyzed']}")
    print(f"   Trajectory points tracked: {len(analysis['trajectory'])}")
    print(f"   Hit detected: {analysis['hit_estimation']['hit_detected']} (at {analysis['hit_estimation']['hit_timestamp']}s)")
    print(f"   Peak Speed (km/h): {analysis['speed_analysis']['peak_speed_kmh']} km/h")
    print(f"   Average Speed (km/h): {analysis['speed_analysis']['average_speed_kmh']} km/h")
    print(f"   Annotated keyframe previews: {len(analysis['keyframe_previews'])}")

    # 4. Test Recalibration
    print("\n4. Testing Recalibration Endpoint (/api/calibrate)...")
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
    res = requests.post(f"{backend_url}/api/calibrate", json=recal_payload, timeout=5)
    assert res.status_code == 200
    recal_data = res.json()
    print(f"   Recalibrated Peak Speed: {recal_data['speed_analysis']['peak_speed_kmh']} km/h")

    # 5. Test Frontend Server Response
    print("\n5. Testing Next.js Frontend Server (http://localhost:3000)...")
    res = requests.get(frontend_url, timeout=5)
    assert res.status_code == 200, f"Frontend server returned {res.status_code}"
    assert "Every smash" in res.text or "smashspeed" in res.text
    print("   Frontend HTML rendered successfully! Title & headline verified.")

    print("\n>>> ALL LIVE INTEGRATION TESTS PASSED PERFECTLY! <<<")

if __name__ == "__main__":
    run_e2e_live_tests()
