import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadToPortfolio } from "@/lib/upload";
import { PortfolioImage } from "@/components/portfolio/PortfolioImage";
import { PageHeader, Card, Field, TextInput, TextArea, BtnPrimary, BtnGhost } from "@/components/admin/ui";
import { Plus, Trash2, Upload, ArrowUp, ArrowDown, Star, Search } from "lucide-react";

export const Route = createFileRoute("/admin/projects")({ component: ProjectsAdmin });

type Proj = { id: string; title: string; description: string; category: string | null; tech: string[] | null; image_url: string | null; screenshots: string[] | null; github_url: string | null; live_url: string | null; featured: boolean; sort_order: number };

function ProjectsAdmin() {
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["projects-admin"],
    queryFn: async () => (await supabase.from("projects").select("*").order("sort_order")).data as Proj[] ?? [],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["projects-admin"] }); qc.invalidateQueries({ queryKey: ["projects"] }); };
  const filtered = useMemo(() => rows.filter(r => !q || r.title.toLowerCase().includes(q.toLowerCase()) || (r.tech ?? []).some(t => t.toLowerCase().includes(q.toLowerCase()))), [rows, q]);

  async function add() {
    const { error } = await supabase.from("projects").insert({ title: "New project", description: "", sort_order: rows.length });
    if (error) toast.error(error.message); else { toast.success("Added"); refresh(); }
  }
  async function update(id: string, patch: Partial<Proj>) {
    const { error } = await supabase.from("projects").update(patch).eq("id", id);
    if (error) toast.error(error.message); else refresh();
  }
  async function remove(id: string) {
    if (!confirm("Delete this project?")) return;
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  }
  async function move(idx: number, dir: -1 | 1) {
    const target = idx + dir; if (target < 0 || target >= rows.length) return;
    const a = rows[idx], b = rows[target];
    await Promise.all([
      supabase.from("projects").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("projects").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  }
  async function uploadImage(id: string, file: File, field: "image_url" | "screenshot", current?: string[] | null) {
    try {
      const url = await uploadToPortfolio(file, "projects");
      if (field === "image_url") await update(id, { image_url: url });
      else await update(id, { screenshots: [...(current ?? []), url] });
      toast.success("Uploaded");
    } catch (e: any) { toast.error(e.message); }
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-5xl">
      <PageHeader title="Projects" subtitle="Add, edit, feature, and reorder your projects."
        action={<BtnPrimary onClick={add}><Plus size={14}/> Add project</BtnPrimary>} />

      <div className="glass rounded-xl mb-5 flex items-center gap-2 px-3">
        <Search size={14} className="text-foreground/50"/>
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search projects…" className="flex-1 bg-transparent outline-none py-2.5 text-sm"/>
      </div>

      <div className="space-y-4">
        {filtered.map((p, i) => (
          <Card key={p.id}>
            <div className="grid md:grid-cols-[160px_1fr] gap-5">
              <div>
                <div className="aspect-video rounded-xl overflow-hidden glass grid place-items-center mb-2">
                  {p.image_url ? <PortfolioImage src={p.image_url} alt={`${p.title} cover`} className="w-full h-full object-cover"/> : <span className="text-xs text-foreground/40">Cover</span>}
                </div>
                <label className="glass rounded-lg py-1.5 text-xs cursor-pointer inline-flex items-center gap-1 justify-center w-full hover:bg-white/10">
                  <Upload size={12}/> Cover
                  <input type="file" accept="image/*" className="hidden" onChange={(e)=>e.target.files?.[0] && uploadImage(p.id, e.target.files[0], "image_url")}/>
                </label>
              </div>
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 justify-end">
                  <label className="inline-flex items-center gap-2 text-xs glass rounded-lg px-3 py-1.5 cursor-pointer">
                    <input type="checkbox" checked={p.featured} onChange={(e)=>update(p.id, { featured: e.target.checked })}/>
                    <Star size={12} className={p.featured ? "text-yellow-400" : ""}/> Featured
                  </label>
                  <BtnGhost onClick={()=>move(rows.indexOf(p), -1)} className="!p-1.5"><ArrowUp size={12}/></BtnGhost>
                  <BtnGhost onClick={()=>move(rows.indexOf(p), 1)} className="!p-1.5"><ArrowDown size={12}/></BtnGhost>
                  <BtnGhost onClick={()=>remove(p.id)} className="!p-1.5 hover:!bg-red-500/20"><Trash2 size={12}/></BtnGhost>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="Title"><TextInput defaultValue={p.title} onBlur={(e)=>e.target.value!==p.title && update(p.id, { title: e.target.value })}/></Field>
                  <Field label="Category"><TextInput defaultValue={p.category ?? ""} onBlur={(e)=>update(p.id, { category: e.target.value || null })} placeholder="Web, Data, AI…"/></Field>
                </div>
                <Field label="Description"><TextArea rows={3} defaultValue={p.description} onBlur={(e)=>e.target.value!==p.description && update(p.id, { description: e.target.value })}/></Field>
                <Field label="Technologies (comma-separated)">
                  <TextInput defaultValue={(p.tech ?? []).join(", ")} onBlur={(e)=>update(p.id, { tech: e.target.value.split(",").map(t=>t.trim()).filter(Boolean) })}/>
                </Field>
                <div className="grid sm:grid-cols-2 gap-3">
                  <Field label="GitHub URL"><TextInput defaultValue={p.github_url ?? ""} onBlur={(e)=>update(p.id, { github_url: e.target.value || null })}/></Field>
                  <Field label="Live demo URL"><TextInput defaultValue={p.live_url ?? ""} onBlur={(e)=>update(p.id, { live_url: e.target.value || null })}/></Field>
                </div>
                <div>
                  <div className="text-xs font-medium text-foreground/70 mb-1.5">Screenshots</div>
                  <div className="flex flex-wrap gap-2">
                    {(p.screenshots ?? []).map((s, si) => (
                      <div key={si} className="relative w-24 h-16 rounded-lg overflow-hidden glass group">
                        <PortfolioImage src={s} alt={`${p.title} screenshot ${si + 1}`} className="w-full h-full object-cover"/>
                        <button onClick={()=>update(p.id, { screenshots: (p.screenshots ?? []).filter((_,idx)=>idx!==si) })} className="absolute top-1 right-1 bg-red-500/80 text-white rounded p-0.5 opacity-0 group-hover:opacity-100"><Trash2 size={10}/></button>
                      </div>
                    ))}
                    <label className="w-24 h-16 rounded-lg glass grid place-items-center text-xs cursor-pointer hover:bg-white/10">
                      <span className="flex items-center gap-1"><Upload size={12}/> Add</span>
                      <input type="file" accept="image/*" className="hidden" onChange={(e)=>e.target.files?.[0] && uploadImage(p.id, e.target.files[0], "screenshot", p.screenshots)}/>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <div className="text-center text-foreground/50 py-12">No projects match.</div>}
      </div>
    </div>
  );
}
