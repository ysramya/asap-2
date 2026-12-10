import type { CSSProperties, ReactNode } from "react";

/**
 * A botanical wildflower meadow on warm paper: fine stems, narrow leaves and
 * translucent, hand-painted blooms, with plenty of open space above.
 */
type R = () => number;
const f = (v: number) => Math.round(v * 10) / 10;
const between = (r: R, a: number, b: number) => a + (b - a) * r();
function seeded(seed: number): R {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const sway = (a: number, t: number, d = 0) => ({ "--a": f(a), "--ta": `${f(t)}s`, "--da": `${f(-d)}s`, "--tb": `${f(t * 1.7)}s`, "--db": `${f(-d * 2)}s` }) as CSSProperties;

export const GREENS = ["#6f8a4e", "#8aa05f", "#55734a", "#9aab7c", "#7d9468"];

/** Slender painted leaf with a fine midrib. */
export function Blade({ x, y, a, len, w, fill }: { x: number; y: number; a: number; len: number; w: number; fill: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)})`}>
      <path d={`M0 0C${f(w)} ${f(-len * 0.25)} ${f(w * 1.1)} ${f(-len * 0.65)} ${f(w * 0.25)} ${f(-len)}C${f(-w * 0.6)} ${f(-len * 0.65)} ${f(-w * 0.8)} ${f(-len * 0.25)} 0 0Z`} fill={fill} opacity=".88" />
      <path d={`M0 0Q${f(w * 0.25)} ${f(-len * 0.5)} ${f(w * 0.2)} ${f(-len * 0.88)}`} stroke="#44603a" strokeWidth=".7" fill="none" opacity=".6" />
    </g>
  );
}

export const Stem = ({ h, bend, c = "#647f48", w = 1.7 }: { h: number; bend: number; c?: string; w?: number }) => (
  <path d={`M0 0C${f(bend * 0.1)} ${f(-h * 0.4)} ${f(bend * 0.5)} ${f(-h * 0.7)} ${f(bend)} ${f(-h)}`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" />
);

export function Daisy({ s, petal, vein, eye = "#e9a52c" }: { s: number; petal: string; vein: string; eye?: string }) {
  return (
    <g transform="scale(1 .86)">
      {Array.from({ length: 15 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 24 + (i % 3) * 3})`}>
          <ellipse cy={f(-s * 0.6)} rx={f(s * 0.17)} ry={f(s * (0.46 + (i % 4) * 0.025))} fill={petal} opacity=".93" />
          <path d={`M0 ${f(-s * 0.28)}V${f(-s * 0.84)}`} stroke={vein} strokeWidth=".6" opacity=".7" />
        </g>
      ))}
      <circle r={f(s * 0.27)} fill={eye} />
      <circle cx={f(s * 0.05)} cy={f(s * 0.06)} r={f(s * 0.17)} fill="#c8751f" opacity=".6" />
      {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={f(Math.cos(i * 1.26) * s * 0.15)} cy={f(Math.sin(i * 1.26) * s * 0.15)} r={f(s * 0.035)} fill="#ffe08a" />)}
    </g>
  );
}

export function Poppy({ s, c = ["#e2432f", "#c92f28", "#f26a4a"] }: { s: number; c?: string[] }) {
  return (
    <g>
      <path d={`M0 ${f(s * 0.45)}C${f(-s * 1.15)} ${f(s * 0.35)} ${f(-s * 1.25)} ${f(-s * 0.55)} ${f(-s * 0.55)} ${f(-s * 0.6)}C${f(-s * 0.3)} ${f(-s * 0.95)} ${f(s * 0.35)} ${f(-s * 0.9)} ${f(s * 0.5)} ${f(-s * 0.58)}C${f(s * 1.25)} ${f(-s * 0.55)} ${f(s * 1.1)} ${f(s * 0.35)} 0 ${f(s * 0.45)}Z`} fill={c[0]} opacity=".94" />
      <path d={`M0 ${f(s * 0.45)}C${f(-s * 0.9)} ${f(s * 0.45)} ${f(-s * 1.05)} ${f(-s * 0.05)} ${f(-s * 0.9)} ${f(-s * 0.15)}C${f(-s * 0.4)} ${f(-s * 0.25)} ${f(-s * 0.15)} 0 0 ${f(s * 0.45)}Z`} fill={c[1]} opacity=".85" />
      <path d={`M0 ${f(s * 0.45)}C${f(-s * 0.35)} ${f(-s * 0.15)} ${f(s * 0.1)} ${f(-s * 0.55)} ${f(s * 0.5)} ${f(-s * 0.45)}C${f(s * 0.95)} ${f(-s * 0.25)} ${f(s * 0.65)} ${f(s * 0.35)} 0 ${f(s * 0.45)}Z`} fill={c[2]} opacity=".75" />
      {[-0.5, -0.2, 0.15, 0.5].map((k) => <path key={k} d={`M0 ${f(s * 0.2)}Q${f(k * s * 0.7)} ${f(-s * 0.2)} ${f(k * s)} ${f(-s * 0.45)}`} stroke={c[1]} strokeWidth=".8" fill="none" opacity=".8" />)}
      <ellipse cy={f(-s * 0.02)} rx={f(s * 0.26)} ry={f(s * 0.17)} fill="#2b2230" />
      {[-0.28, -0.1, 0.1, 0.28].map((k) => <circle key={k} cx={f(k * s)} cy={f(-s * 0.2 + Math.abs(k) * s * 0.4)} r={f(s * 0.05)} fill="#2b2230" />)}
    </g>
  );
}

