import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { uploadToPortfolio } from "@/lib/upload";
import { PageHeader, Card, Field, TextInput, BtnPrimary } from "@/components/admin/ui";
import { Upload, Download, FileText, Save } from "lucide-react";

export const Route = createFileRoute("/admin/resume")({ component: ResumeAdmin });

function ResumeAdmin() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [url, setUrl] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["profile-resume"],
    queryFn: async () => {
      const { data } = await supabase.from("profile").select("*").limit(1).maybeSingle();
      if (data) setUrl(data.resume_url ?? "");
      return data;
    },
  });

  async function upload(file: File) {
    if (file.type !== "application/pdf") return toast.error("PDF only");
    setBusy(true);
    try {
      const publicUrl = await uploadToPortfolio(file, "resume");
      setUrl(publicUrl);
      await save(publicUrl);
      toast.success("Resume uploaded");
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(false); }
  }
  async function save(u = url) {
    if (!data?.id) {
      const { error } = await supabase.from("profile").insert({ full_name: "Portfolio", headline: "", bio: "", resume_url: u });
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("profile").update({ resume_url: u || null }).eq("id", data.id);
      if (error) return toast.error(error.message);
    }
    toast.success("Saved");
    qc.invalidateQueries({ queryKey: ["profile"] });
    qc.invalidateQueries({ queryKey: ["profile-resume"] });
  }

  if (isLoading) return <div className="text-foreground/60">Loading…</div>;

  return (
    <div className="max-w-3xl">
      <PageHeader title="Resume" subtitle="Upload, preview, and replace your resume PDF." />
      <Card className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-brand grid place-items-center shadow-glow"><FileText size={20} className="text-white"/></div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold">Current resume</div>
            <div className="text-xs text-foreground/60 truncate">{url || "No resume uploaded"}</div>
          </div>
          <div className="flex gap-2">
            <label className="glass rounded-xl px-3 py-2 text-sm cursor-pointer hover:bg-white/10 flex items-center gap-2">
              <Upload size={14}/> {busy ? "Uploading…" : "Upload"}
              <input type="file" accept="application/pdf" className="hidden" onChange={(e)=>e.target.files?.[0] && upload(e.target.files[0])}/>
            </label>
            {url && <a href={url} download target="_blank" className="glass rounded-xl px-3 py-2 text-sm hover:bg-white/10 flex items-center gap-2"><Download size={14}/> Download</a>}
          </div>
        </div>

        <Field label="Or paste public PDF URL">
          <TextInput value={url} onChange={(e)=>setUrl(e.target.value)} placeholder="https://…/resume.pdf"/>
        </Field>
        <BtnPrimary onClick={()=>save()}><Save size={14}/> Save URL</BtnPrimary>

        {url && (
          <div>
            <div className="text-xs font-medium text-foreground/70 mb-2">Preview</div>
            <iframe src={url} className="w-full h-[70vh] rounded-xl glass" />
          </div>
        )}
      </Card>
    </div>
  );
}
