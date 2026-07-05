import { motion } from "framer-motion";
import { Brain, Code2, Cloud, Users } from "lucide-react";
import { Section } from "./Section";

const highlights = [
  { icon: Code2, title: "Software Development", desc: "Building clean, scalable, maintainable applications." },
  { icon: Brain, title: "Problem Solving", desc: "Strong DSA foundation and analytical thinking." },
  { icon: Cloud, title: "AI & Cloud", desc: "Exploring Azure, AWS, and modern AI workflows." },
  { icon: Users, title: "Team Player", desc: "Collaborative, communicative, quick learner." },
];

const stats = [
  { value: 15, suffix: "+", label: "Technologies" },
  { value: 10, suffix: "+", label: "Projects Built" },
  { value: 5, suffix: "+", label: "Certifications" },
  { value: 100, suffix: "%", label: "Curiosity" },
];

export function About() {
  return (
    <Section
      id="about"
      eyebrow="About Me"
      title="Engineering ideas into | digital products"
      subtitle="I'm a Computer Science Engineering student passionate about software development, web technologies, cloud computing, AI, and data analytics. I love turning complex problems into elegant solutions and constantly push myself to learn what's next."
    >
      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-8 items-start">
        <div className="grid sm:grid-cols-2 gap-3">
          {highlights.map((h, i) => (
            <motion.div
              key={h.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="glass-strong rounded-2xl p-6 hover:border-brand-purple/40 transition-all hover:-translate-y-1"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-brand grid place-items-center mb-3 shadow-glow">
                <h.icon size={20} className="text-white" />
              </div>
              <h3 className="font-semibold text-lg">{h.title}</h3>
              <p className="text-sm text-foreground/65 mt-1">{h.desc}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="glass-strong rounded-3xl p-8 shadow-elegant"
        >
          <h3 className="text-xl font-semibold mb-4">A bit about my journey</h3>
          <p className="text-foreground/70 leading-relaxed">
            From writing my first <span className="text-gradient font-semibold">"Hello World"</span> in C to deploying
            web apps and exploring cloud platforms, every line of code has been a step forward. I thrive in
            collaborative environments and believe great software is built through curiosity, discipline, and continuous
            learning.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="glass rounded-2xl p-4 text-center"
              >
                <div className="text-3xl font-bold text-gradient">
                  {s.value}
                  {s.suffix}
                </div>
                <div className="text-xs text-foreground/60 mt-1">{s.label}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
