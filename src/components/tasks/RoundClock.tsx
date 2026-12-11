/** A clock face split into four quarter-hours. The coloured slice is the minutes on the timer. */
const R = 100;
const point = (frac: number, r: number) => {
  const a = frac * Math.PI * 2 - Math.PI / 2;
  return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
};
const slice = (from: number, to: number, r: number) => `M0 0L${point(from, r)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to, r)}Z`;
const QUARTERS = ["#4a5230", "#414929", "#4a5230", "#414929"];

export function RoundClock({ seconds, label, time, rest }: { seconds: number; label: string; time: string; rest: boolean }) {
  const frac = Math.max(0, Math.min(1, seconds / 3600));
  const color = rest ? "#6fa77c" : "#e07a50";
  return (
    <div role="timer" aria-label={`${label}: ${time}`} className="flex w-full flex-col items-center gap-3">
      <svg viewBox="-130 -130 260 260" className="w-full max-w-[320px]" aria-hidden>
        <circle r={R + 6} fill="#f7eddb" />
        {QUARTERS.map((c, q) => <path key={q} d={slice(q / 4, (q + 1) / 4, R)} fill={c} />)}
        {frac >= 0.999 ? <circle r={R} fill={color} /> : frac > 0 && <path d={slice(0, frac, R)} fill={color} />}
        {Array.from({ length: 60 }, (_, i) => <path key={i} d={`M${point(i / 60, R - (i % 5 ? 5 : 11))}L${point(i / 60, R)}`} stroke="#f7eddb" strokeWidth={i % 5 ? 1 : 2.5} />)}
        <path d={`M0 ${-R}V${R}M${-R} 0H${R}`} stroke="#f7eddb" strokeWidth="2.5" />
        <path d={`M0 0L${point(frac, R - 16)}`} stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <circle r="9" fill="#fff" />
        {[60, 15, 30, 45].map((m, q) => { const [x, y] = point(q / 4, R + 19).split(" ").map(Number); return <text key={q} x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill="#f7eddb">{m}</text>; })}
      </svg>
      <span className="tnum text-5xl font-bold tracking-tight">{time}</span>
    </div>
  );
}
