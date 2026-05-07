import json
import os
import re

from dotenv import load_dotenv
import google.generativeai as genai


FALLBACK_SUGGESTIONS = {
    "missing_skills": [
        "Add the most important job-specific skills from the target role only when you can support them with real work, coursework, certifications, or project examples.",
        "Place core technical skills near the top of the resume and repeat the strongest ones naturally inside experience bullets so both ATS systems and recruiters can find them.",
        "If a required skill is missing, build a small project or portfolio proof point around that skill before adding it to the resume."
    ],
    "keyword_improvements": [
        "Mirror important role keywords from the job description in the summary, skills, and experience sections without keyword stuffing.",
        "Use the exact wording for tools, frameworks, job titles, and business domains when it truthfully matches your experience.",
        "Prioritize keywords that appear repeatedly in the job description or are listed under required qualifications."
    ],
    "formatting_tips": [
        "Use standard section headings such as Summary, Skills, Experience, Projects, Education, and Certifications so ATS parsers can classify content correctly.",
        "Keep dates, job titles, company names, and locations consistent across every role.",
        "Avoid tables, text boxes, heavy graphics, and multi-column layouts when applying through ATS portals."
    ],
    "experience_tips": [
        "Rewrite experience bullets with action verbs, measurable outcomes, tools used, and business impact.",
        "Convert responsibility-based bullets into achievement-based bullets by adding scope, metric, and result.",
        "For each major role, include at least two bullets that connect directly to the target job requirements."
    ],
    "project_suggestions": [
        "Add one targeted project that demonstrates the core tools and responsibilities from the job description.",
        "Write project bullets with the same structure as work experience: problem, action, tools, and measurable result.",
        "Include links to GitHub, portfolio pages, dashboards, or demos when available."
    ],
    "summary_rewrite": "Results-driven candidate with relevant technical skills, practical project experience, and a focus on measurable business outcomes. Skilled at applying role-specific tools, communicating impact clearly, and improving business results through structured problem solving.",
}


def init_gemini():
    """Configure Gemini from the backend .env file."""
    load_dotenv()
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None
    genai.configure(api_key=api_key)
    return genai.GenerativeModel("gemini-1.5-flash")


def _extract_json(text):
    if not text:
        raise ValueError("Empty Gemini response")

    stripped = text.strip()
    if stripped.startswith("```"):
        stripped = re.sub(r"^```(?:json)?", "", stripped, flags=re.IGNORECASE).strip()
        stripped = re.sub(r"```$", "", stripped).strip()

    try:
        return json.loads(stripped)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", stripped, flags=re.DOTALL)
        if not match:
            raise
        return json.loads(match.group(0))


def _normalize_response(data):
    normalized = FALLBACK_SUGGESTIONS.copy()
    for key in normalized:
        value = data.get(key) if isinstance(data, dict) else None
        if key == "summary_rewrite":
            if isinstance(value, str) and value.strip():
                normalized[key] = value.strip()
        elif isinstance(value, list):
            normalized[key] = [str(item).strip() for item in value if str(item).strip()][:8]
            if not normalized[key]:
                normalized[key] = FALLBACK_SUGGESTIONS[key]
        elif isinstance(value, str) and value.strip():
            normalized[key] = [value.strip()]
    return normalized


def generate_suggestions(resume_text, job_description, scores_dict):
    prompt = f"""
You are a professional resume coach. Analyze this resume against the job description and return ONLY a valid JSON object with these exact keys: missing_skills, keyword_improvements, formatting_tips, experience_tips, project_suggestions, summary_rewrite. No markdown, no extra text.
For each list key, return 3 to 5 complete, specific, actionable suggestions. Each suggestion must explain what to change, why it matters for ATS/recruiters, and where to place it in the resume when relevant. The summary_rewrite must be a polished 3 to 4 sentence professional resume summary tailored to the job description.

Resume:
{(resume_text or '')[:12000]}

Job Description:
{(job_description or '')[:8000]}

Scores:
{json.dumps(scores_dict or {}, indent=2)}
"""

    try:
        model = init_gemini()
        if model is None:
            return FALLBACK_SUGGESTIONS.copy()
        response = model.generate_content(prompt)
        parsed = _extract_json(getattr(response, "text", ""))
        return _normalize_response(parsed)
    except Exception:
        return FALLBACK_SUGGESTIONS.copy()
