import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000",
  timeout: 120000,
});

export async function uploadResume(file) {
  const formData = new FormData();
  formData.append("resume", file);

  const response = await api.post("/api/upload", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
}

export async function analyzeResume(resumeId, jobDescription) {
  const response = await api.post("/api/analyze", {
    resume_id: resumeId,
    job_description: jobDescription,
  });
  return response.data;
}

export async function downloadReport(resumeId) {
  const response = await api.get(`/api/report/${resumeId}`, {
    responseType: "blob",
  });

  const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = "ResumeIQ-report.pdf";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}
