"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Logo } from "@/components/ui";

type Mode = "in" | "up" | "forgot" | "reset";
const TITLE: Record<Mode, string> = { in: "Welcome back", up: "Create your account", forgot: "Reset your password", reset: "Choose a new password" };
const ACTION: Record<Mode, string> = { in: "Log in", up: "Create account", forgot: "Email me a link", reset: "Save password" };

const field = "h-11 w-full rounded-full border border-line bg-surface px-4 text-[0.95rem]";
const LOGO = {
  google: (
    <svg aria-hidden viewBox="0 0 48 48" className="size-5">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  ),
  apple: (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
    </svg>
  ),
};
// Only the providers switched on in Supabase, e.g. NEXT_PUBLIC_OAUTH=google,apple. Empty shows no buttons.
const PROVIDERS = ([["google", "Google"], ["apple", "Apple"]] as const).filter(([id]) => (process.env.NEXT_PUBLIC_OAUTH ?? "").split(",").includes(id));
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
  const withProvider = async (provider: "google" | "apple") => {
    if (!supabase) return;
    setNote("");
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.origin } });
    if (error) setNote(error.message);
  };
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
          {PROVIDERS.map(([id, name]) => (
            <button key={id} type="button" onClick={() => void withProvider(id)} className="flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface text-[0.95rem] font-bold">{LOGO[id]}Continue with {name}</button>
          ))}
          {!!PROVIDERS.length && <p className="text-xs font-semibold text-muted">or use email</p>}
          {inputs}
          <p role="status" className="min-h-5 text-sm font-semibold text-action">{note}</p>
          {mode === "in" && <button className={link} onClick={() => go("forgot")}>Forgot password?</button>}
        </div>
      </div>
    </main>
  );
}
