# 👁️ Real-Time Computer Vision & Object Detection System (YOLOv8)

[![Python](https://img.shields.io/badge/Python-3.9%2B-blue.svg)](https://www.python.org/)
[![PyTorch](https://img.shields.io/badge/PyTorch-2.0%2B-EE4C2C.svg)](https://pytorch.org/)
[![OpenCV](https://img.shields.io/badge/OpenCV-4.x-5C3EE8.svg)](https://opencv.org/)
[![YOLOv8](https://img.shields.io/badge/YOLOv8-Ultralytics-00FFFF.svg)](https://docs.ultralytics.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg)](https://reactjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

An end-to-end **Real-Time Computer Vision & Object Detection Platform** featuring **YOLOv8 (Medium model state weights `yolov8m.pt`)**, **OpenCV**, **PyTorch**, and a modern **React** frontend user interface.

This application provides real-time webcam stream object detection, bounding box overlay rendering, confidence score filtering, multi-class object tracking, and image/video file analysis.

---

## 🌟 Key Features

- **🎯 YOLOv8 Object Detection Engine**: High-accuracy object detection supporting 80+ COCO classes utilizing pre-trained `yolov8m.pt` neural network weights.
- **📹 Live Video Stream & File Analysis**: Real-time webcam feed inference and batch image/video upload evaluation.
- **⚡ High-Speed Inference API**: Optimized Python backend using OpenCV image transformations and GPU/CPU PyTorch execution.
- **🎨 Interactive React Dashboard**: Modern Web UI displaying real-time bounding box annotations, class labels, and detection analytics.

---

## 📁 Repository Structure

```
OpenCV-Project/
├── backend/              # Python API server, OpenCV frame pipeline & YOLOv8 inference
├── frontend/             # React user interface & live video canvas components
├── yolov8m.pt            # Pre-trained YOLOv8 Medium model weights file
├── .gitignore            # Git ignore rules
└── README.md             # Project documentation
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.9+
- OpenCV (`opencv-python`)
- PyTorch & Ultralytics YOLOv8

### 1. Clone the Repository

```bash
git clone https://github.com/Slack-Hacker/OpenCV-Project.git
cd OpenCV-Project
```

### 2. Backend Setup & Run

```bash
cd backend
pip install -r requirements.txt
python app.py
```

### 3. Frontend Setup & Run

```bash
cd ../frontend
npm install
npm start
```

Navigate to **`http://localhost:3000`** in your browser.

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for details.
