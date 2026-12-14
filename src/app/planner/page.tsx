"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { aiConfigured, callAI } from "@/lib/ai";
import { daysUntil, fromISO, localISO, useToday } from "@/lib/date";
import { estimateMinutes, guessProject, newId, suggestPriority } from "@/lib/planner";
import { Checkbox, Overlay, cx } from "@/components/ui";
import { ListenButton, MicButton } from "@/components/ui/Voice";
import { downloadIcs } from "@/lib/calendar";
import { whenText } from "@/components/tasks/DueReminder";
import type { Task } from "@/types";

const list = (ts: Task[]) => ts.map((t) => t.title).join(", ");

/** The rundown without a model: plain sentences from the dates. */
function basicRundown(open: Task[], today: string) {
  const dated = open.filter((t) => t.due).sort((a, b) => a.due!.localeCompare(b.due!));
  if (!dated.length) return "Nothing has a due date yet. Tap a day and add a task.";
  const late = dated.filter((t) => daysUntil(t.due!, today) < 0);
  const now = dated.filter((t) => daysUntil(t.due!, today) === 0);
  const week = dated.filter((t) => { const n = daysUntil(t.due!, today); return n > 0 && n <= 7; });
  const lines = [
    late.length ? `Overdue: ${list(late)}.` : "",
    now.length ? `Due today: ${list(now)}.` : "Nothing is due today.",
    week.length ? `Coming this week: ${week.map((t) => `${t.title} (${whenText(t.due!, today)})`).join(", ")}.` : "",
  ];
  const first = late[0] ?? now[0] ?? week[0] ?? dated[0];
  return [...lines.filter(Boolean), `Start with “${first.title}”.`].join("\n");
}

function Rundown({ open, today }: { open: Task[]; today: string }) {
  const facts = open.filter((t) => t.due).map((t) => `${t.title} | due ${t.due} | ${t.priority} priority | about ${t.minutes} min`).sort().join("\n");
  const [ai, setAi] = useState<{ key: string; text: string } | null>(null);
  const key = `${today}\n${facts}`;
  useEffect(() => {
    if (!facts || !aiConfigured()) return;
    let live = true;
    // Wait a moment so several quick edits make one request.
    const id = setTimeout(() => {
      callAI<{ text: string }>("rundown", { today, tasks: facts }).then((r) => live && setAi({ key, text: r.text })).catch(() => {});
    }, 1500);
    return () => { live = false; clearTimeout(id); };
  }, [facts, today, key]);
  const fromModel = ai?.key === key;
  const text = fromModel ? ai.text : basicRundown(open, today);
  return (
    <section aria-label="Your rundown" aria-live="polite" className="rounded-[20px] border-2 border-ai bg-ai-soft p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">🤖 Your rundown</h2>
        <ListenButton text={text} />
      </div>
      <p className="mt-2 whitespace-pre-line text-[17px]">{text}</p>
      <p className="mt-2 text-sm text-muted">{fromModel ? "Written by AI from your calendar. It can be wrong." : "Made from your due dates."}</p>
    </section>
  );
}

