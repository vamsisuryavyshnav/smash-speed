"use client";

import React, { useState } from "react";
import { X, Ruler, Check, HelpCircle } from "lucide-react";
import { CalibrationConfig } from "@/types/analysis";

interface CalibrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (config: CalibrationConfig) => void;
  currentConfig: CalibrationConfig;
}

export const CalibrationModal: React.FC<CalibrationModalProps> = ({
  isOpen,
  onClose,
  onApply,
  currentConfig,
}) => {
  const [selectedStandard, setSelectedStandard] = useState<string>("net_height");
  const [pixelDistance, setPixelDistance] = useState<number>(
    currentConfig.pixel_distance > 0 ? currentConfig.pixel_distance : 220
  );
  const [customRealMeters, setCustomRealMeters] = useState<number>(1.55);
  const [customPpm, setCustomPpm] = useState<number>(
    currentConfig.pixels_per_meter > 0 ? Math.round(currentConfig.pixels_per_meter) : 142
  );
  const [mode, setMode] = useState<"standard" | "direct_ppm">("standard");

  if (!isOpen) return null;

  const standards: Record<string, { label: string; meters: number; defaultPx: number; desc: string }> = {
    net_height: {
      label: "Badminton Net Height",
      meters: 1.55,
      defaultPx: 220,
      desc: "Top cord of the net to the court floor at the posts (1.55 m).",
    },
    court_width_doubles: {
      label: "Doubles Court Width",
      meters: 6.10,
      defaultPx: 750,
      desc: "Outer sideline to outer sideline on regulation doubles court (6.10 m).",
    },
    court_width_singles: {
      label: "Singles Court Width",
      meters: 5.18,
      defaultPx: 640,
      desc: "Inner sideline to inner sideline on singles court (5.18 m).",
    },
    court_length: {
      label: "Full Court Length",
      meters: 13.40,
      defaultPx: 1100,
      desc: "Full baseline to baseline court length (13.40 m).",
    },
    racket_length: {
      label: "Badminton Racket Length",
      meters: 0.68,
      defaultPx: 120,
      desc: "Standard maximum BWF regulation racket length (680 mm).",
    },
  };

  const handleApply = () => {
    if (mode === "direct_ppm") {
      onApply({
        is_calibrated: true,
        reference_name: `Direct Sensor Scale (${customPpm} px/m)`,
        real_meters: 1.0,
        pixel_distance: customPpm,
        pixels_per_meter: customPpm,
      });
    } else {
      const selected = standards[selectedStandard];
      const ppm = pixelDistance / selected.meters;
      onApply({
        is_calibrated: true,
        reference_name: `${selected.label} (${selected.meters}m)`,
        real_meters: selected.meters,
        pixel_distance: pixelDistance,
        pixels_per_meter: ppm,
      });
    }
    onClose();
  };

  const handleClearCalibration = () => {
    onApply({
      is_calibrated: false,
      reference_name: "Uncalibrated",
      real_meters: 0,
      pixel_distance: 0,
      pixels_per_meter: 0,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
      <div className="relative w-full max-w-lg liquid-glass-card bg-white/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 border border-white/80 shadow-elevation animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/90">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50/90 border border-brand-200/80 flex items-center justify-center text-slate-900 shadow-xs">
              <Ruler className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-editorial font-bold text-slate-900">
                Court Scale Calibration
              </h3>
              <p className="text-xs text-slate-500">
                Calibrate pixel coordinates to real-world metric velocity
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-brand-50/60 text-slate-500 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="flex rounded-2xl bg-brand-50/80 p-1 my-5 text-xs font-medium border border-brand-200/80">
          <button
            onClick={() => setMode("standard")}
            className={`flex-1 py-1.5 rounded-xl transition-all ${
              mode === "standard"
                ? "bg-white text-slate-900 font-bold shadow-subtle border border-white/90"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Regulation Court Preset
          </button>
          <button
            onClick={() => setMode("direct_ppm")}
            className={`flex-1 py-1.5 rounded-xl transition-all ${
              mode === "direct_ppm"
                ? "bg-white text-slate-900 font-bold shadow-subtle border border-white/90"
                : "text-slate-500 hover:text-slate-900"
            }`}
          >
            Direct Scale (Pixels/Meter)
          </button>
        </div>

        {/* Content based on mode */}
        {mode === "standard" ? (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-900 mb-2 uppercase tracking-wider font-mono">
                Select Reference Object
              </label>
              <div className="space-y-2">
                {Object.entries(standards).map(([key, item]) => (
                  <div
                    key={key}
                    onClick={() => {
                      setSelectedStandard(key);
                      setPixelDistance(item.defaultPx);
                    }}
                    className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-start justify-between ${
                      selectedStandard === key
                        ? "bg-brand-50/90 border-brand-600 text-slate-900 shadow-xs"
                        : "bg-brand-50/60 border-brand-200/80 hover:bg-brand-100/60 text-slate-500"
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900">
                        {item.label}{" "}
                        <span className="font-mono text-xs font-normal text-slate-500">
                          ({item.meters} m)
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
                    </div>
                    {selectedStandard === key && (
                      <span className="w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-900 mb-1 uppercase tracking-wider font-mono">
                Observed Reference Height/Width in Video (Pixels)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min="20"
                  max="4000"
                  value={pixelDistance}
                  onChange={(e) => setPixelDistance(Math.max(10, Number(e.target.value)))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-200/80 bg-white text-slate-900 font-mono text-sm focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                />
                <span className="text-xs font-mono text-slate-500 shrink-0">px</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1 font-mono">
                Calculated scale:{" "}
                <span className="font-bold text-slate-900">
                  {(pixelDistance / standards[selectedStandard].meters).toFixed(1)} px/m
                </span>
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-900 mb-1 uppercase tracking-wider font-mono">
                Direct Pixels-Per-Meter (PPM) Factor
              </label>
              <input
                type="number"
                min="10"
                max="5000"
                value={customPpm}
                onChange={(e) => setCustomPpm(Math.max(1, Number(e.target.value)))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-brand-200/80 bg-white text-slate-900 font-mono text-sm focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                For standard 1080p full-court broadcast cameras, PPM typically ranges from 70 to 180 px/m.
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-white/90">
          <button
            type="button"
            onClick={handleClearCalibration}
            className="text-xs font-medium text-slate-500 hover:text-slate-900 px-3 py-2 transition-colors"
          >
            Remove Calibration
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="liquid-glass-btn-secondary px-4 py-2 rounded-full text-slate-900 text-xs font-medium"
            >
              Cancel
            </button>
            {/* Vivid Green Action Button */}
            <button
              type="button"
              onClick={handleApply}
              className="liquid-glass-btn-orange px-5 py-2 rounded-full text-white text-xs font-semibold shadow-button-pop"
            >
              Save Calibration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
