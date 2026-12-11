"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Logo } from "@/components/ui";

type Mode = "in" | "up" | "forgot" | "reset";
const TITLE: Record<Mode, string> = { in: "Welcome back", up: "Create your account", forgot: "Reset your password", reset: "Choose a new password" };
const ACTION: Record<Mode, string> = { in: "Sign in", up: "Sign up", forgot: "Email me a link", reset: "Save password" };

const field = "h-12 w-full rounded-full border border-line bg-surface px-5";
const link = "min-h-11 text-sm font-semibold text-muted underline";

export function SignIn({ reset, onReset }: { reset?: boolean; onReset?: () => void }) {
  const [mode, setMode] = useState<Mode>(reset ? "reset" : "in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const go = (m: Mode) => { setMode(m); setNote(""); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setNote("");
    const redirectTo = window.location.origin;
    try {
      if (mode === "in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) setNote(error.message);
      } else if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: redirectTo } });
        if (error) setNote(error.message);
        else if (!data.session) setNote("Check your email and tap the link to finish.");
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });
        setNote(error ? error.message : "Check your email for the link.");
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) setNote(error.message);
        else onReset?.();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-[380px] flex-col items-center justify-center gap-4 px-5 py-8 text-center">
      <div className="flex flex-col items-start gap-1">
        <Logo big />
        {(mode === "in" || mode === "up") && <p className="pl-14 text-xs font-bold uppercase tracking-wider text-action">AI-scaffolded action planner</p>}
      </div>
      {(mode === "in" || mode === "up") && <div className="flex flex-col items-center gap-3">
        <p className="display text-2xl leading-tight">Too much on your mind? Tell us, and we&rsquo;ll show you where to begin.</p>
        <p className="text-base text-muted">Made to help with planning, focus, and getting things done.</p>
      </div>}
      <h1 className={mode === "in" || mode === "up" ? "text-lg font-bold" : "display text-2xl"}>{TITLE[mode]}</h1>
      <form onSubmit={submit} className="flex w-full flex-col gap-3">
        {mode !== "reset" && <input type="email" required autoComplete="email" aria-label="Email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />}
        {mode !== "forgot" && <input type="password" required minLength={mode === "in" ? undefined : 8} autoComplete={mode === "in" ? "current-password" : "new-password"}
          aria-label="Password" placeholder={mode === "in" ? "Password" : "Password (8 or more characters)"} value={password} onChange={(e) => setPassword(e.target.value)} className={field} />}
        <button type="submit" disabled={busy} className="h-12 rounded-full bg-action font-bold text-action-ink disabled:opacity-50">{busy ? "One moment…" : ACTION[mode]}</button>
      </form>
      <p role="status" className="text-sm font-semibold text-action">{note}</p>
      {mode === "in" && <div className="flex flex-col">
        <button className="min-h-11 font-bold text-action underline" onClick={() => go("up")}>New here? Sign up</button>
        <button className={link} onClick={() => go("forgot")}>Forgot password?</button>
      </div>}
      {(mode === "up" || mode === "forgot") && <button className={link} onClick={() => go("in")}>← Back to sign in</button>}
    </main>
  );
}
