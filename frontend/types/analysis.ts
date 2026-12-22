export interface VideoMetadata {
  fps: number;
  frame_count: number;
  duration_seconds: number;
  width: number;
  height: number;
  aspect_ratio: string;
}

export interface DetectionSummary {
  total_frames_analyzed: number;
  detections_count: number;
  method_used: "roboflow" | "cv_contrast_motion" | "none";
  model_info: {
    model_id: string;
    verified_class: string;
    model_type: string;
    has_api_key: boolean;
    fallback_enabled: boolean;
    active_mode: string;
    notes: string;
  };
}

export interface TrajectoryPoint {
  frame_index: number;
  timestamp: number;
  x: number;
  y: number;
  bbox: [number, number, number, number] | null;
  confidence: number;
  is_interpolated: boolean;
  vx: number;
  vy: number;
  speed_px_s: number;
}

export interface HitEstimation {
  hit_detected: boolean;
  hit_frame_index: number | null;
  hit_timestamp: number | null;
  hit_point: [number, number] | null;
  confidence: number;
  detection_reason: string;
  uncertainty_window_seconds: number;
  acceleration_px_s2: number;
}

export interface SpeedProfilePoint {
  frame_index: number;
  timestamp: number;
  speed_px_s: number;
  speed_kmh: number | null;
  speed_mph?: number | null;
}

export interface SpeedAnalysis {
  is_calibrated: boolean;
  calibrated_speed_status: "CALIBRATED" | "UNAVAILABLE_NEEDS_CALIBRATION" | "NO_DATA";
  calibration_method: string | null;
  pixels_per_meter: number | null;
  peak_speed_kmh: number | null;
  peak_speed_mph: number | null;
  average_speed_kmh: number | null;
  peak_speed_px_s: number;
  average_speed_px_s: number;
  speed_profile: SpeedProfilePoint[];
  uncertainty_kmh: number | null;
  message: string;
}

export interface KeyframePreview {
  frame_index: number;
  timestamp: number;
  image: string; // Base64 Data URL
}

export interface AnalysisResponse {
  success: boolean;
  video_id: string;
  metadata: VideoMetadata;
  detection_summary: DetectionSummary;
  hit_estimation: HitEstimation;
  speed_analysis: SpeedAnalysis;
  trajectory: TrajectoryPoint[];
  keyframe_previews: KeyframePreview[];
}

export interface CalibrationPreset {
  id: string;
  label: string;
  realMeters: number;
  description: string;
}

export interface CalibrationConfig {
  is_calibrated: boolean;
  reference_name: string;
  real_meters: number;
  pixel_distance: number;
  pixels_per_meter: number;
}
