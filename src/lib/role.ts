"use client";
import { useEffect, useState } from "react";

/** From the first version: who you are shapes how ASAP talks to you. */
export const ROLES = [
  { id: "student", emoji: "🎓", name: "College student", detail: "Coursework, papers, deadlines.", chip: "student", nudge: "Big assignment?", examples: ["I have a paper due", "I need to study for an exam", "I have an interview to prepare for"] },
  { id: "early", emoji: "💼", name: "Early career professional", detail: "First or second job.", chip: "early-career pro", nudge: "New on the job?", examples: ["I need to prepare for a first client meeting", "I need to write an email to my manager", "I have a presentation"] },
  { id: "changer", emoji: "🔀", name: "Career changer", detail: "Shifting fields.", chip: "career changer", nudge: "Starting somewhere new?", examples: ["I have an interview to prepare for", "I need to update my portfolio", "I want to network in a new field"] },
  { id: "founder", emoji: "🚀", name: "Starting a business", detail: "Launch, admin, first customers.", chip: "new founder", nudge: "Building something?", examples: ["I need to find my first customer", "I need to register my business", "I have a pitch to prepare"] },
  { id: "other", emoji: "🌱", name: "Other", detail: "A big change of your own.", chip: "you", nudge: "Lots changing?", examples: ["I have an interview to prepare for", "I need to write an email", "I have a presentation"] },
] as const;
export type RoleId = (typeof ROLES)[number]["id"];

const KEY = "asap2:role";
const EVENT = "asap2:role";
export const readRole = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
export function saveRole(id: string | null) {
  try { if (id) localStorage.setItem(KEY, id); else localStorage.removeItem(KEY); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

/** `ready` is false until the saved choice has been read, so nothing flashes. */
export function useRole() {
  const [data, setData] = useState<{ ready: boolean; id: string | null }>({ ready: false, id: null });
  useEffect(() => {
    const read = () => setData({ ready: true, id: readRole() });
    const t = setTimeout(read, 0);
    window.addEventListener(EVENT, read);
    return () => { clearTimeout(t); window.removeEventListener(EVENT, read); };
  }, []);
  return { ready: data.ready, chosen: data.id !== null, role: ROLES.find((r) => r.id === data.id) ?? null };
}
