import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import gsap from "gsap";
import Lenis from "lenis";
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  BookOpenText,
  BrainCircuit,
  BriefcaseBusiness,
  ChevronDown,
  ChevronRight,
  Code2,
  Compass,
  FileCheck2,
  FileSearch,
  Gem,
  GraduationCap,
  Layers3,
  LayoutTemplate,
  LockKeyhole,
  Menu,
  MousePointer2,
  Newspaper,
  PenLine,
  Radar,
  Rocket,
  Sparkles,
  Target,
  WandSparkles,
  X,
  Zap,
} from "lucide-react";

import { downloadReport, uploadResume } from "./api/resumeApi";
import JobMatchPanel from "./components/JobMatchPanel";
import LoadingSpinner from "./components/LoadingSpinner";
import ScoreDashboard from "./components/ScoreDashboard";
import SuggestionFeed from "./components/SuggestionFeed";
import UploadZone from "./components/UploadZone";

const navLinks = [
  { label: "Home", target: "hero" },
  { label: "ATS Analyzer", target: "analyzer-shell" },
  { label: "Resume Builder", target: "features" },
  { label: "Pricing", target: "pricing" },
];

const dropdowns = {
  Features: {
    eyebrow: "Platform",
    title: "AI resume intelligence",
    items: [
    { label: "ATS Analyzer", description: "Parse, score, and diagnose resume readiness.", icon: Radar, target: "analyzer-shell" },
    { label: "Resume Enhancer", description: "Rewrite bullets with stronger impact language.", icon: WandSparkles, target: "features" },
    { label: "AI Suggestions", description: "Generate role-aware coaching recommendations.", icon: BrainCircuit, target: "features" },
    { label: "Keyword Scanner", description: "Map missing and matched job keywords.", icon: Target, target: "analyzer-shell" },
    { label: "Job Match Score", description: "Measure fit against the exact role description.", icon: BarChart3, target: "analyzer-shell" },
    ],
  },
  Templates: {
    eyebrow: "Resume Templates",
    title: "Professional ATS-safe layouts",
    items: [
    { label: "Tech Resume", description: "Engineering, data, product, and AI roles.", icon: Code2, target: "features" },
    { label: "Designer Resume", description: "Portfolio-led UX, UI, and brand templates.", icon: Layers3, target: "features" },
    { label: "Fresher Resume", description: "Projects-first layouts for early-career talent.", icon: GraduationCap, target: "features" },
    { label: "Executive Resume", description: "Leadership, strategy, and board-level format.", icon: BriefcaseBusiness, target: "features" },
    { label: "Creative Resume", description: "Polished visual structure without ATS risk.", icon: Sparkles, target: "features" },
    ],
  },
  Resources: {
    eyebrow: "Career Resources",
    title: "Guides for better applications",
    items: [
    { label: "Resume Tips", description: "High-signal editing advice for modern hiring.", icon: PenLine, target: "features" },
    { label: "ATS Guide", description: "Understand parser behavior and ranking signals.", icon: FileCheck2, target: "analyzer-shell" },
    { label: "Interview Questions", description: "Prepare stories around resume achievements.", icon: Compass, target: "features" },
    { label: "Career Advice", description: "Positioning, targeting, and application strategy.", icon: BookOpenText, target: "pricing" },
    { label: "Blog Articles", description: "AI hiring insights and resume teardown notes.", icon: Newspaper, target: "pricing" },
    ],
  },
};

