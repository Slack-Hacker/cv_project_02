import { Link } from "react-router-dom";

export default function Home() {
  const cards = [
    {
      title: "Live Detection",
      desc: "Use your Android camera to run real-time object detection.",
      link: "/live",
      color: "text-blue-700",
    },
    {
      title: "Upload Detection",
      desc: "Upload an image and detect your custom object.",
      link: "/upload",
      color: "text-green-700",
    },
    {
      title: "Train Model",
      desc: "Auto-label, fix low-confidence images, and train YOLOv8n.",
      link: "/train",
      color: "text-purple-700",
    },
  ];

  return (
    <div className="space-y-10">
      {/* Page Title */}
      <div>
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight">
          Welcome to <span className="text-blue-600">Thundrive</span>
        </h1>

        <p className="text-gray-600 text-lg mt-3 max-w-2xl">
          Train a custom YOLO model and run real-time object detection using your Android phone camera.
        </p>
      </div>

      {/* Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {cards.map((c) => (
          <Link key={c.title} to={c.link}>
            <div className="p-6 bg-white rounded-xl shadow border hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer">
              <h3 className={`text-xl font-semibold mb-2 ${c.color}`}>
                {c.title}
              </h3>
              <p className="text-gray-600">{c.desc}</p>

              <span className="inline-block mt-4 text-sm text-blue-600 font-semibold">
                Go →
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Info Box */}
      <div className="bg-white border rounded-xl shadow p-4 text-gray-700">
        <b>Tip:</b> Use an Android IP Webcam app to stream video.  
        Example: <code className="text-blue-600">http://192.168.X.X:8080/video</code>
      </div>
    </div>
  );
}
