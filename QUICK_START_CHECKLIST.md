# Quick Start Checklist & Troubleshooting

## ✅ Pre-Launch Checklist

Before running the application, verify:

### Prerequisites
- [ ] Python 3.11 or higher installed
  ```bash
  python --version  # Should show 3.11+
  ```
- [ ] Node.js 16 or higher installed
  ```bash
  node --version   # Should show 16+
  npm --version    # Should show 8+
  ```

### Backend Setup
- [ ] Navigate to `backend/` folder
- [ ] Create virtual environment
  ```bash
  python -m venv venv
  venv\Scripts\activate  # Windows
  source venv/bin/activate  # macOS/Linux
  ```
- [ ] Install dependencies
  ```bash
  pip install -r requirements.txt
  ```
- [ ] Download SpaCy model
  ```bash
  python -m spacy download en_core_web_sm
  ```
- [ ] Download NLTK data
  ```bash
  python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet')"
  ```
- [ ] Verify `.env` file exists with Gemini API key
  ```bash
  # backend/.env should contain:
  # GEMINI_API_KEY=AIzaSyBf8VImEPsjPgZ5HrpfBJM57eIGCUujeB8
  ```
- [ ] Test backend imports
  ```bash
  python -c "import flask; import google.generativeai; print('✓ Backend dependencies OK')"
  ```

### Frontend Setup
- [ ] Navigate to `frontend/` folder
- [ ] Install npm dependencies
  ```bash
  npm install
  ```
- [ ] Verify installation
  ```bash
  npm list react vite tailwindcss framer-motion axios
  ```

---

## 🚀 Launch Instructions

### Terminal 1 - Backend
```bash
cd backend
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux
python app.py
```

Expected output:
```
* Running on http://127.0.0.1:5000
* Serving Flask app 'app'
* WARNING in use_reloader and --with-threads are not compatible
```

### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

Expected output:
```
  VITE v5.0.8  ready in 234 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Terminal 3 - Browser
Open browser to: `http://localhost:5173`

Expected: ResumeIQ interface loads with purple theme and "Drag your PDF or DOCX here" upload zone

---

## 🔍 Verification Steps

### 1. Backend Health Check
```bash
curl http://localhost:5000/api/health
# Expected: {"status":"ok"}
```

### 2. Frontend Loads
- Open `http://localhost:5173` in browser
- Should see ResumeIQ header and upload zone
- No console errors (check DevTools)

### 3. Test File Upload
- Try uploading a small PDF or DOCX file
- Should see loading spinner
- Should show parsed data (name, email, skills)

### 4. Test Analysis
- Enter a job description
- Click "Analyze Match"
- Should see scores animate
- Should see suggestions appear

### 5. Test PDF Download
- Click "Download PDF Report"
- Should trigger download
- Open PDF to verify formatting

---

## ❌ Common Issues & Solutions

### Issue: Port Already in Use

**Error**: `Address already in use` or `Port 5000 in use`

**Solution**:
```bash
# Find process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :5000
kill -9 <PID>

# Or use different port - edit vite.config.js and app.py
```

---

### Issue: Module Not Found

**Error**: `ModuleNotFoundError: No module named 'flask'`

**Solution**:
```bash
# Activate virtual environment
venv\Scripts\activate  # Windows
source venv/bin/activate  # macOS/Linux

# Reinstall requirements
pip install -r requirements.txt
```

---

### Issue: CORS Error

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:
- Ensure backend running on `http://localhost:5000`
- Ensure frontend running on `http://localhost:5173`
- Check `flask_cors` is installed: `pip list | grep cors`
- Restart backend

---

### Issue: Gemini API Not Working

**Error**: `Error generating suggestions` or `API key not found`

**Solution**:
1. Check `.env` file exists in `backend/` folder
2. Verify API key is correct
3. Check API quota isn't exceeded at https://makersuite.google.com
4. Test API key:
   ```bash
   python -c "
   import os
   from dotenv import load_dotenv
   load_dotenv()
   key = os.getenv('GEMINI_API_KEY')
   print('✓ API Key loaded' if key else '✗ No API key found')
   "
   ```

---

### Issue: File Upload Fails

**Error**: `Only PDF and DOCX files are allowed` or `File size exceeds 5MB limit`

**Solution**:
- Ensure file is PDF or DOCX format
- Check file size: Right-click file → Properties
- File must be < 5MB
- Ensure file isn't corrupted

---

### Issue: SpaCy Model Not Found

**Error**: `OSError: [E050] Can't find model 'en_core_web_sm'`

