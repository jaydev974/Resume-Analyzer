import os
import uuid
from datetime import datetime

from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from io import BytesIO

from matcher import score_resume
from report_generator import generate_pdf_report
from resume_parser import extract_text_from_docx, extract_text_from_pdf, parse_resume
from skill_extractor import extract_skills, load_nlp_models
from suggestion_engine import generate_suggestions


MAX_FILE_SIZE = 5 * 1024 * 1024
ALLOWED_EXTENSIONS = {"pdf", "docx"}

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])

resume_store = {}


def _error(message, status_code=400):
    return jsonify({"error": message}), status_code


def _extension(filename):
    if not filename or "." not in filename:
        return ""
    return filename.rsplit(".", 1)[1].lower()


def _validate_upload(file_storage):
    if file_storage is None:
        return "A resume file is required."

    ext = _extension(file_storage.filename)
    if ext not in ALLOWED_EXTENSIONS:
        return "Only PDF and DOCX files are supported."

    file_storage.stream.seek(0, os.SEEK_END)
    size = file_storage.stream.tell()
    file_storage.stream.seek(0)

    if size == 0:
        return "The uploaded file is empty."
    if size > MAX_FILE_SIZE:
        return "Resume file must be 5MB or smaller."
    return None


def _get_resume_or_error(resume_id):
    if not resume_id:
        return None, ("resume_id is required.", 400)
    resume_record = resume_store.get(resume_id)
    if not resume_record:
        return None, ("Resume not found. Upload the resume again.", 404)
    return resume_record, None


@app.route("/api/health", methods=["GET"])
def health():
    try:
        return jsonify({"status": "ok"})
    except Exception as exc:
        return _error(str(exc), 500)


@app.route("/api/upload", methods=["POST"])
def upload_resume():
    try:
        file_storage = request.files.get("resume")
        validation_error = _validate_upload(file_storage)
        if validation_error:
            return _error(validation_error, 400)

        file_bytes = file_storage.read()
        ext = _extension(file_storage.filename)
        if ext == "pdf":
            extracted_text = extract_text_from_pdf(file_bytes)
        else:
            extracted_text = extract_text_from_docx(file_bytes)

        if not extracted_text.strip():
            return _error("Could not extract text from this resume.", 400)

        parsed_data = parse_resume(extracted_text)
        parsed_data["skills"] = extract_skills(extracted_text)

        resume_id = str(uuid.uuid4())
        resume_store[resume_id] = {
            "filename": file_storage.filename,
            "parsed_data": parsed_data,
            "scores": None,
            "suggestions": None,
            "created_at": datetime.utcnow().isoformat() + "Z",
        }

        return jsonify({"resume_id": resume_id, "parsed_data": parsed_data})
    except Exception as exc:
        return _error(str(exc), 500)


@app.route("/api/analyze", methods=["POST"])
def analyze_resume():
    try:
        payload = request.get_json(silent=True) or {}
        resume_id = payload.get("resume_id")
        job_description = (payload.get("job_description") or "").strip()

        resume_record, resume_error = _get_resume_or_error(resume_id)
        if resume_error:
            return _error(*resume_error)
        if not job_description:
            return _error("job_description is required.", 400)

        parsed_data = resume_record["parsed_data"]
        scores = score_resume(parsed_data, job_description)
        suggestions = generate_suggestions(parsed_data.get("raw_text", ""), job_description, scores)

        resume_record["scores"] = scores
        resume_record["suggestions"] = suggestions
        resume_record["job_description"] = job_description

        return jsonify({"scores": scores, "suggestions": suggestions})
    except Exception as exc:
        return _error(str(exc), 500)


@app.route("/api/report/<resume_id>", methods=["GET"])
def report_by_id(resume_id):
    try:
        resume_record, resume_error = _get_resume_or_error(resume_id)
        if resume_error:
            return _error(*resume_error)

        parsed_data = resume_record["parsed_data"]
        scores = resume_record.get("scores") or score_resume(parsed_data, resume_record.get("job_description", ""))
        suggestions = resume_record.get("suggestions") or generate_suggestions(
            parsed_data.get("raw_text", ""),
            resume_record.get("job_description", ""),
            scores,
        )
        pdf_bytes = generate_pdf_report(parsed_data, scores, suggestions)

        safe_name = "".join(ch for ch in (parsed_data.get("name") or "resume") if ch.isalnum() or ch in ("-", "_"))
        filename = f"{safe_name or 'resume'}-ResumeIQ-report.pdf"
        return send_file(
            BytesIO(pdf_bytes),
            mimetype="application/pdf",
            as_attachment=True,
            download_name=filename,
        )
    except Exception as exc:
        return _error(str(exc), 500)


@app.route("/api/report/", methods=["GET"])
def report_query():
    try:
        resume_id = request.args.get("resume_id")
        if not resume_id:
            return _error("resume_id query parameter is required.", 400)
        return report_by_id(resume_id)
    except Exception as exc:
        return _error(str(exc), 500)


if __name__ == "__main__":
    with app.app_context():
        load_nlp_models()
    app.run(host="0.0.0.0", port=5000, debug=False)
