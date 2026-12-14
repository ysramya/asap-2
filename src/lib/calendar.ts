import type { Task } from "@/types";

const day = (iso: string) => iso.replace(/-/g, "");
const nextDay = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return day(d.toISOString().slice(0, 10));
};
const details = (t: Task) => t.steps.map((s, i) => `${i + 1}. ${s.text}`).join("\n");

/** Opens Google Calendar with the event filled in; the person presses Save there. */
export const googleUrl = (t: Task) =>
  "https://calendar.google.com/calendar/render?" +
  new URLSearchParams({ action: "TEMPLATE", text: t.title, dates: `${day(t.due!)}/${nextDay(t.due!)}`, details: details(t) });

const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1");

/** A file that Apple Calendar, Outlook and Google Calendar can all import. */
export function downloadIcs(tasks: Task[]) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
  const events = tasks.filter((t) => t.due).flatMap((t) => [
    "BEGIN:VEVENT", `UID:${t.id}@asap`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${day(t.due!)}`, `DTEND;VALUE=DATE:${nextDay(t.due!)}`,
    `SUMMARY:${esc(t.title)}`, `DESCRIPTION:${esc(details(t))}`, "END:VEVENT",
  ]);
  const text = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ASAP//EN", ...events, "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/calendar" }));
  a.download = "asap-tasks.ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
