# 🤖 ProctorAI — Automated Interview System with AI Proctoring

A full-stack web application for conducting automated AI-proctored interviews.

---

## 🚀 How to Run Locally

### Prerequisites
- **Node.js** v16 or higher → https://nodejs.org

### Steps

**Windows:**
```
Double-click start.bat
```

**Mac / Linux:**
```bash
chmod +x start.sh
./start.sh
```

**Or manually:**
```bash
npm install
node server.js
```

Then open: **http://localhost:3000**

---

## 🔐 Demo Login Credentials

| Role      | Email                    | Password |
|-----------|--------------------------|----------|
| Recruiter | recruiter@company.com    | demo123  |
| Candidate | candidate@email.com      | demo123  |
| Admin     | admin@company.com        | demo123  |

---

## 📁 Project Structure

```
proctorAI/
├── server.js          ← Node.js / Express backend
├── package.json       ← Dependencies
├── start.bat          ← Windows start script
├── start.sh           ← Mac/Linux start script
├── public/
│   └── index.html     ← Full frontend (all screens)
└── uploads/           ← (for future file storage)
```

---

## ✅ Features Implemented

### Recruiter Dashboard
- Login with role-based access (Recruiter / Candidate / Admin)
- Dashboard with live stats (Total, Completed, Pending, Flagged)
- Schedule interviews with custom questions
- Auto-generate unique interview links
- View all interviews, candidates, and reports
- Full AI-generated report with score, Q&A transcript, and proctoring log
- Delete interviews

### Candidate Interview Flow
- Instruction screen with camera + microphone permission request
- Live webcam feed via WebRTC
- AI reads each question aloud (Web Speech API TTS)
- Countdown timer ring per question
- Auto speech-to-text transcription (Chrome)
- Tab-switch detection with warning toast
- AI proctoring status panel (live indicators)
- Auto-submits answers to backend when complete

### Backend (Node.js + Express)
- REST API: `/api/login`, `/api/interviews`, `/api/stats`
- In-memory datastore (no DB setup needed)
- Auto-scores submitted interviews
- Flags interviews with proctoring violations

---

## 🔧 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | Vanilla HTML / CSS / JavaScript   |
| Backend   | Node.js + Express                 |
| Auth      | Session-based (in-memory)         |
| Camera    | WebRTC (getUserMedia)             |
| TTS       | Web Speech API                    |
| STT       | Web Speech Recognition API        |
| Storage   | In-memory (upgradable to MongoDB) |

---

## 📈 Upgrade Path (Full Production)

To make this production-ready:
- Replace in-memory store with **MongoDB** + Mongoose
- Add **JWT tokens** for auth
- Use **Multer + AWS S3** for video/audio storage
- Add **face-api.js** for real face detection
- Generate PDF reports with **PDFKit**
- Deploy on **Render / Railway / VPS**
