"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { RoundClock } from "@/components/tasks/RoundClock";
import { Stuck } from "@/components/tasks/Stuck";
import { ListenButton, hush } from "@/components/ui/Voice";

/** Counts down from the clock, so it stays right in a background tab. */
function Timer({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  const [endsAt, setEndsAt] = useState<number | null>(() => Date.now() + minutes * 60_000);
  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => setLeft(Math.max(0, Math.round((endsAt - Date.now()) / 1000))), 250);
    return () => clearInterval(id);
  }, [endsAt]);
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-full">
        <RoundClock seconds={left} time={time} rest={false} label="Time left for this step" />
      </div>
      {!left && <p className="font-semibold">Time’s up. Keep going if you like.</p>}
      {!!left && (
        <button onClick={() => setEndsAt(endsAt ? null : Date.now() + left * 1000)} className="min-h-10 px-4 text-sm font-semibold text-muted underline">{endsAt ? "Pause" : "Carry on"}</button>
      )}
    </div>
  );
}

/** One step on screen at a time. */
export function Doing({ id, onClose }: { id: string; onClose: () => void }) {
  const { state, dispatch, toast } = useApp();
  const [stuck, setStuck] = useState(false);
  const task = state.tasks.find((t) => t.id === id);
  const index = task ? task.steps.findIndex((s) => !s.done) : -1;
  const step = task?.steps[index];
  if (!task || !step) return null;

  const did = () => {
    hush();
    dispatch({ type: "toggleStep", id, stepId: step.id });
    if (task.steps.filter((s) => !s.done).length === 1) {
      if (!task.done) dispatch({ type: "toggle", id });
      toast("All done. Nice work.");
      onClose();
    }
  };

  return (
    <section aria-label="Current step" className="flex flex-col gap-5 text-center">
      <button onClick={() => { hush(); onClose(); }} className="min-h-10 self-start text-sm font-semibold text-muted underline">← Stop for now</button>
      <div>
        <p className="text-muted">{task.title}</p>
        <p className="mt-1 text-sm font-bold">Step {index + 1} of {task.steps.length}</p>
        <h1 className="display mt-2 text-2xl leading-tight" aria-live="polite">{step.text}</h1>
      </div>
      <Timer key={step.id} minutes={step.minutes || 10} />
      <button onClick={did} className="min-h-10 self-center rounded-full bg-[#4f6b2f] px-10 text-sm font-bold text-white hover:brightness-110">✓ I did it</button>
      <div className="flex justify-center gap-2">
        <ListenButton text={step.text} />
        <button onClick={() => setStuck(true)} className="min-h-10 rounded-full border border-line bg-surface px-4 text-sm font-semibold hover:bg-sunk">I’m stuck</button>
      </div>
      {stuck && <Stuck step={step.text} coachHref={`/guide?id=${id}&step=${step.id}&action=${encodeURIComponent(step.text)}`} onClose={() => setStuck(false)} />}
    </section>
  );
}
