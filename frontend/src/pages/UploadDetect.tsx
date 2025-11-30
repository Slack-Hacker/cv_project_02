import { useState } from "react";
import axios from "axios";

export default function UploadDetect() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const handleUpload = async () => {
    if (!file) return alert("Please select an image.");

    const form = new FormData();
    form.append("file", file);

    const res = await axios.post("/api/detect/image", form, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    setResult(res.data.result);
  };

  return (
    <div className="space-y-8 max-w-3xl">
      {/* Title */}
      <h1 className="text-3xl font-bold text-gray-900">Upload Detection</h1>

      {/* Upload Card */}
      <div className="bg-white p-6 rounded-xl shadow border space-y-4">
        <div>
          <label className="block text-gray-700 font-medium">Choose Image</label>
          <input
            type="file"
            accept="image/*"
            className="border p-2 rounded w-full mt-1"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;

              setFile(f);
              setPreview(URL.createObjectURL(f));
              setResult(null); // reset old result
            }}
          />
        </div>

        {preview && (
          <div className="mt-4">
            <img
              src={preview}
              alt="preview"
              className="rounded-xl border shadow max-w-sm"
            />
          </div>
        )}

        <button
          onClick={handleUpload}
          className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Detect Object
        </button>
      </div>

      {/* Result Card */}
      {result && (
        <div className="bg-white p-6 rounded-xl shadow border space-y-2">
          <p className="text-lg font-semibold">
            {result.detected ? "✔ Object Detected" : "❌ No Detection"}
          </p>

          {result.detected && (
            <>
              <p>
                Region: <b>{result.region}</b>
              </p>

              <p>
                Visible ≥30%:{" "}
                <b
                  className={
                    result.visible_30_percent
                      ? "text-green-700"
                      : "text-red-700"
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
  );
}
