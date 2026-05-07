import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BrainCircuit, FileSearch, Sparkles, Target } from "lucide-react";

const steps = [
  { label: "Parsing resume structure", icon: FileSearch },
  { label: "Extracting skills and signals", icon: BrainCircuit },
  { label: "Matching target role", icon: Target },
  { label: "Generating AI improvements", icon: Sparkles },
];

export default function LoadingSpinner() {
  const [stepIndex, setStepIndex] = useState(0);
  const ActiveIcon = steps[stepIndex].icon;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStepIndex((current) => (current + 1) % steps.length);
    }, 1800);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative flex min-h-[620px] items-center justify-center overflow-hidden px-5 text-resumeiq-white">
      <div className="absolute left-1/2 top-1/2 h-[34rem] w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-resumeiq-purple/10 blur-3xl" />
      <div className="glass-panel relative w-full max-w-xl overflow-hidden rounded-[2rem] p-8 text-center">
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-resumeiq-cyan to-transparent" />
        <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
          {[0, 1, 2].map((ring) => (
            <motion.div
              key={ring}
              className="absolute rounded-full border border-resumeiq-cyan/25"
              style={{ inset: ring * 18 }}
              animate={{ rotate: ring % 2 ? -360 : 360, scale: [1, 1.04, 1] }}
              transition={{ rotate: { duration: 8 + ring * 2, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}
            />
          ))}
          <motion.div
            className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-resumeiq-pink to-resumeiq-purple shadow-purple"
            animate={{ y: [0, -8, 0], boxShadow: ["0 0 28px rgba(155,92,255,.25)", "0 0 58px rgba(255,77,141,.42)", "0 0 28px rgba(155,92,255,.25)"] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <ActiveIcon className="h-11 w-11" />
          </motion.div>
        </div>

        <motion.p
          key={stepIndex}
          className="mt-8 text-2xl font-black"
          initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -12 }}
        >
          {steps[stepIndex].label}
        </motion.p>
        <div className="mt-6 h-2 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-resumeiq-pink via-resumeiq-purple to-resumeiq-cyan"
            initial={{ width: "12%" }}
            animate={{ width: `${(stepIndex + 1) * 25}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
    </div>
  );
}
