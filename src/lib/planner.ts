import { localISO } from "./date";
import type { DumpItem, Priority, Step, Task } from "@/types";

/**
 * Local, rule-based planner. This is NOT an LLM. It exists so the product
 * works end to end without a backend; every surface that uses it labels the
 * result as a draft. Replace `splitBrainDump` / `suggestSteps` with a call
 * to a real model endpoint when one is configured (see lib/ai.ts).
 */
const uid = () => Math.random().toString(36).slice(2, 10);
export const newId = uid;

const PROJECT_HINTS: [RegExp, string][] = [
  [/portfolio|case study|resume|cv|job|interview|recruiter|apply|application/i, "Career"],
  [/dentist|doctor|appointment|gym|groceries|laundry|rent|bills?/i, "Personal"],
  [/essay|paper|exam|study|homework|assignment|class|lecture/i, "School"],
  [/client|invoice|proposal|contract|meeting|report|presentation|deck/i, "Work"],
];
export function guessProject(text: string): string {
  for (const [re, p] of PROJECT_HINTS) if (re.test(text)) return p;
  return "Inbox";
}

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
/** Only returns a date when the text names a weekday/today/tomorrow explicitly. */
export function explicitDue(text: string, now = new Date()): string | undefined {
  const t = text.toLowerCase();
  const d = new Date(now);
  if (/\btoday\b/.test(t)) return localISO(d);
  if (/\btomorrow\b/.test(t)) { d.setDate(d.getDate() + 1); return localISO(d); }
  const i = WEEKDAYS.findIndex((w) => new RegExp(`\\b${w}\\b`).test(t));
  if (i >= 0) {
    const diff = (i - d.getDay() + 7) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return localISO(d);
  }
  return undefined;
}

export function splitBrainDump(raw: string): DumpItem[] {
  const cleaned = raw
    .replace(/\s+/g, " ")
    .replace(/^(i\s+(need|have|want)\s+to|need to|i should|i must)\s+/i, "")
    .trim();
  if (!cleaned) return [];
  const parts = cleaned
    .split(/\s*(?:,\s*(?:and\s+)?|;|\.\s+|\band\s+(?=(?:email|call|book|finish|prepare|send|submit|buy|write|schedule|pay|clean|review|plan|read|order|reply|update|fix|make)\b))\s*/i)
    .map((p) => p.replace(/^(and|to)\s+/i, "").replace(/[.]+$/, "").trim())
    .filter((p) => p.length > 2);
  return parts.map((p) => ({
    id: uid(),
    title: p.charAt(0).toUpperCase() + p.slice(1),
    project: guessProject(p),
    keep: true,
    due: explicitDue(p),
  }));
}

export function estimateMinutes(title: string): number {
  const t = title.toLowerCase();
  if (/email|reply|book|call|pay|submit|send|schedule/.test(t)) return 10;
  if (/prepare|interview|study|write|draft|presentation|portfolio|finish/.test(t)) return 30;
  return 20;
}

/** The smallest useful first action, used by Start Assist. */
export function startAssistSteps(title: string): Pick<Step, "text" | "minutes">[] {
  const t = title.toLowerCase();
  if (/present|deck|slides/.test(t))
    return [
      { text: "Open the presentation file", minutes: 1 },
      { text: "Write the presentation title", minutes: 2 },
      { text: "Add three section headings", minutes: 3 },
    ];
  if (/email|reply|message/.test(t))
    return [
      { text: "Open a new draft", minutes: 1 },
      { text: "Write only the subject line", minutes: 2 },
      { text: "Write one sentence saying what you need", minutes: 3 },
    ];
  if (/interview|prepare/.test(t))
    return [
      { text: "Open the job description", minutes: 1 },
      { text: "Highlight three requirements", minutes: 3 },
      { text: "Write one example for the first requirement", minutes: 5 },
    ];
  if (/book|schedule|appointment|call/.test(t))
    return [
      { text: "Find the phone number or booking page", minutes: 2 },
      { text: "Note two times that work for you", minutes: 2 },
      { text: "Make the booking", minutes: 5 },
    ];
  return [
    { text: `Open whatever you need for “${title}”`, minutes: 1 },
    { text: "Write down what “done” looks like in one sentence", minutes: 2 },
    { text: "Do the first small piece for five minutes", minutes: 5 },
  ];
}

