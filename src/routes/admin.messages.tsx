import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, Card, BtnGhost, BtnPrimary } from "@/components/admin/ui";
import { Trash2, Mail, Check, CheckCheck, Reply, Copy, ExternalLink, Search } from "lucide-react";

export const Route = createFileRoute("/admin/messages")({ component: MessagesAdmin });

type Msg = { id: string; name: string; email: string; message: string; read: boolean; created_at: string };
type Filter = "all" | "unread" | "read";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function buildBody(m: Msg) {
  const first = (m.name || "there").split(" ")[0];
  const quoted = m.message.split("\n").map(l => `> ${l}`).join("\n");
  return `Hi ${first},\n\nThank you for reaching out through my portfolio. `
    + `I appreciate you taking the time to write, and I'll get back to you shortly with more details.\n\n`
    + `Best regards\n\n`
    + `-------- Original message --------\n`
    + `From: ${m.name} <${m.email}>\n`
    + `Sent: ${new Date(m.created_at).toLocaleString()}\n\n`
    + quoted;
}

function MessagesAdmin() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["messages-admin"],
    queryFn: async () =>
      (await supabase.from("messages").select("*").order("created_at", { ascending: false })).data as Msg[] ?? [],
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["messages-admin"] });

  async function toggleRead(m: Msg) {
    const { error } = await supabase.from("messages").update({ read: !m.read }).eq("id", m.id);
    if (error) toast.error(error.message); else refresh();
  }
  async function remove(id: string) {
    if (!confirm("Delete this message?")) return;
    const { error } = await supabase.from("messages").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  }

  async function markReadOnce(m: Msg) {
    if (m.read) return;
    await supabase.from("messages").update({ read: true }).eq("id", m.id);
    refresh();
  }

  function copyEmail(email: string) {
    navigator.clipboard.writeText(email).then(
      () => toast.success("Email copied"),
      () => toast.error("Copy failed"),
    );
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((m) => {
      if (filter === "unread" && m.read) return false;
      if (filter === "read" && !m.read) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.email.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, filter, search]);

  const counts = useMemo(() => ({
    all: rows.length,
    unread: rows.filter(r => !r.read).length,
    read: rows.filter(r => r.read).length,
  }), [rows]);

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-4xl">
      <PageHeader title="Messages" subtitle={`${counts.all} total · ${counts.unread} unread`} />

      <div className="flex flex-wrap items-center gap-2 mb-4">
        {(["all","unread","read"] as Filter[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-lg capitalize transition ${
              filter === f ? "bg-gradient-brand text-white shadow-glow" : "glass hover:bg-white/10 text-foreground/70"
            }`}>
            {f} <span className="opacity-60">({counts[f]})</span>
          </button>
        ))}
        <div className="relative ml-auto">
          <Search size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/50" />
          <input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search name or email…"
            className="glass rounded-lg pl-8 pr-3 py-1.5 text-xs w-56 outline-none focus:border-brand-purple/60" />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((m) => {
          const validEmail = !!m.email && EMAIL_RE.test(m.email);
          const subject = "Re: Your message from my Portfolio";
          const body = buildBody(m);
          const mailto = `mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(m.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
          return (
            <Card key={m.id} className={m.read ? "opacity-80" : ""}>
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${m.read ? "glass" : "bg-gradient-brand shadow-glow"}`}>
                  <Mail size={16} className={m.read ? "text-foreground/60" : "text-white"} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-semibold">{m.name}</span>
                    <a href={`mailto:${m.email}`} className="text-sm text-brand-purple truncate">{m.email || "—"}</a>
                    {!m.read && <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-blue/20 text-brand-blue">Unread</span>}
                    <span className="text-xs text-foreground/50 ml-auto">{new Date(m.created_at).toLocaleString()}</span>
                  </div>
                  <p className="mt-2 text-sm text-foreground/80 whitespace-pre-wrap">{m.message}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {validEmail ? (
                      <a href={mailto} onClick={()=>markReadOnce(m)}
                        className="inline-flex items-center gap-2 bg-gradient-brand text-white text-xs font-medium px-3 py-1 rounded-xl shadow-glow hover:opacity-90 transition">
                        <Reply size={12}/> Reply
                      </a>
                    ) : (
                      <BtnPrimary disabled title="No valid email address" className="!py-1 !px-3 !text-xs opacity-50 cursor-not-allowed">
                        <Reply size={12}/> Reply unavailable
                      </BtnPrimary>
                    )}
                    <BtnGhost onClick={()=>copyEmail(m.email)} disabled={!validEmail} className="!py-1 !px-2 !text-xs">
                      <Copy size={12}/> Copy Email
                    </BtnGhost>
                    {validEmail && (
                      <button
                        onClick={() => {
                          if (typeof window !== "undefined" && window.self !== window.top) {
                            toast("Open Gmail is not supported inside the Lovable Preview. Please open the deployed website in a normal browser to use this feature.");
                            return;
                          }
                          window.open(gmail, "_blank", "noopener,noreferrer");
                          markReadOnce(m);
                        }}
                        className="inline-flex items-center gap-1 glass rounded-lg px-2 py-1 text-xs hover:bg-white/10"
                      >
                        <ExternalLink size={12}/> Open Gmail
                      </button>
                    )}
                    {!validEmail && (
                      <span className="text-xs text-red-400/80">Invalid or missing email — reply disabled.</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <BtnGhost onClick={()=>toggleRead(m)} className="!p-1.5" title={m.read ? "Mark unread" : "Mark read"}>
                    {m.read ? <Check size={12}/> : <CheckCheck size={12}/>}
                  </BtnGhost>
                  <BtnGhost onClick={()=>remove(m.id)} className="!p-1.5 hover:!bg-red-500/20"><Trash2 size={12}/></BtnGhost>
                </div>
              </div>
            </Card>
          );
        })}
        {filtered.length === 0 && <div className="text-center text-foreground/50 py-12">No messages match.</div>}
      </div>
    </div>
  );
}
