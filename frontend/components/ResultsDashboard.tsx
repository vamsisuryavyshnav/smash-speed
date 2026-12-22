"use client";

import React from "react";
import {
  Gauge,
  Zap,
  Ruler,
  AlertTriangle,
  CheckCircle,
  RotateCcw,
  TrendingDown,
  Info,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { AnalysisResponse } from "@/types/analysis";
import { TrajectoryCanvas } from "./TrajectoryCanvas";

interface ResultsDashboardProps {
  analysis: AnalysisResponse;
  onOpenCalibration: () => void;
  onReset: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  analysis,
  onOpenCalibration,
  onReset,
}) => {
  const {
    speed_analysis: speed,
    hit_estimation: hit,
    detection_summary: detection,
    metadata,
    trajectory,
    keyframe_previews,
  } = analysis;

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-200">
      {/* 1. Top Banner / Calibration Status in Liquid Glass */}
      {!speed.is_calibrated ? (
        <div className="liquid-glass-card rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-slate-900 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0 text-amber-700 mt-0.5 shadow-xs">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900">
                Calibrated Speed Unavailable
              </div>
              <div className="text-xs text-slate-600 mt-0.5 max-w-xl">
                In adherence to scientific physics ethics, real-world velocity (km/h) is
                never invented from pixels alone. Set your court reference line to compute
                calibrated speed.
              </div>
            </div>
          </div>
          <button
            onClick={onOpenCalibration}
            className="liquid-glass-btn-orange inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-semibold shrink-0 shadow-button-pop"
          >
            <Ruler className="w-4 h-4 text-white" />
            Set Calibration
          </button>
        </div>
      ) : (
        <div className="liquid-glass-card rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-slate-900 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 shadow-xs">
              <CheckCircle className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <span className="font-semibold text-slate-900">
                Calibrated using {speed.calibration_method}
              </span>{" "}
              <span className="text-slate-500 font-mono">
                ({speed.pixels_per_meter?.toFixed(1)} px/m)
              </span>
            </div>
          </div>
          <button
            onClick={onOpenCalibration}
            className="liquid-glass-btn-secondary text-xs font-semibold text-slate-700 hover:text-slate-900 px-4 py-1.5 rounded-full shrink-0"
          >
            Adjust Scale
          </button>
        </div>
      )}

      {/* 2. Main KPI Stat Cards in Liquid Glass */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Peak Smash Speed */}
        <div className="liquid-glass-card rounded-3xl p-6 flex flex-col justify-between shadow-card hover:shadow-elevation transition-all">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider font-semibold text-brand-700">
                Peak Velocity
              </span>
              <Gauge className="w-4 h-4 text-brand-600" />
            </div>

            {speed.is_calibrated && speed.peak_speed_kmh != null ? (
              <div>
                <div className="text-4xl sm:text-5xl font-editorial font-bold text-slate-900 tracking-tight">
                  {speed.peak_speed_kmh.toFixed(1)}
                  <span className="text-sm font-sans font-normal text-slate-500 ml-1.5">
                    km/h
                  </span>
                </div>
                <div className="text-xs font-mono text-brand-700 mt-1.5 font-semibold">
                  ~ {speed.peak_speed_mph?.toFixed(1)} mph • ±
                  {speed.uncertainty_kmh?.toFixed(1)} km/h
                </div>
              </div>
            ) : (
              <div>
                <div className="text-3xl font-editorial font-bold text-slate-900">
                  {speed.peak_speed_px_s.toFixed(0)}
                  <span className="text-xs font-mono font-normal text-slate-500 ml-1">
                    px/s
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-medium mt-1">
                  Uncalibrated Pixel Speed
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500">
            Initial post-hit launch window
          </div>
        </div>

        {/* Card 2: Average Post-Hit Speed */}
        <div className="liquid-glass-card rounded-3xl p-6 flex flex-col justify-between shadow-card hover:shadow-elevation transition-all">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                Average Flight Speed
              </span>
              <TrendingDown className="w-4 h-4 text-brand-600" />
            </div>

            {speed.is_calibrated && speed.average_speed_kmh != null ? (
              <div>
                <div className="text-4xl sm:text-5xl font-editorial font-bold text-slate-900 tracking-tight">
                  {speed.average_speed_kmh.toFixed(1)}
                  <span className="text-sm font-sans font-normal text-slate-500 ml-1.5">
                    km/h
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-500 mt-1.5">
                  Across tracked smash trajectory
                </div>
              </div>
            ) : (
              <div>
                <div className="text-3xl font-editorial font-bold text-slate-900">
                  {speed.average_speed_px_s.toFixed(0)}
                  <span className="text-xs font-mono font-normal text-slate-500 ml-1">
                    px/s
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-1">Mean pixel rate</div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500">
            Shuttlecock aerodynamic velocity decay
          </div>
        </div>

        {/* Card 3: Racket Impact Timestamp */}
        <div className="liquid-glass-card rounded-3xl p-6 flex flex-col justify-between shadow-card hover:shadow-elevation transition-all">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                Racket Impact
              </span>
              <Zap className="w-4 h-4 text-brand-600" />
            </div>

            <div>
              <div className="text-4xl sm:text-5xl font-editorial font-bold text-slate-900 tracking-tight">
                {hit.hit_timestamp != null ? `${hit.hit_timestamp.toFixed(2)}s` : "--"}
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1.5">
                Frame #{hit.hit_frame_index ?? "N/A"} • {(hit.confidence * 100).toFixed(0)}%
                confidence
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500 truncate">
            {hit.detection_reason}
          </div>
        </div>

        {/* Card 4: Video & Tracking Stats */}
        <div className="liquid-glass-card rounded-3xl p-6 flex flex-col justify-between shadow-card hover:shadow-elevation transition-all">
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-3">
              <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                Video Telemetry
              </span>
              <Info className="w-4 h-4 text-brand-600" />
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-editorial font-bold text-slate-900 tracking-tight">
                {metadata.fps}{" "}
                <span className="text-sm font-sans font-normal text-slate-500">FPS</span>
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1.5">
                {metadata.width}x{metadata.height} • {trajectory.length} trajectory points
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500">
            Engine: {detection.method_used === "roboflow" ? "Roboflow Universe" : "CV Contrast Motion"}
          </div>
        </div>
      </div>

      {/* 3. Interactive Trajectory Visualizer (Main Output) */}
      <div className="liquid-glass-card rounded-3xl p-6 sm:p-8 shadow-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-editorial font-bold text-slate-900">
              Interactive Ballistic Trajectory
            </h3>
            <p className="text-xs text-slate-600 font-sans mt-1">
              Sub-pixel coordinates, string contact impulse detection, and slow-motion frame replay.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-brand-50 text-brand-800 border border-brand-200/80 shadow-xs self-start sm:self-auto">
            <span className="w-2 h-2 rounded-full bg-brand-600" />
            {trajectory.length} Points Tracked
          </div>
        </div>

        <TrajectoryCanvas
          trajectory={trajectory}
          hitEstimation={hit}
          speedAnalysis={speed}
          keyframes={keyframe_previews}
          videoThumbnail={null}
        />
      </div>

      {/* 4. Deceleration Profile & Model Verification in Single Readable Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Deceleration Profile Curve */}
        <div className="lg:col-span-7 liquid-glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-card">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-editorial font-bold text-slate-900">
                Velocity Deceleration Profile
              </h4>
              <Activity className="w-4 h-4 text-brand-600" />
            </div>
            <p className="text-xs text-slate-600 mb-6 font-sans leading-relaxed">
              Feathered badminton shuttlecocks experience high deceleration due to skirt geometry (~0.65).
              Maximum velocity is achieved immediately upon string departure, followed by sharp exponential decay.
            </p>

            {/* SVG Velocity Profile Line Chart in Burnt Orange & Clean Glass */}
            <div className="w-full h-56 bg-white/60 rounded-2xl p-4 border border-white/80 flex items-center justify-center">
              {speed.speed_profile.length > 2 ? (
                <div className="w-full h-full relative">
                  <svg viewBox="0 0 800 200" className="w-full h-full overflow-visible">
                    {/* Grid Lines */}
                    <line x1="50" y1="20" x2="780" y2="20" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="50" y1="90" x2="780" y2="90" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="50" y1="160" x2="780" y2="160" stroke="#CBD5E1" strokeWidth="1" />

                    {/* Y Axis Labels */}
                    <text x="10" y="25" fill="#64748B" fontSize="10" fontFamily="monospace">
                      {speed.is_calibrated ? "Peak" : "Max px"}
                    </text>
                    <text x="10" y="165" fill="#64748B" fontSize="10" fontFamily="monospace">
                      0
                    </text>

                    {/* Data Line */}
                    {(() => {
                      const pts = speed.speed_profile;
                      const maxVal = Math.max(
                        ...pts.map((p) =>
                          speed.is_calibrated && p.speed_kmh != null
                            ? p.speed_kmh
                            : p.speed_px_s
                        ),
                        1
                      );

                      const coords = pts.map((p, i) => {
                        const val =
                          speed.is_calibrated && p.speed_kmh != null
                            ? p.speed_kmh
                            : p.speed_px_s;
                        const x = 50 + (i / (pts.length - 1)) * 730;
                        const y = 160 - (val / maxVal) * 140;
                        return { x, y, val };
                      });

                      const pathD = coords.reduce(
                        (acc, c, idx) => (idx === 0 ? `M ${c.x} ${c.y}` : `${acc} L ${c.x} ${c.y}`),
                        ""
                      );

                      const areaD = `${pathD} L ${coords[coords.length - 1].x} 160 L ${coords[0].x} 160 Z`;

                      return (
                        <>
                          <defs>
                            <linearGradient id="speedAreaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#EA580C" stopOpacity="0.25" />
                              <stop offset="100%" stopColor="#EA580C" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          <path d={areaD} fill="url(#speedAreaGrad)" />
                          <path
                            d={pathD}
                            fill="none"
                            stroke="#C2410C"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                          {coords.map((c, idx) => (
                            <circle
                              key={idx}
                              cx={c.x}
                              cy={c.y}
                              r={idx === 0 ? 5 : 3}
                              fill={idx === 0 ? "#C2410C" : "#FFFFFF"}
                              stroke="#C2410C"
                              strokeWidth="2"
                            />
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                </div>
              ) : (
                <div className="text-xs font-mono text-slate-500">
                  Trajectory velocity curve data in progress...
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500 flex items-center justify-between">
            <span>High-speed optical shutter rate</span>
            <span>Drag coefficient ~0.65</span>
          </div>
        </div>

        {/* Right Column (5 cols): Model Verification & Calibration Info */}
        <div className="lg:col-span-5 liquid-glass-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-card">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-lg font-editorial font-bold text-slate-900">
                Model Verification & Calibration
              </h4>
              <ShieldCheck className="w-4 h-4 text-brand-600" />
            </div>
            <p className="text-xs text-slate-600 mb-6 font-sans leading-relaxed">
              Every velocity number is grounded in calibrated physical court dimensions and certified model telemetry.
            </p>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3.5 rounded-2xl bg-brand-50/70 border border-brand-200/70">
                <div className="text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                  Court Calibration Scale
                </div>
                <div className="text-brand-900 font-bold mt-1 text-sm">
                  {speed.is_calibrated
                    ? `${speed.pixels_per_meter?.toFixed(1)} px/meter`
                    : "Uncalibrated"}
                </div>
                <div className="text-slate-600 text-[11px] mt-0.5">
                  Reference: {speed.calibration_method || "None"}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                  Detection Engine Mode
                </div>
                <div className="text-slate-900 font-bold mt-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-600" />
                  {detection.model_info.active_mode}
                </div>
                <div className="text-slate-500 text-[11px] mt-0.5 truncate">
                  Model: {detection.model_info.model_id}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500">
            Certified Physical Ballistics Engine
          </div>
        </div>
      </div>

      {/* 5. Bottom Actions Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200/80">
        <button
          onClick={onReset}
          className="liquid-glass-btn-secondary inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold text-slate-700 hover:text-slate-900 shadow-sm hover:shadow transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
          Analyze Another Video
        </button>

        <span className="text-xs font-mono text-slate-500">
          Smash Speed • Sub-pixel Computer Vision
        </span>
      </div>
    </div>
  );
};
