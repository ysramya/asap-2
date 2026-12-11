"use client";
import { useEffect, useState } from "react";

/** The calendar date where the person is. (toISOString gives the date in London, which is wrong in the evening in America.) */
export const localISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fromISO = (iso: string) => new Date(iso + "T12:00:00");
export const daysUntil = (iso: string, today = localISO()) => Math.round((fromISO(iso).getTime() - fromISO(today).getTime()) / 86400000);

/** Today's date, updated when midnight passes, the app is reopened, or the time zone changes. */
export function useToday() {
  const [today, setToday] = useState(() => localISO());
  useEffect(() => {
    const check = () => setToday(localISO());
    const id = window.setInterval(check, 30000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", check); window.removeEventListener("focus", check); };
  }, []);
  return today;
}
