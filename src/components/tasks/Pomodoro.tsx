"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";

const LENGTH = { focus: 25 * 60, break: 5 * 60 };

/** 25 minutes of work, 5 of rest. Counts from the clock, so it stays right in a background tab. */
export function Pomodoro() {
  const [mode, setMode] = useState<"focus" | "break">("focus");
  const [left, setLeft] = useState(LENGTH.focus);
  const [endsAt, setEndsAt] = useState<number | null>(null);

  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (!s) {
        const next = mode === "focus" ? "break" : "focus";
        setEndsAt(null);
        setMode(next);
        setLeft(LENGTH[next]);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, mode]);

  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="eyebrow">{mode === "focus" ? "Work time" : "Rest time"}</p>
      <div className="grid size-48 place-items-center rounded-full" style={{ background: `conic-gradient(var(--action) ${(left / LENGTH[mode]) * 360}deg, var(--surface-sunk) 0)` }}>
        <div className="grid size-40 place-items-center rounded-full bg-surface">
          <div><span className="block text-3xl" aria-hidden>{mode === "focus" ? "🍅" : "☕"}</span><p className="tnum text-4xl font-bold" role="timer">{time}</p></div>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="primary" onClick={() => setEndsAt(endsAt ? null : Date.now() + left * 1000)}>
          {!endsAt && <Icon name="play" size={16} />}{endsAt ? "Pause" : mode === "focus" ? "Start working" : "Start break"}
        </Button>
        <Button onClick={() => { setEndsAt(null); setMode("focus"); setLeft(LENGTH.focus); }}>Reset</Button>
      </div>
    </div>
  );
}
