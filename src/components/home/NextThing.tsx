"use client";
import { useApp } from "@/lib/store";
import { useToday } from "@/lib/date";
import { stepsFor } from "@/lib/planner";
import { whenText } from "@/components/tasks/DueReminder";
import { ListenButton } from "@/components/ui/Voice";
import type { Task } from "@/types";

const RANK = { high: 0, medium: 1, low: 2 };

/** Late and due-today first, then what you planned for today, then by priority. */
function inOrder(tasks: Task[], today: string) {
  const urgent = (t: Task) => (t.due && t.due <= today ? 0 : t.today ? 1 : 2);
  return tasks.filter((t) => !t.done).sort((a, b) => urgent(a) - urgent(b) || RANK[a.priority] - RANK[b.priority] || (a.due ?? "9").localeCompare(b.due ?? "9"));
}

/** The one thing to do now. Nothing else competes with it. */
export function NextThing({ onStart }: { onStart: (id: string) => void }) {
  const { state, dispatch } = useApp();
  const today = useToday();
  const open = inOrder(state.tasks, today);
  const next = open[0];

  if (!next) return null;

  const when = next.due ? whenText(next.due, today) : "";
  const start = () => {
    if (!next.steps.length) dispatch({ type: "setSteps", id: next.id, steps: stepsFor(next.title) });
    dispatch({ type: "active", id: next.id });
    onStart(next.id);
  };
  return (
    <section aria-label="Your next thing" className="flex items-center gap-2 rounded-[18px] bg-surface p-3 pl-4">
      <div className="min-w-0 flex-1">
        <h2 className="text-base font-bold leading-snug">{next.title}</h2>
        {when && <p className="text-sm font-semibold text-action">{when}</p>}
      </div>
      <ListenButton text={`${next.title}. ${when}`} className="!border-0" />
      <button onClick={start} className="min-h-10 rounded-full bg-action px-5 text-sm font-bold text-action-ink">Start</button>
    </section>
  );
}
