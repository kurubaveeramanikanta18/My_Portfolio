import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, ExternalLink, Sparkles, Star } from "lucide-react";
import { Section } from "./Section";
import { useProjects } from "@/lib/portfolio-data";
import { PortfolioImage } from "./PortfolioImage";

export function Projects() {
  const { data: projects = [] } = useProjects();
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of projects) if (p.category) set.add(p.category);
    return ["All", ...Array.from(set)];
  }, [projects]);

  const [filter, setFilter] = useState("All");
  const [tech, setTech] = useState<string>("");
  const shown = projects.filter((p) => {
    if (filter !== "All" && p.category !== filter) return false;
    if (tech && !(p.tech ?? []).some((t) => t.toLowerCase().includes(tech.toLowerCase()))) return false;
    return true;
  });

  return (
    <Section id="projects" eyebrow="Projects" title="Selected | work & experiments"
      subtitle="Things I've built while learning, exploring, and solving real problems.">
      <div className="flex flex-wrap gap-2 mb-3">
        {categories.map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f ? "bg-gradient-brand text-white shadow-glow" : "glass hover:bg-white/10"}`}>
            {f}
          </button>
        ))}
      </div>
      <input value={tech} onChange={(e)=>setTech(e.target.value)} placeholder="Filter by technology…"
        className="glass rounded-xl px-4 py-2 text-sm outline-none mb-5 w-full max-w-xs" />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {shown.map((p, i) => (
            <motion.article key={p.id} layout initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ delay: i * 0.06 }}
              className="group glass-strong rounded-2xl overflow-hidden hover:-translate-y-2 transition-all duration-300 hover:border-brand-purple/40">
              <div className="relative h-44 bg-gradient-to-br from-blue-500/20 to-purple-500/20 overflow-hidden">
                {p.image_url ? (
                  <PortfolioImage src={p.image_url} alt={`${p.title} preview`} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center">
                    <Sparkles className="text-white/40 group-hover:scale-125 transition-transform duration-500" size={48} />
                  </div>
                )}
                {p.category && <div className="absolute top-3 right-3 glass rounded-full px-3 py-1 text-xs">{p.category}</div>}
                {p.featured && <div className="absolute top-3 left-3 bg-gradient-brand rounded-full px-2.5 py-1 text-xs text-white flex items-center gap-1 shadow-glow"><Star size={10}/> Featured</div>}
              </div>
              <div className="p-5">
                <h3 className="font-display font-semibold text-lg mb-1.5 group-hover:text-gradient transition">{p.title}</h3>
                <p className="text-sm text-foreground/65 leading-relaxed mb-3 line-clamp-3">{p.description}</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {(p.tech ?? []).map((t) => <span key={t} className="text-xs px-2.5 py-1 rounded-md glass text-foreground/80">{t}</span>)}
                </div>
                <div className="flex gap-2">
                  {p.github_url && <a href={p.github_url} target="_blank" className="flex-1 inline-flex justify-center items-center gap-2 glass rounded-lg py-2 text-sm hover:bg-white/10 transition"><Github size={14} /> Code</a>}
                  {p.live_url && <a href={p.live_url} target="_blank" className="flex-1 inline-flex justify-center items-center gap-2 bg-gradient-brand text-white rounded-lg py-2 text-sm hover:opacity-90 transition"><ExternalLink size={14} /> Live</a>}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </Section>
  );
}
