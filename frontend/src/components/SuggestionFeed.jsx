import { motion } from "framer-motion";
import { BriefcaseBusiness, FilePenLine, LayoutPanelTop, Lightbulb, Sparkles, WandSparkles } from "lucide-react";

const categories = [
  {
    key: "missing_skills",
    title: "Missing Skills",
    icon: Sparkles,
    accent: "from-resumeiq-pink to-resumeiq-purple",
    description: "Skills the target role expects but your resume does not clearly prove yet.",
    suggestion: "Add only truthful skills, then support each one with a project, certification, or experience bullet.",
  },
  {
    key: "keyword_improvements",
    title: "Keyword Tips",
    icon: WandSparkles,
    accent: "from-resumeiq-purple to-resumeiq-cyan",
    description: "Role-specific terms that improve ATS matching and recruiter scan quality.",
    suggestion: "Use exact job-description wording naturally in your summary, skills, and relevant bullets.",
  },
  {
    key: "formatting_tips",
    title: "Formatting Tips",
    icon: LayoutPanelTop,
    accent: "from-amber-400 to-resumeiq-pink",
    description: "Layout changes that help ATS parsers read your resume without losing information.",
    suggestion: "Use standard headings, consistent dates, simple bullets, and avoid complex tables or graphics.",
  },
  {
    key: "experience_tips",
    title: "Experience Tips",
    icon: BriefcaseBusiness,
    accent: "from-emerald-300 to-resumeiq-cyan",
    description: "Ways to make your work history more measurable, relevant, and hiring-manager friendly.",
    suggestion: "Rewrite bullets with action, tool, scope, metric, and business impact wherever possible.",
  },
  {
    key: "project_suggestions",
    title: "Project Suggestions",
    icon: Lightbulb,
    accent: "from-resumeiq-pink to-resumeiq-cyan",
    description: "Project ideas that can prove missing skills when work experience is limited.",
    suggestion: "Create one targeted project that mirrors the core tools and responsibilities in the job post.",
  },
  {
    key: "summary_rewrite",
    title: "Summary Rewrite",
    icon: FilePenLine,
    accent: "from-resumeiq-purple to-resumeiq-pink",
    description: "A stronger professional summary tailored to the target role and ATS keywords.",
    suggestion: "Place this near the top of the resume and tune it for every important application.",
  },
];

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const card = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)" },
};

function renderContent(value) {
  if (Array.isArray(value)) {
    return (
      <ul className="space-y-3">
        {value.map((item, index) => (
          <li key={`${item}-${index}`} className="flex gap-3 rounded-2xl border border-white/8 bg-black/15 p-3 text-sm font-semibold leading-6 text-white/76">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-resumeiq-cyan shadow-cyan" />
            <span className="min-w-0">{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  return <p className="text-sm font-semibold leading-6 text-white/72">{value || "No suggestion available."}</p>;
}

export default function SuggestionFeed({ suggestions = {} }) {
  return (
    <motion.section variants={container} initial="hidden" animate="visible" className="grid gap-4 md:grid-cols-2">
      {categories.map((category) => {
        const Icon = category.icon;
        return (
          <motion.article
            key={category.key}
            variants={card}
            whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
            className="glass-panel group relative overflow-hidden rounded-[1.75rem] p-5 text-resumeiq-white"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${category.accent}`} />
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-resumeiq-purple/10 blur-3xl transition group-hover:bg-resumeiq-pink/20" />
            <div className="relative">
              <div className="flex items-start gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${category.accent} shadow-glow`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black">{category.title}</h3>
                  <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-white/34">Detailed coaching insight</p>
                </div>
              </div>
              <p className="mt-5 text-sm font-semibold leading-6 text-white/58">{category.description}</p>
              <div className="mt-4 rounded-2xl border border-resumeiq-cyan/15 bg-resumeiq-cyan/10 p-4">
                <p className="text-xs font-black uppercase tracking-[0.22em] text-resumeiq-cyan">Proper suggestion</p>
                <p className="mt-2 text-sm font-semibold leading-6 text-white/76">{category.suggestion}</p>
              </div>
              <div className="mt-4">{renderContent(suggestions[category.key])}</div>
            </div>
          </motion.article>
        );
      })}
    </motion.section>
  );
}