function Thistle({ s, c }: { s: number; c: string }) {
  return (
    <g>
      {Array.from({ length: 21 }, (_, i) => {
        const a = ((i - 10) / 10) * 1.9, l = s * (0.85 + (i % 3) * 0.14);
        return <path key={i} d={`M0 0L${f(Math.sin(a) * l)} ${f(-Math.cos(a) * l)}`} stroke={i % 2 ? c : "#8a6bb8"} strokeWidth="1.5" strokeLinecap="round" />;
      })}
      <ellipse cy={f(s * 0.25)} rx={f(s * 0.34)} ry={f(s * 0.4)} fill="#64804c" />
    </g>
  );
}

type Species = "poppy" | "pink" | "daisy" | "blush" | "cornflower" | "gold" | "thistle" | "sprig" | "bells" | "blossom" | "silver" | "bud" | "grass";

/** One whole plant drawn from its root at (0,0). */
export function Specimen({ kind, h, r }: { kind: Species; h: number; r: R }) {
  const bend = between(r, -16, 16);
  const g = (i: number) => GREENS[(i + Math.floor(h)) % GREENS.length];
  const leaves = Array.from({ length: 4 }, (_, i) => {
    const t = 0.08 + i * 0.13;
    return <Blade key={`l${i}`} x={bend * t * 0.4} y={-h * t} a={(i % 2 ? 1 : -1) * between(r, 24, 52)} len={between(r, h * 0.18, h * 0.38)} w={between(r, 3, 5.5)} fill={g(i)} />;
  });
  if (kind === "grass")
    return (
      <>
        {Array.from({ length: 6 }, (_, i) => <Blade key={i} x={(i - 2.5) * 3} y={0} a={(i - 2.5) * 11 + between(r, -6, 6)} len={between(r, h * 0.45, h)} w={between(r, 1.8, 3.6)} fill={g(i)} />)}
      </>
    );
  if (kind === "silver")
    return (
      <>
        <Stem h={h} bend={bend} c="#8a9a8c" />
        {Array.from({ length: 11 }, (_, i) => {
          const t = 0.22 + i * 0.072;
          return <Blade key={i} x={bend * t * t} y={-h * t} a={(i % 2 ? 1 : -1) * between(r, 40, 64)} len={26 - i} w={4.5} fill={i % 3 ? "#9db0a2" : "#7f978a"} />;
        })}
      </>
    );
  if (kind === "sprig" || kind === "bells" || kind === "blossom") {
    const c = kind === "sprig" ? ["#f2c230", "#e8a51c"] : kind === "bells" ? ["#7d97d6", "#5f78c0"] : ["#f2a7b5", "#e47f95"];
    return (
      <>
        <Stem h={h} bend={bend} />
        {leaves}
        {Array.from({ length: 7 }, (_, i) => {
          const t = 0.5 + i * 0.075, side = i % 2 ? 1 : -1, x = bend * t * t, y = -h * t, ex = x + side * between(r, 7, 18), ey = y - between(r, 6, 15);
          return (
            <g key={i}>
              <path d={`M${f(x)} ${f(y)}Q${f(ex)} ${f(y - 3)} ${f(ex)} ${f(ey)}`} stroke="#647f48" strokeWidth="1" fill="none" />
              {[0, 1, 2, 3, 4].map((p) => <circle key={p} cx={f(ex + Math.cos(p * 1.26) * 3.4)} cy={f(ey + Math.sin(p * 1.26) * 3.4)} r="2.7" fill={c[p % 2]} opacity=".92" />)}
              <circle cx={f(ex)} cy={f(ey)} r="1.7" fill={kind === "sprig" ? "#b9770f" : "#fbe08a"} />
            </g>
          );
        })}
      </>
    );
  }
  const head: Record<string, ReactNode> = {
    poppy: <Poppy s={19} />,
    pink: <Poppy s={18} c={["#ec6f8e", "#d64f74", "#f7a0b4"]} />,
    daisy: <Daisy s={17} petal="#fffdf6" vein="#c9c2b0" />,
    blush: <Daisy s={16} petal="#f6bfcb" vein="#d9768e" />,
    cornflower: <Daisy s={15} petal="#6f93d8" vein="#3f5fa8" />,
    gold: <Daisy s={16} petal="#f6c02e" vein="#cf8a12" eye="#c8751f" />,
    thistle: <Thistle s={12} c="#5b4b9c" />,
    bud: <g><path d="M0 4C-7 0 -5 -11 0 -14C5 -11 7 0 0 4Z" fill="#a83a48" /><path d="M0 5C-7 1 -5 -4 -4 -5L0 -1L4 -5C5 -4 7 1 0 5Z" fill="#647f48" /></g>,
  };
  return (
    <>
      <Stem h={h} bend={bend} />
      {leaves}
      <g transform={`translate(${f(bend * 0.45)} ${f(-h * 0.42)})`}>
        <path d={`M0 0Q${f(bend)} ${f(-h * 0.16)} ${f(bend * 1.1)} ${f(-h * 0.3)}`} stroke="#647f48" strokeWidth="1.1" fill="none" />
        <ellipse cx={f(bend * 1.1)} cy={f(-h * 0.3)} rx="3" ry="5" fill="#8aa05f" />
      </g>
      <g transform={`translate(${f(bend)} ${f(-h)}) rotate(${f(bend * 0.8)})`}>{head[kind]}</g>
    </>
  );
}

