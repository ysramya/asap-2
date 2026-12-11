"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { daysUntil, fromISO, useToday } from "@/lib/date";
import { cx } from "@/components/ui";
import { ListenButton } from "@/components/ui/Voice";

export const whenText = (due: string, today: string) => {
  const n = daysUntil(due, today);
  if (n < 0) return `${-n} day${n === -1 ? "" : "s"} overdue`;
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  return fromISO(due).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
};

/** A small heads-up on the home page: what is overdue, due today, or due this week. */
export function DueReminder() {
  const { state } = useApp();
  const today = useToday();
  const soon = state.tasks.filter((t) => !t.done && t.due && daysUntil(t.due, today) <= 7).sort((a, b) => a.due!.localeCompare(b.due!));
  if (!soon.length) return null;
  const urgent = soon.filter((t) => daysUntil(t.due!, today) <= 0).length;
  return (
    <section aria-label="Due dates" className={cx("rounded-[18px] border-2 p-4", urgent ? "border-action bg-action-soft" : "border-warm bg-warm-soft")}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">⏰ Hey, these are your due dates</h2>
        <ListenButton text={`Your due dates. ${soon.slice(0, 4).map((t) => `${t.title}, ${whenText(t.due!, today)}`).join(". ")}`} />
      </div>
      <ul className="mt-2 flex flex-col gap-2">
        {soon.slice(0, 4).map((t) => (
          <li key={t.id}>
            <Link href={`/task?id=${t.id}`} className="flex min-h-12 items-center gap-3 rounded-[12px] bg-surface px-3 py-2 hover:bg-sunk">
              <span aria-hidden>{daysUntil(t.due!, today) <= 0 ? "🔴" : "🟡"}</span>
              <span className="min-w-0 flex-1 font-bold">{t.title}{daysUntil(t.due!, today) <= 0 && <span className="ml-2 inline-block whitespace-nowrap rounded-full bg-action px-2 py-0.5 text-xs text-action-ink">High priority</span>}</span>
              <span className="shrink-0 text-sm font-semibold">{whenText(t.due!, today)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/planner" className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline">{soon.length > 4 ? `${soon.length - 4} more · ` : ""}Open calendar</Link>
    </section>
  );
}
