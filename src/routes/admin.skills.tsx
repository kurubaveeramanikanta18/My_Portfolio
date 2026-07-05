import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadToPortfolio } from "@/lib/upload";
import { PortfolioImage } from "@/components/portfolio/PortfolioImage";
import { PageHeader, Card, Field, TextInput, BtnPrimary, BtnGhost } from "@/components/admin/ui";
import { Plus, Trash2, Save, Upload, ArrowUp, ArrowDown } from "lucide-react";

export const Route = createFileRoute("/admin/skills")({ component: SkillsAdmin });

type Skill = { id: string; name: string; category: string; level: number; icon_url: string | null; sort_order: number };

function SkillsAdmin() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const { data: skills = [], isLoading } = useQuery({
    queryKey: ["skills-admin"],
    queryFn: async () => (await supabase.from("skills").select("*").order("sort_order")).data as Skill[] ?? [],
  });

  const refresh = () => { qc.invalidateQueries({ queryKey: ["skills-admin"] }); qc.invalidateQueries({ queryKey: ["skills"] }); };

  async function add() {
    setBusy(true);
    const { error } = await supabase.from("skills").insert({ name: "New skill", category: "Programming Languages", level: 50, sort_order: skills.length });
    setBusy(false);
    if (error) toast.error(error.message); else { toast.success("Added"); refresh(); }
  }
  async function update(id: string, patch: Partial<Skill>) {
    const { error } = await supabase.from("skills").update(patch).eq("id", id);
    if (error) toast.error(error.message); else refresh();
  }
  async function remove(id: string) {
    if (!confirm("Delete this skill?")) return;
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  }
  async function move(idx: number, dir: -1 | 1) {
    const target = idx + dir; if (target < 0 || target >= skills.length) return;
    const a = skills[idx], b = skills[target];
    await Promise.all([
      supabase.from("skills").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("skills").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  }
  async function uploadIcon(id: string, file: File) {
    try { const url = await uploadToPortfolio(file, "skills"); await update(id, { icon_url: url }); toast.success("Icon uploaded"); }
    catch (e: any) { toast.error(e.message); }
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-5xl">
      <PageHeader title="Skills" subtitle="Manage your technical skills, grouped by category."
        action={<BtnPrimary onClick={add} disabled={busy}><Plus size={14}/> Add skill</BtnPrimary>} />
      <div className="space-y-3">
        {skills.map((s, i) => (
          <Card key={s.id}>
            <div className="grid md:grid-cols-[80px_1fr_1fr_180px_auto] gap-3 items-center">
              <div className="w-14 h-14 rounded-xl glass grid place-items-center overflow-hidden">
                {s.icon_url ? <PortfolioImage src={s.icon_url} alt={`${s.name} icon`} className="w-full h-full object-cover"/> : <span className="text-xs text-foreground/40">icon</span>}
              </div>
              <Field label="Name"><TextInput defaultValue={s.name} onBlur={(e)=>e.target.value!==s.name && update(s.id, { name: e.target.value })}/></Field>
              <Field label="Category"><TextInput defaultValue={s.category} onBlur={(e)=>e.target.value!==s.category && update(s.id, { category: e.target.value })}/></Field>
              <Field label={`Level: ${s.level}%`}>
                <input type="range" min={0} max={100} defaultValue={s.level} onMouseUp={(e:any)=>update(s.id, { level: Number(e.target.value) })} onTouchEnd={(e:any)=>update(s.id, { level: Number(e.target.value) })} className="w-full"/>
              </Field>
              <div className="flex flex-col gap-1">
                <label className="glass rounded-lg p-1.5 cursor-pointer inline-flex items-center gap-1 justify-center text-xs hover:bg-white/10">
                  <Upload size={12}/> Icon
                  <input type="file" accept="image/*" className="hidden" onChange={(e)=>e.target.files?.[0] && uploadIcon(s.id, e.target.files[0])}/>
                </label>
                <div className="flex gap-1">
                  <BtnGhost onClick={()=>move(i,-1)} className="!p-1.5"><ArrowUp size={12}/></BtnGhost>
                  <BtnGhost onClick={()=>move(i, 1)} className="!p-1.5"><ArrowDown size={12}/></BtnGhost>
                  <BtnGhost onClick={()=>remove(s.id)} className="!p-1.5 hover:!bg-red-500/20"><Trash2 size={12}/></BtnGhost>
                </div>
              </div>
            </div>
          </Card>
        ))}
        {skills.length === 0 && <div className="text-center text-foreground/50 py-12">No skills yet. Click "Add skill" to create one.</div>}
      </div>
    </div>
  );
}
