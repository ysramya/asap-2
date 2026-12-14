"use client";
import { useState } from "react";
import { ROLES, type RoleId } from "@/lib/role";
import { useApp } from "@/lib/store";
import { cx } from "@/components/ui";
import { ListenButton } from "@/components/ui/Voice";

/** The first screen: one question, big answers. */
export function Welcome() {
  const { dispatch } = useApp();
  const [pick, setPick] = useState<RoleId | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 py-4">
      <p className="eyebrow">Welcome to ASAP</p>
      <h1 className="display text-3xl sm:text-4xl">What best describes you right now?</h1>
      <p className="text-muted">So I can talk to you the right way. You can change it later.</p>
      <ListenButton text={`What best describes you right now? ${ROLES.map((r) => r.name).join(", ")}.`} className="self-start" />
      <div role="radiogroup" aria-label="What best describes you" className="flex flex-col gap-2">
        {ROLES.map((r) => (
          <button key={r.id} type="button" role="radio" aria-checked={pick === r.id} onClick={() => setPick(r.id)}
            className={cx("flex items-center gap-4 rounded-[18px] border-2 p-4 text-left", pick === r.id ? "border-action bg-action-soft" : "border-line bg-surface hover:bg-sunk")}>
            <span aria-hidden className="text-3xl">{r.emoji}</span>
            <span className="flex-1"><span className="block text-lg font-bold leading-tight">{r.name}</span><span className="block text-sm text-muted">{r.detail}</span></span>
            <span aria-hidden className={cx("grid size-7 place-items-center rounded-full border-2 text-sm font-bold", pick === r.id ? "border-action bg-action text-action-ink" : "border-line")}>{pick === r.id && "✓"}</span>
          </button>
        ))}
      </div>
      <button type="button" disabled={!pick} onClick={() => dispatch({ type: "settings", patch: { role: pick! } })} className="min-h-14 rounded-full bg-action text-lg font-bold text-action-ink disabled:opacity-40">Continue</button>
      <button type="button" onClick={() => dispatch({ type: "settings", patch: { role: "skip" } })} className="min-h-11 text-sm font-semibold text-muted underline">Skip for now</button>
    </div>
  );
}
