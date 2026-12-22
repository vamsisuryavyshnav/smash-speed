"use client";

import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileVideo,
  Play,
  Ruler,
  AlertCircle,
  Loader2,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Zap,
} from "lucide-react";
import { AnalysisResponse, CalibrationConfig } from "@/types/analysis";
import { CalibrationModal } from "./CalibrationModal";
import { ResultsDashboard } from "./ResultsDashboard";

export const Analyzer: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [videoId, setVideoId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStep, setAnalysisStep] = useState<string>("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isCalibrationOpen, setIsCalibrationOpen] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const [backendError, setBackendError] = useState<string | null>(null);

  // Default calibration state: Badminton Net Height 1.55m
  const [calibrationConfig, setCalibrationConfig] = useState<CalibrationConfig>({
    is_calibrated: true,
    reference_name: "Badminton Net Height (1.55m)",
    real_meters: 1.55,
    pixel_distance: 220,
    pixels_per_meter: 220 / 1.55,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

  // Proactive backend health check
  const checkBackendHealth = async () => {
    try {
      setBackendStatus("checking");
      setBackendError(null);
      const res = await fetch(`${apiUrl}/api/health`);
      if (!res.ok) throw new Error(`Backend server returned HTTP ${res.status}`);
      const data = await res.json();
      if (data.status === "online") {
        setBackendStatus("online");
      } else {
        setBackendStatus("offline");
        setBackendError("Backend service reported non-online status.");
      }
    } catch (err: any) {
      setBackendStatus("offline");
      setBackendError(
        "Analysis backend engine is offline or unreachable at /api/health (Python Flask server on port 5000)."
      );
    }
  };

  React.useEffect(() => {
    checkBackendHealth();
  }, []);

  const handleFileSelect = (selectedFile: File) => {
    setErrorMessage(null);
    setAnalysisResult(null);

    const validExtensions = ["mp4", "mov", "m4v", "avi", "webm"];
    const ext = selectedFile.name.split(".").pop()?.toLowerCase() || "";

    if (!validExtensions.includes(ext)) {
      setErrorMessage(`Unsupported format .${ext}. Please upload MP4, MOV, or M4V.`);
      return;
    }

    if (selectedFile.size > 100 * 1024 * 1024) {
      setErrorMessage("File exceeds the 100MB limit.");
      return;
    }

    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setVideoPreviewUrl(url);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  // 1-Click Sample Video Test
  const handleUseSampleVideo = async () => {
    setErrorMessage(null);
    setIsUploading(true);
    setAnalysisStep("Fetching regulation badminton smash sample...");

    try {
      const res = await fetch(`${apiUrl}/api/sample-video`);
      if (!res.ok) throw new Error("Could not load sample video from backend.");
      const sampleData = await res.json();

      setVideoId(sampleData.video_id);
      setVideoPreviewUrl("/sample-badminton-smash.mp4");
      setFile(null);
      setIsUploading(false);

      // Trigger analysis immediately
      runAnalysis(sampleData.video_id);
    } catch (err: any) {
      setIsUploading(false);
      setErrorMessage(err.message || "Failed to load sample video.");
    }
  };

  const uploadFile = async (): Promise<string | null> => {
    if (!file) return videoId;

    const formData = new FormData();
    formData.append("video", file);

    const res = await fetch(`${apiUrl}/api/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Failed to upload video to backend.");
    }

    const data = await res.json();
    setVideoId(data.video_id);
    return data.video_id;
  };

  const runAnalysis = async (overrideVideoId?: string) => {
    setErrorMessage(null);
    setIsAnalyzing(true);

    try {
      let currentId = overrideVideoId || videoId;

      if (!currentId && file) {
        setAnalysisStep("Uploading video to analysis pipeline...");
        currentId = await uploadFile();
      }

      if (!currentId) {
        throw new Error("No video available for analysis.");
      }

      setAnalysisStep("Executing sub-pixel shuttlecock tracking & trajectory estimation...");

      const payload = {
        video_id: currentId,
        calibration: {
          is_calibrated: calibrationConfig.is_calibrated,
          reference_name: calibrationConfig.reference_name,
          real_meters: calibrationConfig.real_meters,
          pixel_distance: calibrationConfig.pixel_distance,
          pixels_per_meter: calibrationConfig.pixels_per_meter,
        },
      };

      const res = await fetch(`${apiUrl}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Analysis pipeline failed on server.");
      }

      const data: AnalysisResponse = await res.json();
      setAnalysisResult(data);
      setIsAnalyzing(false);
      setAnalysisStep("");
    } catch (err: any) {
      setIsAnalyzing(false);
      setAnalysisStep("");
      setErrorMessage(err.message || "An unexpected error occurred during analysis.");
    }
  };

  const handleApplyCalibration = async (newConfig: CalibrationConfig) => {
    setCalibrationConfig(newConfig);

    // If analysis result already exists, trigger recalibration
    if (analysisResult && analysisResult.video_id) {
      try {
        const res = await fetch(`${apiUrl}/api/recalibrate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            video_id: analysisResult.video_id,
            calibration: {
              is_calibrated: newConfig.is_calibrated,
              reference_name: newConfig.reference_name,
              real_meters: newConfig.real_meters,
              pixel_distance: newConfig.pixel_distance,
              pixels_per_meter: newConfig.pixels_per_meter,
            },
          }),
        });
        if (res.ok) {
          const recalibrated = await res.json();
          setAnalysisResult({
            ...analysisResult,
            speed_analysis: recalibrated.speed_analysis,
          });
        }
      } catch (e) {
        console.warn("Could not recalibrate on server:", e);
      }
    }
  };

  const handleReset = () => {
    setFile(null);
    setVideoPreviewUrl(null);
    setVideoId(null);
    setAnalysisResult(null);
    setErrorMessage(null);
  };

  return (
    <section id="analyzer" className="relative z-20 pt-12 sm:pt-16 pb-16 sm:pb-20 bg-transparent scroll-mt-28">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-5xl font-editorial font-bold text-slate-900 tracking-tight">
            Analyze your smash velocity.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-sans mt-3 max-w-md">
            Drop your badminton smash video below or test immediately with our verified regulation court sample.
          </p>

          {/* Backend Connection Status Badge */}
          <div className="mt-4 flex items-center gap-2">
            {backendStatus === "online" && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Backend Engine Connected (v1.2.0)
              </span>
            )}
            {backendStatus === "offline" && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs bg-rose-50 text-rose-800 border border-rose-200 shadow-xs">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                <span>Backend offline (Python server on port 5000 unreachable)</span>
                <button
                  onClick={checkBackendHealth}
                  className="font-bold underline hover:text-rose-950 flex items-center gap-1 ml-1"
                >
                  <RefreshCw className="w-3 h-3" />
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Results Dashboard or Upload Card */}
        {analysisResult ? (
          <ResultsDashboard
            analysis={analysisResult}
            onOpenCalibration={() => setIsCalibrationOpen(true)}
            onReset={handleReset}
          />
        ) : (
          <div className="max-w-3xl mx-auto liquid-glass-card rounded-3xl p-6 sm:p-10 shadow-elevation">
            {/* Calibration Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-brand-50/70 border border-brand-200/80 mb-6 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="liquid-glass-icon-tile w-9 h-9 rounded-xl flex items-center justify-center text-brand-700 shadow-xs">
                  <Ruler className="w-4 h-4 stroke-[2.2]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Scale Calibration:{" "}
                    <span className="font-mono text-brand-800 font-bold">
                      {calibrationConfig.is_calibrated
                        ? calibrationConfig.reference_name
                        : "Uncalibrated (Requires Reference)"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 font-medium">
                    {calibrationConfig.is_calibrated
                      ? `${calibrationConfig.pixels_per_meter.toFixed(1)} px/m scale factor`
                      : "Speeds will be tracked in raw px/s displacement only."}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsCalibrationOpen(true)}
                className="text-xs font-bold text-brand-700 hover:text-brand-800 hover:underline px-3 py-1.5 rounded-lg hover:bg-brand-100/60 transition-colors shrink-0"
              >
                Change Reference
              </button>
            </div>

            {/* Video Dropzone - Clean single-panel glass surface */}
            {!videoPreviewUrl ? (
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-10 sm:p-12 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
                  isDragOver
                    ? "border-brand-500 bg-brand-50/50"
                    : "border-brand-200/80 hover:border-brand-500 hover:bg-brand-50/20"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/quicktime,video/x-m4v,video/*"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  className="hidden"
                />

                <div className="liquid-glass-icon-tile w-16 h-16 rounded-3xl flex items-center justify-center text-brand-700 mb-4 shadow-sm">
                  <UploadCloud className="w-8 h-8 stroke-[2.2]" />
                </div>

                <h3 className="text-lg font-editorial font-bold text-slate-900 mb-1">
                  Upload badminton smash video
                </h3>
                <p className="text-xs text-slate-500 mb-6 max-w-sm">
                  Drag and drop your video here, or browse files. Supports MP4, MOV, and M4V up to 100MB.
                </p>

                <div className="liquid-glass-btn-orange inline-flex items-center gap-2 text-white px-6 py-2.5 rounded-full text-xs font-semibold shadow-button-pop transition-all">
                  <FileVideo className="w-4 h-4 text-white" />
                  Select Video File
                </div>
              </div>
            ) : (
              /* Video Preview Box */
              <div className="space-y-4">
                <div className="relative rounded-2xl overflow-hidden bg-black/90 aspect-video border border-white/80 shadow-md flex items-center justify-center">
                  <video
                    src={videoPreviewUrl}
                    controls
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 px-1">
                  <span className="font-mono truncate max-w-xs font-semibold">
                    {file ? file.name : "sample_badminton_smash.mp4"}
                  </span>
                  <button
                    onClick={() => {
                      setFile(null);
                      setVideoPreviewUrl(null);
                      setVideoId(null);
                    }}
                    className="text-slate-500 hover:text-slate-900 underline underline-offset-2"
                  >
                    Change video
                  </button>
                </div>
              </div>
            )}

            {/* 1-Click Sample Video Callout with Vivid Green Action */}
            {!videoPreviewUrl && (
              <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 p-4 rounded-2xl bg-brand-50/60 border border-brand-200/70 text-xs">
                <div className="flex items-center gap-2.5 text-brand-900 font-medium">
                  <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>Don&apos;t have a video handy?</span>
                </div>
                <button
                  type="button"
                  onClick={handleUseSampleVideo}
                  disabled={isUploading || isAnalyzing}
                  className="font-bold text-brand-700 hover:text-brand-800 underline underline-offset-2 shrink-0 disabled:opacity-50"
                >
                  Try Regulation Smash Sample →
                </button>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="mt-4 p-4 rounded-2xl bg-brand-50/80 border border-brand-200/70 text-brand-800 text-xs flex items-center gap-2.5 shadow-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-brand-600" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Progress indicator */}
            {(isUploading || isAnalyzing) && (
              <div className="mt-6 p-6 rounded-2xl liquid-glass-card shadow-card flex flex-col items-center justify-center text-center space-y-3">
                <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
                <div className="text-sm font-bold text-slate-900 font-editorial">
                  {analysisStep || "Processing video..."}
                </div>
                <div className="text-xs text-slate-500 font-mono">
                  Detecting shuttlecock coordinates & computing aerodynamic velocity...
                </div>
              </div>
            )}

            {/* Action Button in Polished Burnt Orange Liquid Glass */}
            {videoPreviewUrl && !isUploading && !isAnalyzing && (
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => runAnalysis()}
                  className="liquid-glass-btn-orange inline-flex items-center gap-2.5 text-white px-8 py-3.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-200 shadow-button-pop hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                >
                  <Zap className="w-4 h-4 text-white fill-white" />
                  Run Smash Speed Analysis
                  <ArrowRight className="w-4 h-4 text-white" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Calibration Modal */}
      <CalibrationModal
        isOpen={isCalibrationOpen}
        onClose={() => setIsCalibrationOpen(false)}
        onApply={handleApplyCalibration}
        currentConfig={calibrationConfig}
      />
    </section>
  );
};
