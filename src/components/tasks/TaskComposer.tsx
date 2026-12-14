"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { Button, PrioritySelect, cx } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { MicButton } from "@/components/ui/Voice";
import { StepHow } from "@/components/tasks/StepHow";
import { AI_NOTE, MODEL_NOTE, aiConfigured, callAI } from "@/lib/ai";
import { aboutYou } from "@/lib/profile";
import { estimateMinutes, guessProject, newId, projectsOf, stepsFor, suggestPriority } from "@/lib/planner";
import type { Priority, Step } from "@/types";

const field = "h-11 rounded-[10px] border border-line bg-surface px-3 text-[15px]";

/** Ordinary task creation. Fast, no AI involved unless the user asks for a breakdown. */
export function TaskComposer({ addToToday = false, id = "composer" }: { addToToday?: boolean; id?: string }) {
  const { state, dispatch, toast, openDump } = useApp();
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [prio, setPrio] = useState<Priority | null>(null); // null = follow the AI suggestion
  const [project, setProject] = useState<string | null>(null);
  const [today, setToday] = useState(addToToday);
  const [draft, setDraft] = useState<Step[] | null>(null);
  const [byModel, setByModel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);

  const clean = title.trim();
  const chosen = project ?? (clean ? guessProject(clean) : "Inbox");
  const sug = suggestPriority(clean, due || undefined);
  const level = prio ?? sug.level;

  const reset = () => { setTitle(""); setDue(""); setPrio(null); setProject(null); setToday(addToToday); setDraft(null); };
  const breakDown = async () => {
    setBusy(true);
    try {
      if (!aiConfigured()) throw new Error("off");
      const r = await callAI<{ steps: Omit<Step, "id" | "done">[] }>("steps", { title: clean, notes: "", profile: aboutYou(state.tasks, state.settings) });
      setDraft(r.steps.map((s) => ({ ...s, id: newId(), done: false })));
      setByModel(true);
    } catch {
      setDraft(stepsFor(clean));
      setByModel(false);
    }
    setBusy(false);
  };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clean) return;
    dispatch({ type: "addTasks", tasks: [{
      id: newId(), title: clean[0].toUpperCase() + clean.slice(1), project: chosen, minutes: draft ? Math.max(5, draft.reduce((a, s) => a + s.minutes, 0)) : estimateMinutes(clean),
      priority: level, due: due || undefined, today, done: false, steps: draft ?? [],
      basis: draft ? { by: byModel ? "model" : "rules", note: byModel ? MODEL_NOTE : AI_NOTE } : undefined,
    }] });
    toast(today ? "Added to My Day" : "Added to My Tasks");
    reset();
  };

  return (
    <form onSubmit={submit} aria-label="Create a task" className="rounded-[16px] border border-line bg-surface p-3 shadow-[var(--shadow-1)] sm:p-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={`${id}-title`} className="sr-only">Task</label>
        <input id={`${id}-title`} value={title} onChange={(e) => { setTitle(e.target.value); setDraft(null); }} placeholder="What do you need to get done?"
          className="h-12 w-full min-w-0 rounded-[10px] bg-transparent px-2 text-[17px] font-semibold placeholder:font-medium placeholder:text-muted focus:outline-none" />
        <Button type="button" variant="ai" size="md" loading={busy} disabled={!clean} onClick={() => void breakDown()} className="shrink-0 self-end sm:self-center">
          <Icon name="spark" size={16} />Break down with AI
        </Button>
      </div>
      <MicButton onText={(t) => { setTitle(t); setDraft(null); }} className="mt-2" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
        <button type="button" aria-expanded={more} onClick={() => setMore((m) => !m)} className="inline-flex min-h-11 items-center gap-2 text-[15px] font-bold text-muted hover:text-ink">
          <span aria-hidden>⚙️</span>{more ? "Hide options" : "Options: date, folder, importance"}
        </button>
        <Button type="button" variant="ghost" onClick={() => openDump()} className="hidden sm:inline-flex">Brain Dump</Button>
      </div>
      {more && (
      <div className="fade-enter mt-2 flex flex-col gap-4 rounded-[14px] bg-sunk/60 p-4">
        <label className="flex flex-col gap-1 text-[15px] font-bold">📅 When is it due?
          <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className={cx(field, "max-w-56 font-medium text-ink")} />
        </label>
        <label className="flex flex-col gap-1 text-[15px] font-bold">📁 Which folder should it go in?
          <select value={chosen} onChange={(e) => setProject(e.target.value)} className={cx(field, "max-w-56 font-medium text-ink")}>
            {projectsOf(state.tasks).map((p) => <option key={p} value={p}>{p === "Inbox" ? "Inbox (sort it later)" : p}</option>)}
          </select>
        </label>
        <div className="flex flex-col items-start gap-1">
          <span className="text-[15px] font-bold">🚩 How important is it?</span>
          <PrioritySelect value={level} onChange={setPrio} suggested={clean && prio === null ? sug.level : undefined} />
        </div>
        <label className="flex min-h-11 items-center gap-3 text-[15px] font-bold">
          <input type="checkbox" checked={today} onChange={(e) => setToday(e.target.checked)} className="size-5 accent-[var(--action)]" />
          ☀️ Do it today
        </label>
      </div>
      )}
      {draft && (
        <div className="fade-enter mt-3 rounded-[14px] border border-ai bg-ai-soft p-4" role="region" aria-label="Suggested steps">
          <p className="eyebrow">Suggested steps (saved with the task)</p>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-[15px]">
            {draft.map((s) => (
              <li key={s.id}>{s.text} <span className="tnum text-muted">({s.minutes}m)</span>
                <StepHow step={s} task={clean} onChange={(substeps) => setDraft((d) => d && d.map((x) => (x.id === s.id ? { ...x, substeps } : x)))} />
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-muted">{byModel ? MODEL_NOTE : AI_NOTE}</p>
          <div className="mt-2"><Button type="button" size="sm" onClick={() => setDraft(null)}>Discard steps</Button></div>
        </div>
      )}
      <div className="mt-3 flex justify-end">
        <Button type="submit" variant="primary" disabled={!clean} className="w-full sm:w-auto"><Icon name="plus" size={18} />Add task</Button>
      </div>
    </form>
  );
}
