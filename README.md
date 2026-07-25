# RecoveryAI – Multimodal GenAI Recovery & Relapse Prevention Platform

RecoveryAI is an enterprise-grade, multimodal web application designed to support individuals recovering from Substance Use Disorders (SUD), their caregivers, and clinical teams. Built with the **MERN Stack** and powered by **Google Gemini AI**, it features zero-typing hands-free emergency intervention, multimodal AI coaching (text, voice, image recognition), AI risk assessment, and real-time caregiver monitoring.

---

## Key Features

- **Zero-Typing Crisis Grounding**: Hands-free voice intervention, 4-7-8 box breathing visualizer, calming voice audio guide via Web Speech API, and instant caregiver alerts.
- **Multimodal Gemini AI Coach**: Accepts text, voice speech-to-text, medication photo verification, and journal photos with trauma-informed CBT frameworks.
- **AI Relapse Risk Engine**: Computes a calibrated Risk Index (0-100) using 7-day rolling mood logs, craving frequencies, and journal sentiment analysis.
- **Caregiver Support Portal**: Real-time patient monitoring (consent-based), instant check-in notifications, and CRAFT communication guidance.
- **Educational Hub**: Gemini-generated interactive lessons, urge surfing neuroscience guides, and interactive quizzes.

---

## Quick Start & Installation

### 1. Backend Setup (`/server`)
```bash
cd server
npm install
npm run dev
```
*Note: If MongoDB is not running locally, the server automatically uses a stateful in-memory database fallback so you can test all endpoints out-of-the-box!*

### 2. Frontend Setup (`/client`)
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Environment Variables Configuration

Copy `server/.env.example` to `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/recoveryai
JWT_SECRET=recovery_ai_super_secret_jwt_key_2026
GEMINI_API_KEY=your_google_gemini_api_key_here
```
*If `GEMINI_API_KEY` is not provided, the platform automatically activates an intelligent clinical fallback engine.*
