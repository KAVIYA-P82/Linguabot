# 🌐 LinguAI — AI-Powered Language Learning Chatbot

> A full-stack GenAI project using **Groq API** + **LLaMA 3.3 70B** to teach French, Spanish, Japanese, German, and Tamil through chat, quizzes, roleplay, and flashcards.

---

## 🧠 AI Model Used

| Model | Provider | Why |
|---|---|---|
| `llama-3.3-70b-versatile` | Groq | Fast inference, multilingual, handles grammar + roleplay |

Groq's LPU hardware gives near-instant responses — critical for interactive tutoring UX.

---

## 🏗️ Architecture

```
linguai/
├── backend/
│   ├── main.py           ← FastAPI app + Groq integration
│   ├── requirements.txt
│   └── .env              ← GROQ_API_KEY goes here
└── frontend/
    ├── index.html        ← Single-page app
    ├── style.css         ← Full custom design system
    └── app.js            ← All frontend logic + state
```

**Tech Stack:**
- **Backend:** Python 3.11+, FastAPI, Groq SDK, Uvicorn
- **Frontend:** Vanilla HTML/CSS/JS (no frameworks, no build step)
- **AI:** Groq API — `llama-3.3-70b-versatile`

---

## ⚡ Setup & Run (VS Code)

### Step 1 — Clone / Open Project
Open the `linguai/` folder in VS Code.

### Step 2 — Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 3 — Add Your Groq API Key
Edit `backend/.env`:
```
GROQ_API_KEY=gsk_your_actual_key_here
```
Get your key at: https://console.groq.com

### Step 4 — Run Backend
```bash
uvicorn main:app --reload --port 8000
```
✅ Backend running at: http://localhost:8000
📖 API Docs at: http://localhost:8000/docs

### Step 5 — Open Frontend
In VS Code, right-click `frontend/index.html` → **Open with Live Server**
Or just open it directly in your browser:
```
frontend/index.html
```

---

## 🗺️ API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Health check |
| GET | `/languages` | List supported languages |
| POST | `/chat` | Tutor / Roleplay chat |
| POST | `/quiz/generate` | Generate a quiz question |
| POST | `/quiz/check` | Check a quiz answer |
| POST | `/flashcard` | Get a vocabulary flashcard |

### Example Request — `/chat`
```json
POST /chat
{
  "message": "How do I say 'Good morning' formally?",
  "language": "Japanese",
  "mode": "tutor",
  "history": [],
  "level": "beginner"
}
```

### Example Response
```json
{
  "success": true,
  "data": {
    "message": "In Japanese, 'Good morning' (formal) is おはようございます (Ohayou gozaimasu).",
    "translation": "Good morning (formal)",
    "tip": "The casual version is just おはよう (Ohayou) — use the full form with elders or teachers.",
    "correction": null,
    "score_delta": 0
  }
}
```

---

## ✨ Features

| Feature | How It Works |
|---|---|
| **5 Languages** | French, Spanish, Japanese, German, Tamil |
| **Tutor Chat** | Conversational AI with translation + grammar correction |
| **Quiz Mode** | AI-generated MCQs with instant scoring |
| **Roleplay** | Scenario-based practice (café, airport, etc.) |
| **Flashcards** | Vocabulary cards with romanization + examples |
| **Progress Tracker** | Score ring, streak, correct count, cards studied |
| **3 Levels** | Beginner / Intermediate / Advanced |
| **Persistence** | Session progress saved in localStorage |

---

## 🎯 How to Add to Resume

**Project Title:**
> LinguAI — AI Language Tutor (GenAI Full-Stack App)

**One-liner:**
> Built a multilingual AI tutoring app using Groq's LLaMA 3.3 70B, FastAPI, and vanilla JS — featuring quiz scoring, grammar correction, roleplay scenarios, and real-time flashcards across 5 languages.

**Bullet Points:**
- Integrated Groq API with `llama-3.3-70b-versatile` for sub-second AI responses across 5 languages
- Designed 4 distinct AI interaction modes (tutor, quiz, roleplay, flashcard) with structured JSON prompt engineering
- Built RESTful FastAPI backend with CORS, async endpoints, and regex-based JSON parsing for robust AI output handling
- Implemented persistent progress tracking (score ring, streak counter) using localStorage and dynamic DOM updates
- Engineered mode-specific system prompts with role-based context injection for consistent AI behavior

---

## 🔧 Troubleshooting

| Issue | Fix |
|---|---|
| `GROQ_API_KEY not set` | Check `.env` file has no spaces around `=` |
| CORS error in browser | Ensure backend is running on port 8000 |
| JSON parse error | The model sometimes wraps JSON in markdown; the regex parser handles this |
| Slow responses | Check your internet; Groq is normally <1s |

---

## 📈 Possible Enhancements (for interviews)
- Add speech-to-text (Web Speech API) for pronunciation practice
- Add user accounts + PostgreSQL for cross-session progress
- Deploy backend to Railway/Render, frontend to Vercel/Netlify
- Add spaced repetition algorithm for flashcard scheduling
- Add leaderboard with WebSockets
