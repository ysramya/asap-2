"use client";
import { useEffect, useState } from "react";
import { previewZone } from "@/components/garden/sky";

/** The time where the app is open, in the device's own time zone and format. */
export function LocalTime({ className, zone = true, full = false, compact = false }: { className?: string; zone?: boolean; full?: boolean; compact?: boolean }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 15_000);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, []);
  if (!now) return null;
  const tz = previewZone();
  const name = tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  if (compact) {
    // Two short lines for the phone top bar: time and zone, then the date.
    const locale = tz === "Europe/London" ? "en-GB" : [];
    return (
      <time className={className} dateTime={now.toISOString()} title={name}>
        <span className="block text-sm font-bold leading-tight text-ink">{now.toLocaleTimeString(locale, { timeZone: tz, hour: "numeric", minute: "2-digit", timeZoneName: "short" })}</span>
        <span className="block text-xs leading-tight">{now.toLocaleDateString(locale, { timeZone: tz, weekday: "short", month: "short", day: "numeric" })}</span>
      </time>
    );
  }
  if (full) {
    // Time, date and time zone together.
    const locale = tz === "Europe/London" ? "en-GB" : [];
    return (
      <time className={className} dateTime={now.toISOString()}>
        <span className="block text-2xl font-bold leading-tight text-white">{now.toLocaleTimeString(locale, { timeZone: tz, hour: "numeric", minute: "2-digit" })}</span>
        <span className="mt-0.5 block text-sm font-semibold">{now.toLocaleDateString(locale, { timeZone: tz, weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span>
        <span className="block text-xs opacity-80">{name.replace(/_/g, " ")} ({now.toLocaleTimeString("en-US", { timeZone: tz, timeZoneName: "short" }).split(" ").pop()})</span>
      </time>
    );
  }
  const text = now.toLocaleTimeString(tz === "Europe/London" ? "en-GB" : [], { timeZone: tz, hour: "numeric", minute: "2-digit", ...(zone ? { timeZoneName: "short" } : null) });
  return <time className={className} dateTime={now.toISOString()} title={tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone}>{text}</time>;
}
