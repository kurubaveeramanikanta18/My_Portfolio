import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Section({ id, eyebrow, title, subtitle, children }: {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="relative py-10 sm:py-14 scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl mb-5 sm:mb-6"
        >
          {eyebrow && (
            <div className="inline-flex glass rounded-full px-3 py-1 text-xs font-medium text-brand-purple mb-2 uppercase tracking-wider">
              {eyebrow}
            </div>
          )}
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight">
            {title.split("|").map((p, i) =>
              i === 1 ? <span key={i} className="text-gradient">{p}</span> : <span key={i}>{p}</span>
            )}
          </h2>
          {subtitle && <p className="mt-2 text-foreground/65 text-lg leading-relaxed">{subtitle}</p>}
        </motion.div>
        {children}
      </div>
    </section>
  );
}
