# Quick Reference Guide

## File Structure Summary

```
ResumeIQ/
├── backend/
│   ├── .env                     # API keys & config (NOT in git)
│   ├── app.py                   # Main Flask server
│   ├── resume_parser.py         # PDF/DOCX extraction
│   ├── skill_extractor.py       # 80+ skill taxonomy
│   ├── matcher.py               # Job matching algorithm
│   ├── suggestion_engine.py     # Gemini AI integration
│   ├── report_generator.py      # PDF report creation
│   └── requirements.txt         # Python dependencies
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── resumeApi.js     # Axios API client
│   │   ├── components/
│   │   │   ├── UploadZone.jsx          # Drag-drop upload
│   │   │   ├── LoadingSpinner.jsx      # Animated loader
│   │   │   ├── ScoreDashboard.jsx      # Score visualization
│   │   │   ├── JobMatchPanel.jsx       # Job description input
│   │   │   └── SuggestionFeed.jsx      # AI suggestions display
│   │   ├── App.jsx              # Main app (4-step workflow)
│   │   ├── main.jsx             # React entry point
│   │   └── index.css            # Global styles
│   ├── index.html               # HTML template
│   ├── vite.config.js           # Vite bundler config
│   ├── tailwind.config.js       # Tailwind CSS config
│   ├── postcss.config.cjs       # PostCSS config
│   └── package.json             # Node dependencies
│
├── README.md                    # Full documentation
├── SETUP_GUIDE.md              # Setup instructions
├── setup.bat                   # Windows auto-setup
├── setup.sh                    # macOS/Linux auto-setup
└── .gitignore                  # Git ignore rules
```

## Backend Architecture

### Module Breakdown

1. **resume_parser.py** (188 lines)
   - `extract_text_from_pdf()` - PyMuPDF extraction
   - `extract_text_from_docx()` - python-docx extraction
   - `parse_resume()` - Structured data extraction

2. **skill_extractor.py** (120 lines)
   - SKILL_TAXONOMY - 80+ tech/soft skills
   - `load_nlp_models()` - SpaCy & NLTK initialization
   - `extract_skills()` - Skill matching
   - `extract_keywords()` - TF-IDF keyword extraction

3. **matcher.py** (100 lines)
   - `calculate_similarity()` - Cosine similarity scoring
   - `score_resume()` - Comprehensive 5-metric scoring

4. **suggestion_engine.py** (110 lines)
   - `init_gemini()` - Gemini API initialization
   - `generate_suggestions()` - AI-powered recommendations

5. **report_generator.py** (180 lines)
   - `generate_pdf_report()` - ReportLab PDF creation

6. **app.py** (280 lines)
   - Flask routes with error handling
   - CORS configuration
   - In-memory resume storage
   - File validation & processing

### API Flow

```
Upload Resume
    ↓
Extract Text (PDF/DOCX)
    ↓
Parse Resume (name, email, skills, etc.)
    ↓
Store with UUID
    ↓
Return resume_id
    
    ↓
    
Submit Job Description
    ↓
Score Resume (skills, keywords, ATS, etc.)
    ↓
Generate Suggestions (Gemini AI)
    ↓
Store results
    ↓
Return scores & suggestions
    
    ↓
    
Download Report
    ↓
Generate PDF (ReportLab)
    ↓
Download as file
```

## Frontend Architecture

### Component Hierarchy

```
App (main workflow manager)
├── Header (logo, reset button)
├── Step 1: UploadZone
│   └── Drag-drop file input
├── Step 2: LoadingSpinner
│   └── Animated progress
├── Step 3: JobMatchPanel
│   └── Textarea + analyze button
└── Step 4: Results
    ├── ScoreDashboard
    │   ├── Circular main score
    │   ├── 4 progress bars
    │   └── Keyword pills
    └── SuggestionFeed
        ├── 5 suggestion cards
        └── Summary rewrite
```

### Animation Strategies

- **Framer Motion**: useMotionValue for score animations
- **SVG Circles**: Animated stroke-dashoffset for scores
- **Progress Bars**: Width animation with stagger
- **Cards**: Slide-up with opacity (staggerChildren)
- **Transitions**: AnimatePresence for step transitions

## Running Tests

### Manual API Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Upload file
curl -F "resume=@resume.pdf" http://localhost:5000/api/upload

# Analyze
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "resume_id": "uuid-here",
    "job_description": "Senior Python Developer..."
  }'

# Download report
curl http://localhost:5000/api/report/uuid-here > report.pdf
```

## Configuration Checklist

✅ Python 3.11+ installed
✅ Node.js 16+ installed
✅ Backend requirements installed
✅ Frontend npm packages installed
✅ SpaCy model downloaded (en_core_web_sm)
✅ NLTK data downloaded (punkt, stopwords, wordnet)
✅ Gemini API key in backend/.env
✅ CORS configured for localhost:5173
✅ Flask running on port 5000
✅ Vite running on port 5173

## Performance Metrics

- Resume parsing: ~500ms-2s (depends on file size)
- Skill extraction: ~100ms
- Job matching: ~300ms
- AI suggestions: ~2-5s (Gemini API latency)
- PDF generation: ~500ms
- Total workflow: ~3-8s

## Browser DevTools Tips

- Open Network tab to see API calls
- Check Console for any JavaScript errors
- Use Performance tab to profile animations
- React DevTools extension for component inspection

## Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| 502 Bad Gateway | Backend not running, check port 5000 |
| CORS error | Frontend not on localhost:5173 |
| Gemini error | Check API key in .env, verify quota |
| File upload fails | Check file size < 5MB, format is PDF/DOCX |
| Slow processing | Normal for large files, check API latency |
| No suggestions generated | Check Gemini API status, model availability |

## Deployment Notes

### To Deploy Backend
1. Use production WSGI server (gunicorn)
2. Set Flask debug=False
3. Use environment variables for secrets
4. Add database for persistent storage
5. Set up logging to file
6. Use reverse proxy (nginx)

### To Deploy Frontend
1. Build: `npm run build`
2. Serve dist/ folder as static
3. Update API_BASE_URL to production URL
4. Enable HTTPS
5. Set up CDN for assets

## Dependencies Summary

### Backend (8 packages)
- flask: Web framework
- google-generativeai: Gemini API
- spacy: NLP
- nltk: NLP data
- scikit-learn: ML algorithms
- pymupdf: PDF parsing
- python-docx: DOCX parsing
- reportlab: PDF generation

### Frontend (5 packages)
- react: UI framework
- framer-motion: Animations
- axios: HTTP client
- tailwindcss: Styling
- vite: Build tool

## Security Notes

- ✓ File size limits (5MB)
- ✓ File type validation
- ✓ CORS protection
- ✓ Input sanitization in regex
- ⚠ TODO: Rate limiting
- ⚠ TODO: Database authentication
- ⚠ TODO: API key rotation

## Next Steps for Production

1. Add database (PostgreSQL/MongoDB)
2. Implement user authentication
3. Add rate limiting
4. Enable logging & monitoring
5. Set up automated tests
6. Configure CI/CD pipeline
7. Add error tracking (Sentry)
8. Implement caching
9. Add job queue for long tasks
10. Set up SSL/TLS certificates

---

**Questions?** Check README.md for full documentation