**Solution**:
```bash
python -m spacy download en_core_web_sm
```

---

### Issue: NLTK Data Missing

**Error**: `LookupError: Resource punkt not found`

**Solution**:
```bash
python -c "import nltk; nltk.download('punkt'); nltk.download('stopwords'); nltk.download('wordnet')"
```

---

### Issue: Node Modules Not Found

**Error**: `Cannot find module 'react'`

**Solution**:
```bash
cd frontend
npm install
npm list  # Verify installation
```

---

### Issue: Frontend Won't Start

**Error**: `Error: EADDRINUSE: address already in use :::5173`

**Solution**:
```bash
# Find process using port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :5173
kill -9 <PID>
```

---

### Issue: React Component Error

**Error**: `TypeError: Cannot read property 'prop' of undefined`

**Solution**:
1. Check browser DevTools Console for detailed error
2. Verify component props are passed correctly
3. Check API responses in Network tab
4. Restart frontend: `npm run dev`

---

### Issue: Slow Performance

**Error**: Analysis takes > 15 seconds

**Solution**:
- Check file size (very large PDFs are slow)
- Check network connection
- Check Gemini API latency
- Restart backend if memory usage high

---

### Issue: PDF Download Doesn't Work

**Error**: Report download button does nothing

**Solution**:
1. Check browser console for errors
2. Verify analysis completed (scores visible)
3. Check browser popup blocker settings
4. Try in incognito/private mode
5. Check `/api/report/<id>` returns PDF

---

### Issue: Animations Not Smooth

**Error**: Janky or stuttering animations

**Solution**:
- Close other browser tabs
- Update GPU drivers
- Check for JS errors in console
- Try different browser
- Reduce animation complexity

---

## 🔧 Advanced Debugging

### Enable Flask Debug Mode
Edit `backend/app.py`:
```python
if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)
```

### View Detailed Logs
Backend:
```python
import logging
logging.basicConfig(level=logging.DEBUG)
```

Frontend:
```javascript
console.log('Debug info:', state);
```

### Test API with Postman
1. Download Postman
2. Import API endpoints
3. Test each route manually

### Check Python Environment
```bash
which python  # macOS/Linux
where python  # Windows
python -m site  # Show packages location
pip freeze  # Show all installed packages
```

---

## ✨ Success Indicators

✅ **Backend is working if:**
- Flask server starts without errors
- Health check returns `{"status": "ok"}`
- No Python import errors

✅ **Frontend is working if:**
- React app loads at localhost:5173
- Upload zone displays
- No red errors in DevTools

✅ **Integration is working if:**
- File upload completes
- Scores and suggestions appear
- PDF download works

✅ **Full workflow works if:**
- You can upload resume
- Enter job description
- Get instant scoring
- Download PDF report

---

## 📊 Performance Baseline

Expected times (first run):
- Backend startup: 3-5 seconds (downloads NLP models)
- Frontend startup: 2-3 seconds
- Resume upload: 1-2 seconds
- Analysis: 5-8 seconds (includes Gemini API call)
- PDF generation: 1 second
- Total first use: ~12-20 seconds

Subsequent runs: 5-10 seconds (models cached)

---

## 🆘 Still Having Issues?

### Step 1: Check Logs
```bash
# Backend errors
# Look at terminal output where you ran `python app.py`

# Frontend errors
# Open DevTools (F12) → Console tab
```

### Step 2: Verify All Services
```bash
# Check backend
curl http://localhost:5000/api/health

# Check frontend
Open http://localhost:5173 in browser

# Check API communication
Check Network tab in DevTools when uploading
```

### Step 3: Review Documentation
- See `README.md` for complete setup
- See `QUICK_REFERENCE.md` for architecture
- See `TESTING_GUIDE.md` for test data

### Step 4: Check System Resources
```bash
# Windows Task Manager
# Check CPU, Memory, Disk usage

# macOS Activity Monitor
# Check RAM and CPU

# Linux top command
top  # or htop
```

### Step 5: Restart Everything
```bash
# Close all terminals
# Close all browser tabs for localhost:5173
# Start fresh:

# Terminal 1
cd backend
venv\Scripts\activate
python app.py

# Terminal 2
cd frontend
npm run dev

# Browser
Open http://localhost:5173
```

---

## 🎯 You're Good to Go!

Once all items are checked, you're ready to:
1. ✅ Upload resumes
2. ✅ Analyze job matches
3. ✅ Get AI suggestions
4. ✅ Download reports
5. ✅ Enjoy ResumeIQ! 🚀

---

**Questions?** Check the documentation files or verify setup step-by-step.
