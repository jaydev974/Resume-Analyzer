import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BrainCircuit, FileScan, Loader2, Radar, Sparkles, Target } from "lucide-react";

import { analyzeResume } from "../api/resumeApi";

function KeywordGroup({ title, items = [], tone = "green" }) {
  const classes =
    tone === "green"
      ? "bg-emerald-300/10 text-emerald-100 ring-emerald-300/20"
      : "bg-resumeiq-pink/10 text-pink-100 ring-resumeiq-pink/25";

  return (
    <div>
      <h3 className="text-xs font-black uppercase tracking-[0.24em] text-white/42">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        <AnimatePresence>
          {items.length === 0 ? (
            <span className="text-sm font-semibold text-white/38">Awaiting scan output</span>
          ) : (
            items.map((item, index) => (
              <motion.span
                key={`${title}-${item}`}
                className={`rounded-full px-3 py-1 text-sm font-bold ring-1 ${classes}`}
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ delay: index * 0.04 }}
              >
                {item}
              </motion.span>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function JobMatchPanel({ resumeId = "", onResults = () => {} }) {
  const [jobDescription, setJobDescription] = useState("");
  const [previewScores, setPreviewScores] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!jobDescription.trim()) {
      setError("Paste a job description before analyzing.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      const data = await analyzeResume(resumeId, jobDescription);
      setPreviewScores(data.scores);
      onResults(data);
    } catch (apiError) {
      setError(apiError.response?.data?.error || "Could not analyze this resume.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.section
      id="analyzer"
      className="relative mx-auto grid w-full max-w-7xl gap-6 lg:grid-cols-[1.1fr_0.9fr]"
      initial={{ opacity: 0, y: 36 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
    >
      <form onSubmit={handleSubmit} className="glass-panel relative overflow-hidden rounded-[2rem] p-6 text-resumeiq-white">
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-resumeiq-cyan to-transparent" />
        <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-resumeiq-purple/20 blur-3xl" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full border border-resumeiq-cyan/20 bg-resumeiq-cyan/10 px-4 py-2 text-xs font-black uppercase tracking-[0.24em] text-resumeiq-cyan">
            <Radar className="h-4 w-4" />
            Job Role Analyzer
          </p>
          <h2 className="mt-5 max-w-2xl font-display text-4xl font-black leading-tight sm:text-5xl">
            Target the exact role before you apply.
          </h2>
        </div>

        <div className="relative mt-6 overflow-hidden rounded-[1.5rem] border border-white/12 bg-black/25">
          <motion.div
            className="pointer-events-none absolute left-0 right-0 top-0 h-24 bg-gradient-to-b from-transparent via-resumeiq-cyan/16 to-transparent"
            animate={{ y: [0, 270, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
          <textarea
            className="relative min-h-80 w-full resize-y bg-transparent p-5 text-base font-medium leading-7 text-white/86 outline-none placeholder:text-white/32"
            placeholder="Paste the full job description here..."
            value={jobDescription}
            onChange={(event) => setJobDescription(event.target.value)}
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <motion.button
            type="submit"
            className="shine inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-r from-resumeiq-burgundy via-resumeiq-purple to-resumeiq-pink px-8 py-4 text-base font-black text-white shadow-purple disabled:opacity-70"
            whileHover={{ scale: submitting ? 1 : 1.04, y: submitting ? 0 : -2 }}
            whileTap={{ scale: submitting ? 1 : 0.97 }}
            disabled={submitting || !resumeId}
          >
            {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
            {submitting ? "Analyzing Match" : "Analyze Match"}
          </motion.button>
          <AnimatePresence>
            {error && (
              <motion.p
                className="text-sm font-bold text-pink-100"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>

      <aside className="glass-panel relative overflow-hidden rounded-[2rem] p-6 text-resumeiq-white">
        <div className="absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-resumeiq-pink/20 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-white/42">Live Intelligence</p>
              <h3 className="mt-3 text-2xl font-black">AI match telemetry</h3>
            </div>
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-resumeiq-cyan/20 bg-resumeiq-cyan/10">
              <span className="absolute inset-0 animate-pulseRing rounded-2xl border border-resumeiq-cyan/25" />
              <BrainCircuit className="h-8 w-8 text-resumeiq-cyan" />
            </div>
          </div>

          <div className="mt-7 rounded-[1.5rem] border border-white/10 bg-black/25 p-5">
            <div className="flex items-center gap-3">
              <FileScan className="h-5 w-5 text-resumeiq-pink" />
              <span className="text-sm font-black uppercase tracking-[0.18em] text-white/62">Resume Preview Panel</span>
            </div>
            <div className="mt-5 space-y-3">
              {[86, 64, 78, 48, 72].map((width, index) => (
                <motion.div
                  key={index}
                  className="h-2 rounded-full bg-gradient-to-r from-white/50 to-white/10"
                  initial={{ width: "18%" }}
                  animate={{ width: `${width}%` }}
                  transition={{ duration: 1, delay: index * 0.08 }}
                />
              ))}
            </div>
          </div>

          <div className="mt-7 space-y-6">
            <KeywordGroup title="Matched Keywords" items={previewScores?.matched_keywords || []} tone="green" />
            <KeywordGroup title="Missing Keywords" items={previewScores?.missing_keywords || []} tone="red" />
          </div>
        </div>
      </aside>
    </motion.section>
  );
}
