"use client";
import { StepHow } from "@/components/tasks/StepHow";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { AI_NOTE, MODEL_NOTE, aiConfigured, callAI } from "@/lib/ai";
import { formatMinutes, newId, stepsFor } from "@/lib/planner";
import { useRole } from "@/lib/role";
import { aboutYou } from "@/lib/profile";
import { googleUrl } from "@/lib/calendar";
import { localISO } from "@/lib/date";
import { Stuck } from "@/components/tasks/Stuck";
import { TaskDetails } from "@/components/tasks/TaskDetails";
import { DragCard } from "@/components/tasks/DragCard";
import { ListenButton } from "@/components/ui/Voice";
import { Button, EmptyState, ProjectLabel, cx } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import type { Step } from "@/types";

type SR = { lang: string; interimResults: boolean; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null; start: () => void; stop: () => void };

function Guide() {
  const id = useSearchParams().get("id");
  const { state, dispatch, toast } = useApp();
  const router = useRouter();
  const { role } = useRole();
  const [stuck, setStuck] = useState<string | null>(null); // the step text they are stuck on
  const [edit, setEdit] = useState(false);
  const [over, setOver] = useState<string | null>(null); // the step a dragged card is above
  const task = state.tasks.find((t) => t.id === id);
  const [early, setEarly] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [why, setWhy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [listening, setListening] = useState(false);
  const rec = useRef<SR | null>(null);
  useEffect(() => { setCanSpeak("SpeechRecognition" in window || "webkitSpeechRecognition" in window); }, []);

  if (!task) return <EmptyState title="Task not found" body="It may have been deleted." action={<Link href="/work" className="font-semibold underline">Back to My Tasks</Link>} />;

  const steps = task.steps;
  const current = steps.findIndex((s) => !s.done);
  const remaining = steps.filter((s) => !s.done).reduce((a, s) => a + s.minutes, 0);
  const setSteps = (next: Step[]) => dispatch({ type: "setSteps", id: task.id, steps: next });
  const move = (from: number, by: -1 | 1) => { const next = [...steps]; [next[from], next[from + by]] = [next[from + by], next[from]]; setSteps(next); };
  const place = (from: number, toId: string) => {
    const to = steps.findIndex((x) => x.id === toId);
    if (to < 0 || to === from) return;
    const next = [...steps];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setSteps(next);
  };
  const coachLink = (s: Step) => `/guide?id=${task.id}&step=${s.id}&action=${encodeURIComponent(s.substeps?.[0] ?? s.text)}`;

  const generate = async () => {
    setBusy(true);
    try {
      if (!aiConfigured()) throw new Error("off");
      const r = await callAI<{ steps: Omit<Step, "id" | "done">[]; note?: string }>("steps", { title: task.title, notes: "", profile: aboutYou(state.tasks, state.settings) });
      setSteps(r.steps.map((s) => ({ ...s, id: newId(), done: false })));
      dispatch({ type: "update", id: task.id, patch: { basis: { by: "model", note: r.note ?? MODEL_NOTE } } });
    } catch {
      setSteps(stepsFor(task.title));
      dispatch({ type: "update", id: task.id, patch: { basis: { by: "rules", note: AI_NOTE } } });
    }
    setBusy(false);
  };

  const speak = () => {
    if (listening) { rec.current?.stop(); return; }
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const C = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!C) return;
    const r = new C(); r.lang = navigator.language; r.interimResults = false;
    r.onresult = (e) => setText(e.results[0][0].transcript);
    r.onend = () => setListening(false); r.onerror = () => setListening(false);
    rec.current = r; r.start(); setListening(true);
  };

  const spread = () => {
    const d = new Date(); let n = 0;
    setSteps(steps.map((s) => { if (s.done) return s; const x = new Date(d); x.setDate(d.getDate() + n++); return { ...s, day: localISO(x) }; }));
    toast("Spread over the coming days. Change it any time.");
  };
  const dayName = (iso: string) => new Date(iso + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
  const scheduled = steps.some((s) => s.day);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-muted hover:text-ink">← Your tasks</Link>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="display mt-1 text-3xl sm:text-4xl">{task.title}</h1>
          <div className="flex shrink-0 gap-2">
            {current >= 0 && <Link href={coachLink(steps[current])} className="inline-flex h-11 items-center rounded-full border-2 border-ai bg-ai-soft px-4 text-sm font-bold">💬 Coach</Link>}
            {<button onClick={() => setEdit((v) => !v)} aria-pressed={edit} className="h-11 rounded-full border-2 border-line bg-surface px-4 text-sm font-bold">{edit ? "Done" : "✏️ Edit"}</button>}
          </div>
        </div>
        {task.due && <a href={googleUrl(task)} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center rounded-full border-2 border-line px-4 text-sm font-bold">📅 Add to Google Calendar</a>}
        <p className="mt-2 text-muted">Here&apos;s a starting point. Start with the highlighted step.</p>
        {steps.length > 0 && (
          <p className="tnum mt-1 text-sm font-semibold">{steps.length} steps · about {formatMinutes(remaining)} left</p>
        )}
        {role && <span className="mt-2 inline-block rounded-full border border-line bg-warm-soft px-3 py-1 text-sm font-semibold">Tailored for {role.chip}</span>}
      </header>

      {edit && <TaskDetails task={task} />}

      {!steps.length ? (
        <EmptyState title="No steps yet" body="Let ASAP suggest a small first step and a way through. You can change any of it." action={<Button variant="ai" loading={busy} onClick={() => void generate()}><Icon name="spark" size={16} />Break it down</Button>} />
      ) : (
        <>
          {edit && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={spread} aria-pressed={scheduled}>Spread over the week</Button>
              {scheduled && <Button size="sm" variant="ghost" onClick={() => setSteps(steps.map((x) => ({ ...x, day: undefined })))}>Clear schedule</Button>}
              <Button size="sm" variant="ai" loading={busy} onClick={() => void generate()}><Icon name="spark" size={14} />Re-suggest steps</Button>
            </div>
          )}
          <ol className="flex flex-col gap-3">
            {steps.map((s, i) => {
              const open = i === current || (!s.done && early.includes(s.id));
              const locked = !s.done && !open;
              return (
                <DragCard key={s.id} id={s.id} label={s.text} canDrag={!s.done && steps.filter((x) => !x.done).length > 1} target={over === s.id}
                  onOver={setOver} onDropOn={(to) => place(i, to)} onNudge={(by) => { if (steps[i + by] && !steps[i + by].done) move(i, by); }}
                  className={cx("rounded-[16px] border p-4", s.done ? "border-line bg-sunk/50" : i === current ? "border-action bg-surface shadow-[var(--shadow-2)]" : "border-line bg-surface", locked && "bg-surface/70")}>
                    <span className={cx("mt-0.5 grid size-10 shrink-0 place-items-center rounded-full text-base font-bold", s.done || i === current ? "bg-action text-action-ink" : "bg-sunk")} aria-hidden>{s.done ? <Icon name="check" size={18} /> : locked ? "🔒" : i === current ? "▶" : i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-sm">
                        <span className={cx("rounded-full px-3 py-0.5 font-bold", s.done ? "bg-sunk" : i === current ? "bg-ai-soft" : "bg-warm-soft")}>{s.done ? "Done" : i === current ? "Start here" : i === current + 1 ? "Do next" : "Then this"}</span>
                        <span className="tnum text-muted">{i + 1} of {steps.length}{s.day && ` · ${dayName(s.day)}`}</span>
                      </p>
                      {editing === s.id ? (
                        <div className="mt-1 flex flex-wrap gap-2">
                          <label className="sr-only" htmlFor={`rw-${s.id}`}>Reword step</label>
                          <input id={`rw-${s.id}`} autoFocus value={text} onChange={(e) => setText(e.target.value)} className="h-10 min-w-[200px] flex-1 rounded-[8px] border border-line bg-bg px-2" />
                          {canSpeak && <Button size="sm" onClick={speak} aria-pressed={listening}>{listening ? "Listening…" : "Speak"}</Button>}
                          <Button size="sm" variant="primary" onClick={() => { const v = text.trim(); if (v) setSteps(steps.map((x) => (x.id === s.id ? { ...x, text: v, substeps: undefined } : x))); setEditing(null); }}>Save</Button>
                          <Button size="sm" onClick={() => setEditing(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <p className={cx("mt-1 text-[17px] font-semibold", s.done && "text-muted line-through")}>{s.text}</p>
                      )}
                      {!s.done && (
                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold">
                          <span className="tnum">⏱️ {s.minutes} min</span>
                          <span className="inline-flex items-center gap-1.5"><span aria-hidden className={cx("size-2.5 rounded-full", s.confidence === "High" ? "bg-ai" : s.confidence === "Low" ? "bg-action" : "bg-warm")} />{s.confidence ?? "Medium"} confidence</span>
                        </p>
                      )}
                      {locked ? (
                        <p className="mt-1 text-sm text-muted">Unlocks after you finish step {current + 1}. <button className="font-semibold underline" onClick={() => setEarly((e) => [...e, s.id])}>Open it early</button></p>
                      ) : !s.done && (
                        <>
                          {s.why && <p className="mt-2 text-[15px] text-muted">{s.why}</p>}
                          {s.doneWhen && <p className="mt-1 text-[15px]"><span className="font-semibold">Done when:</span> {s.doneWhen}</p>}
                          <StepHow step={s} task={task.title} onChange={(substeps) => setSteps(steps.map((x) => (x.id === s.id ? { ...x, substeps } : x)))} />
                          {/* On a phone the buttons span the whole card, not just the column beside the step number. */}
                          <div className={cx("mt-3 flex flex-col gap-2 -ml-[52px] sm:ml-0", steps.filter((x) => !x.done).length > 1 && "-mr-[56px] sm:mr-0")}>
                            {i === current && (
                              <button onClick={() => { dispatch({ type: "active", id: task.id }); router.push("/focus"); }} className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-action text-sm font-bold text-action-ink"><Icon name="play" size={15} />Start this step</button>
                            )}
                            <button onClick={() => dispatch({ type: "toggleStep", id: task.id, stepId: s.id })} className="flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#4f6b2f] text-sm font-bold text-white hover:brightness-110"><Icon name="check" size={16} />I did it</button>
                            <div className="grid grid-cols-2 gap-2">
                              <ListenButton text={s.text} className="h-10 !min-h-10 w-full whitespace-nowrap !px-2 !text-sm [&>span]:!text-base" />
                              <Link href={coachLink(s)} className="inline-flex h-10 items-center justify-center whitespace-nowrap rounded-full border-2 border-line bg-surface px-2 text-sm font-bold hover:bg-sunk">💡 Show me how</Link>
                            </div>
                          </div>
                        </>
                      )}
                      {edit && !s.done && (
                        <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
                          <Button size="sm" onClick={() => { setEditing(s.id); setText(s.text); }}>Reword</Button>
                          <Button size="sm" variant="ghost" onClick={() => { setSteps(steps.filter((x) => x.id !== s.id)); toast("Step removed", () => setSteps(steps)); }}>Remove</Button>
                        </div>
                      )}
                      {s.done && <button className="mt-1 text-sm font-semibold text-muted underline" onClick={() => dispatch({ type: "toggleStep", id: task.id, stepId: s.id })}>Undo</button>}
                    </div>
                </DragCard>
              );
            })}
          </ol>
          <p className="rounded-[16px] border border-l-[6px] border-line border-l-warm bg-warm-soft p-4 text-[15px]">⚠️ These are AI suggested steps and can be wrong. Time estimates are averages. You know your speed better than I do, and you can drag any step to where you want it.</p>
          <div className="flex flex-col gap-1">
            <span aria-hidden className="h-2.5 overflow-hidden rounded-full bg-sunk"><span className="block h-full rounded-full bg-ai transition-[width]" style={{ width: `${(steps.filter((x) => x.done).length / steps.length) * 100}%` }} /></span>
            <p className="tnum text-center text-sm text-muted">{steps.filter((x) => x.done).length} of {steps.length} done</p>
          </div>
          {current >= 0 && <button onClick={() => setStuck(steps[current].text)} className="min-h-14 rounded-full border-2 border-action text-lg font-bold text-action">🤔 I am stuck</button>}
          {stuck && current >= 0 && <Stuck step={stuck} coachHref={coachLink(steps[current])} onClose={() => setStuck(null)} />}
          <div>
            <button className="text-sm font-semibold underline" aria-expanded={why} onClick={() => setWhy((v) => !v)}>How I made these suggestions</button>
            {why && <p className="fade-enter mt-2 rounded-[12px] bg-ai-soft p-3 text-sm">{task.basis?.note ?? AI_NOTE} Nothing here is final: reword, remove or reorder anything.</p>}
          </div>
        </>
      )}
    </div>
  );
}

export default function TaskGuide() { return <Suspense fallback={null}><Guide /></Suspense>; }
