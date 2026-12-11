"use client";
import { fromISO, localISO as iso, useToday } from "@/lib/date";
import type { Step } from "@/types";

/** This week at a glance, with one step suggested per day. Display only: nothing is rescheduled. */
export function WeekPlan({ steps }: { steps: Step[] }) {
  const todayISO = useToday();
  const today = fromISO(todayISO);
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return d; });
  let n = 0;
  const plan = steps.filter((s) => !s.done).map((s) => {
    if (s.day) return { s, date: new Date(s.day + "T12:00:00") };
    const date = new Date(today); date.setDate(today.getDate() + n++);
    return { s, date };
  });
  return (
    <section aria-label="This week" className="rounded-[20px] bg-white/[0.07] p-4 ring-1 ring-white/10">
      <p className="mb-2 text-center text-sm font-bold">{today.toLocaleDateString(undefined, { month: "long", year: "numeric" })} · {Intl.DateTimeFormat().resolvedOptions().timeZone.replace(/_/g, " ")}</p>
      <ol className="grid grid-cols-7 gap-1 text-center">
        {week.map((d) => {
          const now = iso(d) === iso(today);
          const has = plan.some((p) => iso(p.date) === iso(d));
          return (
            <li key={iso(d)} aria-current={now ? "date" : undefined} className="flex flex-col items-center gap-1 text-xs text-[#f2ead6]">
              {d.toLocaleDateString(undefined, { weekday: "short" })}
              <span className={`tnum grid size-9 place-items-center rounded-full text-sm font-bold ${now ? "bg-[#f7eddb] text-[#2e3320]" : ""}`}>{d.getDate()}</span>
              <span aria-hidden className={`size-1.5 rounded-full ${has ? "bg-[#6fa77c]" : "bg-transparent"}`} />
            </li>
          );
        })}
      </ol>
      <ul className="mt-3 flex flex-col gap-1 border-t border-white/10 pt-3 text-[15px]">
        {plan.slice(0, 5).map(({ s, date }, i) => (
          <li key={s.id} className={i === 0 ? "font-bold" : "text-[#f2ead6]"}>
            <span className="mr-2 inline-block w-10 font-bold">{date.toLocaleDateString(undefined, { weekday: "short" })}</span>{s.text}
          </li>
        ))}
      </ul>
    </section>
  );
}