type Raw = Pick<Step, "text" | "minutes"> & { doneWhen?: string; why?: string };

/** Built-in "how" for a single step, used when no model is connected. */
const HOW: [RegExp, string[]][] = [
  [/re-read the role/i, ["Open the job posting", "Read it once, slowly", "Copy the three things they ask for most into a note"]],
  [/story for each need/i, ["Pick the first need from your note", "Think of one time you did something like it", "Write three lines: what happened, what you did, how it ended", "Repeat for the other two"]],
  [/tell me about yourself/i, ["Write one line about what you do now", "Write one line about something you did well", "Write one line about why you want this job", "Read the three lines aloud"]],
  [/questions to ask them/i, ["Think about what you want to know about the work", "Write it as one question", "Write a second one about the team"]],
  [/open the portfolio/i, ["Find your portfolio file or website", "Open it", "Scroll to the introduction at the top"]],
  [/two-sentence introduction/i, ["Type: “I’m ___, and I make ___.”", "Fill in the blanks", "Add one sentence about what you want to do next", "Leave it rough"]],
  [/strongest project/i, ["List your projects", "Circle the one you’re proudest of", "Move it to the top"]],
  [/read it aloud/i, ["Read the first sentence out loud", "Fix any part you trip on", "Carry on to the end"]],
  [/gather the documents/i, ["Open the application and see what it asks for", "Make one folder for it", "Put your resume and other files in the folder"]],
  [/fill in the form/i, ["Open the form", "Fill in your name and contact details first", "Answer each box with a rough answer", "Don’t go back to fix things yet"]],
  [/check each field/i, ["Read each answer once, top to bottom", "Check the right files are attached", "Press Submit", "Look for the confirmation message"]],
  [/what finished looks like|what the audience/i, ["Write who it is for in a few words", "Finish this sentence: “When I’m done, I will have…”", "List up to three things it must include", "Note when it has to be ready"]],
  [/gather/i, ["List the files, links and details you need", "Open each one, or put them all in one folder", "Write down anything missing and who has it", "Close everything else"]],
  [/main piece/i, ["Set a timer for the time shown", "Write rough headings first", "Fill in each heading with short notes", "Skip anything you get stuck on and come back to it"]],
  [/review once|wrap up/i, ["Read it from start to finish without stopping", "Mark only what is wrong or confusing", "Fix those marks", "Save it or send it, then stop"]],
  [/one sentence the audience/i, ["Write the problem you solve, in plain words", "Write who has that problem", "Write what you do about it", "Join them into one sentence and say it aloud"]],
  [/outline/i, ["Open a blank deck", "Make one slide each for problem, solution, proof and ask", "Give every slide a title that states its point"]],
  [/rough slides/i, ["Add up to three short points to each slide", "Drop in one picture or number where it helps", "Leave design for later"]],
  [/rehearse/i, ["Start a timer and present aloud, standing up", "Note where you stumble or run long", "Cut or simplify those parts", "Run it once more"]],
  [/pack|travel/i, ["Save the deck to your laptop and a backup drive or cloud", "Check the venue address, start time and travel time", "Pack your laptop, charger and display adapter"]],
];

