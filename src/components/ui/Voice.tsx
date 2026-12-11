"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cx } from "@/components/ui";

type Recognition = {
  lang: string; interimResults: boolean; continuous: boolean;
  start: () => void; stop: () => void; abort: () => void;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void; onerror: (e: { error: string }) => void;
};
const recognitionClass = () => {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};
const never = () => () => {};

/** Text to voice, using the voice built into the device. */
export function speak(text: string, onEnd?: () => void) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\p{Extended_Pictographic}|[#*_]/gu, ""));
  u.lang = navigator.language;
  u.rate = 0.95;
  if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
  window.speechSynthesis.speak(u);
}
export const hush = () => { if (typeof window !== "undefined") window.speechSynthesis?.cancel(); };

export function ListenButton({ text, label = "Hear it", className }: { text: string; label?: string; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => () => hush(), []);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Stop" : label} title={on ? "Stop" : label} onClick={() => { if (on) { hush(); setOn(false); } else { setOn(true); speak(text, () => setOn(false)); } }}
      className={cx("inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-line bg-surface px-3 hover:bg-sunk", className)}>
      <span aria-hidden className="text-base">{on ? "⏹️" : "🔊"}</span>
    </button>
  );
}

/** Voice to text. `onText` receives everything heard so far while the person is talking. */
export function MicButton({ onText, onDone, className, extra }: { onText: (t: string) => void; onDone?: (t: string) => void; className?: string; extra?: React.ReactNode }) {
  const supported = useSyncExternalStore(never, () => !!recognitionClass(), () => false);
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState("");
  const [words, setWords] = useState("");
  const rec = useRef<Recognition | null>(null);
  const heard = useRef("");
  useEffect(() => () => rec.current?.abort(), []);

  const toggle = () => {
    if (listening) { rec.current?.stop(); return; }
    const C = recognitionClass();
    if (!C) return;
    hush();
    const r = new C();
    r.lang = navigator.language;
    r.interimResults = true;
    r.continuous = false;
    heard.current = "";
    setWords("");
    r.onresult = (e) => { heard.current = Array.from(e.results).map((x) => x[0].transcript).join(" "); setWords(heard.current); onText(heard.current); };
    r.onend = () => { setListening(false); if (heard.current) onDone?.(heard.current); };
    r.onerror = (e) => { setListening(false); setProblem(
      e.error === "not-allowed" || e.error === "service-not-allowed" ? "The microphone is blocked here. Open this page in Chrome or Safari and press Allow."
      : e.error === "network" ? "Voice typing doesn’t work in this window. Open this page in Chrome or Safari."
      : "I didn’t hear anything. Tap and try again."); };
    rec.current = r;
    setProblem("");
    r.start();
    setListening(true);
  };

  if (!supported) return <p className="text-sm text-muted">Voice typing isn’t available in this browser. Try Chrome or Safari.</p>;
  return (
    <div className={cx("flex w-full flex-col items-center gap-2", className)}>
      <div className="flex flex-wrap items-center justify-center gap-2">
      <button type="button" aria-pressed={listening} onClick={toggle}
        className={cx("inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-action px-4 text-sm font-bold transition-transform active:scale-95", listening ? "bg-action text-action-ink" : "bg-surface text-action hover:bg-action-soft")}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor" />
          <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
        </svg>
        {listening ? "Stop" : "Tap and speak"}
        {listening && (
          <span className="flex h-6 items-center gap-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className="mic-bar h-full w-1 rounded-full bg-current" style={{ animationDelay: `${i * 0.12}s` }} />)}
          </span>
        )}
      </button>
      {extra}
      </div>
      <div aria-live="polite" className="w-full text-center">
        {listening && <p className="rounded-[14px] bg-action-soft px-4 py-3 text-lg font-semibold">{words || "I’m listening. Say it now…"}</p>}
        {!listening && words && !problem && <p className="text-[15px] font-bold">✅ Got it. You can change the words if you like.</p>}
      </div>
      {problem && <p role="alert" className="rounded-[14px] border-2 border-action bg-surface px-4 py-3 text-center text-[15px] font-semibold">🚫 {problem}</p>}
    </div>
  );
}
