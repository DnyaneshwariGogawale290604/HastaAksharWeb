# HastaAkshar Web - Project Overview & Tech Stack

This project brings the functionality of the native iOS Swift/Apple Vision app to the web, creating a real-time, interactive, and AI-powered practice environment for Bharatanatyam mudras.

Below is a breakdown of exactly where and how different technologies are used in the repository.

## 1. Frontend (React + Vite)
Located in `/frontend`. Handles the User Interface, routing, camera access, and AI inference.

* **React & React Router DOM (`/src/App.jsx`, `/src/views/`)**
  * **Routing:** `react-router-dom` is used to navigate between the Home Grid, Mudra Details, and AR Practice views.
  * **Views:**
    * `MudraGridView.jsx` - The main dashboard displaying all mudras.
    * `MudraDetailView.jsx` - Informational page with descriptions and instructions.
    * `ARPracticeView.jsx` - The core AI practice interface, rendering the camera feed and overlays.
* **Google MediaPipe Tasks Vision (`/src/views/ARPracticeView.jsx`)**
  * Uses `@mediapipe/tasks-vision` (`HandLandmarker`) running in **WebAssembly (WASM)** for 100% on-device, real-time hand skeleton tracking.
* **Custom AI Evaluation Logic (`/src/utils/handPoseEvaluator.js`)**
  * A complex JavaScript math engine. It takes the raw 3D coordinates (x,y,z) from MediaPipe, calculates the dot product vectors to find the bend angles of the fingers, and compares them against target angles defined in our library.
* **HTML5 Canvas (`/src/views/ARPracticeView.jsx`)**
  * Used to dynamically draw the skeleton overlay on top of the webcam feed. It colors individual joints in real-time (Red, Yellow, Green) based on the strict evaluation scores.
* **Modern CSS & Lucide React (`/src/index.css`)**
  * Uses pure modern CSS for sleek, glassmorphic UI elements and `lucide-react` for scalable SVG icons.

## 2. Backend (Node.js + Express)
Located in `/backend`. Handles saving user progress locally so it persists between sessions.

* **Node.js & Express (`/server.js`)**
  * A lightweight API server providing endpoints to fetch and update user progress.
* **SQLite3 Database (`/routes/progress.js`)**
  * Stores user high scores, completed mudras, and unlocked sequence levels in a local SQLite database (`hastaakshar.db`). It automatically creates the tables if they don't exist.
* **CORS & Body Parser**
  * Middleware to allow the React frontend on port `5173` to safely communicate with the Node server on port `3001`.

## 3. Data & Assets
* **Mudra Library (`/frontend/src/data/MudraLibrary.js`)**
  * A structured JSON/JS dictionary containing metadata (Sanskrit names, meanings, significance) and the strict mathematical targets (`minAngle`, `maxAngle`) required to trigger a "Correct" score.
* **Assets (`/frontend/public/assets/`)**
  * Contains the visual illustrations for each mudra used across the dashboard and practice cards.
