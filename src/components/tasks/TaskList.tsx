"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { picture } from "@/lib/visual";
import { planOrder } from "@/lib/planner";
import { Checkbox, cx } from "@/components/ui";

const LIMIT = 3;
const dueText = (iso?: string) => (iso ? `Due ${new Date(iso + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" })}` : "No due date");

/** "Your tasks": tap a card to open its plan. */
export function TaskList() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<"active" | "done">("active");
  const [all, setAll] = useState(false);
  const active = planOrder(state.tasks.filter((t) => !t.done));
  const done = state.tasks.filter((t) => t.done);
  const list = tab === "active" ? active : done;
  const shown = all ? list : list.slice(0, LIMIT);

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label="Tasks" className="flex self-start rounded-full bg-sunk p-1">
        {([["active", `Active ${active.length}`], ["done", `Completed ${done.length}`]] as const).map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => { setTab(id); setAll(false); }}
            className={cx("tnum min-h-10 rounded-full px-4 text-sm font-bold", tab === id ? "bg-surface shadow-[var(--shadow-1)]" : "text-muted")}>{label}</button>
        ))}
      </div>
      {!list.length && <p className="rounded-[16px] border border-dashed border-line p-5 text-center text-muted">{tab === "active" ? "Nothing waiting. Tell me what you need to do." : "Finished tasks show up here."}</p>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {shown.map((t) => {
          const n = t.steps.filter((s) => s.done).length;
          const next = t.steps.find((s) => !s.done);
          const status = t.done ? "Done" : n ? `${n} of ${t.steps.length} done` : "Not started";
          return (
            <li key={t.id} className="relative">
              <Link href={`/task?id=${t.id}`} className="flex h-full flex-col gap-2 rounded-[18px] border border-l-[6px] border-line border-l-action bg-surface p-4 pr-14 shadow-[var(--shadow-1)] hover:bg-sunk">
                <span className="text-sm text-muted">{t.project}</span>
                <span className="flex items-start gap-3"><span aria-hidden className="text-3xl leading-none">{picture(t.title)}</span><span className={cx("text-lg font-bold leading-snug", t.done && "text-muted line-through")}>{t.title}</span></span>
                {next && !t.done && <span className="text-sm"><span className="font-bold">Next:</span> {next.text}</span>}
                <span className="mt-auto flex flex-wrap gap-2 text-sm font-semibold">
                  <span className="rounded-full bg-sunk px-3 py-1">{dueText(t.due)}</span>
                  <span className="rounded-full bg-warm-soft px-3 py-1">{status}</span>
                </span>
                {t.steps.length > 0 && <span aria-hidden className="h-2 overflow-hidden rounded-full bg-sunk"><span className="block h-full rounded-full bg-ai" style={{ width: `${(n / t.steps.length) * 100}%` }} /></span>}
              </Link>
              <span className="absolute right-3 top-3"><Checkbox checked={t.done} label={`Mark “${t.title}” done`} onChange={() => dispatch({ type: "toggle", id: t.id })} /></span>
            </li>
          );
        })}
      </ul>
      {list.length > LIMIT && <button onClick={() => setAll((a) => !a)} aria-expanded={all} className="min-h-11 self-start text-[15px] font-semibold text-muted underline">{all ? "Show fewer" : `Show ${list.length - LIMIT} more`}</button>}
    </div>
  );
}
