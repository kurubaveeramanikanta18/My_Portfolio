import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, Card } from "@/components/admin/ui";
import { FolderKanban, Wrench, Award, MessageSquare, GraduationCap, Briefcase } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({ component: Dashboard });

function useCount(table: string, filter?: (q: any) => any) {
  return useQuery({
    queryKey: ["count", table, filter?.toString()],
    queryFn: async () => {
      let q = supabase.from(table as any).select("*", { count: "exact", head: true });
      if (filter) q = filter(q);
      const { count } = await q;
      return count ?? 0;
    },
  });
}

function Stat({ icon: Icon, label, count, to, accent }: any) {
  return (
    <Link to={to} className="glass-strong rounded-2xl p-5 hover:border-brand-purple/40 hover:-translate-y-0.5 transition-all block">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-foreground/55">{label}</div>
          <div className="text-3xl font-bold font-display mt-1">{count ?? "—"}</div>
        </div>
        <div className={`w-11 h-11 rounded-xl grid place-items-center bg-gradient-to-br ${accent} shadow-glow`}>
          <Icon size={20} className="text-white" />
        </div>
      </div>
    </Link>
  );
}

function Dashboard() {
  const projects = useCount("projects");
  const skills = useCount("skills");
  const certs = useCount("certifications");
  const messages = useCount("messages");
  const unread = useCount("messages", (q) => q.eq("read", false));
  const education = useCount("education");
  const experience = useCount("experience");

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Overview of your portfolio content." />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={FolderKanban} label="Projects" count={projects.data} to="/admin/projects" accent="from-blue-500 to-purple-500" />
        <Stat icon={Wrench} label="Skills" count={skills.data} to="/admin/skills" accent="from-purple-500 to-pink-500" />
        <Stat icon={Award} label="Certifications" count={certs.data} to="/admin/certifications" accent="from-cyan-500 to-blue-500" />
        <Stat icon={MessageSquare} label={`Messages${unread.data ? ` (${unread.data} new)` : ""}`} count={messages.data} to="/admin/messages" accent="from-pink-500 to-purple-500" />
        <Stat icon={GraduationCap} label="Education" count={education.data} to="/admin/education" accent="from-indigo-500 to-blue-500" />
        <Stat icon={Briefcase} label="Experience" count={experience.data} to="/admin/experience" accent="from-fuchsia-500 to-purple-500" />
      </div>

      <Card className="mt-6">
        <h2 className="font-display font-semibold text-lg mb-2">Welcome 👋</h2>
        <p className="text-sm text-foreground/70 leading-relaxed">
          Use the sidebar to edit every section of your portfolio. All changes are saved to your database and appear on
          the public site immediately. Your public site keeps working with sensible defaults if a section is empty.
        </p>
      </Card>
    </div>
  );
}
