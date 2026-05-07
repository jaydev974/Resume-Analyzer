import { useEffect, useState } from "react";
import { animate, motion, useMotionValue } from "framer-motion";
import { Activity, Gauge, ShieldCheck, Sparkles, Target } from "lucide-react";

function scoreColor(score) {
  if (score < 40) return "#FF4D8D";
  if (score <= 70) return "#F59E0B";
  return "#4DEBFF";
}

function MiniScoreBar({ label, value = 0, delay = 0, icon: Icon = Activity }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
      <div className="mb-3 flex items-center justify-between text-sm font-bold text-white/78">
        <span className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-resumeiq-cyan" />
          {label}
        </span>
        <span>{value}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-resumeiq-pink via-resumeiq-purple to-resumeiq-cyan"
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.9, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function ScoreDashboard({ scores = {} }) {
  const score = Number(scores.overall_score || 0);
  const motionScore = useMotionValue(0);
  const [displayScore, setDisplayScore] = useState(0);
  const circumference = 2 * Math.PI * 58;
  const ringColor = scoreColor(score);

  useEffect(() => {
    const unsubscribe = motionScore.on("change", (latest) => setDisplayScore(Math.round(latest)));
    const controls = animate(motionScore, score, { duration: 1.25, ease: "easeOut" });
    return () => {
      unsubscribe();
      controls.stop();
    };
  }, [motionScore, score]);

  return (
    <motion.section
      className="glass-panel relative overflow-hidden rounded-[2rem] p-6 text-resumeiq-white"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55 }}
    >
      <div className="absolute -right-20 -top-24 h-56 w-56 rounded-full bg-resumeiq-cyan/10 blur-3xl" />
      <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
      <div className="relative flex flex-col items-center gap-6">
        <div className="relative h-52 w-52">
          <svg className="-rotate-90 drop-shadow-[0_0_22px_rgba(77,235,255,0.22)]" viewBox="0 0 150 150" aria-label={`Overall score ${score}`}>
            <circle cx="75" cy="75" r="58" stroke="rgba(255,255,255,0.12)" strokeWidth="13" fill="none" />
            <motion.circle
              cx="75"
              cy="75"
              r="58"
              stroke={ringColor}
              strokeWidth="13"
              strokeLinecap="round"
              fill="none"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference - (circumference * score) / 100 }}
              transition={{ duration: 1.25, ease: "easeOut" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Gauge className="mb-2 h-7 w-7 text-resumeiq-cyan" />
            <span className="text-6xl font-black">{displayScore}</span>
            <span className="mt-1 rounded-full border border-resumeiq-cyan/25 bg-resumeiq-cyan/10 px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-resumeiq-cyan">
              ATS Score
            </span>
          </div>
        </div>

        <div className="grid w-full gap-3">
          <MiniScoreBar label="Skills" value={Number(scores.skills_score || 0)} delay={0.1} icon={Sparkles} />
          <MiniScoreBar label="Keywords" value={Number(scores.keyword_score || 0)} delay={0.2} icon={Target} />
          <MiniScoreBar label="Experience" value={Number(scores.experience_score || 0)} delay={0.3} icon={Activity} />
          <MiniScoreBar label="ATS" value={Number(scores.ats_score || 0)} delay={0.4} icon={ShieldCheck} />
        </div>
      </div>
    </motion.section>
  );
}
