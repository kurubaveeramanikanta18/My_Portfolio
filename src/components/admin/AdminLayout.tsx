import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  LayoutDashboard, User, Wrench, FolderKanban, Award, GraduationCap,
  Briefcase, FileText, MessageSquare, Settings, LogOut, Home, ShieldAlert,
} from "lucide-react";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/profile", label: "Profile & About", icon: User },
  { to: "/admin/skills", label: "Skills", icon: Wrench },
  { to: "/admin/projects", label: "Projects", icon: FolderKanban },
  { to: "/admin/certifications", label: "Certifications", icon: Award },
  { to: "/admin/education", label: "Education", icon: GraduationCap },
  { to: "/admin/experience", label: "Experience", icon: Briefcase },
  { to: "/admin/resume", label: "Resume", icon: FileText },
  { to: "/admin/messages", label: "Messages", icon: MessageSquare },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminLayout() {
  const { user, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Only redirect unauthenticated users. Signed-in-but-not-admin users get an
  // explicit "not authorized" screen instead of a silent bounce to home —
  // otherwise it looks like "login sends me back to the homepage".
  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth", search: { redirect: pathname } as any, replace: true });
  }, [user, loading, navigate, pathname]);

  if (loading || !user) {
    return (
      <div className="min-h-screen grid place-items-center text-foreground/60">
        Loading admin…
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen grid place-items-center px-4">
        <div className="glass-strong rounded-2xl p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-brand shadow-glow grid place-items-center mb-4">
            <ShieldAlert size={20} className="text-white" />
          </div>
          <h1 className="text-xl font-bold font-display">Not authorized</h1>
          <p className="text-sm text-foreground/70 mt-2">
            You're signed in as <span className="text-brand-purple">{user.email}</span>, but this
            account doesn't have admin access. Sign out and use your admin account.
          </p>
          <div className="mt-5 flex gap-2 justify-center">
            <button
              onClick={async () => { await signOut(); navigate({ to: "/auth", replace: true }); }}
              className="inline-flex items-center gap-2 bg-gradient-brand text-white text-sm px-4 py-2 rounded-xl shadow-glow hover:opacity-90 transition"
            >
              <LogOut size={14} /> Sign out
            </button>
            <Link to="/" className="inline-flex items-center gap-2 glass text-sm px-4 py-2 rounded-xl hover:bg-white/10 transition">
              <Home size={14} /> Go home
            </Link>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="min-h-screen flex bg-background text-foreground">
      <aside className="w-64 shrink-0 border-r border-white/10 glass-strong hidden md:flex flex-col">
        <div className="p-5 border-b border-white/10">
          <div className="font-display font-bold text-lg">
            <span className="text-gradient">KVM</span>
            <span className="text-foreground/60">.admin</span>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {nav.map((n) => {
            const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  active ? "bg-gradient-brand text-white shadow-glow" : "text-foreground/70 hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <n.icon size={16} /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/70 hover:bg-white/5">
            <Home size={16} /> View site
          </Link>
          <button
            onClick={async () => { await signOut(); navigate({ to: "/auth", replace: true }); }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-foreground/70 hover:bg-white/5"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 glass-strong border-b border-white/10 flex items-center gap-2 p-3 overflow-x-auto">
        {nav.map((n) => {
          const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
          return (
            <Link key={n.to} to={n.to} className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs ${active ? "bg-gradient-brand text-white" : "glass"}`}>
              <n.icon size={12} /> {n.label}
            </Link>
          );
        })}
      </div>

      <main className="flex-1 min-w-0 p-4 sm:p-8 pt-20 md:pt-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
