import { motion } from "framer-motion";
import { Mail, MapPin, Linkedin, Github, Send } from "lucide-react";
import { Section } from "./Section";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/lib/portfolio-data";

export const normalizeExternalUrl = (url: string | null | undefined) => {
  if (!url || typeof url !== "string") return "#";

  // Remove leading/trailing spaces
  let normalized = url.trim();

  // If it's already a valid URL with a protocol, return it
  if (/^https?:\/\//i.test(normalized)) {
    return normalized;
  }

  // Handle protocol-relative URLs (e.g. //linkedin.com/in/...)
  if (normalized.startsWith("//")) {
    return `https:${normalized}`;
  }

  // Add https:// if no protocol is present
  return `https://${normalized}`;
};

export function Contact() {
  const { data: profile } = useProfile();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const info = [
    {
      icon: Mail,
      label: "Email",
      value: profile?.email ?? "—",
      href: profile?.email ? `mailto:${profile.email}` : "#",
    },
    {
      icon: Linkedin,
      label: "LinkedIn",
      value: profile?.linkedin_url ?? "—",
      href: normalizeExternalUrl(profile?.linkedin_url ?? "#"),
    },
    {
      icon: Github,
      label: "GitHub",
      value: profile?.github_url ?? "—",
      href: normalizeExternalUrl(profile?.github_url ?? "#"),
    },
    { icon: MapPin, label: "Location", value: profile?.location ?? "India", href: "#" },
  ];

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      message: String(fd.get("message") || "").trim(),
    };
    if (!payload.name || !payload.email || !payload.message) return toast.error("Please fill all fields");
    setBusy(true);
    const { error } = await supabase.from("messages").insert(payload);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Message sent — I'll get back to you soon!");
    setSent(true);
    e.currentTarget.reset();
  }

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title="Let's build | something great"
      subtitle="Have an opportunity, project, or just want to say hi? My inbox is always open."
    >
      <div className="grid lg:grid-cols-[1fr_1.3fr] gap-5">
        <div className="space-y-2">
          {info.map((it, i) => {
            const external = it.href.startsWith("http");
            const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
              if (!external) return;
              e.preventDefault();
              const win = window.open(it.href, "_blank", "noopener,noreferrer");
              if (!win) {
                // Popup blocked (often inside iframes) — break out to top
                try {
                  window.top!.location.href = it.href;
                } catch {
                  window.location.href = it.href;
                }
              }
            };
            return (
              <motion.a
                key={it.label}
                href={it.href}
                onClick={handleClick}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-4 glass-strong rounded-2xl p-3 hover:border-brand-purple/40 hover:-translate-y-0.5 transition-all"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-brand grid place-items-center shrink-0 shadow-glow">
                  <it.icon size={18} className="text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-foreground/55 uppercase tracking-wider">{it.label}</div>
                  <div className="text-sm font-medium truncate">{it.value}</div>
                </div>
              </motion.a>
            );
          })}
        </div>

        <motion.form
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          onSubmit={submit}
          className="glass-strong rounded-3xl p-5 sm:p-6 space-y-3 shadow-elegant"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-foreground/70 mb-2 block">Name</label>
              <input
                name="name"
                required
                type="text"
                className="w-full glass rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-purple/60 transition"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground/70 mb-2 block">Email</label>
              <input
                name="email"
                required
                type="email"
                className="w-full glass rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-purple/60 transition"
                placeholder="you@email.com"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-foreground/70 mb-2 block">Message</label>
            <textarea
              name="message"
              required
              rows={5}
              className="w-full glass rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-purple/60 transition resize-none"
              placeholder="Tell me about your project or opportunity..."
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex justify-center items-center gap-2 bg-gradient-brand text-white font-semibold px-6 py-3 rounded-xl shadow-glow hover:opacity-90 transition disabled:opacity-60"
          >
            {busy ? (
              "Sending…"
            ) : sent ? (
              "Message Sent ✓ (send another)"
            ) : (
              <>
                Send Message <Send size={16} />
              </>
            )}
          </button>
        </motion.form>
      </div>
    </Section>
  );
}
