"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Crosshair, Star, Info } from "lucide-react";
import { TrajectoryPoint, HitEstimation, SpeedAnalysis, KeyframePreview } from "@/types/analysis";

interface TrajectoryCanvasProps {
  trajectory: TrajectoryPoint[];
  hitEstimation: HitEstimation;
  speedAnalysis: SpeedAnalysis;
  keyframes: KeyframePreview[];
  videoThumbnail?: string | null;
}

export const TrajectoryCanvas: React.FC<TrajectoryCanvasProps> = ({
  trajectory,
  hitEstimation,
  speedAnalysis,
  keyframes,
  videoThumbnail,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(0.5); // 0.5x slow-motion default
  const [selectedKeyframe, setSelectedKeyframe] = useState<number | null>(null);

  const totalPoints = trajectory.length;
  const currentPoint = trajectory[currentIdx] || trajectory[0];

  // Animation playback loop
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && totalPoints > 1) {
      const intervalMs = Math.round((1000 / 30) / playbackSpeed);
      timer = setInterval(() => {
        setCurrentIdx((prev) => {
          if (prev >= totalPoints - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, intervalMs);
    }
    return () => clearInterval(timer);
  }, [isPlaying, playbackSpeed, totalPoints]);

  // Draw 2D trajectory on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || totalPoints === 0) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, w, h);

    // Sleek neutral white court floor background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, h);

    // Draw minimalist badminton court perspective lines in delicate warm cream/burnt-orange tint
    ctx.strokeStyle = "rgba(194, 65, 12, 0.12)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(40, 30, w - 80, h - 60);

    // Center Net Line
    ctx.strokeStyle = "rgba(194, 65, 12, 0.22)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(w / 2, 30);
    ctx.lineTo(w / 2, h - 30);
    ctx.stroke();
    ctx.setLineDash([]);

    // Compute bounding coordinate extents for auto-scaling to canvas
    const xs = trajectory.map((p) => p.x);
    const ys = trajectory.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const spanX = Math.max(100, maxX - minX);
    const spanY = Math.max(100, maxY - minY);

    const mapX = (x: number) => 60 + ((x - minX) / spanX) * (w - 120);
    const mapY = (y: number) => 50 + ((y - minY) / spanY) * (h - 100);

    // Draw full trajectory ghost trail
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    trajectory.forEach((p, i) => {
      const cx = mapX(p.x);
      const cy = mapY(p.y);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.stroke();

    // Draw active trajectory path up to currentIdx with emerald-to-white aerodynamic beam
    if (currentIdx > 0) {
      const activePts = trajectory.slice(0, currentIdx + 1);

      const grad = ctx.createLinearGradient(
        mapX(activePts[0].x),
        mapY(activePts[0].y),
        mapX(activePts[activePts.length - 1].x),
        mapY(activePts[activePts.length - 1].y)
      );
      grad.addColorStop(0, "rgba(194, 65, 12, 0.30)");
      grad.addColorStop(0.6, "rgba(234, 88, 12, 0.85)");
      grad.addColorStop(1, "#FFFFFF");

      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3.5;
      activePts.forEach((p, i) => {
        const cx = mapX(p.x);
        const cy = mapY(p.y);
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      });
      ctx.stroke();
    }

    // Mark Racket Hit Point
    if (hitEstimation.hit_detected && hitEstimation.hit_point) {
      const hx = mapX(hitEstimation.hit_point[0]);
      const hy = mapY(hitEstimation.hit_point[1]);

      // Halo
      ctx.fillStyle = "rgba(194, 65, 12, 0.35)";
      ctx.beginPath();
      ctx.arc(hx, hy, 14, 0, Math.PI * 2);
      ctx.fill();

      // Core point
      ctx.fillStyle = "#C2410C";
      ctx.beginPath();
      ctx.arc(hx, hy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Text label
      ctx.fillStyle = "#EA580C";
      ctx.font = "10px monospace";
      ctx.fillText(`HIT (${hitEstimation.hit_timestamp?.toFixed(2)}s)`, hx + 8, hy - 8);
    }

    // Current Shuttlecock Position Marker
    if (currentPoint) {
      const curX = mapX(currentPoint.x);
      const curY = mapY(currentPoint.y);

      // Radar pulse ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curX, curY, 9, 0, Math.PI * 2);
      ctx.stroke();

      // Core dot
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(curX, curY, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [currentIdx, trajectory, hitEstimation, totalPoints]);

  if (totalPoints === 0) {
    return (
      <div className="p-8 text-center text-[#737373] font-sans text-sm">
        No trajectory coordinates available.
      </div>
    );
  }

  // Calculate current speed at scrubber index
  const speedProfilePoint = speedAnalysis.speed_profile.find(
    (sp) => sp.frame_index === currentPoint?.frame_index
  );
  const currentSpeedDisplay =
    speedAnalysis.is_calibrated && speedProfilePoint?.speed_kmh != null
      ? `${speedProfilePoint.speed_kmh.toFixed(1)} km/h`
      : speedAnalysis.is_calibrated && speedAnalysis.pixels_per_meter && currentPoint?.speed_px_s != null
      ? `${((currentPoint.speed_px_s / speedAnalysis.pixels_per_meter) * 3.6).toFixed(1)} km/h`
      : `${currentPoint?.speed_px_s?.toFixed(0) || 0} px/s (Uncalibrated)`;

  return (
    <div className="space-y-4">
      {/* Visual Canvas Display */}
      <div className="relative rounded-2xl overflow-hidden liquid-glass-card border border-white/90 shadow-elevation">
        {selectedKeyframe !== null && keyframes[selectedKeyframe] ? (
          <div className="relative aspect-video w-full flex items-center justify-center bg-white/80 backdrop-blur-sm">
            <img
              src={keyframes[selectedKeyframe].image}
              alt="Annotated Trajectory Frame"
              className="w-full h-full object-contain"
            />
            <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-md border border-white/90 px-3 py-1.5 rounded-xl text-xs font-mono text-slate-900 flex items-center gap-2 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-brand-600" />
              Keyframe @ {keyframes[selectedKeyframe].timestamp}s
            </div>
            <button
              onClick={() => setSelectedKeyframe(null)}
              className="absolute top-4 right-4 bg-white/80 backdrop-blur-md hover:bg-white border border-white/90 text-slate-900 px-3 py-1.5 rounded-xl text-xs border transition-colors shadow-xs"
            >
              Back to Trajectory Map
            </button>
          </div>
        ) : (
          <div className="relative aspect-video w-full flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              className="w-full h-full object-contain"
            />

            {/* HUD Telemetry Overlay in Apple Glass */}
            <div className="absolute top-4 left-4 bg-white/80 backdrop-blur-lg border border-white/90 px-3.5 py-2.5 rounded-2xl text-slate-900 font-mono text-xs space-y-1 shadow-card">
              <div className="text-brand-700 uppercase text-[9px] tracking-widest font-bold">
                Live Flight Telemetry
              </div>
              <div className="text-slate-900 font-bold text-base font-editorial">
                {currentSpeedDisplay}
              </div>
              <div className="text-slate-500 text-[11px]">
                Frame {currentPoint.frame_index} • {currentPoint.timestamp.toFixed(3)}s
              </div>
            </div>
          </div>
        )}

        {/* Player Controls Bar in Liquid Glass */}
        <div className="p-4 bg-white/80 backdrop-blur-md border-t border-white/90 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-subtle">
          <div className="flex items-center gap-3">
            {/* Vivid Green Action Button for Play/Pause */}
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="liquid-glass-btn-orange w-9 h-9 rounded-full text-white flex items-center justify-center shrink-0 shadow-button-pop"
              aria-label={isPlaying ? "Pause playback" : "Start playback"}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 ml-0.5 fill-white" />}
            </button>

            <button
              onClick={() => {
                setIsPlaying(false);
                setCurrentIdx(0);
              }}
              className="p-2 rounded-xl text-slate-600 hover:text-brand-700 hover:bg-brand-50/60 transition-colors"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            {/* Slow motion toggles */}
            <div className="flex items-center bg-brand-50/60 rounded-xl p-0.5 text-xs font-mono text-brand-700 border border-brand-200/80">
              <button
                onClick={() => setPlaybackSpeed(0.25)}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  playbackSpeed === 0.25 ? "bg-brand-600 text-white font-bold" : "hover:text-brand-800"
                }`}
              >
                0.25x
              </button>
              <button
                onClick={() => setPlaybackSpeed(0.5)}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  playbackSpeed === 0.5 ? "bg-brand-600 text-white font-bold" : "hover:text-brand-800"
                }`}
              >
                0.5x
              </button>
              <button
                onClick={() => setPlaybackSpeed(1.0)}
                className={`px-2.5 py-1 rounded-lg transition-colors ${
                  playbackSpeed === 1.0 ? "bg-brand-600 text-white font-bold" : "hover:text-brand-800"
                }`}
              >
                1.0x
              </button>
            </div>
          </div>

          {/* Scrubber slider */}
          <div className="flex items-center gap-3 w-full sm:w-1/2">
            <span className="text-[11px] font-mono text-slate-500 shrink-0">
              {currentIdx + 1}/{totalPoints}
            </span>
            <input
              type="range"
              min={0}
              max={totalPoints - 1}
              value={currentIdx}
              onChange={(e) => {
                setIsPlaying(false);
                setCurrentIdx(Number(e.target.value));
              }}
              className="w-full accent-[#C2410C] cursor-pointer h-1.5 bg-slate-200/60 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Keyframe Snapshot Strip */}
      {keyframes.length > 0 && (
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-slate-500 mb-2 font-semibold">
            Annotated Video Frame Snapshots
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {keyframes.map((kf, i) => (
              <div
                key={i}
                onClick={() => setSelectedKeyframe(i)}
                className={`relative rounded-2xl overflow-hidden border cursor-pointer group transition-all aspect-video bg-white/80 backdrop-blur-sm ${
                  selectedKeyframe === i
                    ? "border-brand-500 ring-2 ring-brand-300"
                    : "border-white/80 hover:border-brand-400"
                }`}
              >
                <img
                  src={kf.image}
                  alt={`Keyframe ${kf.frame_index}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                <div className="absolute bottom-1.5 left-1.5 right-1.5 bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-xl text-[10px] font-mono text-slate-900 flex justify-between border border-white/90 shadow-xs">
                  <span>Frame {kf.frame_index}</span>
                  <span className="text-brand-700 font-semibold">{kf.timestamp}s</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
