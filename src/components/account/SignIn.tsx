"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Logo } from "@/components/ui";

type Mode = "in" | "up" | "forgot" | "reset";
const TITLE: Record<Mode, string> = { in: "Welcome back", up: "Create your account", forgot: "Reset your password", reset: "Choose a new password" };
const ACTION: Record<Mode, string> = { in: "Log in", up: "Create account", forgot: "Email me a link", reset: "Save password" };

const field = "h-11 w-full rounded-full border border-line bg-surface px-4 text-[0.95rem]";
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

  const intro = mode === "in" || mode === "up";
  const inputs = (
    <form onSubmit={submit} className="flex w-full flex-col gap-3 text-left">
      {mode !== "reset" && <input type="email" required autoComplete="email" aria-label="Email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />}
      {mode !== "forgot" && <input type="password" required minLength={mode === "in" ? undefined : 8} autoComplete={mode === "in" ? "current-password" : "new-password"}
        aria-label="Password" placeholder={mode === "in" ? "Password" : "Password (8 or more characters)"} value={password} onChange={(e) => setPassword(e.target.value)} className={field} />}
      <button type="submit" disabled={busy} className="h-11 rounded-full bg-action text-[0.95rem] font-bold text-action-ink disabled:opacity-50">{busy ? "One moment…" : ACTION[mode]}</button>
    </form>
  );

  if (!intro) {
    return (
      <main id="main" className="mx-auto flex min-h-dvh w-full max-w-[380px] flex-col items-center justify-center gap-5 px-5 py-8 text-center">
        <Logo />
        <h1 className="display text-2xl">{TITLE[mode]}</h1>
        {inputs}
        <p role="status" className="min-h-5 text-sm font-semibold text-action">{note}</p>
        {mode === "forgot" && <button className={link} onClick={() => go("in")}>← Back to sign in</button>}
      </main>
    );
  }

  const tab = (m: Mode, label: string) => (
    <button type="button" role="tab" aria-selected={mode === m} onClick={() => go(m)}
      className={"h-9 flex-1 rounded-full text-sm font-bold " + (mode === m ? "bg-surface text-ink shadow-sm" : "text-muted")}>{label}</button>
  );

  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-[420px] flex-col px-6 py-6">
      <header className="flex flex-col items-start">
        <Logo />
        <p className="pl-10 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-action">AI-scaffolded action planner</p>
      </header>
      <div className="flex flex-1 flex-col items-center justify-center gap-5 py-6 text-center">
        <div className="flex flex-col items-center gap-3">
          <h1 className="display text-[1.6rem] leading-[1.15]">Feeling overwhelmed? Find your starting point.</h1>
          <p className="text-sm text-muted">Made to help with planning, focus, and getting things done.</p>
        </div>
        <div className="flex w-full flex-col gap-3">
          <div role="tablist" className="flex rounded-full bg-black/[0.05] p-1">{tab("in", "Log in")}{tab("up", "Sign up")}</div>
          {inputs}
          <p role="status" className="min-h-5 text-sm font-semibold text-action">{note}</p>
          {mode === "in" && <button className={link} onClick={() => go("forgot")}>Forgot password?</button>}
        </div>
      </div>
    </main>
  );
}
