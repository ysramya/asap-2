/** A ring split into four quarter-hours. The coloured part is the time left on the timer. */
const R = 100;
const C = 2 * Math.PI * R;

export function RoundClock({ seconds, label, time, rest }: { seconds: number; label: string; time: string; rest: boolean }) {
  const frac = Math.max(0, Math.min(1, seconds / 3600));
  return (
    <div role="timer" aria-label={`${label}: ${time}`} className="relative mx-auto grid aspect-square w-full max-w-[220px] place-items-center">
      <svg viewBox="-115 -115 230 230" className="absolute inset-0 size-full -rotate-90" aria-hidden>
        <circle r={R} fill="none" stroke="currentColor" strokeOpacity="0.14" strokeWidth="16" />
        <circle r={R} fill="none" stroke={rest ? "#6fa77c" : "#e07a50"} strokeWidth="16" strokeDasharray={`${frac * C} ${C}`} />
        {/* quarter marks */}
        {[0, 90, 180, 270].map((a) => <path key={a} d={`M${R - 9} 0H${R + 9}`} transform={`rotate(${a})`} stroke="currentColor" strokeOpacity="0.45" strokeWidth="2.5" />)}
      </svg>
      <span className="tnum text-5xl font-bold tracking-tight">{time}</span>
    </div>
  );
}
