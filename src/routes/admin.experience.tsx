import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader, Card, Field, TextInput, TextArea, BtnPrimary, BtnGhost } from "@/components/admin/ui";
import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";

export const Route = createFileRoute("/admin/experience")({ component: ExpAdmin });

type Exp = { id: string; role: string; company: string; period: string | null; description: string | null; sort_order: number };

function ExpAdmin() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["exp-admin"],
    queryFn: async () => (await supabase.from("experience").select("*").order("sort_order")).data as Exp[] ?? [],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["exp-admin"] }); qc.invalidateQueries({ queryKey: ["experience"] }); };

  async function add() {
    const { error } = await supabase.from("experience").insert({ role: "Role / Internship", company: "Company", sort_order: rows.length });
    if (error) toast.error(error.message); else { toast.success("Added"); refresh(); }
  }
  async function update(id: string, patch: Partial<Exp>) {
    const { error } = await supabase.from("experience").update(patch).eq("id", id);
    if (error) toast.error(error.message); else refresh();
  }
  async function remove(id: string) {
    if (!confirm("Delete?")) return;
    const { error } = await supabase.from("experience").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  }
  async function move(i: number, dir: -1 | 1) {
    const t = i + dir; if (t < 0 || t >= rows.length) return;
    const a = rows[i], b = rows[t];
    await Promise.all([
      supabase.from("experience").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("experience").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-4xl">
      <PageHeader title="Experience & Internships" subtitle="Manage your professional experience."
        action={<BtnPrimary onClick={add}><Plus size={14}/> Add experience</BtnPrimary>} />
      <div className="space-y-3">
        {rows.map((r, i) => (
          <Card key={r.id}>
            <div className="grid sm:grid-cols-2 gap-3">
              <Field label="Role / Title"><TextInput defaultValue={r.role} onBlur={(e)=>e.target.value!==r.role && update(r.id, { role: e.target.value })}/></Field>
              <Field label="Company"><TextInput defaultValue={r.company} onBlur={(e)=>e.target.value!==r.company && update(r.id, { company: e.target.value })}/></Field>
              <Field label="Period"><TextInput defaultValue={r.period ?? ""} onBlur={(e)=>update(r.id, { period: e.target.value || null })} placeholder="Jun 2025 — Aug 2025"/></Field>
              <div className="flex items-end justify-end gap-1">
                <BtnGhost onClick={()=>move(i,-1)} className="!p-1.5"><ArrowUp size={12}/></BtnGhost>
                <BtnGhost onClick={()=>move(i, 1)} className="!p-1.5"><ArrowDown size={12}/></BtnGhost>
                <BtnGhost onClick={()=>remove(r.id)} className="!p-1.5 hover:!bg-red-500/20"><Trash2 size={12}/></BtnGhost>
              </div>
              <div className="sm:col-span-2">
                <Field label="Description"><TextArea rows={3} defaultValue={r.description ?? ""} onBlur={(e)=>update(r.id, { description: e.target.value || null })}/></Field>
              </div>
            </div>
          </Card>
        ))}
        {rows.length === 0 && <div className="text-center text-foreground/50 py-12">No experience entries yet.</div>}
      </div>
    </div>
  );
}
