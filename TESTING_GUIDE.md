# Testing Guide & Examples

## Pre-Flight Checklist

Before running the application, ensure:
- [ ] Python 3.11 is installed
- [ ] Node.js 16+ is installed
- [ ] All dependencies installed via pip and npm
- [ ] SpaCy model downloaded
- [ ] NLTK data downloaded
- [ ] Gemini API key added to backend/.env
- [ ] Both servers start without errors

## Testing the Backend

### 1. Health Check
```bash
curl http://localhost:5000/api/health
# Expected: {"status": "ok"}
```

### 2. Test Resume Upload (PDF)
```bash
# Create a test PDF or use an existing one
curl -F "resume=@sample_resume.pdf" \
  http://localhost:5000/api/upload
  
# Expected response:
{
  "resume_id": "123e4567-e89b-12d3-a456-426614174000",
  "parsed_data": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "555-123-4567",
    "skills": ["python", "react", "sql"],
    "education": ["Bachelor of Science in Computer Science"],
    "experience": ["Senior Developer at Tech Corp"],
    "raw_text": "..."
  }
}
```

### 3. Test Resume Analysis
```bash
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "resume_id": "YOUR_RESUME_ID_HERE",
    "job_description": "We are looking for a Senior Software Engineer with 5+ years of Python experience. Required skills: Python, AWS, Docker, React. Nice to have: Machine Learning, Kubernetes."
  }'

# Expected response:
{
  "scores": {
    "overall_score": 75,
    "skills_score": 80,
    "keyword_score": 70,
    "experience_score": 60,
    "ats_score": 85,
    "matched_keywords": ["python", "aws", "react"],
    "missing_keywords": ["machine learning", "kubernetes"]
  },
  "suggestions": {
    "missing_skills": [...],
    "keyword_improvements": [...],
    "formatting_tips": [...],
    "experience_tips": [...],
    "project_suggestions": [...],
    "summary_rewrite": "..."
  }
}
```

### 4. Test PDF Report Download
```bash
curl http://localhost:5000/api/report/YOUR_RESUME_ID_HERE \
  --output analysis_report.pdf
```

## Testing the Frontend

### 1. Component Testing

#### UploadZone
- Drag a PDF file into the zone
- Check file icon appears
- Try a DOCX file
- Try a file > 5MB (should error)
- Try a .txt file (should error)

#### LoadingSpinner
- Upload a file
- Observe animated spinner
- Check step text cycles every 2 seconds
- Verify progress dots animate

#### ScoreDashboard
- Submit job description
- Watch circular score animate from 0 to final value
- Verify color changes (red < 40, amber 40-70, green > 70)
- Check progress bars animate in sequence
- Verify matched/missing keywords display

#### JobMatchPanel
- Paste a job description
- Click "Analyze Match" button
- Check loading state
- Verify error handling if empty

#### SuggestionFeed
- Check all 5 suggestion cards appear
- Verify cards animate in staggered fashion
- Check colored left borders
- Verify summary rewrite displays

#### App Navigation
- Complete full workflow step by step
- Test "Start Over" button
- Test "Download PDF Report" button
- Verify step transitions are smooth

### 2. Responsive Testing

Test on different screen sizes:
- Desktop (1920x1080)
- Laptop (1366x768)
- Tablet (768x1024)
- Mobile (375x667)

### 3. Browser Testing

Test on:
- Chrome/Chromium ✓
- Firefox ✓
- Safari ✓
- Edge ✓

## Example Test Data

### Sample Resume (Text Format)

```
John Doe
john.doe@email.com | (555) 123-4567

PROFESSIONAL SUMMARY
Experienced Software Engineer with 7+ years developing full-stack web applications
using Python, JavaScript, and cloud technologies. Proven track record of leading
teams and delivering scalable solutions.

SKILLS
Languages: Python, JavaScript, Java, SQL
Web Frameworks: Flask, Django, React, Vue.js
Databases: PostgreSQL, MongoDB, Redis
DevOps: Docker, Kubernetes, AWS, GitLab CI/CD
Tools: Git, Jira, Confluence

EXPERIENCE
Senior Software Engineer | Tech Corp | Jan 2020 - Present
- Led team of 5 developers in building microservices architecture
- Reduced API response time by 40% through optimization
- Implemented CI/CD pipeline using GitLab CI, reducing deployment time from 2 hours to 15 minutes

Full Stack Developer | StartupXYZ | Jun 2017 - Dec 2019
- Designed and built REST APIs using Flask serving 1M+ daily requests
- Developed React frontend with 95% Lighthouse score
- Implemented Docker containerization reducing setup time from 2 hours to 5 minutes

Junior Developer | WebAgency | Jan 2016 - May 2017
- Built responsive websites using HTML, CSS, JavaScript
- Contributed to 10+ client projects
- Improved code quality by introducing ESLint standards

EDUCATION
Bachelor of Science in Computer Science
University of Tech, Graduated 2016

CERTIFICATIONS
- AWS Solutions Architect Associate
- Docker Certified Associate
```

