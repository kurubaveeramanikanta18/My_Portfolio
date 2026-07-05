import { motion } from "framer-motion";
import { Download, FileText, ExternalLink } from "lucide-react";
import { Section } from "./Section";
import { useProfile } from "@/lib/portfolio-data";

export function Resume() {
  const { data: profile } = useProfile();
  const url = profile?.resume_url;
  return (
    <Section id="resume" eyebrow="Resume" title="Want the | full picture?" subtitle="Grab a copy of my resume to see my experience, projects, and skills in detail.">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
        className="relative glass-strong rounded-3xl p-8 sm:p-10 text-center overflow-hidden shadow-elegant">
        <div className="absolute inset-0 bg-gradient-brand opacity-10" />
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-brand-purple/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-brand-blue/30 blur-3xl" />

        <div className="relative">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-brand grid place-items-center shadow-glow mb-5">
            <FileText size={28} className="text-white" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-bold mb-2">Download My Resume</h3>
          <p className="text-foreground/70 max-w-md mx-auto mb-6">One page. All the highlights. Updated regularly.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a href={url ?? "#"} download target="_blank"
              className={`inline-flex items-center gap-2 bg-gradient-brand text-white font-semibold px-8 py-4 rounded-2xl shadow-glow hover:opacity-90 transition text-lg ${!url ? "pointer-events-none opacity-60" : ""}`}>
              <Download size={20} /> Download Resume (PDF)
            </a>
            {url && (
              <a href={url} target="_blank" className="inline-flex items-center gap-2 glass-strong font-semibold px-8 py-4 rounded-2xl hover:bg-white/10 transition text-lg">
                <ExternalLink size={18} /> Preview
              </a>
            )}
          </div>
          {!url && <p className="text-xs text-foreground/50 mt-4">Resume not uploaded yet.</p>}
        </div>
      </motion.div>
    </Section>
  );
}
