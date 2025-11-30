import { useEffect, useRef, useState } from "react";
import axios from "axios";

export default function TrainPage() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [labelName, setLabelName] = useState("");

  const [uploadPhase, setUploadPhase] =
    useState<"idle" | "uploading" | "auto-labeling" | "done" | "failed">("idle");

  const [uploadPercent, setUploadPercent] = useState(0);
  const [uploadCurrent, setUploadCurrent] = useState<string | null>(null);
  const [autoLabelErrors, setAutoLabelErrors] = useState<any[]>([]);
  const [uploadDone, setUploadDone] = useState(false);

  const [trainingStatus, setTrainingStatus] = useState<any | null>(null);
  const [pollTraining, setPollTraining] = useState(false);

  const [message, setMessage] = useState("");

  const uploadIntervalRef = useRef<number | null>(null);

  /* ------------------------------------------------------------
   * 1. Load low-confidence images on mount
   * ------------------------------------------------------------ */
  useEffect(() => {
    const refresh = () => {
      const saved = localStorage.getItem("low_conf_images");
      const parsed = saved ? JSON.parse(saved) : [];

      setAutoLabelErrors(parsed);
      setUploadDone(parsed.length > 0);
    };

    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  /* ------------------------------------------------------------
   * 2. Poll training progress
   * ------------------------------------------------------------ */
  useEffect(() => {
    if (!pollTraining) return;

    const id = window.setInterval(async () => {
      try {
        const res = await axios.get("/api/train/status");
        setTrainingStatus(res.data);

        if (!res.data.running) {
          setPollTraining(false);
        }
      } catch {
        setPollTraining(false);
        setMessage("Failed to fetch training status.");
      }
    }, 1000);

    return () => clearInterval(id);
  }, [pollTraining]);

  /* ------------------------------------------------------------
   * 3. Poll upload progress
   * ------------------------------------------------------------ */
  const pollUploadStatus = () => {
    if (uploadIntervalRef.current) {
      clearInterval(uploadIntervalRef.current);
      uploadIntervalRef.current = null;
    }

    const id = window.setInterval(async () => {
      try {
        const res = await axios.get("/api/train/upload-status");
        const s = res.data;

        setUploadPhase(s.phase ?? "idle");
        setUploadPercent(Number(s.percent) || 0);
        setUploadCurrent(s.current ?? null);

        const errors = Array.isArray(s.errors) ? s.errors : [];
        setAutoLabelErrors(errors);
        localStorage.setItem("low_conf_images", JSON.stringify(errors));

        if (s.phase === "done") {
          clearInterval(id);
          uploadIntervalRef.current = null;

          setUploadDone(true);
          setMessage("Upload + Auto-label completed.");
        }

        if (s.phase === "failed") {
          clearInterval(id);
          uploadIntervalRef.current = null;

          setUploadDone(false);
          setMessage("Upload / Auto-label failed.");
        }
      } catch {
        clearInterval(id);
        uploadIntervalRef.current = null;
        setMessage("Failed to fetch upload status.");
      }
    }, 500);

    uploadIntervalRef.current = id;
  };

  /* ------------------------------------------------------------
   * 4. Upload handler
   * ------------------------------------------------------------ */
  const handleUpload = async () => {
    if (!labelName.trim()) return alert("Enter a label name!");
    if (!files?.length) return alert("Select images first!");

    setMessage("Uploading…");
    setUploadDone(false);
    setUploadPhase("uploading");
    setUploadPercent(0);
    setUploadCurrent(null);
    setTrainingStatus(null);
    setAutoLabelErrors([]);

    localStorage.removeItem("low_conf_images");

    const form = new FormData();
    form.append("label", labelName);
    [...files].forEach((file) => form.append("files", file));

    try {
      await axios.post("/api/train/upload", form);
      pollUploadStatus();
    } catch {
      setUploadPhase("failed");
      setMessage("Upload failed.");
    }
  };

  /* ------------------------------------------------------------
   * 5. Start training
   * ------------------------------------------------------------ */
  const startTraining = async () => {
    setMessage("Training started…");
    setTrainingStatus({ status: "training", progress: 0 });
    setPollTraining(true);

    try {
      await axios.post("/api/train/start");
      const s = await axios.get("/api/train/status");
      setTrainingStatus(s.data);
    } catch (err: any) {
      setTrainingStatus({
        status: "failed",
        progress: 0,
        error: err?.response?.data?.detail || "Training failed",
      });
      setPollTraining(false);
    }
  };

  return (
    <div className="space-y-10 max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-900">Train Custom YOLO Model</h1>

      {message && (
        <div className="p-3 bg-blue-100 border border-blue-200 rounded text-blue-800">
          {message}
        </div>
      )}

      {/* ------------------------- Step 1: Upload --------------------------- */}
      <div className="bg-white p-6 rounded-xl shadow border space-y-5">
        <h2 className="text-xl font-semibold text-gray-800">1. Upload Images</h2>

        <input
          type="text"
          placeholder="Enter label name (e.g., phone)"
          className="border p-2 rounded w-full"
          value={labelName}
          onChange={(e) => setLabelName(e.target.value)}
        />

        <input
          type="file"
          multiple
          accept="image/*"
          className="border p-2 rounded w-full"
          onChange={(e) => setFiles(e.target.files)}
        />

        <button
          onClick={handleUpload}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Upload & Auto-label
        </button>

        {/* Upload Progress */}
        {uploadPhase !== "idle" && !uploadDone && (
          <div className="space-y-2">
            <p className="text-gray-700">
              Phase: <b>{uploadPhase}</b>
            </p>

            <div className="w-full bg-gray-200 h-4 rounded">
              <div
                className="bg-blue-600 h-4 rounded transition-all"
                style={{ width: `${uploadPercent}%` }}
              ></div>
            </div>

            {uploadCurrent && (
              <p className="text-gray-600 text-sm">Processing: {uploadCurrent}</p>
            )}
          </div>
        )}
      </div>

      {/* ------------------------- Step 2: Manual Fix --------------------------- */}
      {uploadDone && (
        <ManualFixList autoLabelErrors={autoLabelErrors} />
      )}

      {/* ------------------------- Step 3: Training --------------------------- */}
      {uploadDone && (
        <div className="bg-white p-6 rounded-xl shadow border space-y-4">
          <h2 className="text-xl font-semibold text-gray-800">3. Train Model</h2>

          <button
            onClick={startTraining}
            className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition"
          >
            Start Training
          </button>

          {trainingStatus && (
            <div className="space-y-3">
              <div className="w-full bg-gray-200 h-4 rounded">
                <div
                  className="bg-green-600 h-4 rounded transition-all"
                  style={{ width: `${trainingStatus.progress || 0}%` }}
                ></div>
              </div>

              <p>
                Status: <b>{trainingStatus.status}</b>
              </p>

              {trainingStatus.error && (
                <p className="text-red-600">{trainingStatus.error}</p>
              )}

              {trainingStatus.status === "done" && (
                <p className="text-green-700 font-bold">
                  ✔ Training Completed — Model Updated!
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------
 * Manual Fix List
 * ------------------------------------------------------------ */
function ManualFixList({ autoLabelErrors }: any) {
  const [existingLabels, setExistingLabels] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/labels/status");
        setExistingLabels(await res.json());
      } catch {
        console.error("Failed to load existing labels");
      }
    };

    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, []);

  const pending = autoLabelErrors.filter((err: any) => {
    const base = err.image.split(".")[0];
    return !existingLabels[base];
  });

  return (
    <div className="bg-white p-6 rounded-xl shadow border space-y-3">
      <h2 className="text-xl font-semibold text-gray-800">2. Manual Fix Needed</h2>

      {pending.length === 0 ? (
        <p className="text-green-600 font-medium">All images fixed ✔</p>
      ) : (
        <ul className="space-y-3">
          {pending.map((err: any, idx: number) => (
            <li
              key={idx}
              className="bg-gray-50 p-3 rounded-lg border flex justify-between items-center"
            >
              <span>
                <b>{err.image}</b> — {err.reason}
              </span>

              <button
                onClick={() => (window.location.href = `/label/${err.image}`)}
                className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Fix
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
