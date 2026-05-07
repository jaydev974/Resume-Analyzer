import re

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from skill_extractor import extract_keywords, extract_skills


def calculate_similarity(resume_text, job_description):
    """Calculate cosine similarity between resume and job description."""
    resume_text = resume_text or ""
    job_description = job_description or ""

    if not resume_text.strip() or not job_description.strip():
        return 0.0

    vectorizer = TfidfVectorizer(stop_words="english", ngram_range=(1, 2))
    try:
        matrix = vectorizer.fit_transform([resume_text, job_description])
    except ValueError:
        return 0.0

    return float(cosine_similarity(matrix[0:1], matrix[1:2])[0][0])


def _normalize_terms(terms):
    normalized = set()
    for term in terms:
        value = re.sub(r"[^a-z0-9+#.\s-]", " ", term.lower())
        value = re.sub(r"\s+", " ", value).strip()
        if value:
            normalized.add(value)
    return normalized


def _percentage(part, total):
    if total <= 0:
        return 0
    return max(0, min(100, int(round((part / total) * 100))))


def _experience_score(resume_data):
    experience = resume_data.get("experience") or []
    raw_text = resume_data.get("raw_text") or ""
    year_hits = len(re.findall(r"\b(?:19|20)\d{2}\b|\b\d+\+?\s+years?\b", raw_text, re.IGNORECASE))

    score = 30
    if experience:
        score += min(45, len(experience) * 10)
    if year_hits:
        score += min(25, year_hits * 5)
    return max(0, min(100, score))


def _ats_score(resume_data):
    score = 25
    if resume_data.get("email"):
        score += 15
    if resume_data.get("phone"):
        score += 15
    if resume_data.get("skills"):
        score += 20
    if resume_data.get("education"):
        score += 10
    if resume_data.get("experience"):
        score += 15
    return max(0, min(100, score))


def score_resume(resume_data_dict, job_description_text):
    resume_data = resume_data_dict or {}
    resume_text = resume_data.get("raw_text") or ""
    job_description = job_description_text or ""

    resume_skills = _normalize_terms(resume_data.get("skills") or extract_skills(resume_text))
    job_skills = _normalize_terms(extract_skills(job_description))
    resume_keywords = _normalize_terms(extract_keywords(resume_text))
    job_keywords = _normalize_terms(extract_keywords(job_description))

    expected_terms = job_skills.union(job_keywords)
    present_terms = resume_skills.union(resume_keywords)
    matched_terms = sorted(expected_terms.intersection(present_terms))
    missing_terms = sorted(expected_terms.difference(present_terms))

    skills_score = _percentage(len(resume_skills.intersection(job_skills)), len(job_skills)) if job_skills else 75
    keyword_score = _percentage(len(resume_keywords.intersection(job_keywords)), len(job_keywords)) if job_keywords else 70
    experience_score = _experience_score(resume_data)
    ats_score = _ats_score(resume_data)
    similarity_score = int(round(calculate_similarity(resume_text, job_description) * 100))

    overall_score = int(
        round(
            (skills_score * 0.30)
            + (keyword_score * 0.25)
            + (experience_score * 0.20)
            + (ats_score * 0.15)
            + (similarity_score * 0.10)
        )
    )

    return {
        "overall_score": max(0, min(100, overall_score)),
        "skills_score": max(0, min(100, skills_score)),
        "keyword_score": max(0, min(100, keyword_score)),
        "experience_score": max(0, min(100, experience_score)),
        "ats_score": max(0, min(100, ats_score)),
        "matched_keywords": [term.title() for term in matched_terms[:20]],
        "missing_keywords": [term.title() for term in missing_terms[:20]],
    }
