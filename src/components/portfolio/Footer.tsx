import { Mail } from "lucide-react";

const socials = [
  { icon: Mail, href: "mailto:veeramanikanta@example.com", label: "Email" },
];

export function Footer() {
  return (
    <footer className="border-t border-white/5 mt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="text-sm text-foreground/60">
          © 2026 <span className="text-gradient font-semibold">Kuruba Veera Manikanta</span>. Crafted with care.
        </div>
        <div className="flex gap-2">
          {socials.map((s) => {
            const external = s.href.startsWith("http");
            return (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                className="w-10 h-10 rounded-xl glass hover:bg-gradient-brand transition-all grid place-items-center hover:-translate-y-0.5"
              >
                <s.icon size={16} />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
