import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, FileText, ScanLine, UploadCloud, Zap } from "lucide-react";

const MAX_SIZE = 5 * 1024 * 1024;
const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export default function UploadZone({ onFileSelect = () => {}, loading = false, compact = false }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  const validateAndSend = (file) => {
    if (!file) return;

    const extension = file.name.split(".").pop()?.toLowerCase();
    const validExtension = extension === "pdf" || extension === "docx";
    const validMime = ACCEPTED_TYPES.includes(file.type) || validExtension;

    if (!validMime) {
      setError("Upload a PDF or DOCX resume.");
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("File size must be 5MB or smaller.");
      setSelectedFile(null);
      return;
    }

    setError("");
    setSelectedFile(file);
    onFileSelect(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);
    validateAndSend(event.dataTransfer.files?.[0]);
  };

  return (
    <motion.div
      className={`glass-panel gradient-border relative isolate w-full overflow-hidden rounded-[2rem] p-5 text-resumeiq-white ${
        compact ? "max-w-none" : "max-w-3xl"
      }`}
      animate={{
        y: compact ? 0 : [0, -8, 0],
        borderColor: dragActive ? "#4DEBFF" : "rgba(245,247,250,0.14)",
      }}
      transition={{ y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
      onDragOver={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
    >
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
      <motion.div
        className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-resumeiq-pink/20 blur-3xl"
        animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.78, 0.45] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute -bottom-24 left-10 h-60 w-60 rounded-full bg-resumeiq-cyan/15 blur-3xl"
        animate={{ x: [0, 28, 0], opacity: [0.35, 0.7, 0.35] }}
        transition={{ duration: 5, repeat: Infinity }}
      />

      <div className="relative z-10 grid gap-5 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
        <motion.button
          type="button"
          className="shine group relative min-h-64 overflow-hidden rounded-[1.5rem] border border-white/15 bg-gradient-to-br from-resumeiq-burgundy/80 via-resumeiq-maroon/70 to-resumeiq-navy/80 p-6 text-left shadow-glow disabled:opacity-70"
          whileHover={{ scale: loading ? 1 : 1.018, rotateX: loading ? 0 : 2, rotateY: loading ? 0 : -2 }}
          whileTap={{ scale: loading ? 1 : 0.985 }}
          disabled={loading}
          onClick={() => inputRef.current?.click()}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.20),transparent_18rem)]" />
          <div className="absolute left-8 right-8 top-1/2 h-px bg-resumeiq-cyan/60 shadow-cyan" />
          <motion.div
            className="absolute left-0 right-0 top-6 h-20 bg-gradient-to-b from-transparent via-resumeiq-cyan/20 to-transparent"
            animate={{ y: [0, 190, 0], opacity: [0.2, 0.85, 0.2] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10 flex h-full flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
                <UploadCloud className="h-7 w-7 text-resumeiq-cyan" />
              </div>
              <span className="rounded-full border border-resumeiq-cyan/30 bg-resumeiq-cyan/10 px-3 py-1 text-xs font-black uppercase tracking-[0.22em] text-resumeiq-cyan">
                Drag Drop
              </span>
            </div>

            <div>
              <p className="text-2xl font-black leading-tight sm:text-3xl">Analyze Resume</p>
              <p className="mt-3 max-w-sm text-sm font-semibold leading-6 text-white/72">
                Drop your PDF or DOCX to launch the AI scan, ATS score, keyword map, and resume enhancement report.
              </p>
            </div>
          </div>
        </motion.button>

        <div className="rounded-[1.5rem] border border-white/10 bg-white/[0.06] p-5">
          <div className="flex items-start gap-4">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-resumeiq-pink/15">
              <span className="absolute inset-0 rounded-2xl ring-1 ring-resumeiq-pink/40" />
              <span className="absolute inset-0 animate-pulseRing rounded-2xl border border-resumeiq-pink/30" />
              <FileText className="relative h-8 w-8 text-resumeiq-pink" />
            </div>
            <div>
              <p className="text-xl font-black">Glass ATS Upload Console</p>
              <p className="mt-2 text-sm font-medium leading-6 text-white/68">
                PDF and DOCX only. Max 5MB. The analyzer extracts skills, keywords, sections, and match signals.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { icon: ScanLine, label: "AI Scan" },
              { icon: Zap, label: "ATS Score" },
              { icon: CheckCircle2, label: "PDF Report" },
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-black/20 p-4"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.08 }}
                >
                  <Icon className="h-5 w-5 text-resumeiq-cyan" />
                  <p className="mt-3 text-sm font-black">{item.label}</p>
                </motion.div>
              );
            })}
          </div>

          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={(event) => validateAndSend(event.target.files?.[0])}
            disabled={loading}
          />

          <AnimatePresence>
            {selectedFile && (
              <motion.div
                className="mt-5 flex items-center gap-3 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm font-bold text-emerald-100"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
              >
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                <span className="truncate">{selectedFile.name}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.p
                className="mt-4 rounded-2xl border border-red-300/20 bg-red-500/15 px-4 py-3 text-sm font-bold text-red-100"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
