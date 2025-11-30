export interface DetectResult {
  // Core detection status
  detected?: boolean;
  reason?: string;                  // Why detection failed (low visibility etc.)

  // Class name (your YOLO label)
  class_name?: string;

  // Visibility rule (>= 30%)
  visible_30_percent?: boolean;

  // Region details (3×3 places)
  region?: string;                  // "place1" to "place9"
  region_id?: number;               // 1–9

  // Bounding box in pixel coordinates
  bbox_px?: [number, number, number, number];

  // Area computations (optional)
  area_norm?: number;               // normalized area (relative)
  reference_area?: number;          // baseline full area for comparison

  // Backend error (stream error, no signal, invalid frame, etc.)
  error?: string;
}
