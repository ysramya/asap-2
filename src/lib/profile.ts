import type { Settings, Task } from "@/types";

/** Shorter steps when the person often asks how, or leaves started plans half done. They can override it. */
export function stepSize(tasks: Task[], settings: Settings): { small: boolean; why: string } {
  if (settings.stepSize === "small") return { small: true, why: "You chose shorter steps." };
  if (settings.stepSize === "normal" || settings.learn === false) return { small: false, why: "Using regular steps." };
  const steps = tasks.flatMap((t) => t.steps);
  const askedHow = steps.filter((s) => s.substeps?.length).length;
  if (steps.length >= 4 && askedHow / steps.length >= 0.25) return { small: true, why: "Shorter for now, because you often ask how to do a step." };
  const halfDone = tasks.filter((t) => !t.done && t.steps.some((s) => s.done)).length;
  if (halfDone >= 3) return { small: true, why: "Shorter for now, because a few plans are part-way." };
  return { small: false, why: "Regular steps for now." };
}

/** A short, plain note about how this person works, sent along with AI requests. */
export function aboutYou(tasks: Task[], settings: Settings): string {
  const lines: string[] = [];
  if (settings.about?.trim()) lines.push(`In their words: ${settings.about.trim().slice(0, 300)}`);
  if (stepSize(tasks, settings).small) lines.push("Keep every step very small: 10 minutes or less.");
  if (settings.learn !== false) {
    const done = tasks.filter((t) => t.done).sort((a, b) => (b.doneAt ?? 0) - (a.doneAt ?? 0));
    const minutes = done.flatMap((t) => t.steps.map((s) => s.minutes)).sort((a, b) => a - b);
    if (minutes.length >= 4) lines.push(`Steps they finish are usually about ${minutes[Math.floor(minutes.length / 2)]} minutes.`);
    if (done.length) lines.push(`Recently finished: ${done.slice(0, 5).map((t) => t.title).join("; ")}.`);
  }
  return lines.join("\n");
}
