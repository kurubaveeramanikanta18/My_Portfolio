import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";
import { Section } from "./Section";
import { useEducation } from "@/lib/portfolio-data";

export function Education() {
  const { data: items = [] } = useEducation();
  return (
    <Section id="education" eyebrow="Education" title="My academic | timeline"
      subtitle="A structured path that built the engineering foundations I rely on today.">
      <div className="relative">
        <div className="absolute left-4 sm:left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-brand-blue via-brand-purple to-transparent" />
        <div className="space-y-8">
          {items.map((it: any, i: number) => (
            <motion.div key={it.id} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`relative grid sm:grid-cols-2 gap-3 sm:gap-8 ${i % 2 === 0 ? "" : "sm:[&>*:first-child]:order-2"}`}>
              <div className={`pl-12 sm:pl-0 ${i % 2 === 0 ? "sm:text-right sm:pr-8" : "sm:pl-8"}`}>
                <div className="glass-strong rounded-2xl p-5 shadow-elegant inline-block text-left">
                  {it.period && <div className="text-xs text-brand-purple font-semibold uppercase tracking-wider mb-2">{it.period}</div>}
                  <h3 className="font-display font-semibold text-lg">{it.degree}</h3>
                  <p className="text-gradient text-sm font-medium">{it.institution}</p>
                  {it.description && <p className="text-sm text-foreground/70 mt-3 leading-relaxed">{it.description}</p>}
                </div>
              </div>
              <div className="hidden sm:block" />
              <div className="absolute left-4 sm:left-1/2 -translate-x-1/2 top-6 w-9 h-9 rounded-full bg-gradient-brand grid place-items-center shadow-glow ring-4 ring-background">
                <GraduationCap size={16} className="text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
