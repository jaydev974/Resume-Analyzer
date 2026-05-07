# ResumeIQ Setup

ResumeIQ is an AI-powered resume analyzer and enhancer built with Flask, Gemini, React, Tailwind CSS, and Framer Motion.

## Backend

```bash
cd backend
pip install -r requirements.txt
python -m spacy download en_core_web_sm
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet')"
```

Add your Gemini API key to `.env` file:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the Flask server:

```bash
python app.py
```

The backend runs on `http://localhost:5000`.

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Workflow

1. Upload a PDF or DOCX resume.
2. Paste the target job description.
3. Review match scores and Gemini-powered suggestions.
4. Download the PDF analysis report.
