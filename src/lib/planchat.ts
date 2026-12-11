import { suggestSteps } from "./planner";

export type Option = string;
export type PlanStep = { text: string; minutes: number; confidence: number; why?: string };
export type Turn = {
  me: boolean; text: string; options?: Option[]; steps?: PlanStep[]; title?: string;
  sources?: { title: string; url: string }[]; practice?: boolean;
};

const wantsResearch = (t: string) => /research|search|look (it )?up|find out/i.test(t);

/**
 * Built-in version of the conversation, used when no AI model is reachable.
 * It asks a few fixed questions, then gives the rule-based steps.
 */
export function practiceReply(chat: Turn[]): Turn {
  const mine = chat.filter((t) => t.me).map((t) => t.text);
  const task = mine[0] ?? "";
  const interview = /interview/i.test(task);
  const questions: { text: string; options: string[] }[] = interview
    ? [
        { text: "What kind of interview is it?", options: ["A job", "School or university", "Something else"] },
        { text: "What role or course did you apply for?", options: ["I’m not sure yet"] },
        { text: "Which company or school is it?", options: ["Skip"] },
        { text: "When is it?", options: ["Today", "Tomorrow", "This week", "Later"] },
      ]
    : [
        { text: "What should be true when this is done?", options: ["It’s sent", "It’s ready to show", "Not sure"] },
        { text: "When do you need it?", options: ["Today", "Tomorrow", "This week", "Later"] },
      ];

  const asked = mine.length - 1;
  const rush = wantsResearch(mine.at(-1) ?? "") || /steps|just tell me/i.test(mine.at(-1) ?? "");
  if (asked < questions.length && !(rush && mine.length > 1)) return { me: false, ...questions[asked], practice: true };

  const title = task.replace(/^i (have|need) (to |an |a )?/i, "").replace(/^./, (c) => c.toUpperCase());
  return {
    me: false,
    practice: true,
    title,
    text: wantsResearch(mine.at(-1) ?? "") ? "I can’t search the web without the AI connected. Here are general steps." : "Here’s a plan to start with.",
    steps: suggestSteps(task).map((s) => ({ text: s.text, minutes: s.minutes, why: s.why, confidence: 60 })),
  };
}
