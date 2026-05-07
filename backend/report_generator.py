from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


SECTION_DESCRIPTIONS = {
    "Missing Skills": "Skills that appear important for the target role but are weak, absent, or not clearly supported in the resume.",
    "Keyword Improvements": "Role-specific words and phrases that should be used naturally so ATS software and recruiters can match the resume to the job.",
    "Formatting Tips": "Layout and structure improvements that make the resume easier for ATS systems to parse and easier for recruiters to scan.",
    "Experience Tips": "Bullet-level improvements that make work history more measurable, relevant, and impact-focused.",
    "Project Suggestions": "Portfolio or project ideas that can prove missing capabilities when direct work experience is limited.",
}


def _safe_list(items, limit=6):
    if not items:
        return ["No items available"]
    return [str(item) for item in items[:limit]]


def _paragraph_list(title, items, styles, limit=6):
    story = [Paragraph(title, styles["SectionTitle"])]
    description = SECTION_DESCRIPTIONS.get(title)
    if description:
        story.append(Paragraph(description, styles["MutedText"]))
    for item in _safe_list(items, limit):
        story.append(Paragraph(f"- {item}", styles["BodyText"]))
    story.append(Spacer(1, 0.15 * inch))
    return story


def generate_pdf_report(resume_data, scores, suggestions):
    """Generate a clean PDF report and return it as bytes."""
    buffer = BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=0.65 * inch,
        leftMargin=0.65 * inch,
        topMargin=0.6 * inch,
        bottomMargin=0.6 * inch,
        title="ResumeIQ Analysis Report",
    )

    base_styles = getSampleStyleSheet()
    styles = {
        "Title": ParagraphStyle(
            "ResumeIQTitle",
            parent=base_styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=22,
            textColor=colors.HexColor("#0F172A"),
            spaceAfter=10,
        ),
        "Subtitle": ParagraphStyle(
            "ResumeIQSubtitle",
            parent=base_styles["BodyText"],
            fontSize=11,
            textColor=colors.HexColor("#475569"),
            spaceAfter=18,
        ),
        "MetaText": ParagraphStyle(
            "ResumeIQMetaText",
            parent=base_styles["BodyText"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#334155"),
        ),
        "MutedText": ParagraphStyle(
            "ResumeIQMuted",
            parent=base_styles["BodyText"],
            fontSize=9,
            leading=13,
            textColor=colors.HexColor("#64748B"),
            spaceAfter=7,
        ),
        "SectionTitle": ParagraphStyle(
            "ResumeIQSectionTitle",
            parent=base_styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=13,
            textColor=colors.HexColor("#4F46E5"),
            spaceBefore=8,
            spaceAfter=8,
        ),
        "BodyText": ParagraphStyle(
            "ResumeIQBody",
            parent=base_styles["BodyText"],
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#1E293B"),
            spaceAfter=5,
        ),
    }

    resume_data = resume_data or {}
    scores = scores or {}
    suggestions = suggestions or {}
    story = []

    candidate_name = resume_data.get("name") or "Candidate"
    mobile_number = resume_data.get("phone") or "Not found in resume"
    email = resume_data.get("email") or "Not found in resume"
    story.append(Paragraph("ResumeIQ Analysis Report", styles["Title"]))
    story.append(Paragraph("AI-powered ATS resume analysis and improvement plan", styles["Subtitle"]))

    client_table = Table(
        [
            ["Client Name", candidate_name],
            ["Mobile Number", mobile_number],
            ["Email", email],
        ],
        colWidths=[1.65 * inch, 3.95 * inch],
    )
    client_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#F1F5F9")),
                ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#0F172A")),
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#CBD5E1")),
                ("PADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(client_table)
    story.append(Spacer(1, 0.2 * inch))

    score_table_data = [
        ["Metric", "Score"],
        ["Overall", f"{scores.get('overall_score', 0)} / 100"],
        ["Skills", f"{scores.get('skills_score', 0)} / 100"],
        ["Keywords", f"{scores.get('keyword_score', 0)} / 100"],
        ["Experience", f"{scores.get('experience_score', 0)} / 100"],
        ["ATS Readiness", f"{scores.get('ats_score', 0)} / 100"],
    ]
    score_table = Table(score_table_data, colWidths=[3.4 * inch, 2.2 * inch])
    score_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0F172A")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                ("BACKGROUND", (0, 1), (-1, -1), colors.HexColor("#F8FAFC")),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F1F5F9")]),
                ("PADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(score_table)
    story.append(Spacer(1, 0.2 * inch))

    skill_table_data = [["Matched Keywords", "Missing Keywords"]]
    matched = _safe_list(scores.get("matched_keywords", []), 8)
    missing = _safe_list(scores.get("missing_keywords", []), 8)
    max_rows = max(len(matched), len(missing))
    for index in range(max_rows):
        skill_table_data.append(
            [
                matched[index] if index < len(matched) else "",
                missing[index] if index < len(missing) else "",
            ]
        )

    skill_table = Table(skill_table_data, colWidths=[2.8 * inch, 2.8 * inch])
    skill_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4F46E5")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("GRID", (0, 0), (-1, -1), 0.35, colors.HexColor("#CBD5E1")),
                ("PADDING", (0, 0), (-1, -1), 7),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    story.append(Paragraph("Skill Match Table", styles["SectionTitle"]))
    story.append(skill_table)
    story.append(Spacer(1, 0.2 * inch))

    story.append(Paragraph("Detailed Recommendations", styles["SectionTitle"]))
    story.append(
        Paragraph(
            "Use these recommendations as a practical editing checklist. Apply only claims that are truthful and supported by your actual work, projects, or training.",
            styles["MutedText"],
        )
    )
    story.extend(_paragraph_list("Missing Skills", suggestions.get("missing_skills", []), styles, limit=8))
    story.extend(_paragraph_list("Keyword Improvements", suggestions.get("keyword_improvements", []), styles, limit=8))
    story.extend(_paragraph_list("Formatting Tips", suggestions.get("formatting_tips", []), styles, limit=8))
    story.extend(_paragraph_list("Experience Tips", suggestions.get("experience_tips", []), styles, limit=8))
    story.extend(_paragraph_list("Project Suggestions", suggestions.get("project_suggestions", []), styles, limit=8))

    summary = suggestions.get("summary_rewrite")
    if summary:
        story.append(Paragraph("Suggested Summary Rewrite", styles["SectionTitle"]))
        story.append(Paragraph(str(summary), styles["BodyText"]))

    document.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
