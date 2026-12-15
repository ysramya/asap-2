"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useToday } from "@/lib/date";
import { useApp } from "@/lib/store";
import { Logo, cx } from "@/components/ui";
import { Icon } from "@/components/ui/Icon";
import { LocalTime } from "@/components/ui/LocalTime";
import { Toasts } from "@/components/ui/Toasts";
import { BrainDump } from "@/components/modals/BrainDump";

const NAV = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/work", label: "My Tasks", icon: "work" },
  { href: "/planner", label: "Calendar", icon: "clock" },
  { href: "/focus", label: "Focus", icon: "focus" },
  { href: "/handle", label: "Handle it", icon: "spark" },
  { href: "/garden", label: "Garden", icon: "garden" },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { state, dispatch } = useApp();
  const focusMode = path === "/focus";
  const dark = state.settings.theme === "dark";
  const nav = NAV.filter((n) => n.href !== "/garden" || state.settings.garden !== false);
  const isActive = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  // Anything due today (or late) becomes high priority. Once per due date, so you can still change it back.
  const today = useToday();
  useEffect(() => {
    if (!state.hydrated) return;
    for (const t of state.tasks) {
      if (!t.done && t.due && t.due <= today && t.bumped !== t.due) dispatch({ type: "update", id: t.id, patch: { priority: "high", bumped: t.due, today: true } });
    }
  }, [state.hydrated, state.tasks, today, dispatch]);

  if (path === "/privacy") return children;

  if (!state.hydrated)
    return <div className="grid min-h-dvh place-items-center"><div className="skeleton h-6 w-32" role="status" aria-label="Loading" /></div>;

  if (focusMode) return (<><main id="main" className="min-h-dvh">{children}</main><Toasts /><BrainDump /></>);

  return (
    <div className="min-h-dvh">
      {/* One bar: home, the time, and a menu for everything else. */}
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[860px] items-center justify-between px-4 sm:px-8">
          <Link href="/" aria-label="ASAP home" className="flex min-h-11 items-center"><Logo /></Link>
          <div className="flex items-center gap-1">
            <LocalTime compact className="tnum mr-2 text-right text-muted" />
            <button onClick={() => dispatch({ type: "settings", patch: { theme: dark ? "light" : "dark" } })} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} className="grid size-11 place-items-center rounded-full hover:bg-sunk"><Icon name={dark ? "sun" : "moon"} /></button>
            <Link href="/settings" aria-label="Settings" className="grid size-11 place-items-center rounded-full hover:bg-sunk"><Icon name="settings" /></Link>
          </div>
        </div>
      </header>

      <main id="main" key={path} className="page-enter mx-auto w-full max-w-[860px] px-4 pb-28 pt-6 sm:px-8 sm:pt-10">{children}</main>

      <nav aria-label="Primary" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
        <div style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }} className="mx-auto grid max-w-[640px]">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isActive(n.href) ? "page" : undefined}
              className={cx("flex h-16 min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors", isActive(n.href) ? "text-action" : "text-muted")}>
              <span className={cx("grid h-7 w-12 place-items-center rounded-full transition-colors duration-300", isActive(n.href) && "bg-action-soft")}><Icon name={n.icon} /></span><span className="whitespace-nowrap">{n.label}</span>
            </Link>
          ))}
        </div>
      </nav>
      <Toasts />
      <BrainDump />
    </div>
  );
}
