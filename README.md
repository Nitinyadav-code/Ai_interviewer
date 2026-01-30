# AI Interview Taker 🤖🎤

![Status](https://img.shields.io/badge/Status-MVP_Complete-success)
![Stack](https://img.shields.io/badge/Stack-FastAPI_React_Gemini-blue)

An intelligent, full-stack AI platform that automates technical interviews. It parses resumes, generates context-aware questions, requires voice-based answers, and provides a comprehensive scored report with feedback.

## ✨ Key Features

-   **📄 Smart Resume & JD Analysis**: Parses PDF/DOCX resumes and generates tailored questions based on the job description.
-   **🗣️ Voice-First Interface**:
    -   **AI Interviewer**: Speaks questions using natural Text-to-Speech (TTS).
    -   **Real-time Transcription**: Captures candidate answers via Speech-to-Text (STT).
-   **🧠 Gemini AI Powered**: Uses Google's Gemini 2.5 Flash for reasoning, question generation, and evaluation.
-   **📊 Automated Scoring**: detailed post-interview report with 0-100 score, strengths, weaknesses, and hiring recommendation.
-   **💾 Auto-Save**: Results are persisted to a local SQLite database.
-   **🛡️ Proctoring & Security**:
    -   **Tab Switch Detection**: Warns and tracks if candidates leave the interview tab.
    -   **Fullscreen Enforcement**: Ensures the interview is taken in fullscreen mode.

## 🛠️ Technology Stack

-   **Frontend**: React (Vite), CSS Modules, Lucide Icons.
-   **Backend**: Python (FastAPI), SQLAlchemy (SQLite), google-genai SDK.
-   **AI**: Google Gemini 2.5 Flash.
-   **Utilities**: pypdf, python-docx.

## 🚀 Getting Started

### Prerequisites
-   Node.js (v18+)
-   Python (v3.9+)
-   Google Gemini API Key

### 1. Backend Setup

```bash
cd backend
# Create virtual environment (optional but recommended)
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
echo "GEMINI_API_KEY=your_api_key_here" > .env

# Run the server
uvicorn main:app --reload
```
*Server runs at `http://localhost:8000`*

### 2. Frontend Setup

```bash
cd frontend
# Install dependencies
npm install

# Run the development server
npm run dev
```
*App runs at `http://localhost:5173`*

## 📖 Usage Guide

1.  **Setup**: Open the app and upload a Candidate Resume (PDF/DOCX) and paste the Job Description.
2.  **Configuration**: Select the number of questions (default: 5).
3.  **Permissions**: Allow Camera and Microphone access when prompted.
4.  **Interview**:
    -   The AI reads the question.
    -   Speak your answer clearly.
    -   Click "Next" to confirm and move to the next question.
    -   *Warning*: Do not switch tabs or exit fullscreen!
5.  **Results**: Upon completion, view your Score, Executive Summary, and Hiring Recommendation.

## 📁 Project Structure

```
ai_interview/
├── backend/
│   ├── main.py             # FastAPI App & Endpoints
│   ├── models.py           # Database Models
│   ├── services/           # AI & Parsing Logic
│   └── interview_app.db    # SQLite Database
├── frontend/
│   ├── src/
│   │   ├── pages/          # Interview & Setup Pages
│   │   └── components/     # Media Controls & UI
└── README.md
```

## 🔮 Future Roadmap (V2)
-   [ ] Visual AI Avatar (Lip-syncing)
-   [ ] Integrated Coding Environment
-   [ ] Multi-language Support
