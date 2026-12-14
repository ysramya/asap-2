"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { stepSize } from "@/lib/profile";
import { ROLES } from "@/lib/role";
import { useAccount } from "@/components/account/Account";
import { Button, Card, ConfirmDialog, cx } from "@/components/ui";

export default function Settings() {
  const { state, dispatch, toast } = useApp();
  const [confirm, setConfirm] = useState(false);
  const s = state.settings;
  const account = useAccount();
  return (
    <div className="flex flex-col gap-8">
      <header><p className="eyebrow">Make it yours</p><h1 className="display mt-2 text-4xl sm:text-5xl">Settings</h1></header>

      {account && (
        <Card className="p-6">
          <h2 className="text-lg font-bold">Account</h2>
          <p className="break-all text-muted">Signed in as {account.email}</p>
          <div className="mt-3"><Button onClick={account.signOut}>Sign out</Button></div>
        </Card>
      )}

      <Card className="p-6">
        <h2 className="text-lg font-bold">Name</h2>
        <p className="text-muted">Used in your greeting.</p>
        <label htmlFor="name" className="sr-only">Your name</label>
        <input id="name" value={s.name} onChange={(e) => dispatch({ type: "settings", patch: { name: e.target.value } })} placeholder="Optional"
          className="mt-3 h-12 w-full max-w-sm rounded-[10px] border border-line bg-bg px-4" />
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold">Made for you</h2>
        <label htmlFor="role" className="mt-3 block font-semibold">I am</label>
        <select id="role" value={s.role ?? "skip"} onChange={(e) => dispatch({ type: "settings", patch: { role: e.target.value } })}
          className="mt-1 h-12 w-full max-w-sm rounded-[10px] border border-line bg-bg px-3">
          <option value="skip">Not saying</option>
          {ROLES.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <label htmlFor="about" className="mt-3 block font-semibold">How I work best</label>
        <textarea id="about" rows={2} maxLength={300} value={s.about ?? ""} onChange={(e) => dispatch({ type: "settings", patch: { about: e.target.value } })}
          placeholder="For example: mornings are best, phone calls are hard" className="mt-1 w-full max-w-sm rounded-[10px] border border-line bg-bg px-4 py-3" />
        <p className="mt-3 font-semibold">Step size</p>
        <div role="radiogroup" aria-label="Step size" className="mt-1 flex flex-wrap gap-2">
          {([["auto", "Adjust for me"], ["small", "Shorter"], ["normal", "Regular"]] as const).map(([v, label]) => (
            <button key={v} role="radio" aria-checked={(s.stepSize ?? "auto") === v} onClick={() => dispatch({ type: "settings", patch: { stepSize: v } })}
              className={cx("min-h-11 rounded-[10px] border px-4 font-semibold", (s.stepSize ?? "auto") === v ? "border-action bg-action-soft" : "border-line hover:bg-sunk")}>{label}</button>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">{stepSize(state.tasks, s).why}</p>
        <button role="switch" aria-checked={s.learn !== false} onClick={() => dispatch({ type: "settings", patch: { learn: s.learn === false } })}
          className={cx("mt-3 min-h-11 rounded-[10px] border px-5 font-semibold", s.learn !== false ? "border-action bg-action-soft" : "border-line hover:bg-sunk")}>
          {s.learn !== false ? "Learning from finished tasks" : "Not learning from finished tasks"}
        </button>
        <p className="mt-2 text-sm text-muted">When you ask the AI for help, this and your task details are sent to Google Gemini.</p>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold">Theme</h2>
        <div role="radiogroup" aria-label="Theme" className="mt-3 flex gap-2">
          {(["light", "dark"] as const).map((t) => (
            <button key={t} role="radio" aria-checked={s.theme === t} onClick={() => dispatch({ type: "settings", patch: { theme: t } })}
              className={cx("min-h-11 rounded-[10px] border px-5 font-semibold capitalize", s.theme === t ? "border-action bg-action-soft" : "border-line hover:bg-sunk")}>{t}</button>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold">Backyard</h2>
        <p className="text-muted">An optional place to spend the seeds you earn. Hiding it keeps everything you have built.</p>
        <button role="switch" aria-checked={s.garden !== false} onClick={() => dispatch({ type: "settings", patch: { garden: s.garden === false } })}
          className={cx("mt-3 min-h-11 rounded-[10px] border px-5 font-semibold", s.garden !== false ? "border-action bg-action-soft" : "border-line hover:bg-sunk")}>
          {s.garden !== false ? "Backyard is shown" : "Backyard is hidden"}
        </button>
      </Card>

      <Card className="p-6">
        <h2 className="text-lg font-bold">Data</h2>
        <p className="text-muted">{account ? "Your tasks are saved to your account." : "Everything lives in this browser."} {state.sample ? "You're seeing sample tasks." : ""}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => setConfirm(true)}>{state.sample ? "Clear sample data" : "Delete all tasks"}</Button>
        </div>
      </Card>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} title="Delete all tasks?" body="This removes every task and your AI Coach history. It can't be undone."
        confirmLabel="Delete everything" onConfirm={() => { dispatch({ type: "clearSample" }); toast("All cleared"); }} />
    </div>
  );
}
