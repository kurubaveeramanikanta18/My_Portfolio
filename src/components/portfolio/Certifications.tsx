import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Award, ExternalLink, X } from "lucide-react";
import { Section } from "./Section";
import { useCerts } from "@/lib/portfolio-data";
import { PortfolioImage } from "./PortfolioImage";
import type { fallbackCerts } from "@/lib/portfolio-data";

type Cert = (typeof fallbackCerts)[number];

export function Certifications() {
  const { data: certs = [] } = useCerts();
  const [selected, setSelected] = useState<Cert | null>(null);

  return (
    <Section
      id="certifications"
      eyebrow="Certifications"
      title="Always | learning"
      subtitle="A few of the courses and credentials I've earned along the way."
    >
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {certs.map((c, i) => (
          <motion.div
            key={c.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06 }}
            className="group glass-strong rounded-2xl overflow-hidden hover:-translate-y-1 transition-all duration-300 hover:border-brand-purple/40"
          >
            <div
              className={`relative aspect-video w-full overflow-hidden bg-gradient-to-br from-blue-500/20 to-purple-500/20 ${
                c.image_url ? "cursor-pointer" : ""
              }`}
              onClick={() => c.image_url && setSelected(c)}
            >
              {c.image_url ? (
                <PortfolioImage
                  src={c.image_url}
                  alt={`${c.title} certificate`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center">
                  <Award size={48} className="text-white/40 group-hover:scale-125 transition-transform duration-500" />
                </div>
              )}
              {c.image_url && (
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100 pointer-events-none">
                  <span className="px-3 py-1.5 rounded-full glass text-xs font-medium text-white">Click to enlarge</span>
                </div>
              )}
            </div>
            <div className="p-4">
              <h3 className="font-semibold leading-snug text-lg">{c.title}</h3>
              <p className="text-sm text-foreground/60 mt-1">{c.issuer}</p>
              <div className="flex items-center gap-3 mt-2">
                {c.year && <p className="text-xs text-brand-purple font-medium">{c.year}</p>}
                {c.credential_url && (
                  <a
                    href={c.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-foreground/50 hover:text-brand-purple inline-flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink size={10} /> Verify
                  </a>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <div
              className="relative max-w-5xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute -top-10 right-0 p-2 text-white/80 hover:text-white transition"
                aria-label="Close certificate preview"
              >
                <X size={24} />
              </button>
              {selected.image_url && (
                <PortfolioImage
                  src={selected.image_url}
                  alt={`${selected.title} certificate`}
                  className="w-full max-h-[80vh] object-contain rounded-xl shadow-elegant"
                />
              )}
              <p className="mt-4 text-center font-semibold text-lg">{selected.title}</p>
              <p className="text-center text-sm text-foreground/60">{selected.issuer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
