import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, KeyRound, CheckCircle2 } from "lucide-react";
import { Field, TextInput, BtnPrimary } from "@/components/admin/ui";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
  ssr: false,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  // Handle both recovery link formats:
  //  - PKCE / new: ?code=...
  //  - Legacy hash: #access_token=...&refresh_token=...&type=recovery
  useEffect(() => {
    (async () => {
      try {
        const url = new URL(window.location.href);
        const code = url.searchParams.get("code");
        const errDesc = url.searchParams.get("error_description");
        if (errDesc) { setLinkError(errDesc); return; }

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) { setLinkError(error.message); return; }
        } else if (window.location.hash.includes("access_token")) {
          const hash = new URLSearchParams(window.location.hash.slice(1));
          const access_token = hash.get("access_token");
          const refresh_token = hash.get("refresh_token");
          if (access_token && refresh_token) {
            const { error } = await supabase.auth.setSession({ access_token, refresh_token });
            if (error) { setLinkError(error.message); return; }
          }
        }

        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          setLinkError("This reset link is invalid or has expired. Please request a new one.");
          return;
        }
        setReady(true);
      } catch (e: any) {
        setLinkError(e?.message ?? "Unable to validate reset link.");
      }
    })();
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return toast.error("Password must be at least 8 characters.");
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
      return toast.error("Password must include letters and numbers.");
    if (password !== confirm) return toast.error("Passwords do not match.");

    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await supabase.auth.signOut();
      toast.success("Password updated successfully. Please sign in.");
      navigate({ to: "/auth", replace: true });
    } catch (err: any) {
      toast.error(err?.message ?? "Failed to update password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center px-4 relative overflow-hidden">
      <motion.div animate={{ x:[0,60,0], y:[0,-40,0] }} transition={{ duration:14, repeat:Infinity }} className="absolute top-20 -left-20 w-[400px] h-[400px] rounded-full bg-brand-blue/30 blur-[120px]" />
      <motion.div animate={{ x:[0,-50,0], y:[0,50,0] }} transition={{ duration:16, repeat:Infinity }} className="absolute bottom-10 right-0 w-[500px] h-[500px] rounded-full bg-brand-purple/30 blur-[140px]" />

      <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}
        className="relative w-full max-w-md glass-strong rounded-3xl p-8 shadow-elegant">
        <Link to="/auth" className="inline-flex items-center gap-1 text-xs text-foreground/60 hover:text-foreground mb-4">
          <ArrowLeft size={12}/> Back to sign in
        </Link>

        <div className="w-12 h-12 rounded-2xl bg-gradient-brand shadow-glow grid place-items-center mb-4">
          <KeyRound size={20} className="text-white"/>
        </div>
        <h1 className="text-2xl font-bold font-display">Set a new password</h1>
        <p className="text-sm text-foreground/60 mt-1 mb-6">Choose a strong password you don't use elsewhere.</p>

        {linkError ? (
          <div className="space-y-4">
            <div className="glass rounded-xl p-4 text-sm text-red-400/90">{linkError}</div>
            <Link to="/auth"
              className="block text-center text-sm text-brand-purple hover:underline">
              Request a new reset link
            </Link>
          </div>
        ) : !ready ? (
          <div className="text-sm text-foreground/60 py-6 text-center">Validating reset link…</div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <Field label="New password">
              <TextInput type="password" required minLength={8} value={password}
                onChange={(e)=>setPassword(e.target.value)} placeholder="At least 8 chars, letters + numbers" />
            </Field>
            <Field label="Confirm new password">
              <TextInput type="password" required minLength={8} value={confirm}
                onChange={(e)=>setConfirm(e.target.value)} placeholder="Repeat new password" />
            </Field>
            <BtnPrimary type="submit" disabled={busy} className="w-full justify-center">
              <CheckCircle2 size={14}/> {busy ? "Updating…" : "Update password"}
            </BtnPrimary>
          </form>
        )}
      </motion.div>
    </div>
  );
}