export function howTo(step: string, task: string): string[] {
  return HOW.find(([re]) => re.test(step))?.[1] ?? [
    `Open what you need to “${step.toLowerCase()}”`,
    "Write the very first action, small enough to take two minutes",
    "Do only that, then pick the next one",
    `Check it against your goal: ${task}`,
  ];
}
export function suggestSteps(title: string): Raw[] {
  const t = title.toLowerCase();
  if (/status update|update for|standup|stand-up/.test(t))
    return [
      { text: "List what you finished, started, and blocked since last update", minutes: 10, doneWhen: "A list exists with Done, In progress and Blocked, each with at least one item or “none”.", why: "An update built from concrete facts stays accurate and short." },
      { text: "Note who needs to hear each item and what they need from it", minutes: 5, doneWhen: "Every item has a name or team next to it.", why: "It tells you what to keep and what to cut." },
      { text: "Draft the update using three to five bullet points", minutes: 10, doneWhen: "Three to five bullets, each one sentence.", why: "Short updates get read." },
      { text: "Cut any bullet that lacks a clear next step or purpose", minutes: 5, doneWhen: "Every remaining bullet says what happens next or why it matters.", why: "A last pass removes noise before you send." },
    ];
  if (/pitch|presentation|slides|deck/.test(t))
    return [
      { text: "Write the one sentence the audience should remember", minutes: 5, doneWhen: "One sentence you can say without reading it.", why: "Every slide should support it." },
      { text: "Outline four slides: problem, solution, proof, ask", minutes: 10, doneWhen: "Four slides with titles.", why: "A simple order is easy to follow and to present." },
      { text: "Fill in rough slides", minutes: 20, doneWhen: "Each slide has its main point on it.", why: "A rough deck today beats a perfect one too late." },
      { text: "Rehearse aloud twice with a timer", minutes: 15, doneWhen: "You finish inside your time slot.", why: "Saying it aloud shows what to cut." },
      { text: "Save a backup and pack what you need to travel", minutes: 10, doneWhen: "The deck is saved in two places and your bag is ready.", why: "It removes surprises on the day." },
    ];
  if (/portfolio/.test(t))
    return [
      { text: "Open the portfolio file", minutes: 2, doneWhen: "The file is open and you can see the introduction section.", why: "Starting is the hardest part, so this step is only opening it." },
      { text: "Write a two-sentence introduction", minutes: 8, doneWhen: "Two sentences saying who you are and what you make.", why: "A short draft is easier to improve than a blank page." },
      { text: "Pick the strongest project to lead with", minutes: 10, doneWhen: "One project is chosen and placed first.", why: "Readers decide in the first few seconds." },
      { text: "Read it aloud once and fix what trips you up", minutes: 5, doneWhen: "You read it through once without stumbling.", why: "Reading aloud catches what silent reading misses." },
    ];
  if (/interview/.test(t))
    return [
      { text: "Re-read the role description and note the top three needs", minutes: 10, doneWhen: "Three needs are written down.", why: "Your answers should speak to what they actually need." },
      { text: "Write one story for each need", minutes: 20, doneWhen: "Three short stories, each with a result.", why: "Stories are easier to recall under pressure than lists." },
      { text: "Draft an answer to “tell me about yourself”", minutes: 10, doneWhen: "A 60-second answer written out.", why: "It is almost always the first question." },
      { text: "Write two questions to ask them", minutes: 5, doneWhen: "Two questions you genuinely want answered.", why: "It shows interest and helps you decide too." },
    ];
  if (/application|apply|submit/.test(t))
    return [
      { text: "Gather the documents you need", minutes: 5, doneWhen: "Every required file is in one folder.", why: "Hunting for files mid-form is where applications stall." },
      { text: "Fill in the form without perfecting anything", minutes: 10, doneWhen: "Every required field has an answer.", why: "A rough first pass is easier to polish." },
      { text: "Check each field once, then submit", minutes: 5, doneWhen: "You have submitted and seen a confirmation.", why: "One careful pass is enough." },
    ];
  const base = estimateMinutes(title);
  return [
    { text: "Define what finished looks like", minutes: 3, doneWhen: "You can describe the finished result in one sentence.", why: "A clear finish line stops a task from growing." },
    { text: "Gather what you need in one place", minutes: 5, doneWhen: "Everything you need is open or within reach.", why: "Setup removes the reasons to stop midway." },
    { text: "Do the main piece without editing", minutes: Math.max(base - 8, 5), doneWhen: "A rough version of the main piece exists.", why: "Getting it down first beats polishing as you go." },
    { text: "Review once and wrap up", minutes: 5, doneWhen: "You have read it through once and fixed the obvious.", why: "One pass is enough to catch the big problems." },
  ];
}

