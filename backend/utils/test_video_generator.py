import cv2
import numpy as np
import math
from pathlib import Path

def generate_sample_smash_video(output_path: str, fps: int = 30, duration_seconds: float = 2.0) -> str:
    """
    Generates a realistic synthetic badminton smash video for automated testing
    and instant UI demonstration.
    - Width: 1280, Height: 720
    - Court layout with regulation lines and net
    - Shuttlecock trajectory: lift -> peak/hit -> explosive downward smash
    """
    width, height = 1280, 720
    total_frames = int(fps * duration_seconds)

    # Output directory
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))

    # Physics simulation parameters
    # Hit occurs at frame 22 (approx 0.73s)
    hit_frame = 22
    hit_x, hit_y = 280, 180

    for f in range(total_frames):
        # 1. Draw Court Background (Forest Green Badminton Court)
        frame = np.full((height, width, 3), (35, 45, 38), dtype=np.uint8)

        # Main Court Rectangle
        cv2.rectangle(frame, (100, 120), (1180, 660), (45, 85, 65), -1)

        # Regulation White Lines
        cv2.rectangle(frame, (100, 120), (1180, 660), (220, 225, 220), 3) # Boundary
        cv2.line(frame, (640, 120), (640, 660), (220, 225, 220), 2)       # Center Net Line
        cv2.line(frame, (420, 120), (420, 660), (200, 205, 200), 2)       # Service Line Left
        cv2.line(frame, (860, 120), (860, 660), (200, 205, 200), 2)       # Service Line Right

        # Net representation at center
        cv2.line(frame, (640, 100), (640, 680), (180, 180, 180), 4)
        for ny in range(120, 660, 25):
            cv2.line(frame, (636, ny), (644, ny), (120, 120, 120), 1)

        # 2. Compute Shuttlecock Position
        if f <= hit_frame:
            # Floating up towards the apex / hit point
            progress = f / hit_frame
            sx = 140 + progress * (hit_x - 140)
            sy = 450 - math.sin(progress * math.pi * 0.5) * (450 - hit_y)
            angle = -35.0 + progress * 20.0
        else:
            # Downward smash at high velocity with aerodynamic drag
            post_f = f - hit_frame
            total_post = total_frames - hit_frame
            # Aerodynamic drag deceleration model: v(t) = v0 / (1 + k*t)
            t_norm = post_f / 30.0 # seconds post hit
            # Initial smash launch velocity: fast downward projectile
            vx0 = 3400.0  # px/s
            vy0 = 1800.0  # px/s
            drag = 0.55

            dist_x = (vx0 / drag) * math.log(1 + drag * t_norm)
            dist_y = (vy0 / drag) * math.log(1 + drag * t_norm)

            sx = hit_x + dist_x
            sy = hit_y + dist_y
            angle = 32.0 # downward tilt

        # Stop if shuttle hits court floor
        if sy > 650:
            sy = 650
            sx = min(1180, sx)

        # 3. Draw Shuttlecock (White cone with cork tip)
        scx, scy = int(sx), int(sy)

        # Draw motion blur trail during high speed smash
        if f > hit_frame and sy < 640:
            blur_len = min(35, int(15 + (f - hit_frame) * 2))
            bx = int(scx - math.cos(math.radians(angle)) * blur_len)
            by = int(scy - math.sin(math.radians(angle)) * blur_len)
            cv2.line(frame, (bx, by), (scx, scy), (180, 200, 190), 3, lineType=cv2.LINE_AA)

        # Shuttlecock Feathers (bright white conical shape)
        cv2.circle(frame, (scx, scy), 7, (245, 250, 250), -1, lineType=cv2.LINE_AA)
        # Cork head (slightly off-white/leather)
        tip_x = int(scx + math.cos(math.radians(angle)) * 5)
        tip_y = int(scy + math.sin(math.radians(angle)) * 5)
        cv2.circle(frame, (tip_x, tip_y), 4, (210, 220, 230), -1, lineType=cv2.LINE_AA)

        out.write(frame)

    out.release()
    return output_path

if __name__ == "__main__":
    generate_sample_smash_video("sample_smash.mp4")
