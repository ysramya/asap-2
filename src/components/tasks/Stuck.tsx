"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Overlay } from "@/components/ui";
import { ListenButton, MicButton, hush, speak } from "@/components/ui/Voice";

/** The first version's "if you get stuck" flow: four gentle questions, one at a time. */
const PROMPTS = ["What do you see on the screen?", "Do you see something else?", "If you could do one thing right now, what would it be?", "What would you do next?"];

export function Stuck({ step, coachHref, onClose }: { step: string; coachHref: string; onClose: () => void }) {
  const [n, setN] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [text, setText] = useState("");
  useEffect(() => () => hush(), []);

  const next = (said: string) => {
    hush();
    setAnswers([...answers, said.trim()]);
    setText("");
    setN(n + 1);
    if (said.trim() && n + 1 < PROMPTS.length) speak(PROMPTS[n + 1]);
  };
  const idea = answers[2] || answers[3];

  return (
    <Overlay open onClose={onClose} title="I am stuck">
      <div className="flex flex-col gap-4 p-6">
        <p className="text-sm text-muted">It&apos;s okay to be stuck on “{step}”.</p>
        {n < PROMPTS.length ? (
          <>
            <div aria-hidden className="flex gap-1.5">{PROMPTS.map((p, i) => <span key={p} className={`h-2 flex-1 rounded-full ${i <= n ? "bg-action" : "bg-sunk"}`} />)}</div>
            <h2 className="display text-2xl">{PROMPTS[n]}</h2>
            <ListenButton text={PROMPTS[n]} className="self-start" />
            <MicButton key={n} onText={setText} />
            <form onSubmit={(e) => { e.preventDefault(); next(text); }} className="flex gap-2">
              <label htmlFor="stuck-in" className="sr-only">Your answer</label>
              <input id="stuck-in" value={text} onChange={(e) => setText(e.target.value)} placeholder="Or type it…" className="h-12 min-w-0 flex-1 rounded-full border-2 border-line bg-bg px-4" />
              <button type="submit" className="h-12 rounded-full bg-action px-5 font-bold text-action-ink">{text.trim() ? "Next" : "Skip"}</button>
            </form>
          </>
        ) : (
          <>
            <h2 className="display text-2xl">{idea ? "Try just this one thing." : "Let’s work it out together."}</h2>
            {idea && <p className="rounded-[16px] bg-ai-soft p-4 text-lg font-bold">👉 {idea}</p>}
            <button type="button" onClick={onClose} className="min-h-14 rounded-full bg-action text-lg font-bold text-action-ink">I&apos;ll try it</button>
            <Link href={coachHref} className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-ai bg-ai-soft font-bold">💬 Talk to the coach</Link>
          </>
        )}
      </div>
    </Overlay>
  );
}
