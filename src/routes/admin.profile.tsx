import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadToPortfolio } from "@/lib/upload";
import { PageHeader, Card, Field, TextInput, TextArea, BtnPrimary } from "@/components/admin/ui";
import { Save, Upload } from "lucide-react";

export const Route = createFileRoute("/admin/profile")({ component: ProfilePage });

type ProfileForm = {
  full_name: string; headline: string; bio: string; location: string; email: string; phone: string;
  avatar_url: string; resume_url: string;
  linkedin_url: string; github_url: string; leetcode_url: string; hackerrank_url: string; codechef_url: string; portfolio_url: string;
};
const empty: ProfileForm = {
  full_name: "", headline: "", bio: "", location: "", email: "", phone: "",
  avatar_url: "", resume_url: "", linkedin_url: "", github_url: "", leetcode_url: "", hackerrank_url: "", codechef_url: "", portfolio_url: "",
};

function ProfilePage() {
  const qc = useQueryClient();
  const [form, setForm] = useState<ProfileForm>(empty);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["profile-admin"],
    queryFn: async () => (await supabase.from("profile").select("*").limit(1).maybeSingle()).data,
  });

  useEffect(() => {
    if (data) setForm({ ...empty, ...Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v ?? ""])) as any });
  }, [data]);

  const set = <K extends keyof ProfileForm>(k: K, v: string) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    setSaving(true);
    try {
      const payload: any = { ...form };
      Object.keys(payload).forEach((k) => { if (payload[k] === "") payload[k] = null; });
      payload.full_name = form.full_name || "Portfolio";
      payload.headline = form.headline || "";
      payload.bio = form.bio || "";
      let res;
      if (data?.id) res = await supabase.from("profile").update(payload).eq("id", data.id);
      else res = await supabase.from("profile").insert(payload);
      if (res.error) throw res.error;
      toast.success("Profile saved");
      qc.invalidateQueries({ queryKey: ["profile"] });
      qc.invalidateQueries({ queryKey: ["profile-admin"] });
    } catch (e: any) { toast.error(e.message); }
    finally { setSaving(false); }
  }

  async function onAvatar(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setUploading(true);
    try { const url = await uploadToPortfolio(f, "avatars"); set("avatar_url", url); toast.success("Uploaded"); }
    catch (err: any) { toast.error(err.message); }
    finally { setUploading(false); }
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-4xl">
      <PageHeader title="Profile & About" subtitle="Edit how you appear across the public site."
        action={<BtnPrimary onClick={save} disabled={saving}><Save size={14}/> {saving ? "Saving…" : "Save changes"}</BtnPrimary>} />

      <div className="grid md:grid-cols-3 gap-5">
        <Card className="md:col-span-1">
          <div className="text-xs uppercase text-foreground/55 mb-3">Profile photo</div>
          <div className="aspect-square rounded-2xl overflow-hidden glass mb-3 grid place-items-center">
            {form.avatar_url ? <img src={form.avatar_url} className="w-full h-full object-cover" /> : <span className="text-foreground/40 text-xs">No photo</span>}
          </div>
          <label className="glass rounded-xl px-3.5 py-2 text-sm cursor-pointer inline-flex items-center gap-2 hover:bg-white/10 w-full justify-center">
            <Upload size={14}/> {uploading ? "Uploading…" : "Upload photo"}
            <input type="file" accept="image/*" onChange={onAvatar} className="hidden" />
          </label>
          <Field label="Or paste image URL"><TextInput value={form.avatar_url} onChange={(e)=>set("avatar_url", e.target.value)} placeholder="https://…"/></Field>
        </Card>

        <Card className="md:col-span-2 space-y-4">
          <Field label="Full name"><TextInput value={form.full_name} onChange={(e)=>set("full_name", e.target.value)} /></Field>
          <Field label="Headline"><TextInput value={form.headline} onChange={(e)=>set("headline", e.target.value)} placeholder="AI/ML Engineer · Cloud Learner"/></Field>
          <Field label="Bio"><TextArea rows={4} value={form.bio} onChange={(e)=>set("bio", e.target.value)} /></Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Location"><TextInput value={form.location} onChange={(e)=>set("location", e.target.value)} /></Field>
            <Field label="Email"><TextInput type="email" value={form.email} onChange={(e)=>set("email", e.target.value)} /></Field>
            <Field label="Phone"><TextInput value={form.phone} onChange={(e)=>set("phone", e.target.value)} /></Field>
            <Field label="Resume URL (PDF)"><TextInput value={form.resume_url} onChange={(e)=>set("resume_url", e.target.value)} placeholder="https://…/resume.pdf"/></Field>
          </div>
        </Card>

        <Card className="md:col-span-3">
          <h3 className="font-semibold mb-3">Social links</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="LinkedIn"><TextInput value={form.linkedin_url} onChange={(e)=>set("linkedin_url", e.target.value)} /></Field>
            <Field label="GitHub"><TextInput value={form.github_url} onChange={(e)=>set("github_url", e.target.value)} /></Field>
            <Field label="LeetCode"><TextInput value={form.leetcode_url} onChange={(e)=>set("leetcode_url", e.target.value)} /></Field>
            <Field label="HackerRank"><TextInput value={form.hackerrank_url} onChange={(e)=>set("hackerrank_url", e.target.value)} /></Field>
            <Field label="CodeChef"><TextInput value={form.codechef_url} onChange={(e)=>set("codechef_url", e.target.value)} /></Field>
            <Field label="Portfolio (external)"><TextInput value={form.portfolio_url} onChange={(e)=>set("portfolio_url", e.target.value)} /></Field>
          </div>
        </Card>
      </div>
    </div>
  );
}
