import { useState, useEffect, useRef } from "react";
import axios from "axios";
import type { DetectResult } from "../types/detect";

export default function LiveDetection() {
  const [cameraUrl, setCameraUrl] = useState("");
  const [result, setResult] = useState<DetectResult | null>(null);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  /* --------------------------------------------------------------
   * 1. POLL CAMERA STREAM EVERY 600ms
   * -------------------------------------------------------------- */
  useEffect(() => {
    if (!cameraUrl) return;

    const interval = setInterval(async () => {
      try {
        const res = await axios.get("/api/detect/stream", {
          params: { url: cameraUrl },
        });
        setResult(res.data.result);
      } catch {
        setResult({ error: "stream_error" } as any);
      }
    }, 600);

    return () => clearInterval(interval);
  }, [cameraUrl]);

  /* --------------------------------------------------------------
   * 2. DRAW GRID + REGIONS + BOUNDING BOX
   * -------------------------------------------------------------- */
  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = img.clientWidth;
    const h = img.clientHeight;

    canvas.width = w;
    canvas.height = h;

    ctx.clearRect(0, 0, w, h);

    // 9×9 grid
    const cellW = w / 9;
    const cellH = h / 9;

    ctx.strokeStyle = "rgba(0,255,255,0.4)";
    ctx.lineWidth = 1;

    for (let i = 1; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(i * cellW, 0);
      ctx.lineTo(i * cellW, h);
      ctx.stroke();
    }

    for (let j = 1; j < 9; j++) {
      ctx.beginPath();
      ctx.moveTo(0, j * cellH);
      ctx.lineTo(w, j * cellH);
      ctx.stroke();
    }

    // 3×3 region squares
    ctx.strokeStyle = "cyan";
    ctx.fillStyle = "cyan";
    ctx.font = "16px Arial";

    let idx = 1;
    for (let r = 0; r < 9; r += 3) {
      for (let c = 0; c < 9; c += 3) {
        const x = c * cellW;
        const y = r * cellH;

        ctx.strokeRect(x, y, cellW * 3, cellH * 3);
        ctx.fillText(`place${idx}`, x + 6, y + 20);
        idx++;
      }
    }

    // Highlight active region
    if (result?.region_id && result.detected) {
      const id = result.region_id - 1;
      const row = Math.floor(id / 3);
      const col = id % 3;

      ctx.fillStyle = "rgba(0,255,0,0.18)";
      ctx.fillRect(col * 3 * cellW, row * 3 * cellH, 3 * cellW, 3 * cellH);
    }

    // Draw Detection BBox
    if (result?.detected && result?.bbox_px) {
      const [x1, y1, x2, y2] = result.bbox_px;

      const naturalW = img.naturalWidth || w;
      const naturalH = img.naturalHeight || h;

      const sx = w / naturalW;
      const sy = h / naturalH;

      ctx.strokeStyle = "lime";
      ctx.lineWidth = 3;
      ctx.strokeRect(x1 * sx, y1 * sy, (x2 - x1) * sx, (y2 - y1) * sy);

      ctx.fillStyle = "lime";
      ctx.fillText(
        `${result.class_name || ""} ${result.region ? `(${result.region})` : ""}`,
        x1 * sx + 5,
        Math.max(16, y1 * sy - 4)
      );
    }
  }, [result]);

  /* --------------------------------------------------------------
   * UI LAYOUT
   * -------------------------------------------------------------- */
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900">Live Detection</h1>

      {/* CAMERA URL INPUT */}
      <div className="bg-white p-5 rounded-xl border shadow max-w-lg">
        <label className="text-gray-700 font-medium">Camera Stream URL</label>
        <input
          type="text"
          placeholder="http://192.168.x.x:8080/video"
          className="border p-2 rounded w-full mt-2"
          onChange={(e) => setCameraUrl(e.target.value)}
        />
      </div>

      {/* CAMERA VIEW */}
      <div className="bg-white p-4 rounded-xl shadow border inline-block">
        <div
          style={{
            width: "640px",
            height: "480px",
            position: "relative",
            borderRadius: "10px",
            overflow: "hidden",
          }}
        >
          {cameraUrl ? (
            <>
              <img
                ref={imgRef}
                src={cameraUrl}
                alt="live"
                className="absolute top-0 left-0 w-full h-full object-cover"
              />
              <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
              />
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-gray-400">
              Enter a camera URL above...
            </div>
          )}
        </div>
      </div>

      {/* INFO PANEL */}
      <div className="bg-white p-4 rounded-xl border shadow max-w-lg space-y-2">
        {result?.error && (
          <p className="text-red-600 font-medium">Error: {result.error}</p>
        )}

        {!result && <p className="text-gray-500">Waiting for detection…</p>}

        {result && !result.error && (
          <div className="space-y-1 text-sm">
            <p>
              Status:{" "}
              <b>{result.detected ? "✔ Object Detected" : "❌ No Detection"}</b>
            </p>

            {result.detected && (
              <>
                <p>Class: <b>{result.class_name}</b></p>
                <p>Region: {result.region}</p>

                <p>
                  Visible ≥30%:{" "}
                  <b
                    className={
                      result.visible_30_percent
                        ? "text-green-600"
                        : "text-red-600"
                    }
                  >
                    {result.visible_30_percent ? "Yes" : "No"}
                  </b>
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
