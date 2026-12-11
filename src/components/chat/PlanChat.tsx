"use client";
import { useRouter } from "next/navigation";
import { useRole } from "@/lib/role";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { callAI } from "@/lib/ai";
import { practiceReply, type PlanStep, type Turn } from "@/lib/planchat";
import { estimateMinutes, guessProject, newId, suggestPriority } from "@/lib/planner";
import { Button, cx } from "@/components/ui";
import { ListenButton, MicButton, hush, speak } from "@/components/ui/Voice";
import type { Confidence } from "@/types";

const KEY = "asap2:planchat";
type Saved = { chat: Turn[] };

const level = (n: number): Confidence => (n >= 75 ? "High" : n >= 50 ? "Medium" : "Low");

/** Say or type one thing. The AI asks what it needs to know, then lays out the steps. */
export function PlanChat() {
  const { dispatch, toast, openDump } = useApp();
  const [{ chat }, setData] = useState<Saved>({ chat: [] });
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { role } = useRole();
  const examples = role?.examples ?? ["I have an interview to prepare for", "I need to write an email", "I have a presentation"];
  const run = useRef(0); // ignores a reply that arrives after "Start over"

  const save = (next: Saved) => {
    setData(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const old = JSON.parse(localStorage.getItem(KEY) ?? "null") as Saved | null;
        if (old?.chat.length) setData(old);
      } catch {}
    }, 0);
    return () => { clearTimeout(id); hush(); };
  }, []);
  useEffect(() => {
    if (chat.length > 1 || thinking) end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [chat.length, thinking]);

  const send = async (said: string, byVoice = false) => {
    const v = said.trim();
    if (!v || thinking) return;
    const mine: Turn[] = [...chat, { me: true, text: v }];
    const ticket = ++run.current;
    save({ chat: mine });
    setText("");
    setThinking(true);
    let back: Turn;
    try {
      const history = mine
        .map((t) => `${t.me ? "Person" : "You"}: ${t.text}${t.steps ? `\nSteps you gave: ${t.steps.map((s) => s.text).join("; ")}` : ""}`)
        .join("\n").slice(-10000);
      const r = await callAI<{ message: string; options?: string[]; title?: string; steps?: PlanStep[]; sources?: Turn["sources"] }>("plan-chat", { history, last: v, role: role?.name ?? "" });
      back = { me: false, text: r.message, options: r.options?.slice(0, 4), title: r.title, steps: r.steps?.length ? r.steps : undefined, sources: r.sources };
    } catch {
      await new Promise((ok) => setTimeout(ok, 900));
      back = practiceReply(mine);
    }
    if (ticket !== run.current) return;
    save({ chat: [...mine, back] });
    setThinking(false);
    if (byVoice) speak(`${back.text} ${back.steps ? back.steps.map((s, i) => `Step ${i + 1}. ${s.text}`).join(". ") : ""}`);
  };

  const startOver = () => { run.current++; hush(); setThinking(false); setText(""); save({ chat: [] }); };

  const setSteps = (index: number, steps: PlanStep[]) => save({ chat: chat.map((t, i) => (i === index ? { ...t, steps } : t)) });
  const move = (index: number, steps: PlanStep[], from: number, by: -1 | 1) => {
    const next = [...steps];
    [next[from], next[from + by]] = [next[from + by], next[from]];
    setSteps(index, next);
  };

  const addTask = (turn: Turn) => {
    const steps = turn.steps ?? [];
    const raw = turn.title || chat.find((t) => t.me)?.text || "New task";
    const title = raw[0].toUpperCase() + raw.slice(1);
    const id = newId();
    dispatch({ type: "addTasks", tasks: [{
      id, title, project: guessProject(title), priority: suggestPriority(title).level, today: true, done: false,
      minutes: steps.length ? steps.reduce((a, s) => a + s.minutes, 0) : estimateMinutes(title),
      steps: steps.map((s) => ({ id: newId(), text: s.text, minutes: s.minutes, why: s.why, confidence: level(s.confidence), done: false })),
      basis: { by: turn.practice ? "rules" : "model", note: "These are AI suggested steps. They can be wrong." },
    }] });
    save({ chat: [] });
    toast("Saved. Start with the first step.");
    router.push(`/task?id=${id}`);
  };

  const lastPlan = chat.reduce((found, t, i) => (t.steps ? i : found), -1);
  const started = chat.length > 0;
  const reply = [...chat].reverse().find((t) => !t.me);
  const heard = reply
    ? `${reply.text} ${reply.steps?.map((s, n) => `Step ${n + 1}. ${s.text}`).join(". ") ?? reply.options?.join(", or ") ?? ""}`
    : `What do you need to get done? You can say, for example: ${examples.join(", or ")}.`;

  return (
    <div className="flex flex-col gap-4 rounded-[24px] border border-line bg-surface p-4 shadow-[var(--shadow-1)] sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 text-xl font-bold sm:text-2xl">
          <span aria-hidden className="grid size-12 place-items-center rounded-full bg-ai-soft text-2xl">🤖</span>
          What do you need to get done?
        </h2>
        {started && <Button size="sm" variant="ghost" onClick={startOver}>Start over</Button>}
      </div>

      {!started && (
        <div className="flex flex-wrap gap-2">
          {examples.map((s) => (
            <button key={s} type="button" onClick={() => void send(s)} className="min-h-11 rounded-full border-2 border-line px-4 text-[15px] font-semibold hover:bg-sunk">{s}</button>
          ))}
        </div>
      )}

      {started && (
        <div className="flex flex-col gap-3" aria-live="polite">
          {chat.map((t, i) => t.me ? (
            <p key={i} className="fade-enter max-w-[85%] self-end whitespace-pre-wrap rounded-[20px] rounded-br-none bg-action px-4 py-3 text-[17px] text-action-ink">{t.text}</p>
          ) : (
            <div key={i} className="fade-enter flex flex-col items-start gap-2">
              <p className="max-w-[90%] whitespace-pre-wrap rounded-[20px] rounded-bl-none bg-ai-soft px-4 py-3 text-[17px]">{t.text}</p>
              <ListenButton text={`${t.text} ${t.steps?.map((s, n) => `Step ${n + 1}. ${s.text}`).join(". ") ?? ""}`} />

              {t.steps && (
                <div className="mt-1 flex w-full flex-col gap-3">
                  <p className="rounded-[14px] border-2 border-warm bg-warm-soft px-4 py-3 text-[15px] font-semibold">
                    ⚠️ These are AI suggested steps. They can be wrong. Move them up or down to whatever feels best for you.
                  </p>
                  {t.practice && <p className="text-sm text-muted">The AI isn’t connected right now, so these are built-in steps.</p>}
                  <ol className="flex flex-col gap-2">
                    {t.steps.map((s, n) => (
                      <li key={`${s.text}-${n}`} className="flex items-start gap-3 rounded-[16px] border-2 border-line bg-surface p-3">
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-action text-base font-bold text-action-ink">{n + 1}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[17px] font-bold leading-snug">{s.text}</p>
                          <p className="tnum mt-1 text-sm text-muted">⏱️ {s.minutes} min</p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="h-2.5 w-14 shrink-0 overflow-hidden sm:w-24 rounded-full bg-sunk" aria-hidden>
                              <span className={cx("block h-full rounded-full", s.confidence >= 75 ? "bg-ai" : s.confidence >= 50 ? "bg-warm" : "bg-action")} style={{ width: `${s.confidence}%` }} />
                            </span>
                            <span className="tnum whitespace-nowrap text-sm font-semibold">{s.confidence}% confident</span>
                          </div>
                          {s.why && (
                            <details className="mt-1 text-sm">
                              <summary className="min-h-8 cursor-pointer py-1 font-semibold underline">Why this step?</summary>
                              <p className="text-muted">{s.why}</p>
                            </details>
                          )}
                        </div>
                        {i === lastPlan && (
                          <div className="flex shrink-0 flex-col gap-1">
                            <button type="button" aria-label={`Move “${s.text}” up`} disabled={n === 0} onClick={() => move(i, t.steps!, n, -1)} className="grid size-11 place-items-center rounded-[10px] border border-line text-lg hover:bg-sunk disabled:opacity-30">↑</button>
                            <button type="button" aria-label={`Move “${s.text}” down`} disabled={n === t.steps!.length - 1} onClick={() => move(i, t.steps!, n, 1)} className="grid size-11 place-items-center rounded-[10px] border border-line text-lg hover:bg-sunk disabled:opacity-30">↓</button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                  {!!t.sources?.length && (
                    <p className="text-sm text-muted">Looked up: {t.sources.map((x, n) => <a key={x.url} href={x.url} target="_blank" rel="noreferrer" className="underline">{n ? ", " : ""}{x.title}</a>)}</p>
                  )}
                  {i === lastPlan && (
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => addTask(t)} className="min-h-14 rounded-full bg-action px-7 text-lg font-bold text-action-ink">✅ Use these steps</button>
                      <button type="button" disabled={thinking} onClick={() => void send("Research this and tell me how to prepare. Update the steps.")} className="min-h-14 rounded-full border-2 border-ai bg-ai-soft px-5 font-bold">🔎 Research it for me</button>
                    </div>
                  )}
                </div>
              )}

              {i === chat.length - 1 && !t.steps && !!t.options?.length && (
                <div className="flex flex-wrap gap-2">
                  {t.options.map((o) => <button key={o} type="button" onClick={() => void send(o)} className="min-h-12 rounded-full border-2 border-action px-4 text-[15px] font-bold text-action hover:bg-action-soft">{o}</button>)}
                </div>
              )}
            </div>
          ))}
          {thinking && (
            <div role="status" className="fade-enter flex items-center gap-3 self-start rounded-[20px] bg-ai-soft px-4 py-3 font-semibold">
              <span aria-hidden className="size-6 animate-spin rounded-full border-[3px] border-ai border-t-transparent" />
              Thinking and breaking it down…
            </div>
          )}
          <div ref={end} />
        </div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); void send(text); }} className="flex gap-2">
        <label htmlFor="plan-chat-in" className="sr-only">{started ? "Your answer" : "What do you need to get done?"}</label>
        <input id="plan-chat-in" value={text} onChange={(e) => setText(e.target.value)} placeholder={started ? "Type your answer, or ask me anything" : "Type it here…"}
          className="h-14 min-w-0 flex-1 rounded-full border-2 border-line bg-bg px-5 text-[17px]" />
        <button type="submit" disabled={!text.trim() || thinking} className="h-14 rounded-full bg-action px-6 text-base font-bold text-action-ink disabled:opacity-40">Send</button>
      </form>
      <MicButton onText={setText} onDone={(t) => void send(t, true)} extra={<ListenButton className="min-h-14" text={heard} />} />
      {!started && <button type="button" onClick={() => openDump()} className="min-h-11 self-center text-sm font-semibold text-muted underline">Got lots on your mind? Brain Dump</button>}
    </div>
  );
}
