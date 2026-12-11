"use client";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { useRole } from "@/lib/role";
import { Icon } from "@/components/ui/Icon";
import { PlanChat } from "@/components/chat/PlanChat";
import { Welcome } from "@/components/onboarding/Welcome";
import { TaskList } from "@/components/tasks/TaskList";
import { DueReminder } from "@/components/tasks/DueReminder";
import { GardenArt, gardenCaption } from "@/components/garden/Garden";

export default function Home() {
  const { state, dispatch } = useApp();
  const { ready, chosen, role } = useRole();
  const dark = state.settings.theme === "dark";

  if (!ready) return null;
  if (!chosen) return <Welcome />;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</p>
          <h1 className="display text-3xl">Your tasks</h1>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/planner" className="inline-flex h-11 items-center rounded-full border border-line bg-surface px-4 text-sm font-bold hover:bg-sunk">📅 Calendar</Link>
          <button onClick={() => dispatch({ type: "settings", patch: { theme: dark ? "light" : "dark" } })} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className="grid size-11 place-items-center rounded-full hover:bg-sunk"><Icon name={dark ? "sun" : "moon"} /></button>
        </div>
      </header>

      <DueReminder />

      <section aria-label="Create a task"><PlanChat /></section>

      <p className="rounded-[18px] border border-l-[6px] border-line border-l-ai bg-ai-soft p-4 text-[17px]">
        <span className="font-bold">{role?.nudge ?? "Not sure where to start?"}</span> I can help you figure out what to do first. Tell me above, or tap a task below.
      </p>

      <TaskList />

      {state.settings.garden !== false && (
        <Link href="/garden" aria-label="Open your backyard" className="group block overflow-hidden rounded-[16px] border border-line bg-surface transition-shadow hover:shadow-[var(--shadow-2)]">
          <span className="block aspect-[16/9] w-full sm:aspect-[21/9]"><GardenArt garden={state.garden} /></span>
          <span className="flex items-center gap-3 px-4 py-3"><span className="min-w-0 flex-1"><span className="eyebrow">Your backyard</span><span className="mt-0.5 block text-[15px]">{gardenCaption(state.garden)}</span></span><Icon name="arrow" size={16} className="text-muted" /></span>
        </Link>
      )}
    </div>
  );
}
