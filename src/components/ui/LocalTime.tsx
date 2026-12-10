"use client";
import { useEffect, useState } from "react";
import { previewZone } from "@/components/garden/sky";

/** The time where the app is open, in the device's own time zone and format. */
export function LocalTime({ className, zone = true }: { className?: string; zone?: boolean }) {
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
  const text = now.toLocaleTimeString(tz === "Europe/London" ? "en-GB" : [], { timeZone: tz, hour: "numeric", minute: "2-digit", ...(zone ? { timeZoneName: "short" } : null) });
  return <time className={className} dateTime={now.toISOString()} title={tz ?? Intl.DateTimeFormat().resolvedOptions().timeZone}>{text}</time>;
}