### Sample Job Description

```
Senior Python Developer - Remote

About Us:
We're a fast-growing AI startup revolutionizing the financial industry.

The Role:
We're seeking a Senior Python Developer to lead our backend team. You'll architect
scalable microservices, mentor junior developers, and directly impact our product.

Requirements:
- 5+ years Python development experience
- Strong knowledge of REST APIs and microservices architecture
- Experience with cloud platforms (AWS/GCP/Azure)
- SQL and NoSQL database expertise
- Understanding of DevOps practices and containerization
- Experience with machine learning frameworks (TensorFlow, PyTorch)

Nice to Have:
- Experience with Kubernetes
- Knowledge of event-driven architecture
- Open source contributions
- Experience with financial systems

Compensation:
$150,000 - $200,000 + equity + benefits
```

## Performance Testing

### Measure Times

Use browser DevTools Network tab:

```
Resume Upload: ~1-2 seconds
Resume Parsing: ~500ms
Skill Extraction: ~100ms
Job Matching: ~300ms
Gemini Suggestions: ~3-5 seconds
PDF Report Generation: ~500ms
Total Workflow: ~5-10 seconds
```

### Load Testing Script

```python
# test_load.py
import requests
import time

BASE_URL = "http://localhost:5000/api"

def test_health():
    start = time.time()
    response = requests.get(f"{BASE_URL}/health")
    print(f"Health check: {time.time() - start:.2f}s")
    assert response.status_code == 200

def test_upload_and_analyze():
    # Upload
    with open("sample_resume.pdf", "rb") as f:
        start = time.time()
        response = requests.post(
            f"{BASE_URL}/upload",
            files={"resume": f}
        )
        upload_time = time.time() - start
        print(f"Upload: {upload_time:.2f}s")
        assert response.status_code == 200
        data = response.json()
        resume_id = data["resume_id"]

    # Analyze
    start = time.time()
    response = requests.post(
        f"{BASE_URL}/analyze",
        json={
            "resume_id": resume_id,
            "job_description": "Senior Python Developer..."
        }
    )
    analyze_time = time.time() - start
    print(f"Analysis: {analyze_time:.2f}s")
    assert response.status_code == 200

if __name__ == "__main__":
    test_health()
    test_upload_and_analyze()
```

Run with:
```bash
python test_load.py
```

## Error Scenarios to Test

### 1. Invalid File Upload
```bash
# Too large
curl -F "resume=@large_file.pdf" http://localhost:5000/api/upload
# Expected: 400 error - "File size exceeds 5MB limit"

# Wrong format
curl -F "resume=@document.txt" http://localhost:5000/api/upload
# Expected: 400 error - "Only PDF and DOCX files are allowed"

# Corrupted file
curl -F "resume=@corrupted.pdf" http://localhost:5000/api/upload
# Expected: 400 error - "Error parsing file"
```

### 2. Invalid Analysis Request
```bash
# Missing job description
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"resume_id": "uuid"}'
# Expected: 400 error

# Invalid resume ID
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "resume_id": "invalid-uuid",
    "job_description": "..."
  }'
# Expected: 404 error - "Resume not found"
```

### 3. Network Errors
- Test with backend offline (should show connection error in frontend)
- Test with slow network (should show loading states)
- Test with network timeout (should retry or show error)

## Debugging Tips

### Backend Debugging

Add print statements:
```python
@app.route('/api/upload', methods=['POST'])
def upload_resume():
    print(f"[DEBUG] File received: {request.files}")
    print(f"[DEBUG] File size: {file.size}")
    # ... rest of code
```

Use Flask debugger:
```python
if __name__ == '__main__':
    app.run(debug=True, host='localhost', port=5000)
```

Check logs:
```bash
# On Windows
type output.log

# On macOS/Linux
tail -f output.log
```

### Frontend Debugging

Open DevTools Console:
- Check for JavaScript errors
- Monitor API calls in Network tab
- Use React DevTools to inspect components
- Use Framer Motion console for animation debugging

Example React console logs:
```javascript
console.log('Current step:', currentStep);
console.log('Analysis results:', analysisResults);
console.log('Scores:', analysisResults.scores);
```

## Automated Testing Commands

### Backend Tests
```bash
cd backend
python -m pytest tests/ -v
```

### Frontend Tests
```bash
cd frontend
npm test
```

### E2E Testing
```bash
# Using Cypress (if installed)
npm run cypress:open
```

## Success Criteria

✓ All 4 app steps work sequentially
✓ Scores display correctly and animate
✓ Suggestions appear with proper formatting
✓ PDF downloads without errors
✓ Error messages appear for invalid inputs
✓ UI is responsive on all screen sizes
✓ Animations are smooth (60fps)
✓ No console errors
✓ All API endpoints respond correctly

---

**Testing Complete?** You're ready for production!
