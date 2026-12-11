/** A picture for an action, so it can be understood at a glance. */
const PICTURES: [RegExp, string][] = [
  [/rehearse|aloud|say it|practi[sc]e/i, "🗣️"],
  [/timer|minutes/i, "⏱️"],
  [/submit|send|press/i, "📤"],
  [/pack|bag|travel|venue/i, "🎒"],
  [/save|backup|folder|file/i, "📁"],
  [/slide|deck|presentation|outline/i, "🖼️"],
  [/who|audience|team/i, "👥"],
  [/problem/i, "🧩"],
  [/question/i, "❓"],
  [/list|note|circle|pick|choose/i, "📝"],
  [/read|check|review|scroll/i, "👀"],
  [/open|find|gather/i, "🔍"],
  [/write|type|draft|fill|add/i, "✍️"],
  [/fix|cut|simplify|mark/i, "🛠️"],
];
export const picture = (text: string) => PICTURES.find(([re]) => re.test(text))?.[1] ?? "👉";
