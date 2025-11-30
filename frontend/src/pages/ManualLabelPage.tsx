import { useParams, useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import axios from "axios";

export default function ManualLabelPage() {
  const { img } = useParams();
  const navigate = useNavigate();

  const imgRef = useRef<HTMLImageElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [points, setPoints] = useState<number[][]>([]);

  const imgUrl = `http://localhost:8000/user_images/${img}`;

  const DISPLAY_W = 480;
  const DISPLAY_H = 640;

  /* --------------------------------------------------------------
   * Re-draw bounding box whenever points change
   * -------------------------------------------------------------- */
  useEffect(() => {
    drawBox();
  }, [points]);

  /* --------------------------------------------------------------
   * Setup layering: Image at bottom, Canvas on top
   * -------------------------------------------------------------- */
  const handleImageLoad = () => {
    const imgEl = imgRef.current!;
    const canvas = canvasRef.current!;
    if (!imgEl || !canvas) return;

    imgEl.style.width = `${DISPLAY_W}px`;
    imgEl.style.height = `${DISPLAY_H}px`;
    imgEl.style.position = "absolute";
    imgEl.style.top = "0";
    imgEl.style.left = "0";
    imgEl.style.pointerEvents = "none";
    imgEl.style.zIndex = "5";

    canvas.width = DISPLAY_W;
    canvas.height = DISPLAY_H;
    canvas.style.width = `${DISPLAY_W}px`;
    canvas.style.height = `${DISPLAY_H}px`;
    canvas.style.position = "absolute";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.zIndex = "10";
    canvas.style.cursor = "crosshair";
  };

  /* --------------------------------------------------------------
   * Capture user clicks → 2 points for bounding box
   * -------------------------------------------------------------- */
  const handleCanvasClick = (e: any) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();

    const x = Math.round((e.clientX - rect.left) * (canvas.width / rect.width));
    const y = Math.round((e.clientY - rect.top) * (canvas.height / rect.height));

    if (points.length === 0) setPoints([[x, y]]);
    else if (points.length === 1) setPoints([...points, [x, y]]);
    else setPoints([[x, y]]);
  };

  /* --------------------------------------------------------------
   * Draw bounding box
   * -------------------------------------------------------------- */
  const drawBox = () => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (points.length !== 2) return;

    const [[x1, y1], [x2, y2]] = points;

    ctx.strokeStyle = "lime";
    ctx.lineWidth = 3;

    ctx.strokeRect(
      Math.min(x1, x2),
      Math.min(y1, y2),
      Math.abs(x2 - x1),
      Math.abs(y2 - y1)
    );
  };

  /* --------------------------------------------------------------
   * Save label → Convert display coords → Real image coords
   * -------------------------------------------------------------- */
  const handleSave = async () => {
    if (points.length !== 2) {
      alert("Select two corners of the bounding box.");
      return;
    }

    const imgEl = imgRef.current!;
    const naturalW = imgEl.naturalWidth;
    const naturalH = imgEl.naturalHeight;

    const [[dx1, dy1], [dx2, dy2]] = points;

    const scaleX = naturalW / DISPLAY_W;
    const scaleY = naturalH / DISPLAY_H;

    const x1 = Math.round(dx1 * scaleX);
    const y1 = Math.round(dy1 * scaleY);
    const x2 = Math.round(dx2 * scaleX);
    const y2 = Math.round(dy2 * scaleY);

    await axios.post("http://localhost:8000/api/label/manual", {
      image: img,
      x1, y1, x2, y2,
      img_w: naturalW,
      img_h: naturalH,
    });

    // Remove from pending images
    const list = JSON.parse(localStorage.getItem("low_conf_images") || "[]");
    const updated = list.filter((item: any) => item.image !== img);
    localStorage.setItem("low_conf_images", JSON.stringify(updated));

    alert("Label saved!");
    navigate("/train");
  };

  return (
    <div className="space-y-8 max-w-xl">
      {/* Title */}
      <h1 className="text-3xl font-bold text-gray-900">Fix Label — {img}</h1>

      {/* Main Labeling Card */}
      <div className="bg-white p-6 rounded-xl shadow border space-y-4">
        <p className="text-gray-700">
          Click two points to draw a bounding box around your object.
        </p>

        {/* Image + Canvas Layer */}
        <div
          className="relative border rounded-xl overflow-hidden"
          style={{ width: DISPLAY_W, height: DISPLAY_H }}
        >
          <img ref={imgRef} src={imgUrl} onLoad={handleImageLoad} />
          <canvas ref={canvasRef} onClick={handleCanvasClick} />
        </div>

        <button
          onClick={handleSave}
          className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
        >
          Save Label
        </button>
      </div>
    </div>
  );
}
