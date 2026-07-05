import { motion } from "framer-motion";
import { Section } from "./Section";
import { useSkills } from "@/lib/portfolio-data";
import { useMemo } from "react";
import { PortfolioImage } from "./PortfolioImage";

export function Skills() {
  const { data: skills = [] } = useSkills();

  const groups = useMemo(() => {
    const map = new Map<string, typeof skills>();
    for (const s of skills) {
      const arr = map.get(s.category) ?? [];
      arr.push(s); map.set(s.category, arr);
    }
    return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
  }, [skills]);

  return (
    <Section id="skills" eyebrow="Skills" title="Tools I use to | ship great software"
      subtitle="A snapshot of the languages, frameworks, and platforms I work with day to day.">
      <div className="grid md:grid-cols-2 gap-4">
        {groups.map((g, gi) => (
          <motion.div key={g.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: gi * 0.1 }}
            className="glass-strong rounded-2xl p-5 sm:p-6">
            <h3 className="font-display font-semibold text-lg mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-gradient-brand" />
              {g.title}
            </h3>
            <div className="space-y-4">
              {g.items.map((s, i) => (
                <div key={s.id}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium flex items-center gap-2">
                      {s.icon_url && <PortfolioImage src={s.icon_url} alt={`${s.name} icon`} className="w-4 h-4 object-contain"/>}
                      {s.name}
                    </span>
                    <span className="text-foreground/50">{s.level}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <motion.div initial={{ width: 0 }} whileInView={{ width: `${s.level}%` }} viewport={{ once: true }}
                      transition={{ duration: 1.1, delay: i * 0.07, ease: "easeOut" }}
                      className="h-full bg-gradient-brand shadow-glow" />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}
