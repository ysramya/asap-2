"use client";
import { useState } from "react";
import { aiConfigured, callAI } from "@/lib/ai";
import { howTo } from "@/lib/planner";
import type { Step } from "@/types";

/** "How do I do this?" Breaks one step into smaller actions, only when asked. */
export function StepHow({ step, task, onChange }: { step: Step; task: string; onChange: (substeps: string[]) => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (open) { setOpen(false); return; }
    if (!step.substeps?.length) {
      setBusy(true);
      try {
        if (!aiConfigured()) throw new Error("off");
        const r = await callAI<{ steps: { text: string }[] }>("steps", { title: step.text, notes: `This is one step of the larger task: ${task}. Break only this step into very small actions.` });
        onChange(r.steps.map((s) => s.text));
      } catch {
        onChange(howTo(step.text, task));
      }
      setBusy(false);
    }
    setOpen(true);
  };

  return (
    <div className="mt-1">
      <button type="button" onClick={() => void toggle()} disabled={busy} aria-expanded={open} className="min-h-8 text-sm font-semibold underline">
        {busy ? "Breaking it down…" : open ? "Hide how" : "How do I do this?"}
      </button>
      {open && step.substeps && (
        <ul className="fade-enter mt-1 list-disc space-y-1 pl-5 text-sm text-muted">{step.substeps.map((t) => <li key={t}>{t}</li>)}</ul>
      )}
    </div>
  );
}