/** A month calendar of due dates. Tap a day to see it and add to it. */
export default function Calendar() {
  const { state, dispatch, toast } = useApp();
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const [offset, setOffset] = useState(0);
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState(false); // the box that opens when a date is tapped
  const day = picked ?? today;

  const base = fromISO(today);
  const first = new Date(base.getFullYear(), base.getMonth() + offset, 1, 12);
  const lead = (first.getDay() + 6) % 7; // weeks start on Monday
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((lead + length) / 7) * 7 }, (_, i) => new Date(first.getFullYear(), first.getMonth(), i - lead + 1, 12));
  const open = state.tasks.filter((t) => !t.done);
  const on = (iso: string) => state.tasks.filter((t) => t.due === iso);
  const undated = open.filter((t) => !t.due);

  const add = () => {
    const v = title.trim();
    if (!v) return;
    const dueNow = daysUntil(day, today) <= 0;
    dispatch({ type: "addTasks", tasks: [{ id: newId(), title: v, project: guessProject(v), minutes: estimateMinutes(v), priority: dueNow ? "high" : suggestPriority(v, day).level, due: day, today: day === today, done: false, steps: [] }] });
    setTitle("");
    toast("Added to your calendar");
  };
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ");

  return (
    <div className="flex flex-col gap-5">
      <header>
        <h1 className="display text-3xl sm:text-4xl">Calendar</h1>
        <p className="text-sm text-muted">Today is {base.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })} · {zone} time</p>
      </header>

      <Rundown open={open} today={today} />

      <section aria-label="Month" className="rounded-[20px] border border-line bg-surface p-3">
        <div className="flex items-center justify-between">
          <button onClick={() => setOffset(offset - 1)} aria-label="Previous month" className="grid size-11 place-items-center rounded-full text-xl hover:bg-sunk">‹</button>
          <h2 className="text-lg font-bold">{first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h2>
          <button onClick={() => setOffset(offset + 1)} aria-label="Next month" className="grid size-11 place-items-center rounded-full text-xl hover:bg-sunk">›</button>
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted" aria-hidden>
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((d) => {
            const iso = localISO(d);
            const tasks = on(iso);
            const waiting = tasks.filter((t) => !t.done);
            const inMonth = d.getMonth() === first.getMonth();
            return (
              <button key={iso} onClick={() => { setPicked(iso); setAdding(true); }} aria-pressed={day === iso} aria-current={iso === today ? "date" : undefined}
                aria-label={`${d.toLocaleDateString(undefined, { month: "long", day: "numeric" })}, ${tasks.length} task${tasks.length === 1 ? "" : "s"}`}
                className={cx("flex min-h-14 min-w-0 flex-col items-center gap-1 rounded-[12px] border-2 p-1 sm:min-h-20", day === iso ? "border-action bg-action-soft" : "border-transparent hover:bg-sunk", !inMonth && "opacity-35")}>
                <span className={cx("tnum grid size-7 place-items-center rounded-full text-sm font-bold", iso === today && "bg-action text-action-ink")}>{d.getDate()}</span>
                {waiting.length > 0 && <span aria-hidden className="flex gap-0.5 sm:hidden">{waiting.slice(0, 3).map((t) => <span key={t.id} className={cx("size-2 rounded-full", t.priority === "high" ? "bg-action" : "bg-warm")} />)}</span>}
                {tasks.slice(0, 2).map((t) => <span key={t.id} aria-hidden className={cx("hidden w-full truncate rounded px-1 text-[11px] font-semibold sm:block", t.done ? "bg-sunk line-through" : t.priority === "high" ? "bg-action text-action-ink" : "bg-warm-soft")}>{t.title}</span>)}
              </button>
            );
          })}
        </div>
      </section>

      <button onClick={() => { setPicked(today); setAdding(true); }} className="min-h-12 rounded-full bg-action text-base font-bold text-action-ink">＋ Add a task</button>

      {open.some((t) => t.due) && (
        <button onClick={() => downloadIcs(open)} className="min-h-12 rounded-full border-2 border-line text-base font-bold">Export to my calendar app</button>
      )}

      <Overlay open={adding} onClose={() => { setAdding(false); setTitle(""); }} title="Tasks for this day">
        <div className="flex max-h-[80dvh] flex-col gap-3 overflow-y-auto p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">{day === today ? "Today" : fromISO(day).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</h2>
            <button onClick={() => { setAdding(false); setTitle(""); }} className="min-h-11 rounded-full border-2 border-line px-4 text-sm font-bold">Close</button>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); add(); }} className="flex gap-2">
            <label htmlFor="cal-add" className="sr-only">New task due this day</label>
            <input id="cal-add" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What’s due?" className="h-12 min-w-0 flex-1 rounded-full border-2 border-line bg-bg px-4" />
            <button type="submit" disabled={!title.trim()} className="h-12 rounded-full bg-action px-5 font-bold text-action-ink disabled:opacity-40">Add</button>
          </form>
          <MicButton onText={setTitle} />
          {on(day).length ? (
            <ul className="flex flex-col gap-2">
              {on(day).map((t) => (
                <li key={t.id} className="flex items-center gap-2 rounded-[12px] border border-line px-2">
                  <Checkbox checked={t.done} label={`Mark “${t.title}” done`} onChange={() => dispatch({ type: "toggle", id: t.id })} />
                  <Link href={`/task?id=${t.id}`} className={cx("flex min-h-12 flex-1 items-center font-bold", t.done && "text-muted line-through")}>{t.title}</Link>
                  {!t.done && t.priority === "high" && <span className="rounded-full bg-action px-2 py-0.5 text-xs font-bold text-action-ink">High</span>}
                </li>
              ))}
            </ul>
          ) : <p className="text-muted">Nothing due this day yet.</p>}
        </div>
      </Overlay>

      {undated.length > 0 && (
        <details className="rounded-[20px] border border-line bg-surface p-4">
          <summary className="min-h-8 cursor-pointer font-bold">No date yet ({undated.length})</summary>
          <ul className="mt-2 flex flex-col gap-2">
            {undated.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-2">
                <span className="min-w-0 flex-1">{t.title}</span>
                <button onClick={() => dispatch({ type: "update", id: t.id, patch: { due: day } })} className="min-h-11 shrink-0 rounded-full border-2 border-line px-3 text-sm font-bold">Due {whenText(day, today).toLowerCase() === "today" ? "today" : fromISO(day).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
