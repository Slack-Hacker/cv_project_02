import Navbar from "./components/Navbar";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import LiveDetection from "./pages/LiveDetection";
import UploadDetect from "./pages/UploadDetect";
import TrainPage from "./pages/TrainPage";
import ManualLabelPage from "./pages/ManualLabelPage";

export default function App() {
  return (
    <>
      {/* Global Navigation */}
      <Navbar />

      {/* Main content area (spaced below fixed navbar) */}
      <div className="pt-20 px-4 max-w-6xl mx-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/live" element={<LiveDetection />} />

          {/* Upload + image detection */}
          <Route path="/upload" element={<UploadDetect />} />

          {/* Training pipeline */}
          <Route path="/train" element={<TrainPage />} />

          {/* Manual labeling */}
          <Route path="/label/:img" element={<ManualLabelPage />} />
        </Routes>
      </div>
    </>
  );
}
