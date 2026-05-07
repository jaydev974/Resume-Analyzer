# ResumeIQ Configuration

This directory contains the complete ResumeIQ application - an AI-powered resume analyzer.

## Quick Start

### Option 1: Automated Setup (Windows)
```bash
setup.bat
```

### Option 2: Automated Setup (macOS/Linux)
```bash
chmod +x setup.sh
./setup.sh
```

### Option 3: Manual Setup

See [README.md](README.md) for detailed setup instructions.

## Directory Structure

- **backend/**: Flask API server with AI analysis engine
- **frontend/**: React web application with Framer Motion animations

## Running the Application

1. Start Backend (Terminal 1):
```bash
cd backend
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate
python app.py
```

2. Start Frontend (Terminal 2):
```bash
cd frontend
npm run dev
```

3. Open browser: `http://localhost:5173`

## Key Features

✅ PDF & DOCX resume parsing
✅ AI-powered job matching
✅ Gemini API integration
✅ Beautiful animated UI
✅ PDF report generation
✅ Real-time scoring

## Documentation

- [Full README](README.md)
- [Setup Instructions](README.md#setup-instructions)
- [API Reference](README.md#api-endpoints)
- [Troubleshooting](README.md#troubleshooting)

**Remember to add your Gemini API key to `backend/.env`**
