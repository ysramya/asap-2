"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useApp } from "@/lib/store";
import { aiConfigured, callAI } from "@/lib/ai";
import { aboutYou } from "@/lib/profile";
import { draftDoc, opening, reply } from "@/lib/coach";
import { Button, EmptyState, cx } from "@/components/ui";
import { Pomodoro } from "@/components/tasks/Pomodoro";
import { ListenButton, MicButton, hush, speak } from "@/components/ui/Voice";
import { picture } from "@/lib/visual";

type Msg = { me: boolean; text: string };
type Saved = { chat: Msg[]; doc: string };

/** Back-and-forth help with one action, then a document, then a timer to work on it. */
function Coach({ title, step, action }: { title: string; step: string; action: string }) {
  const key = `asap2:coach:${title}:${action}`;
  const { state } = useApp();
  const [{ chat, doc }, setData] = useState<Saved>({ chat: [], doc: "" });
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"talk" | "doc" | "work">("talk");
  const [offline, setOffline] = useState(false);
  const started = useRef(false);
  const [earlier, setEarlier] = useState(false);

  const save = (next: Saved) => {
    setData(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
  };
  const history = (c: Msg[]) => c.map((m) => `${m.me ? "Them" : "Coach"}: ${m.text}`).join("\n").slice(-10000);
  const ask = async (c: Msg[]) => {
    try {
      if (!aiConfigured()) throw new Error("off");
      const r = await callAI<{ text: string }>("coach", { title, step, action, profile: aboutYou(state.tasks, state.settings), history: history(c) });
      setOffline(false);
      return r.text;
    } catch {
      setOffline(true);
      const n = c.filter((m) => m.me).length;
      return n ? reply(n) : opening(action);
    }
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        const old = JSON.parse(localStorage.getItem(key) ?? "null") as Saved | null;
        if (old?.chat.length) {
          setData(old);
          setOffline(!aiConfigured());
          return;
        }
      } catch {}
      setBusy(true);
      save({ chat: [{ me: false, text: await ask([]) }], doc: "" });
      setBusy(false);
    })();
  });
  useEffect(() => () => hush(), []);

  const send = async (said: string, byVoice = false) => {
    const v = said.trim();
    if (!v || busy) return;
    const mine = [...chat, { me: true, text: v }];
    save({ chat: mine, doc });
    setText("");
    setBusy(true);
    const back = await ask(mine);
    save({ chat: [...mine, { me: false, text: back }], doc });
    if (byVoice) speak(back); // talk to it and it talks back
    setBusy(false);
  };
  const answers = chat.filter((m) => m.me).map((m) => m.text);
  const makeDoc = async () => {
    setBusy(true);
    let out: string;
    try {
      if (!aiConfigured()) throw new Error("off");
      out = (await callAI<{ text: string }>("coach-doc", { title, step, action, history: history(chat) })).text;
    } catch {
      out = draftDoc(title, action, answers);
    }
    save({ chat, doc: out });
    setBusy(false);
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([doc], { type: "text/markdown" }));
    a.download = "my-document.md";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const latest = [...chat].reverse().find((m) => !m.me)?.text ?? "";
  const mine = answers.at(-1);
  const show = (t: typeof tab) => { hush(); setTab(t); };

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3">
        <Link href="/" className="text-sm font-semibold text-muted hover:text-ink">← Back</Link>
        <div className="flex items-center gap-3">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-action-soft text-4xl" aria-hidden>{picture(action)}</span>
          <h1 className="display text-2xl leading-tight sm:text-3xl">{action}</h1>
        </div>
        <div role="tablist" aria-label="Choose what to do" className="grid grid-cols-3 gap-2">
          {([["talk", "💬", "Talk"], ["doc", "📄", "Document"], ["work", "⏱️", "Timer"]] as const).map(([id, icon, name]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => show(id)}
              className={cx("flex min-h-14 items-center justify-center gap-2 rounded-full border-2 text-[15px] font-bold", tab === id ? "border-action bg-action text-action-ink" : "border-line bg-surface hover:bg-sunk")}>
              <span aria-hidden className="text-xl">{icon}</span>{name}
            </button>
          ))}
        </div>
      </header>

      <section aria-label="Conversation" hidden={tab !== "talk"} className="flex flex-col [&[hidden]]:hidden items-center gap-4 rounded-[24px] border border-line bg-surface p-5">
        <div className="flex w-full items-start gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ai-soft text-2xl" aria-hidden>🤖</span>
          <p aria-live="polite" className="min-w-0 flex-1 whitespace-pre-wrap rounded-[20px] rounded-tl-none bg-ai-soft px-5 py-4 text-lg leading-relaxed">{busy ? "🤔 Thinking…" : latest}</p>
        </div>
        <ListenButton key={latest} text={latest} />
        {mine && <p className="max-w-[85%] self-end rounded-[20px] rounded-tr-none bg-action-soft px-4 py-2 text-[15px]">{mine}</p>}

        <MicButton onText={setText} onDone={(t) => void send(t, true)} />
        <form onSubmit={(e) => { e.preventDefault(); void send(text); }} className="flex w-full gap-2">
          <label htmlFor="coach-in" className="sr-only">Your answer</label>
          <input id="coach-in" value={text} onChange={(e) => setText(e.target.value)} placeholder="…or type" className="h-12 min-w-0 flex-1 rounded-full border border-line bg-bg px-4" />
          <Button type="submit" variant="primary" disabled={!text.trim() || busy}>Send</Button>
        </form>
        {chat.length > 2 && (
          <button type="button" aria-expanded={earlier} onClick={() => setEarlier(!earlier)} className="min-h-11 text-sm font-semibold underline">{earlier ? "Hide chat" : "See whole chat"}</button>
        )}
        {earlier && (
          <div className="flex w-full flex-col gap-2">
            {chat.map((m, i) => <p key={i} className={cx("max-w-[85%] whitespace-pre-wrap rounded-[14px] px-3 py-2 text-sm", m.me ? "self-end bg-action-soft" : "self-start bg-ai-soft")}>{m.text}</p>)}
          </div>
        )}
        {offline && <p className="text-xs text-muted">AI is off. These are practice questions.</p>}
      </section>

      {tab === "doc" && (
        <section aria-label="Your document" className="flex flex-col items-center gap-4 rounded-[24px] border border-line bg-surface p-5 text-center">
          {!doc ? (
            <>
              <span aria-hidden className="text-6xl">📄</span>
              <p className="text-lg font-bold">{answers.length ? "I’ll put your answers into a document." : "First, answer one question."}</p>
              <button type="button" disabled={busy} onClick={() => (answers.length ? void makeDoc() : show("talk"))} className="min-h-14 rounded-full bg-action px-7 text-lg font-bold text-action-ink disabled:opacity-50">
                {busy ? "Writing…" : answers.length ? "✨ Make my document" : "💬 Go to Talk"}
              </button>
            </>
          ) : (
            <>
              <label htmlFor="coach-doc" className="sr-only">Your document</label>
              <textarea id="coach-doc" value={doc} onChange={(e) => save({ chat, doc: e.target.value })} rows={14} className="w-full rounded-[12px] border border-line bg-bg p-3 text-left text-[15px]" />
              <div className="flex flex-wrap justify-center gap-2">
                <ListenButton key={doc} text={doc} />
                <Button onClick={() => void navigator.clipboard.writeText(doc)}>📋 Copy</Button>
                <Button onClick={download}>⬇️ Download</Button>
                <Button disabled={busy || !answers.length} onClick={() => void makeDoc()}>{busy ? "Writing…" : "🔄 Remake"}</Button>
              </div>
            </>
          )}
        </section>
      )}

      {/* stays mounted so the timer keeps running while you use the other tabs */}
      <section aria-label="Pomodoro timer" hidden={tab !== "work"} className="rounded-[24px] border border-line bg-surface p-5"><Pomodoro /></section>
    </div>
  );
}

function Guide() {
  const params = useSearchParams();
  const { state } = useApp();
  const task = state.tasks.find((t) => t.id === params.get("id"));
  const step = task?.steps.find((s) => s.id === params.get("step"));
  const action = params.get("action") ?? step?.text;
  if (!task || !action) return <EmptyState title="Nothing to show yet" body="Open a task from My Day and choose “Show me how it’s done”." action={<Link href="/" className="font-semibold underline">Back to My Day</Link>} />;
  return <Coach key={`${task.id}:${action}`} title={task.title} step={step?.text ?? ""} action={action} />;
}

export default function GuidePage() {
  return <Suspense fallback={null}><Guide /></Suspense>;
}
