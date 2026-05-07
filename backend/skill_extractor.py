import re
from functools import lru_cache

import nltk
import spacy
from sklearn.feature_extraction.text import TfidfVectorizer


SKILL_TAXONOMY = [
    "Python",
    "Java",
    "JavaScript",
    "TypeScript",
    "C",
    "C++",
    "C#",
    "Go",
    "Ruby",
    "PHP",
    "Swift",
    "Kotlin",
    "R",
    "Scala",
    "SQL",
    "MySQL",
    "PostgreSQL",
    "MongoDB",
    "Redis",
    "Oracle",
    "SQLite",
    "HTML",
    "CSS",
    "React",
    "Angular",
    "Vue",
    "Node.js",
    "Express",
    "Flask",
    "Django",
    "FastAPI",
    "Spring Boot",
    "REST API",
    "GraphQL",
    "Microservices",
    "Machine Learning",
    "Deep Learning",
    "Natural Language Processing",
    "Computer Vision",
    "Data Science",
    "Data Analysis",
    "Data Visualization",
    "Pandas",
    "NumPy",
    "Scikit-learn",
    "TensorFlow",
    "PyTorch",
    "Keras",
    "OpenCV",
    "NLTK",
    "SpaCy",
    "Power BI",
    "Tableau",
    "Excel",
    "Git",
    "GitHub",
    "GitLab",
    "Docker",
    "Kubernetes",
    "Jenkins",
    "CI/CD",
    "AWS",
    "Azure",
    "Google Cloud",
    "Firebase",
    "Linux",
    "Bash",
    "Terraform",
    "Ansible",
    "Agile",
    "Scrum",
    "Jira",
    "Product Management",
    "Project Management",
    "UI/UX",
    "Figma",
    "Responsive Design",
    "Testing",
    "Unit Testing",
    "Integration Testing",
    "Selenium",
    "Cypress",
    "Security",
    "OAuth",
    "JWT",
    "Communication",
    "Leadership",
    "Teamwork",
    "Problem Solving",
    "Critical Thinking",
    "Time Management",
    "Adaptability",
    "Creativity",
    "Collaboration",
    "Mentoring",
    "Presentation",
    "Customer Service",
]


@lru_cache(maxsize=1)
def load_nlp_models():
    """Load SpaCy and ensure NLTK data is available."""
    for package in ("punkt", "stopwords", "wordnet"):
        try:
            nltk.data.find(f"tokenizers/{package}" if package == "punkt" else f"corpora/{package}")
        except LookupError:
            nltk.download(package, quiet=True)

    try:
        return spacy.load("en_core_web_sm")
    except OSError:
        return spacy.blank("en")


def _skill_pattern(skill):
    escaped = re.escape(skill.lower())
    escaped = escaped.replace(r"\ ", r"[\s-]+")
    escaped = escaped.replace(r"\.", r"[.\s]?")
    return re.compile(rf"(?<![a-z0-9+#]){escaped}(?![a-z0-9+#])", re.IGNORECASE)


def extract_skills(text):
    """Return taxonomy skills found in text using case-insensitive matching."""
    if not text:
        return []

    matches = []
    for skill in SKILL_TAXONOMY:
        if _skill_pattern(skill).search(text):
            matches.append(skill)
    return sorted(set(matches), key=lambda item: item.lower())


def extract_keywords(text):
    """Return the top 15 TF-IDF keywords from a single resume or job text."""
    if not text or not text.strip():
        return []

    load_nlp_models()
    cleaned = re.sub(r"[^A-Za-z0-9+#.\s-]", " ", text)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    if not cleaned:
        return []

    vectorizer = TfidfVectorizer(
        stop_words="english",
        ngram_range=(1, 2),
        max_features=60,
        token_pattern=r"(?u)\b[A-Za-z][A-Za-z0-9+#.-]{1,}\b",
    )

    try:
        matrix = vectorizer.fit_transform([cleaned])
    except ValueError:
        return []

    scores = matrix.toarray()[0]
    terms = vectorizer.get_feature_names_out()
    ranked = sorted(zip(terms, scores), key=lambda item: item[1], reverse=True)
    return [term.title() for term, score in ranked[:15] if score > 0]
