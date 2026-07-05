import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LogIn, UserPlus, ArrowLeft, X, Mail } from "lucide-react";
import { Field, TextInput, BtnPrimary, BtnGhost } from "@/components/admin/ui";


export const Route = createFileRoute("/auth")({
  component: AuthPage,
  validateSearch: (s: Record<string, unknown>) => ({ redirect: (s.redirect as string) || "/admin" }),
});

function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate({ to: redirect || "/admin" });
  }, [user, loading, navigate, redirect]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Account created — you're signed in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in.");
      }
    } catch (err: any) {
      toast.error(err.message ?? "Auth failed");
    } finally {
      setBusy(false);
    }
  }




  return (
    <div className="min-h-screen grid place-items-center px-4 relative overflow-hidden">
      <motion.div animate={{ x: [0, 60, 0], y: [0, -40, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute top-20 -left-20 w-[400px] h-[400px] rounded-full bg-brand-blue/30 blur-[120px]" />
      <motion.div animate={{ x: [0, -50, 0], y: [0, 50, 0] }} transition={{ duration: 16, repeat: Infinity }} className="absolute bottom-10 right-0 w-[500px] h-[500px] rounded-full bg-brand-purple/30 blur-[140px]" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md glass-strong rounded-3xl p-8 shadow-elegant">
        <Link to="/" className="inline-flex items-center gap-1 text-xs text-foreground/60 hover:text-foreground mb-4"><ArrowLeft size={12}/> Back to site</Link>
        <h1 className="text-2xl font-bold font-display">{mode === "signin" ? "Admin Sign In" : "Create Account"}</h1>
        <p className="text-sm text-foreground/60 mt-1 mb-6">
          {mode === "signin" ? "Sign in to manage your portfolio." : "First user to sign up becomes admin."}
        </p>




        <form onSubmit={submit} className="space-y-3">
          <Field label="Email"><TextInput type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@email.com" /></Field>
          <Field label="Password"><TextInput type="password" required minLength={6} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="••••••••" /></Field>
          {mode === "signin" && (
            <div className="flex justify-end -mt-1">
              <button type="button" onClick={()=>setForgotOpen(true)}
                className="text-xs text-brand-purple hover:underline">
                Forgot password?
              </button>
            </div>
          )}
          <BtnPrimary type="submit" disabled={busy} className="w-full justify-center">
            {mode === "signin" ? <><LogIn size={14}/> Sign in</> : <><UserPlus size={14}/> Create account</>}
          </BtnPrimary>
        </form>

        <button onClick={() => setMode(mode === "signin" ? "signup" : "signin")} className="mt-4 w-full text-xs text-foreground/60 hover:text-foreground">
          {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Sign in"}
        </button>
      </motion.div>

      <AnimatePresence>
        {forgotOpen && <ForgotPasswordModal defaultEmail={email} onClose={()=>setForgotOpen(false)} />}
      </AnimatePresence>
    </div>
  );
}

function ForgotPasswordModal({ defaultEmail, onClose }: { defaultEmail: string; onClose: () => void }) {
  const [email, setEmail] = useState(defaultEmail);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      // Always show generic message regardless of result
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm grid place-items-center p-4">
      <motion.div initial={{y:20,opacity:0}} animate={{y:0,opacity:1}} exit={{y:20,opacity:0}}
        onClick={(e)=>e.stopPropagation()}
        className="w-full max-w-md glass-strong rounded-2xl p-6 shadow-elegant">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold font-display">Reset your password</h2>
            <p className="text-xs text-foreground/60 mt-1">We'll email you a secure reset link.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10"><X size={14}/></button>
        </div>

        {sent ? (
          <div className="text-center py-6">
            <div className="w-12 h-12 rounded-full bg-gradient-brand shadow-glow grid place-items-center mx-auto mb-3">
              <Mail size={20} className="text-white"/>
            </div>
            <p className="text-sm text-foreground/80">
              If an account exists for this email, a password reset link has been sent.
            </p>
            <div className="mt-5">
              <BtnPrimary onClick={onClose} className="w-full justify-center">Done</BtnPrimary>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <Field label="Registered email">
              <TextInput type="email" required autoFocus value={email}
                onChange={(e)=>setEmail(e.target.value)} placeholder="you@email.com" />
            </Field>
            <div className="flex justify-end gap-2 pt-1">
              <BtnGhost type="button" onClick={onClose} disabled={busy}>Cancel</BtnGhost>
              <BtnPrimary type="submit" disabled={busy}>
                {busy ? "Sending…" : "Send reset link"}
              </BtnPrimary>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
}
