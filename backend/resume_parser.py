import io
import re

import fitz
from docx import Document

from skill_extractor import extract_skills


EMAIL_PATTERN = re.compile(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b")
PHONE_PATTERN = re.compile(
    r"(?:(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}|\+?\d[\d\s().-]{8,}\d)"
)

SECTION_ALIASES = {
    "education": {"education", "academic background", "academics", "qualifications"},
    "experience": {
        "experience",
        "work experience",
        "professional experience",
        "employment",
        "work history",
        "career history",
    },
}


def extract_text_from_pdf(file_bytes):
    """Extract plain text from PDF bytes using PyMuPDF."""
    text_parts = []
    with fitz.open(stream=file_bytes, filetype="pdf") as document:
        for page in document:
            text_parts.append(page.get_text("text"))
    return "\n".join(part.strip() for part in text_parts if part.strip())


def extract_text_from_docx(file_bytes):
    """Extract plain text from DOCX bytes using python-docx."""
    document = Document(io.BytesIO(file_bytes))
    paragraphs = [paragraph.text.strip() for paragraph in document.paragraphs if paragraph.text.strip()]

    table_text = []
    for table in document.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                table_text.append(" | ".join(cells))

    return "\n".join(paragraphs + table_text)


def _first_non_empty_line(text):
    for line in text.splitlines():
        cleaned = line.strip()
        if not cleaned:
            continue
        if EMAIL_PATTERN.search(cleaned) or PHONE_PATTERN.search(cleaned):
            continue
        if len(cleaned.split()) <= 8:
            return cleaned
    return "Unknown Candidate"


def _collect_section_lines(text, section_name):
    target_headers = SECTION_ALIASES[section_name]
    all_headers = set().union(*SECTION_ALIASES.values()).union(
        {
            "skills",
            "technical skills",
            "projects",
            "certifications",
            "summary",
            "profile",
            "objective",
            "awards",
        }
    )

    lines = [line.strip(" :-\t") for line in text.splitlines()]
    collecting = False
    collected = []

    for line in lines:
        if not line:
            continue

        normalized = line.lower().strip()
        normalized = re.sub(r"[^a-z\s]", "", normalized)
        normalized = re.sub(r"\s+", " ", normalized).strip()

        if normalized in target_headers:
            collecting = True
            continue

        if collecting and normalized in all_headers:
            break

        if collecting:
            collected.append(line)

    return collected[:12]


def parse_resume(text):
    """Parse basic resume fields from extracted text."""
    safe_text = text or ""
    email_match = EMAIL_PATTERN.search(safe_text)
    phone_match = PHONE_PATTERN.search(safe_text)

    return {
        "name": _first_non_empty_line(safe_text),
        "email": email_match.group(0) if email_match else "",
        "phone": phone_match.group(0).strip() if phone_match else "",
        "skills": extract_skills(safe_text),
        "education": _collect_section_lines(safe_text, "education"),
        "experience": _collect_section_lines(safe_text, "experience"),
        "raw_text": safe_text,
    }
