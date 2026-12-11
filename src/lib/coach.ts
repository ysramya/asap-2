/** Built-in coaching, used when no model is connected: a worked example, then simple questions. */
const EXAMPLES: [RegExp, string][] = [
  [/problem you solve/i, "“Small shop owners lose hours every week answering the same customer questions.”\nNotice it names a real person and what goes wrong for them."],
  [/who has that problem/i, "“Owners of shops with one to five staff, who answer messages themselves.”"],
  [/what you do about it/i, "“We answer the common questions for them automatically.”"],
  [/one sentence and say it aloud/i, "“We help small shop owners get hours back by answering their customers’ common questions.”"],
  [/who it is for/i, "“It’s for the judges at the summit.”"],
  [/introduction|“I’m ___/i, "“I’m Sam, and I make apps that help people plan their day.”"],
  [/email|message/i, "“Hi Alex, could you send me the final figures by Friday? Thank you.”"],
];

export function opening(action: string): string {
  const example = EXAMPLES.find(([re]) => re.test(action))?.[1].split("\n")[0];
  return `${example ? `For example:\n${example}\n\n` : ""}${QUESTIONS[0]}`;
}

export const QUESTIONS = [
  "Your turn. What would you say?",
  "Who is it for?",
  "What do you already have?",
  "What should happen next?",
];

export function reply(answers: number): string {
  return answers < QUESTIONS.length ? `Nice! ${QUESTIONS[answers]}` : "🎉 All done! Make your document, or start working.";
}
export function draftDoc(task: string, action: string, answers: string[]): string {
  const heads = ["Main point", "Who it is for", "What you have", "What should happen next"];
  return `# ${task}\n\nWorking on: ${action}\n\n${heads.map((h, i) => `## ${h}\n${answers[i] ?? "To fill in"}`).join("\n\n")}${answers.length > heads.length ? `\n\n## More notes\n${answers.slice(heads.length).join("\n")}` : ""}\n`;
}
