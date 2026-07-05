import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, Mail, Sparkles } from "lucide-react";
const profileImg = { url: "/profile-photo.png" };
import { useProfile } from "@/lib/portfolio-data";

const roles = [
  "Software Developer",
  "Frontend Developer",
  "AI/ML Engineer",
  "Cloud Learner",
];


function useTyping() {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = roles[i];
    const delay = deleting ? 40 : 90;
    const t = setTimeout(() => {
      if (!deleting) {
        const next = current.slice(0, text.length + 1);
        setText(next);
        if (next === current) setTimeout(() => setDeleting(true), 1400);
      } else {
        const next = current.slice(0, text.length - 1);
        setText(next);
        if (next === "") {
          setDeleting(false);
          setI((i + 1) % roles.length);
        }
      }
    }, delay);
    return () => clearTimeout(t);
  }, [text, deleting, i]);

  return text;
}

export function Hero() {
  const typed = useTyping();
  const { data: profile } = useProfile();
  const name = profile?.full_name ?? "Kuruba Veera Manikanta";
  const headline = profile?.headline ?? "AI/ML Engineer · Cloud & Frontend Engineer · DSA";
  const bio = profile?.bio ?? "Passionate Computer Science student focused on building scalable web applications, solving real-world problems, and continuously learning modern technologies.";
  const location = profile?.location ?? "India";
  const avatar = profile?.avatar_url || profileImg.url;
  const resumeUrl = profile?.resume_url;
  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 pb-10 overflow-hidden">
      {/* animated blobs */}
      <motion.div
        animate={{ x: [0, 60, 0], y: [0, -40, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-20 -left-20 w-[400px] h-[400px] rounded-full bg-brand-blue/30 blur-[120px]"
      />
      <motion.div
        animate={{ x: [0, -50, 0], y: [0, 50, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-10 right-0 w-[500px] h-[500px] rounded-full bg-brand-purple/30 blur-[140px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 w-full grid lg:grid-cols-[1.2fr_1fr] gap-10 items-center">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-foreground/80 mb-4"
          >
            <Sparkles size={14} className="text-brand-purple" />
            Available for opportunities · {location}
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
            Hi, I'm <span className="text-gradient">{name}</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
            className="mt-4 text-lg sm:text-xl text-foreground/70 font-medium">
            {headline}
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
            className="mt-5 text-2xl sm:text-3xl font-display font-semibold h-10">
            <span className="text-foreground/60">I'm a </span>
            <span className="text-gradient">{typed}</span>
            <span className="inline-block w-[3px] h-7 sm:h-8 bg-brand-purple ml-1 align-middle animate-pulse" />
          </motion.div>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
            className="mt-5 max-w-xl text-foreground/65 leading-relaxed">
            {bio}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
            className="mt-6 flex flex-wrap gap-3">
            <a href="#projects" className="group inline-flex items-center gap-2 bg-gradient-brand text-white font-medium px-6 py-3 rounded-xl shadow-glow hover:opacity-90 transition">
              View Projects <ArrowRight size={16} className="group-hover:translate-x-1 transition" />
            </a>
            <a href={resumeUrl ?? "#resume"} {...(resumeUrl ? { target: "_blank", rel: "noopener noreferrer", download: true } : {})} className="inline-flex items-center gap-2 glass-strong font-medium px-6 py-3 rounded-xl hover:bg-white/10 transition">
              <Download size={16} /> Download Resume
            </a>
            <a href="#contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-foreground/80 hover:text-foreground transition">
              <Mail size={16} /> Contact Me
            </a>
          </motion.div>

        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="relative justify-self-center"
        >
          <div className="absolute inset-0 bg-gradient-brand blur-3xl opacity-40 rounded-3xl" />
          <div className="relative w-[320px] max-w-[75vw] aspect-[527/767] rounded-3xl p-1 bg-gradient-brand shadow-elegant">
            <div className="w-full h-full rounded-3xl overflow-hidden glass-strong">
              <img
                src={avatar}
                alt={name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== profileImg.url) img.src = profileImg.url;
                }}
              />
            </div>
          </div>
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute -bottom-4 -left-4 glass-strong rounded-2xl px-4 py-3 text-sm shadow-elegant"
          >
            <div className="text-foreground/60 text-xs">Currently</div>
            <div className="font-semibold">CSE Student 🎓</div>
          </motion.div>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
            className="absolute -top-2 -right-4 glass-strong rounded-2xl px-4 py-3 text-sm shadow-elegant"
          >
            <div className="text-foreground/60 text-xs">Focus</div>
            <div className="font-semibold text-gradient">Cloud + AI</div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
