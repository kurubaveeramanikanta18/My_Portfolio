import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadToPortfolio } from "@/lib/upload";
import { PageHeader, Card, Field, TextInput, TextArea, BtnPrimary } from "@/components/admin/ui";
import { Save, Upload, KeyRound } from "lucide-react";

export const Route = createFileRoute("/admin/settings")({ component: SettingsAdmin });

type Settings = { id: string; site_title: string | null; meta_description: string | null; primary_color: string | null; theme: string | null; hero_bg_url: string | null; favicon_url: string | null };

function SettingsAdmin() {
  const qc = useQueryClient();
  const [form, setForm] = useState<Partial<Settings>>({});
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["settings-admin"],
    queryFn: async () => (await supabase.from("settings").select("*").limit(1).maybeSingle()).data as Settings | null,
  });

  useEffect(() => { if (data) setForm(data); }, [data]);
  const set = (k: keyof Settings, v: any) => setForm(f => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    try {
      const payload: any = { ...form };
      delete payload.id;
      let res;
      if (data?.id) res = await supabase.from("settings").update(payload).eq("id", data.id);
      else res = await supabase.from("settings").insert(payload);
      if (res.error) throw res.error;
      toast.success("Settings saved");
      qc.invalidateQueries({ queryKey: ["settings"] });
      qc.invalidateQueries({ queryKey: ["settings-admin"] });
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function changePassword() {
    if (pw.length < 6) return toast.error("Min 6 characters");
    const { error } = await supabase.auth.updateUser({ password: pw });
    if (error) toast.error(error.message);
    else { toast.success("Password changed"); setPw(""); }
  }

  async function uploadFile(field: "hero_bg_url" | "favicon_url", file: File) {
    try { const url = await uploadToPortfolio(file, "settings"); set(field, url); toast.success("Uploaded — click Save"); }
    catch (e: any) { toast.error(e.message); }
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-4xl space-y-5">
      <PageHeader title="Settings" subtitle="Site branding, SEO, appearance, and account."
        action={<BtnPrimary onClick={save} disabled={saving}><Save size={14}/> {saving ? "Saving…" : "Save"}</BtnPrimary>} />

      <Card className="space-y-4">
        <h3 className="font-semibold">SEO</h3>
        <Field label="Website title"><TextInput value={form.site_title ?? ""} onChange={(e)=>set("site_title", e.target.value)} /></Field>
        <Field label="Meta description"><TextArea rows={2} value={form.meta_description ?? ""} onChange={(e)=>set("meta_description", e.target.value)} /></Field>
      </Card>

      <Card className="space-y-4">
        <h3 className="font-semibold">Appearance</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Primary color (hex)">
            <div className="flex gap-2">
              <input type="color" value={form.primary_color ?? "#7c3aed"} onChange={(e)=>set("primary_color", e.target.value)} className="w-12 h-11 rounded-xl glass cursor-pointer"/>
              <TextInput value={form.primary_color ?? ""} onChange={(e)=>set("primary_color", e.target.value)} placeholder="#7c3aed"/>
            </div>
          </Field>
          <Field label="Theme">
            <select value={form.theme ?? "dark"} onChange={(e)=>set("theme", e.target.value)} className="w-full glass rounded-xl px-3.5 py-2.5 text-sm outline-none">
              <option value="dark">Dark</option>
              <option value="light">Light</option>
            </select>
          </Field>
        </div>
        <Field label="Hero background image URL">
          <div className="flex gap-2">
            <TextInput value={form.hero_bg_url ?? ""} onChange={(e)=>set("hero_bg_url", e.target.value)} placeholder="https://…"/>
            <label className="glass rounded-xl px-3 py-2 text-sm cursor-pointer hover:bg-white/10 flex items-center gap-1 shrink-0"><Upload size={12}/>
              <input type="file" accept="image/*" className="hidden" onChange={(e)=>e.target.files?.[0] && uploadFile("hero_bg_url", e.target.files[0])}/>
            </label>
          </div>
        </Field>
        <Field label="Favicon URL">
          <div className="flex gap-2">
            <TextInput value={form.favicon_url ?? ""} onChange={(e)=>set("favicon_url", e.target.value)} placeholder="https://…"/>
            <label className="glass rounded-xl px-3 py-2 text-sm cursor-pointer hover:bg-white/10 flex items-center gap-1 shrink-0"><Upload size={12}/>
              <input type="file" accept="image/*" className="hidden" onChange={(e)=>e.target.files?.[0] && uploadFile("favicon_url", e.target.files[0])}/>
            </label>
          </div>
        </Field>
      </Card>

      <Card className="space-y-3">
        <h3 className="font-semibold flex items-center gap-2"><KeyRound size={16}/> Change password</h3>
        <div className="flex gap-2 max-w-md">
          <TextInput type="password" value={pw} onChange={(e)=>setPw(e.target.value)} placeholder="New password (min 6)" />
          <BtnPrimary onClick={changePassword}>Update</BtnPrimary>
        </div>
      </Card>
    </div>
  );
}
