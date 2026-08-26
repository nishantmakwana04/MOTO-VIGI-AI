# 🚦 Driver Risk Intelligence System

![System Status](https://img.shields.io/badge/Status-Production_Ready-brightgreen)
![Tech Stack](https://img.shields.io/badge/Next.js-16.2-black)
![AI Engine](https://img.shields.io/badge/Engine-MediaPipe_FaceMesh-blue)

An AI-powered, real-time fatigue and attention monitoring platform designed to prevent accidents, monitor driver health, and manage fleet safety. Built specifically as a comprehensive solution for hackathons, this platform combines computer vision, voice recognition, and real-time telematics into a sleek, dark-themed, glassmorphic HUD.

---

## 📖 Table of Contents
1. [Overview & Problem Statement](#-overview--problem-statement)
2. [Core Features & Functionality](#-core-features--functionality)
3. [Technology Stack](#-technology-stack)
4. [User Guide: How It Works](#-user-guide-how-it-works)
5. [Verified Test Cases](#-verified-test-cases)
6. [Installation & Setup](#-installation--setup)
7. [Future Improvements](#-future-improvements)

---

## 🎯 Overview & Problem Statement
**The Problem:** Drowsy driving and driver distraction are leading causes of fatal road accidents globally. Traditional fleet management systems track the vehicle (GPS, speed) but ignore the most critical component: **The Driver**.

**The Solution:** The Driver Risk Intelligence System uses standard webcams/mobile cameras to track facial landmarks in real-time. By analyzing blink rates, yawning, and head posture, it calculates a live "Risk Score". If the score gets too high, it triggers visual and auditory alerts, suggests nearby rest stops, and logs the incident for fleet managers. It is completely hands-free via Voice Commands.

---

## ✨ Core Features & Functionality

### 1. Neural AI Vision Engine (Drowsiness Detection)
Powered by **MediaPipe FaceMesh (468 3D landmarks)**, the system performs real-time edge-computed inference directly in the browser (zero server latency).
* **Eye Aspect Ratio (EAR):** Tracks eye closures. Detects "microsleeps" if eyes are closed for >1 second.
* **Mouth Aspect Ratio (MAR):** Detects excessive yawning.
* **Head Pose Estimation:** Detects if the driver's head is tilted sideways or dropped downward (nodding off).

### 2. Hands-Free Voice Assistant
Drivers shouldn't touch screens while driving. The built-in Web Speech API assistant listens for continuous commands:
* *"Find a restaurant" / "Find hospital" / "Find petrol"* -> Opens the map with filtered POIs.
* *"Map" / "Navigation"* -> Opens the general vicinity map.
* *"I drank water" / "Water break"* -> Logs hydration to keep the driver alert.
* *"End trip"* -> Concludes the session and generates a PDF report.

### 3. Real-Time HUD & Risk Telematics
A futuristic, sci-fi inspired Heads-Up Display (HUD):
* **Live Risk Meter:** Visualizes current danger levels (0-100%).
* **Hydration Tracker:** Reminds drivers to drink water periodically.
* **SOS Emergency:** Instant one-tap or voice-activated emergency protocol.

### 4. Interactive Nearby Services (Map)
Integrated with **Leaflet** and OpenStreetMap. Automatically detects the user's GPS location and plots routes to nearby essentials:
* Fuel Stations, Hospitals, Restaurants, and Cafes (for caffeine breaks).

### 5. Fleet Leaderboard & Trip Reports
* **Leaderboard:** Ranks drivers in the fleet based on their safety scores, gamifying safe driving.
* **Trip Reports:** On trip completion, generates a downloadable PDF (via `jsPDF`) containing microsleep counts, yawn counts, total drive time, and safety ratings.

---

## 🛠 Technology Stack
* **Frontend:** Next.js 16 (App Router), React 19, TypeScript
* **Styling:** Tailwind CSS, Framer Motion (for smooth micro-animations), Lucide React (Icons)
* **AI & Computer Vision:** Google MediaPipe FaceMesh
* **Voice Recognition:** Web Speech API (SpeechRecognition & SpeechSynthesis)
* **Maps & Geolocation:** React-Leaflet, OpenStreetMap API
* **Backend & Auth:** Firebase Authentication (Email/Password), Cloud Firestore
* **Exporting:** jsPDF & jsPDF-AutoTable

---

## 🚦 User Guide: How It Works (Detailed Options)

1. **Authentication (Login/Signup)**
   * Secure entry portal. Validates email and strong passwords. Fleet operators have specific IDs.
2. **Dashboard (The HUD)**
   * **Camera Feed:** Your live feed with the AI overlay.
   * **Risk Score (Circular Progress):** Starts at 0. Increases rapidly if you close your eyes, drop your head, or yawn. Decreases slowly when you are alert.
   * **Voice Button (Mic):** Tap once to activate continuous listening. It glows when active.
   * **Water Break Widget:** Tracks time since last drink. Reset via voice or tap.
   * **End Trip Button:** Stops tracking and opens the summary report.
3. **Nearby Services (Map Icon)**
   * Shows a map centered on your location. Use the top filters (Fuel, Food, Medical) to find safe places to pull over.
4. **Leaderboard (Trophy Icon)**
   * View how you compare against other fleet drivers.
5. **Profile (User Icon)**
   * View your historical stats and update settings.

---

## ✅ Verified Test Cases (Passed)
For hackathon judges, here are the edge cases we have successfully tested and resolved:
- [x] **Microsleep Test:** Closing eyes for > 1.5 seconds successfully increments the microsleep counter and spikes the risk score.
- [x] **Head Drop Test:** Dropping the head down while closing eyes is accurately detected as sleeping (bypassing false "looking down" positives).
- [x] **Yawn Test:** Wide mouth opening triggers the MAR threshold and logs a yawn warning.
- [x] **Voice Navigation:** Saying "open map" or "find cafe" seamlessly routes the user without manual interaction.
- [x] **Hydration Warning:** System successfully reminds the user after elapsed time and resets via the "water break" voice command.
- [x] **Production Build:** Passes strict TypeScript compiler checks and Next.js static generation (Exit Code 0).

---

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-repo/driver-risk-system.git
   cd driver-risk-system
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure Environment:**
   Create a `.env.local` file in the root directory and add your Firebase credentials:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```
4. **Run the Development Server:**
   ```bash
   npm run dev
   ```
5. **Production Build:**
   ```bash
   npm run build
   npm start
   ```

---

## 🔮 Future Improvements (Roadmap)
To take this from a hackathon prototype to an enterprise-grade commercial product, the following enhancements are planned:
1. **IoT OBD2 Scanner Integration:** Connect via Bluetooth to the car's OBD2 port to correlate facial drowsiness with actual erratic vehicle behaviors (hard braking, sudden acceleration, lane swerving).
2. **Wearable Integration:** Sync with Apple Watch or Garmin to monitor heart-rate variability (HRV), a leading biological indicator of incoming fatigue before the eyes even close.
3. **Offline AI Models:** Migrate from relying on CDN-loaded FaceMesh scripts to a fully bundled WebAssembly (WASM) model, allowing the system to work in remote areas with zero cell coverage.
4. **Multi-lingual Voice Agent:** Implement NLP layers (like Google Dialogflow or OpenAI Realtime) so drivers can speak in native languages rather than strict English command phrases.
5. **Hardware Integration:** Deploy on custom Raspberry Pi / Nvidia Jetson dashcams rather than relying on driver smartphones.
