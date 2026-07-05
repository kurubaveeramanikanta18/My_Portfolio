import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadToPortfolio } from "@/lib/upload";
import { PortfolioImage } from "@/components/portfolio/PortfolioImage";
import { PageHeader, Card, Field, TextInput, BtnPrimary, BtnGhost } from "@/components/admin/ui";
import { Plus, Trash2, Upload, ArrowUp, ArrowDown, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/admin/certifications")({ component: CertsAdmin });

type Cert = { id: string; title: string; issuer: string; year: string | null; issue_date: string | null; credential_id: string | null; credential_url: string | null; image_url: string | null; sort_order: number };

function CertsAdmin() {
  const qc = useQueryClient();
  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["certs-admin"],
    queryFn: async () => (await supabase.from("certifications").select("*").order("sort_order")).data as Cert[] ?? [],
  });
  const refresh = () => { qc.invalidateQueries({ queryKey: ["certs-admin"] }); qc.invalidateQueries({ queryKey: ["certifications"] }); };

  async function add() {
    const { error } = await supabase.from("certifications").insert({ title: "New certificate", issuer: "Issuer", sort_order: rows.length });
    if (error) toast.error(error.message); else { toast.success("Added"); refresh(); }
  }
  async function update(id: string, patch: Partial<Cert>) {
    const { error } = await supabase.from("certifications").update(patch).eq("id", id);
    if (error) toast.error(error.message); else refresh();
  }
  async function remove(id: string) {
    if (!confirm("Delete this certification?")) return;
    const { error } = await supabase.from("certifications").delete().eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Deleted"); refresh(); }
  }
  async function move(i: number, dir: -1 | 1) {
    const t = i + dir; if (t < 0 || t >= rows.length) return;
    const a = rows[i], b = rows[t];
    await Promise.all([
      supabase.from("certifications").update({ sort_order: b.sort_order }).eq("id", a.id),
      supabase.from("certifications").update({ sort_order: a.sort_order }).eq("id", b.id),
    ]);
    refresh();
  }
  async function uploadImg(id: string, file: File) {
    try { const url = await uploadToPortfolio(file, "certs"); await update(id, { image_url: url }); toast.success("Uploaded"); }
    catch (e: any) { toast.error(e.message); }
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-5xl">
      <PageHeader title="Certifications" subtitle="Add professional certificates and credentials."
        action={<BtnPrimary onClick={add}><Plus size={14}/> Add certification</BtnPrimary>} />
      <div className="space-y-3">
        {rows.map((c, i) => (
          <Card key={c.id}>
            <div className="grid md:grid-cols-[100px_1fr_auto] gap-4">
              <div>
                <div className="w-full aspect-square rounded-xl overflow-hidden glass grid place-items-center mb-2">
                  {c.image_url ? <PortfolioImage src={c.image_url} alt={`${c.title} certificate`} className="w-full h-full object-cover"/> : <span className="text-xs text-foreground/40">Image</span>}
                </div>
                <label className="glass rounded-lg py-1 text-xs cursor-pointer inline-flex items-center gap-1 justify-center w-full hover:bg-white/10">
                  <Upload size={10}/> Upload
                  <input type="file" accept="image/*,application/pdf" className="hidden" onChange={(e)=>e.target.files?.[0] && uploadImg(c.id, e.target.files[0])}/>
                </label>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Title"><TextInput defaultValue={c.title} onBlur={(e)=>e.target.value!==c.title && update(c.id, { title: e.target.value })}/></Field>
                <Field label="Issuer"><TextInput defaultValue={c.issuer} onBlur={(e)=>e.target.value!==c.issuer && update(c.id, { issuer: e.target.value })}/></Field>
                <Field label="Year"><TextInput defaultValue={c.year ?? ""} onBlur={(e)=>update(c.id, { year: e.target.value || null })} placeholder="2025"/></Field>
                <Field label="Issue date"><TextInput type="date" defaultValue={c.issue_date ?? ""} onBlur={(e)=>update(c.id, { issue_date: e.target.value || null })}/></Field>
                <Field label="Credential ID"><TextInput defaultValue={c.credential_id ?? ""} onBlur={(e)=>update(c.id, { credential_id: e.target.value || null })}/></Field>
                <Field label="Credential URL"><TextInput defaultValue={c.credential_url ?? ""} onBlur={(e)=>update(c.id, { credential_url: e.target.value || null })}/></Field>
              </div>
              <div className="flex md:flex-col gap-1 justify-end">
                {c.credential_url && <a href={c.credential_url} target="_blank" className="glass rounded-lg p-1.5 hover:bg-white/10"><ExternalLink size={12}/></a>}
                <BtnGhost onClick={()=>move(i,-1)} className="!p-1.5"><ArrowUp size={12}/></BtnGhost>
                <BtnGhost onClick={()=>move(i, 1)} className="!p-1.5"><ArrowDown size={12}/></BtnGhost>
                <BtnGhost onClick={()=>remove(c.id)} className="!p-1.5 hover:!bg-red-500/20"><Trash2 size={12}/></BtnGhost>
              </div>
            </div>
          </Card>
        ))}
        {rows.length === 0 && <div className="text-center text-foreground/50 py-12">No certifications yet.</div>}
      </div>
    </div>
  );
}