const FLOWERS: Species[] = ["daisy", "cornflower", "sprig", "poppy", "blush", "bells", "gold", "thistle", "blossom", "daisy", "pink", "bud", "silver"];

/** A band of mixed plants. `height` receives x so the band can dip in the middle. */
function band(seed: number, count: number, y: number, jitter: number, height: (x: number, r: R) => number, scale = 1): ReactNode[] {
  const r = seeded(seed), out: ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const x = ((i + between(r, 0.1, 0.9)) / count) * 1240 - 20;
    const kind = i % 3 === 2 ? "grass" : FLOWERS[Math.floor(r() * FLOWERS.length)];
    const h = height(x, r);
    out.push(
      <g key={i} transform={`translate(${f(x)} ${f(y + between(r, -jitter, jitter))}) scale(${scale})`}>
        <g className="w" style={sway(between(r, 1, 2.2), between(r, 5.5, 8.5), (x / 1200) * 6)}>
          <Specimen kind={kind} h={h} r={r} />
        </g>
      </g>,
    );
  }
  return out;
}

const wash = (d: string, fill: string, o: number) => <path d={d} fill={fill} opacity={o} />;

export function scenery(): ReactNode {
  return (
    <g>
      {[[240, 150, 150, 26], [690, 100, 120, 20], [1010, 200, 170, 24]].map(([x, y, rx, ry], i) => (
        <g key={x} className="cloud" style={{ "--cd": `${75 + i * 17}s` } as CSSProperties}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="var(--g-cloud)" opacity=".45" />
          <ellipse cx={x + rx * 0.35} cy={y - ry * 0.6} rx={rx * 0.5} ry={ry} fill="var(--g-cloud)" opacity=".4" />
        </g>
      ))}
      {/* loose watercolour washes for distance and ground */}
      {wash("M-20 392C150 340 290 392 440 372C600 340 760 398 920 362C1050 336 1150 366 1220 352V660H-20Z", "#b9c7a8", 0.32)}
      {wash("M-20 430C200 396 380 438 600 418C820 398 1020 436 1220 408V660H-20Z", "#a9bd8c", 0.4)}
      {/* far meadow, faded into the paper */}
      <g opacity=".45">{band(11, 46, 446, 8, (_, r) => between(r, 36, 80), 0.75)}</g>
      {wash("M-20 462C220 440 460 478 700 458C920 440 1080 466 1220 450V660H-20Z", "#c3cf9f", 0.62)}
      {wash("M-20 560C260 524 520 586 800 552C1000 530 1120 556 1220 540V660H-20Z", "#a8bb80", 0.45)}
      {/* middle planting, open in the centre so your yard shows */}
      <g opacity=".85">{band(23, 34, 474, 9, (x, r) => between(r, 34, 70) + (Math.abs(x - 600) > 380 ? 44 : 0), 1.18)}</g>
    </g>
  );
}

export function foreground(): ReactNode {
  const edge = (x: number, r: R) => (x < 300 || x > 940 ? between(r, 90, 190) : between(r, 24, 56));
  return (
    <g style={{ pointerEvents: "none" }}>
      {band(41, 30, 654, 8, edge, 1.35)}
      {band(57, 28, 670, 6, (x, r) => edge(x, r) * 0.55, 1.2)}
    </g>
  );
}