const features = [
  {
    title: "ATS Optimization",
    icon: FileCheck2,
    copy: "Detects section gaps, weak formatting, and ATS readiness signals before recruiters ever see your resume.",
  },
  {
    title: "AI Resume Enhancement",
    icon: WandSparkles,
    copy: "Turns generic bullets into targeted, quantified, role-specific experience language.",
  },
  {
    title: "Keyword Matching",
    icon: Target,
    copy: "Maps resume vocabulary against the exact job description with matched and missing keyword intelligence.",
  },
  {
    title: "Job Role Analyzer",
    icon: Radar,
    copy: "Scores role alignment across skills, experience, keywords, and recruiter-facing clarity.",
  },
  {
    title: "Resume Scoring",
    icon: BarChart3,
    copy: "Visualizes ATS strength, skill match, keyword density, and impact readiness in one dashboard.",
  },
  {
    title: "Smart Suggestions",
    icon: BrainCircuit,
    copy: "Generates practical improvements, project ideas, formatting tips, and a sharper summary rewrite.",
  },
];

const pageVariants = {
  initial: { opacity: 0, y: 34, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -30, filter: "blur(10px)" },
};

function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });

    let frameId = 0;
    const raf = (time) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    };
    frameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, []);
}

function useTypingEffect(words) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex % words.length];
    const delay = deleting ? 34 : 58;
    const timer = window.setTimeout(() => {
      if (!deleting && text === current) {
        window.setTimeout(() => setDeleting(true), 900);
        return;
      }
      if (deleting && text === "") {
        setDeleting(false);
        setWordIndex((value) => value + 1);
        return;
      }
      setText(current.slice(0, text.length + (deleting ? -1 : 1)));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [deleting, text, wordIndex, words]);

  return text;
}