export function stepsFor(title: string, kind: "breakdown" | "assist" = "breakdown"): Step[] {
  const src: Raw[] = kind === "assist" ? startAssistSteps(title) : suggestSteps(title);
  return src.map((s) => ({ id: uid(), text: s.text, minutes: s.minutes, done: false, doneWhen: s.doneWhen, why: s.why, confidence: "Medium" as const }));
}

export const PRIORITIES: Priority[] = ["high", "medium", "low"];
export const PRIORITY_LABEL: Record<Priority, string> = { high: "High", medium: "Medium", low: "Low" };
const PR: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

const iso = localISO;
/** A suggestion only. The user always has the last word on a task's priority. */
export function suggestPriority(title: string, due?: string, now = new Date()): { level: Priority; reason: string } {
  const t = title.toLowerCase();
  if (due) {
    const days = Math.round((new Date(due + "T12:00:00").getTime() - new Date(iso(now) + "T12:00:00").getTime()) / 86400000);
    if (days <= 1) return { level: "high", reason: days < 0 ? "it is overdue" : "it is due very soon" };
    if (days <= 6 && !/someday|maybe/.test(t)) return { level: "medium", reason: "it is due this week" };
  }
  if (/urgent|asap|deadline|interview|submit|invoice|tax|exam|today|pay\b/.test(t)) return { level: "high", reason: "it sounds time-sensitive" };
  if (/someday|maybe|organi[sz]e|tidy|browse|explore|idea|clean|read\b/.test(t)) return { level: "low", reason: "it sounds flexible" };
  return { level: "medium", reason: "there is no deadline" };
}

/** AI order: priority first, then nearest deadline, then shorter tasks. */
export function aiOrder(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => PR[a.priority] - PR[b.priority] || (a.due ?? "9999").localeCompare(b.due ?? "9999") || a.minutes - b.minutes);
}
/** Today's plan in the order the user set; anything unranked falls back to AI order. */
export function planOrder(tasks: Task[]): Task[] {
  return aiOrder(tasks.filter((t) => t.today)).sort((a, b) => (a.rank ?? 1e9) - (b.rank ?? 1e9));
}
/** Suggests which open tasks belong in today, up to `limit`, already in order. */
export function pickToday(tasks: Task[], limit = 3): Task[] {
  return aiOrder(tasks.filter((t) => !t.done && !t.inbox)).slice(0, limit);
}

export const DEFAULT_PROJECTS = ["Inbox", "Career", "Personal", "School", "Work"];
export function projectsOf(tasks: Task[]): string[] {
  return Array.from(new Set([...DEFAULT_PROJECTS, ...tasks.map((t) => t.project)]));
}

export type Status = "To do" | "In progress" | "Done";
export function taskStatus(t: Task, activeId?: string | null): Status {
  if (t.done) return "Done";
  if (t.id === activeId || t.steps.some((s) => s.done)) return "In progress";
  return "To do";
}

export function dueLabel(due?: string, now = new Date()): string | undefined {
  if (!due) return undefined;
  const iso = localISO;
  const tm = new Date(now); tm.setDate(tm.getDate() + 1);
  if (due === iso(now)) return "Due today";
  if (due === iso(tm)) return "Due tomorrow";
  if (due < iso(now)) return "Overdue";
  return "Due " + new Date(due + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function formatMinutes(m: number): string {
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}
