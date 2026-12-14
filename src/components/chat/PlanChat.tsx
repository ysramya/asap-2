"use client";
import { useRole } from "@/lib/role";
import { aboutYou } from "@/lib/profile";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { callAI } from "@/lib/ai";
import { practiceReply, type PlanStep, type Turn } from "@/lib/planchat";
import { estimateMinutes, guessProject, newId, suggestPriority } from "@/lib/planner";
import { ListenButton, MicButton, hush, speak } from "@/components/ui/Voice";
import type { Confidence } from "@/types";

const KEY = "asap2:planchat";
type Saved = { chat: Turn[] };

const level = (n: number): Confidence => (n >= 75 ? "High" : n >= 50 ? "Medium" : "Low");

/** Say or type one thing. The AI asks what it needs to know, then lays out the steps. */
export function PlanChat({ onTalking, onSaved }: { onTalking: (yes: boolean) => void; onSaved: (id: string) => void }) {
  const { state, dispatch } = useApp();
  const [{ chat }, setData] = useState<Saved>({ chat: [] });
  const [text, setText] = useState("");
  const [thinking, setThinking] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const { role } = useRole();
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

  useEffect(() => { onTalking(chat.length > 0); }, [chat.length, onTalking]);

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
      const r = await callAI<{ message: string; options?: string[]; title?: string; steps?: PlanStep[]; sources?: Turn["sources"] }>("plan-chat", { history, last: v, profile: aboutYou(state.tasks, state.settings), role: role?.name ?? "" });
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
    dispatch({ type: "active", id });
    onSaved(id);
  };

  const lastPlan = chat.reduce((found, t, i) => (t.steps ? i : found), -1);
  const started = chat.length > 0;
  const reply = [...chat].reverse().find((t) => !t.me);
  const heard = reply
    ? `${reply.text} ${reply.steps?.map((s, n) => `Step ${n + 1}. ${s.text}`).join(". ") ?? reply.options?.join(", or ") ?? ""}`
    : "";

  return (
    <section aria-label="Talk to ASAP" className={started ? "flex flex-col gap-4" : "flex flex-col gap-3 rounded-[24px] bg-action-soft p-5"}>
      {started ? (
        <button type="button" onClick={startOver} className="min-h-11 self-start font-semibold text-muted underline">← Start over</button>
      ) : (
        <h2 className="display text-center text-2xl leading-tight">Need help planning something?</h2>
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
                    ⚠️ AI suggested steps. They can be wrong.
                  </p>
                  {t.practice && <p className="text-sm text-muted">The AI isn’t connected right now, so these are built-in steps.</p>}
                  <ol className="flex flex-col gap-2">
                    {t.steps.map((s, n) => (
                      <li key={`${s.text}-${n}`} className="flex items-start gap-3 rounded-[16px] border-2 border-line bg-surface p-3">
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-action text-base font-bold text-action-ink">{n + 1}</span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[17px] font-bold leading-snug">{s.text}</p>
                          <p className="tnum mt-1 text-sm text-muted">⏱️ {s.minutes} min</p>
                          <details className="mt-1 text-sm">
                            <summary className="min-h-8 cursor-pointer py-1 font-semibold underline">Why this step?</summary>
                            {s.why && <p className="text-muted">{s.why}</p>}
                            <p className="tnum mt-1 font-semibold">{s.confidence}% confident</p>
                          </details>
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
                      <button type="button" onClick={() => addTask(t)} className="min-h-10 rounded-full bg-action px-5 text-sm font-bold text-action-ink">Start step 1</button>
                      <button type="button" disabled={thinking} onClick={() => void send("Research this and tell me how to prepare. Update the steps.")} className="min-h-10 rounded-full border-2 border-ai bg-ai-soft px-4 text-sm font-bold">Research it more</button>
                    </div>
                  )}
                </div>
              )}

              {i === chat.length - 1 && !t.steps && !!t.options?.length && (
                <div className="flex flex-wrap gap-2">
                  {t.options.map((o) => <button key={o} type="button" onClick={() => void send(o)} className="min-h-10 rounded-full border border-action px-3 text-sm font-bold text-action hover:bg-action-soft">{o}</button>)}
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
        <input id="plan-chat-in" value={text} onChange={(e) => setText(e.target.value)} placeholder={started ? "Type your answer…" : "Ask away…"}
          className="h-11 min-w-0 flex-1 rounded-full border border-line bg-surface px-4 text-base" />
        <button type="submit" disabled={!text.trim() || thinking} className="h-11 rounded-full bg-action px-4 text-sm font-bold text-action-ink disabled:opacity-40">Send</button>
      </form>
      <MicButton onText={setText} onDone={(t) => void send(t, true)} extra={heard ? <ListenButton text={heard} /> : undefined} />
    </section>
  );
}