function scrollToId(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function AnimatedCursorGlow() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const springX = useSpring(x, { stiffness: 140, damping: 26 });
  const springY = useSpring(y, { stiffness: 140, damping: 26 });

  useEffect(() => {
    const move = (event) => {
      x.set(event.clientX - 160);
      y.set(event.clientY - 160);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);

  return (
    <motion.div
      className="pointer-events-none fixed z-[70] hidden h-80 w-80 rounded-full bg-resumeiq-pink/14 blur-3xl lg:block"
      style={{ x: springX, y: springY }}
    />
  );
}

function BackgroundFX() {
  const particles = useMemo(
    () =>
      Array.from({ length: 42 }, (_, index) => ({
        id: index,
        left: `${(index * 19) % 100}%`,
        top: `${(index * 37) % 100}%`,
        size: 2 + (index % 4),
        delay: (index % 9) * 0.35,
        duration: 4 + (index % 6),
      })),
    []
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        className="absolute -left-32 top-10 h-[34rem] w-[34rem] rounded-full bg-resumeiq-pink/20 blur-[110px]"
        animate={{ x: [0, 80, 0], y: [0, 40, 0], scale: [1, 1.12, 1] }}
        transition={{ duration: 13, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-10rem] top-24 h-[38rem] w-[38rem] rounded-full bg-resumeiq-purple/20 blur-[120px]"
        animate={{ x: [0, -70, 0], y: [0, 80, 0], scale: [1, 0.9, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-12rem] left-1/3 h-[34rem] w-[34rem] rounded-full bg-resumeiq-cyan/12 blur-[120px]"
        animate={{ x: [0, 60, 0], y: [0, -60, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,247,250,0.08),transparent_35rem)]" />
      {particles.map((particle) => (
        <motion.span
          key={particle.id}
          className="absolute rounded-full bg-white/70 shadow-[0_0_18px_rgba(77,235,255,0.45)]"
          style={{ left: particle.left, top: particle.top, width: particle.size, height: particle.size }}
          animate={{ y: [0, -28, 0], opacity: [0.12, 0.75, 0.12], scale: [0.8, 1.35, 0.8] }}
          transition={{ duration: particle.duration, delay: particle.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

function MagneticButton({ children, className = "", onClick, variant = "primary" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMove = (event) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    x.set((event.clientX - bounds.left - bounds.width / 2) * 0.18);
    y.set((event.clientY - bounds.top - bounds.height / 2) * 0.18);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  const base =
    variant === "primary"
      ? "bg-gradient-to-r from-resumeiq-maroon via-resumeiq-burgundy to-resumeiq-pink text-white shadow-purple"
      : "border border-white/15 bg-white/8 text-white hover:bg-white/12";

  return (
    <motion.button
      ref={ref}
      type="button"
      className={`shine relative inline-flex items-center justify-center gap-3 rounded-xl px-7 py-4 text-base font-semibold tracking-[0.01em] transition ${base} ${className}`}
      style={{ x, y }}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.96 }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}

function DropdownMenu({ label, menu }) {
  const [open, setOpen] = useState(false);
  const [spot, setSpot] = useState({ x: "50%", y: "0%" });
  const items = menu?.items || [];

  const handleMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    setSpot({
      x: `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
      y: `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
    });
  };

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className="group relative inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[15px] font-medium text-white/68 transition hover:text-white"
        onClick={() => setOpen((value) => !value)}
      >
        {label}
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.22 }}>
          <ChevronDown className="h-4 w-4" />
        </motion.span>
        <span className="absolute -bottom-2 left-3 right-3 h-0.5 scale-x-0 rounded-full bg-gradient-to-r from-resumeiq-maroon via-resumeiq-pink to-resumeiq-cyan transition-transform duration-300 group-hover:scale-x-100" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute left-1/2 top-full z-50 mt-5 w-[31rem] -translate-x-1/2 rounded-[1.75rem] p-2"
            initial={{ opacity: 0, y: 14, scale: 0.96, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 12, scale: 0.97, filter: "blur(8px)" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            onMouseMove={handleMove}
          >
            <div className="dropdown-glass relative overflow-hidden rounded-[1.65rem] p-3" style={{ "--spot-x": spot.x, "--spot-y": spot.y }}>
              <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-resumeiq-cyan to-transparent" />
              <div className="px-3 py-3">
                <p className="text-xs font-bold uppercase tracking-[0.24em] text-resumeiq-cyan">{menu?.eyebrow || label}</p>
                <p className="mt-2 font-display text-xl font-bold text-white">{menu?.title || "Explore ResumeIQ"}</p>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                {items.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.label}
                      type="button"
                      className="group/item flex w-full items-center gap-3 rounded-2xl border border-transparent px-3 py-3 text-left transition hover:border-white/10 hover:bg-white/8"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.035 }}
                      onClick={() => {
                        setOpen(false);
                        scrollToId(item.target);
                      }}
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-resumeiq-burgundy to-resumeiq-purple text-white shadow-glow transition group-hover/item:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-black text-white">{item.label}</span>
                        <span className="mt-1 block text-xs font-semibold leading-5 text-white/48">{item.description}</span>
                      </span>
                      <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-white/30 transition group-hover/item:translate-x-1 group-hover/item:text-resumeiq-cyan" />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("Home");

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3"
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
    >
      <nav className="nav-glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3.5">
        <button type="button" className="flex items-center gap-3" onClick={() => scrollToId("hero")}>
          <motion.span
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-resumeiq-maroon via-resumeiq-burgundy to-resumeiq-purple text-base font-black text-white shadow-glow"
            animate={{ boxShadow: ["0 0 20px rgba(255,77,141,.25)", "0 0 42px rgba(155,92,255,.38)", "0 0 20px rgba(255,77,141,.25)"] }}
            transition={{ duration: 2.4, repeat: Infinity }}
          >
            R
          </motion.span>
          <span className="font-display text-[1.55rem] font-bold tracking-tight text-resumeiq-white">ResumeIQ</span>
        </button>

        <div className="hidden items-center gap-1 xl:gap-2 lg:flex">
          {navLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              className="group relative rounded-full px-3 py-2 text-[15px] font-medium text-white/68 transition hover:text-white"
              onClick={() => {
                setActive(item.label);
                scrollToId(item.target);
              }}
            >
              {item.label}
              <motion.span
                className="absolute -bottom-2 left-3 right-3 h-0.5 origin-left rounded-full bg-gradient-to-r from-resumeiq-maroon via-resumeiq-pink to-resumeiq-cyan"
                initial={false}
                animate={{ scaleX: active === item.label ? 1 : 0 }}
                whileHover={{ scaleX: 1 }}
                transition={{ duration: 0.24 }}
              />
            </button>
          ))}
          <DropdownMenu label="Features" menu={dropdowns.Features} />
          <DropdownMenu label="Templates" menu={dropdowns.Templates} />
          <DropdownMenu label="Resources" menu={dropdowns.Resources} />
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          <button type="button" className="rounded-xl border border-white/10 px-5 py-3 text-[15px] font-semibold text-white/70 transition hover:border-white/18 hover:bg-white/8 hover:text-white">
            Login
          </button>
          <MagneticButton className="rounded-xl px-5 py-3 text-[15px] tracking-normal" onClick={() => scrollToId("analyzer-shell")}>
            Get Started
            <Zap className="h-4 w-4" />
          </MagneticButton>
        </div>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/8 text-white lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="border-t border-white/10 bg-resumeiq-black/95 px-5 py-5 lg:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="mx-auto grid max-w-7xl gap-3">
              {[...navLinks, { label: "Features", target: "features" }, { label: "Templates", target: "features" }, { label: "Resources", target: "pricing" }].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm font-bold text-white/78"
                  onClick={() => {
                    setOpen(false);
                    setActive(item.label);
                    scrollToId(item.target);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

function HeroVisual() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const rotateY = useTransform(mouseX, [-300, 300], [-8, 8]);
  const rotateX = useTransform(mouseY, [-300, 300], [8, -8]);

  const handleMouseMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    mouseX.set(event.clientX - bounds.left - bounds.width / 2);
    mouseY.set(event.clientY - bounds.top - bounds.height / 2);
  };

  return (
    <motion.div className="relative min-h-[560px]" onMouseMove={handleMouseMove} onMouseLeave={() => { mouseX.set(0); mouseY.set(0); }}>
      <motion.div
        className="glass-panel absolute left-4 top-16 w-[21rem] rounded-[2rem] p-5 text-white sm:left-10"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        animate={{ y: [0, -16, 0] }}
        transition={{ y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.24em] text-resumeiq-cyan">Resume Scan</p>
            <h3 className="mt-2 text-xl font-black">Senior Product Analyst</h3>
          </div>
          <FileSearch className="h-7 w-7 text-resumeiq-pink" />
        </div>
        <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-black/25 p-4">
          <div className="absolute inset-x-0 top-0 h-16 animate-scan bg-gradient-to-b from-transparent via-resumeiq-cyan/22 to-transparent" />
          <div className="space-y-3">
            {[92, 78, 64, 86, 54].map((width, index) => (
              <div key={index} className="h-2 rounded-full bg-white/12">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-resumeiq-pink to-resumeiq-cyan"
                  initial={{ width: "10%" }}
                  animate={{ width: `${width}%` }}
                  transition={{ delay: 0.2 + index * 0.12, duration: 1 }}
                />
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel absolute right-0 top-8 hidden w-72 rounded-[2rem] p-5 text-white sm:block"
        animate={{ y: [0, 18, 0], rotate: [0, 1.5, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="relative mx-auto flex h-40 w-40 items-center justify-center">
          {[0, 1, 2].map((ring) => (
            <span key={ring} className="absolute rounded-full border border-resumeiq-cyan/20" style={{ inset: ring * 18 }} />
          ))}
          <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-[10px] border-resumeiq-cyan bg-resumeiq-cyan/10 shadow-cyan">
            <span className="text-4xl font-black">94</span>
            <span className="text-xs font-black text-resumeiq-cyan">ATS FIT</span>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel absolute bottom-10 right-10 w-[24rem] rounded-[2rem] p-5 text-white"
        animate={{ y: [0, -12, 0], x: [0, 10, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="flex items-center justify-between">
          <p className="text-sm font-black uppercase tracking-[0.22em] text-white/52">Keyword Match</p>
          <BadgeCheck className="h-5 w-5 text-emerald-300" />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {["Python", "SQL", "Machine Learning", "Dashboards", "Flask"].map((item) => (
            <span key={item} className="rounded-full border border-resumeiq-cyan/20 bg-resumeiq-cyan/10 px-3 py-1 text-xs font-bold text-resumeiq-cyan">
              {item}
            </span>
          ))}
          {["Forecasting", "Stakeholder"].map((item) => (
            <span key={item} className="rounded-full border border-resumeiq-pink/25 bg-resumeiq-pink/10 px-3 py-1 text-xs font-bold text-pink-100">
              {item}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="absolute left-1/2 top-1/2 hidden h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-resumeiq-purple/20 lg:block"
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      >
        {[0, 1, 2, 3].map((point) => (
          <span
            key={point}
            className="absolute h-3 w-3 rounded-full bg-resumeiq-cyan shadow-cyan"
            style={{
              left: point % 2 ? "8%" : "88%",
              top: point < 2 ? "14%" : "82%",
            }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}

function HeroSection({ onUpload, loading, error }) {
  const typedText = useTypingEffect(["Get instant ATS scoring.", "Find missing keywords.", "Rewrite stronger resume bullets.", "Match every job role smarter."]);

  return (
    <section id="hero" className="relative z-10 overflow-hidden px-5 pb-24 pt-32 lg:pt-40">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.02fr_0.98fr]">
        <motion.div
          initial={{ opacity: 0, y: 44 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="inline-flex items-center gap-3 rounded-full border border-white/12 bg-white/8 px-4 py-2 text-xs font-bold uppercase tracking-[0.20em] text-resumeiq-cyan backdrop-blur-xl">
            <Sparkles className="h-4 w-4" />
            Next-generation resume intelligence
          </div>
          <h1 className="text-balance mt-8 max-w-5xl font-display text-[2.65rem] font-black leading-[0.96] tracking-[-0.035em] text-resumeiq-white sm:text-[4rem] lg:text-[5.25rem]">
            <span className="bg-gradient-to-br from-white via-pink-100 to-resumeiq-cyan bg-clip-text text-transparent">
              AI-Powered ATS Resume Analyzer
            </span>
          </h1>
          <p className="mt-6 min-h-9 text-lg font-semibold text-white/74 sm:text-2xl">
            <span className="bg-gradient-to-r from-resumeiq-pink via-resumeiq-purple to-resumeiq-cyan bg-clip-text text-transparent">
              {typedText}
            </span>
            <span className="ml-1 inline-block h-6 w-0.5 translate-y-1 bg-resumeiq-cyan" />
          </p>
          <p className="mt-6 max-w-2xl text-base font-medium leading-8 text-[#B8C0CC] sm:text-xl sm:leading-9">
            Upload your resume, compare it to a real job description, and receive ATS scoring, keyword gaps, skill insights, AI suggestions, and a polished PDF report.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <MagneticButton onClick={() => scrollToId("analyzer-shell")}>
              Analyze Resume
              <ArrowRight className="h-5 w-5" />
            </MagneticButton>
            <MagneticButton variant="secondary" onClick={() => scrollToId("features")}>
              Build Resume
              <Rocket className="h-5 w-5" />
            </MagneticButton>
          </div>

          <div className="mt-12 grid max-w-2xl grid-cols-3 gap-3">
            {[
              ["30+", "ATS signals"],
              ["15", "Top keywords"],
              ["PDF", "Export report"],
            ].map(([value, label], index) => (
              <motion.div
                key={label}
                className="glass-panel rounded-3xl p-4"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.08 }}
              >
                <p className="font-display text-2xl font-bold text-white">{value}</p>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/42">{label}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <HeroVisual />
      </div>

      <div className="mx-auto mt-10 max-w-7xl">
        <UploadZone onFileSelect={onUpload} loading={loading} />
        {error && (
          <motion.p className="mt-4 rounded-2xl border border-resumeiq-pink/25 bg-resumeiq-pink/12 px-4 py-3 text-sm font-bold text-pink-100" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            {error}
          </motion.p>
        )}
      </div>
    </section>
  );
}

function FeatureCard({ feature, index }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      { y: 38, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.75,
        delay: index * 0.07,
        ease: "power3.out",
        scrollTrigger: undefined,
      }
    );
  }, [index]);

  const Icon = feature.icon;

  return (
    <motion.article
      ref={ref}
      className="glass-panel group relative min-h-72 overflow-hidden rounded-[2rem] p-6 text-resumeiq-white"
      whileHover={{ y: -10, rotateX: 3, rotateY: -3 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-resumeiq-pink via-resumeiq-purple to-resumeiq-cyan opacity-70" />
      <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-resumeiq-purple/10 blur-3xl transition group-hover:bg-resumeiq-pink/20" />
      <div className="relative">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-resumeiq-burgundy to-resumeiq-purple shadow-purple">
          <Icon className="h-7 w-7" />
        </div>
        <h3 className="mt-7 text-[1.35rem] font-bold tracking-[-0.015em]">{feature.title}</h3>
        <p className="mt-4 text-base font-normal leading-7 text-[#B8C0CC]">{feature.copy}</p>
        <div className="mt-8 flex items-center gap-2 text-sm font-semibold text-resumeiq-cyan">
          Explore capability
          <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" />
        </div>
      </div>
    </motion.article>
  );
}

function FeaturesSection() {
  return (
    <section id="features" className="relative z-10 px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          className="max-w-3xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
        >
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-resumeiq-cyan">AI resume operating system</p>
          <h2 className="text-balance mt-5 font-display text-[2.25rem] font-bold leading-[1.05] tracking-[-0.025em] text-white sm:text-[3.35rem]">
            Everything your resume needs to survive ATS filters and impress hiring teams.
          </h2>
        </motion.div>

        <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AnalyzerShowcase({ step, resumeId, scores, suggestions, onUpload, onResults, loading }) {
  return (
    <section id="analyzer-shell" className="relative z-10 px-5 py-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-resumeiq-cyan">Interactive ATS analyzer</p>
            <h2 className="text-balance mt-5 font-display text-[2.25rem] font-bold leading-[1.05] tracking-[-0.025em] text-white sm:text-[3.35rem]">
              Scan, score, match, and improve in one immersive console.
            </h2>
          </div>
          <div className="glass-panel rounded-[2rem] p-5 text-white">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { label: "AI scan", value: "Live", icon: BrainCircuit },
                { label: "Skill match", value: "92%", icon: Target },
                { label: "Report", value: "PDF", icon: LayoutTemplate },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <Icon className="h-5 w-5 text-resumeiq-pink" />
                    <p className="mt-4 font-display text-2xl font-bold">{item.value}</p>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-white/42">{item.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === "upload" && (
            <motion.div key="upload-panel" variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <UploadZone onFileSelect={onUpload} loading={loading} compact />
            </motion.div>
          )}
          {step === "loading" && (
            <motion.div key="loading-panel" variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <LoadingSpinner />
            </motion.div>
          )}
          {step === "match" && (
            <motion.div key="match-panel" variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <JobMatchPanel resumeId={resumeId} onResults={onResults} />
            </motion.div>
          )}
          {step === "results" && scores && suggestions && (
            <motion.div key="results-panel" variants={pageVariants} initial="initial" animate="animate" exit="exit">
              <ResultsSection scores={scores} suggestions={suggestions} resumeId={resumeId} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

function PricingStrip() {
  return (
    <section id="pricing" className="relative z-10 px-5 py-20">
      <div className="glass-panel mx-auto grid max-w-7xl gap-6 overflow-hidden rounded-[2rem] p-7 text-white lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-resumeiq-pink/20 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-resumeiq-cyan">Premium recruitment intelligence</p>
          <h2 className="text-balance mt-4 max-w-3xl font-display text-[2rem] font-bold leading-[1.08] tracking-[-0.025em] sm:text-[3rem]">
            Built for serious candidates who want every application to feel targeted.
          </h2>
        </div>
        <MagneticButton onClick={() => scrollToId("analyzer-shell")}>
          Run Free Scan
          <Rocket className="h-5 w-5" />
        </MagneticButton>
      </div>
    </section>
  );
}

function ResultsSection({ scores, suggestions, resumeId }) {
  const [reportError, setReportError] = useState("");

  const handleDownload = async () => {
    try {
      setReportError("");
      await downloadReport(resumeId);
    } catch (error) {
      setReportError(error.response?.data?.error || "Could not download the report.");
    }
  };

  return (
    <div className="w-full">
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.22em] text-resumeiq-cyan">Analysis Complete</p>
          <h2 className="mt-2 font-display text-[2.25rem] font-bold tracking-[-0.025em] text-white">Your ResumeIQ report is ready</h2>
        </div>
        <MagneticButton onClick={handleDownload}>
          Download PDF Report
          <FileCheck2 className="h-5 w-5" />
        </MagneticButton>
      </div>
      {reportError && <p className="mb-4 text-sm font-bold text-pink-100">{reportError}</p>}
      <div className="grid gap-6 lg:grid-cols-[370px_1fr]">
        <ScoreDashboard scores={scores} />
        <SuggestionFeed suggestions={suggestions} />
      </div>
    </div>
  );
}

function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 1100);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-resumeiq-black"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: "none" }}
          transition={{ duration: 0.55 }}
        >
          <div className="text-center">
            <motion.div
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-resumeiq-pink to-resumeiq-purple shadow-purple"
              animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              <Gem className="h-10 w-10 text-white" />
            </motion.div>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.32em] text-white/70">Loading ResumeIQ</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function App() {
  useSmoothScroll();

  const [step, setStep] = useState("upload");
  const [resumeId, setResumeId] = useState("");
  const [scores, setScores] = useState(null);
  const [suggestions, setSuggestions] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async (file) => {
    try {
      setUploading(true);
      setError("");
      setStep("loading");
      window.setTimeout(() => scrollToId("analyzer-shell"), 100);
      const data = await uploadResume(file);
      setResumeId(data.resume_id);
      setStep("match");
    } catch (apiError) {
      setError(apiError.response?.data?.error || "Upload failed. Please try another resume.");
      setStep("upload");
      scrollToId("hero");
    } finally {
      setUploading(false);
    }
  };

  const handleResults = (data) => {
    setScores(data.scores);
    setSuggestions(data.suggestions);
    setStep("results");
    window.setTimeout(() => scrollToId("analyzer-shell"), 100);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-resumeiq-black text-resumeiq-white">
      <Preloader />
      <BackgroundFX />
      <AnimatedCursorGlow />
      <Navbar />
      <main className="relative z-10">
        <HeroSection onUpload={handleUpload} loading={uploading} error={error} />
        <FeaturesSection />
        <AnalyzerShowcase
          step={step}
          resumeId={resumeId}
          scores={scores}
          suggestions={suggestions}
          onUpload={handleUpload}
          onResults={handleResults}
          loading={uploading}
        />
        <PricingStrip />
      </main>
      <footer className="relative z-10 border-t border-white/10 px-5 py-8 text-center text-sm font-semibold text-white/44">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span>ResumeIQ. AI-powered ATS resume analysis.</span>
          <span className="inline-flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-resumeiq-cyan" />
            Secure local upload flow
          </span>
        </div>
      </footer>
      <div className="pointer-events-none fixed bottom-5 left-5 z-40 hidden items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 py-2 text-xs font-bold text-white/50 backdrop-blur-xl lg:flex">
        <MousePointer2 className="h-4 w-4 text-resumeiq-cyan" />
        Interactive motion UI
      </div>
    </div>
  );
}
