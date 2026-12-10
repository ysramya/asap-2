import type { CSSProperties, ReactNode } from "react";
import { sway } from "./Storybook";

/**
 * A lantern-lit hideaway in a hand-painted animation-film manner: billowing
 * clouds, two old trees leaning in over the yard, a wooden cabin porch, an
 * armchair and low table on a woven rug, and bunting strung with bulbs.
 */
type R = () => number;
const f = (v: number) => Math.round(v * 10) / 10;
const delay = (s: number) => ({ animationDelay: `${-s}s` }) as CSSProperties;
function seeded(seed: number): R {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Tones = [deep: string, body: string, light: string, sun: string];
const OAK: Tones = ["#16433a", "#27663f", "#4c9145", "#93bf52"];
const FAR: Tones = ["#173f48", "#1f5352", "#2e6b5a", "#4a8763"];
const BUSH: Tones = ["#1c5240", "#33774a", "#5ba24e", "#a6cd5c"];

/** Many small leaf strokes inside an ellipse, merged into one path per colour. */
function dabs(r: R, x: number, y: number, rx: number, ry: number, n: number, size: number) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, k = Math.sqrt(r());
    const px = x + Math.cos(a) * rx * k, py = y + Math.sin(a) * ry * k, s = size * (0.65 + r() * 0.7), tilt = (r() - 0.5) * s;
    d += `M${f(px - s)} ${f(py + tilt)}Q${f(px)} ${f(py - s * 0.85)} ${f(px + s)} ${f(py - tilt)}Q${f(px)} ${f(py + s * 0.45)} ${f(px - s)} ${f(py + tilt)}Z`;
  }
  return d;
}

/** One painted leaf mass: shadow, body, then light gathering on the upper left. */
function Mass({ x, y, rx, ry, t, seed }: { x: number; y: number; rx: number; ry: number; t: Tones; seed: number }) {
  const r = seeded(seed), n = Math.round((rx * ry) / 90), s = Math.max(5, Math.min(10, rx * 0.11));
  return (
    <g>
      <ellipse cx={x} cy={y + ry * 0.12} rx={rx * 0.88} ry={ry * 0.85} fill={t[0]} />
      <path d={dabs(r, x, y + ry * 0.1, rx, ry, n, s * 1.15)} fill={t[0]} />
      <ellipse cx={x - rx * 0.08} cy={y - ry * 0.12} rx={rx * 0.7} ry={ry * 0.62} fill={t[1]} />
      <path d={dabs(r, x - rx * 0.08, y - ry * 0.12, rx * 0.84, ry * 0.76, n, s)} fill={t[1]} />
      <path d={dabs(r, x - rx * 0.2, y - ry * 0.36, rx * 0.62, ry * 0.46, Math.round(n * 0.55), s * 0.85)} fill={t[2]} />
      <path d={dabs(r, x - rx * 0.28, y - ry * 0.55, rx * 0.4, ry * 0.26, Math.round(n * 0.18), s * 0.65)} fill={t[3]} />
    </g>
  );
}

const Canopy = ({ list, seed }: { list: number[][]; seed: number }) => (
  <>
    {list.map(([x, y, rx, ry], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        <g className="w" style={sway(0.55 + (i % 3) * 0.15, 7.5 + (i % 4), i * 0.9)}><Mass x={0} y={0} rx={rx} ry={ry} t={OAK} seed={seed + i} /></g>
      </g>
    ))}
  </>
);

/** Curved tapering grass. */
function Grass({ x, y, s, d, c = "#2f6e3d", c2 = "#52944a" }: { x: number; y: number; s: number; d: number; c?: string; c2?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="w" style={sway(3.2, 4.8, d)}>
        {[[-26, 34], [-14, 52], [-3, 62], [9, 46], [20, 56], [30, 30]].map(([dx, h], i) => (
          <path key={dx} d={`M${dx * 0.35 - 4} 0Q${dx * 0.5} ${-h * 0.65} ${dx * 1.3} ${-h}Q${dx * 0.6 + 4} ${-h * 0.5} ${dx * 0.35 + 4} 0Z`} fill={i % 2 ? c2 : c} />
        ))}
      </g>
    </g>
  );
}

function Rock({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="3" rx={w * 1.12} ry={h * 0.28} fill="#12332c" opacity=".45" />
      <path d={`M${-w} 0C${-w * 1.05} ${-h * 0.7} ${-w * 0.5} ${-h * 1.1} ${w * 0.05} ${-h}C${w * 0.7} ${-h * 0.95} ${w * 1.1} ${-h * 0.45} ${w} 0Z`} fill="#4d728c" />
      <path d={`M${-w * 0.86} ${-h * 0.42}C${-w * 0.6} ${-h * 1.02} ${w * 0.3} ${-h * 1.06} ${w * 0.62} ${-h * 0.68}C${w * 0.1} ${-h * 0.74} ${-w * 0.35} ${-h * 0.52} ${-w * 0.86} ${-h * 0.42}Z`} fill="#86adbd" />
    </g>
  );
}

function Pot({ x, y, s, seed, bloom }: { x: number; y: number; s: number; seed: number; bloom?: string }) {
  const r = seeded(seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="2" rx="30" ry="7" fill="#12332c" opacity=".4" />
      <g transform="translate(0 -38)"><g className="w" style={sway(1.6, 6.5, seed)}>
        <Mass x={0} y={-18} rx={32} ry={28} t={BUSH} seed={seed} />
        {bloom && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={f((r() - 0.5) * 46)} cy={f(-20 + (r() - 0.5) * 36)} r={f(3 + r() * 2)} fill={bloom} />)}
      </g></g>
      <path d="M-23 -38H23L16 0H-16Z" fill="#b96a45" />
      <path d="M5 -38H23L16 0H5Z" fill="#964f37" />
      <rect x="-27" y="-45" width="54" height="10" rx="3" fill="#d28556" />
      <path d="M-22 -43H4" stroke="#eba876" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

function Cabin({ uid }: { uid: string }) {
  return (
    <g>
      <ellipse cx="940" cy="474" rx="180" ry="16" fill="#12332c" opacity=".4" />
      <rect x="808" y="266" width="280" height="204" fill={`url(#${uid}wood)`} />
      {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${830 + i * 28} 266V470`} stroke="#6b3a28" strokeWidth="2.5" opacity=".75" />)}
      {[[822, 330], [880, 420], [960, 300], [1030, 438], [1050, 340]].map(([x, y]) => <path key={x} d={`M${x} ${y}q6 10 0 24`} stroke="#6b3a28" strokeWidth="1.6" fill="none" opacity=".6" />)}
      <rect x="808" y="266" width="280" height="42" fill="#3d2018" opacity=".35" />
      {/* door */}
      <rect x="832" y="318" width="84" height="150" rx="5" fill="#5e3022" />
      <rect x="840" y="326" width="68" height="142" rx="3" fill="#a5653c" />
      <path d="M857 326V468M874 326V468M891 326V468M840 350L908 440" stroke="#7a4428" strokeWidth="2.5" />
      <circle cx="898" cy="400" r="4.5" fill="#f2c14e" />
      {/* window */}
      <rect x="942" y="322" width="94" height="88" rx="6" fill="#5e3022" />
      <rect x="950" y="330" width="78" height="72" fill={`url(#${uid}pane)`} />
      <path d="M989 330V402M950 366H1028" stroke="#5e3022" strokeWidth="5" />
      <rect x="936" y="408" width="106" height="10" rx="3" fill="#b9774a" />
      {/* tiled roof and scalloped awning */}
      <path d="M776 270L846 204H1092L1122 270Z" fill="#8e3d3a" />
      {[218, 232, 246, 258].map((y, i) => <path key={y} d={`M${832 - i * 15} ${y}H${1100 + i * 5}`} stroke="#6d2b30" strokeWidth="2.5" strokeDasharray="22 5" />)}
      <path d="M846 204H1092" stroke="#c86a55" strokeWidth="6" strokeLinecap="round" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 776 + i * 31.5;
        return <path key={i} d={`M${x} 268h31.5v18q-15.75 18 -31.5 0Z`} fill={i % 2 ? "#f1dcc0" : "#c4534c"} />;
      })}
      <path d="M776 270H1122" stroke="#5e2428" strokeWidth="4" />
      <path d="M800 296V468" stroke="#7a4428" strokeWidth="10" />
      {/* deck step */}
      <path d="M792 466H1090V482H792Z" fill="#c9a27c" />
      <path d="M792 482H1090V492H792Z" fill="#8c6a54" />
      {/* flower box */}
      <rect x="940" y="418" width="98" height="16" rx="3" fill="#7a4428" />
      {Array.from({ length: 9 }, (_, i) => <g key={i}><ellipse cx={946 + i * 11} cy={419 - (i % 3) * 4} rx="8" ry="6" fill={i % 2 ? "#3f8a48" : "#5ba24e"} />{i % 2 === 0 && <circle cx={946 + i * 11} cy={413 - (i % 3) * 4} r="4.5" fill="#ef7d86" />}</g>)}
    </g>
  );
}

function LampPost() {
  return (
    <g transform="translate(716 496)">
      <ellipse cy="2" rx="30" ry="7" fill="#12332c" opacity=".4" />
      <path d="M-5 0L-3 -214H3L5 0Z" fill="#6a4a34" />
      <path d="M1 -214H3L5 0H1Z" fill="#a9784a" />
      <path d="M-14 0Q0 -14 14 0Z" fill="#6a4a34" />
      <path d="M-18 -258L18 -258L12 -218L-12 -218Z" fill="#ffd36a" stroke="#4a3226" strokeWidth="4" strokeLinejoin="round" />
      <path d="M0 -256V-220" stroke="#4a3226" strokeWidth="2.5" />
      <path d="M-10 -250L-6 -226" stroke="#fff3c4" strokeWidth="4" strokeLinecap="round" />
      <path d="M-27 -258L0 -277L27 -258Z" fill="#4a3226" />
      <circle cy="-280" r="4" fill="#4a3226" />
    </g>
  );
}

/** Rug, armchair and a low round table with a teapot. */
function Nook() {
  return (
    <g>
      <ellipse cx="548" cy="554" rx="176" ry="48" fill="#a87450" />
      <ellipse cx="548" cy="551" rx="170" ry="45" fill="#e3bd83" />
      <ellipse cx="548" cy="551" rx="138" ry="35" fill="none" stroke="#b9694a" strokeWidth="4" strokeDasharray="14 8" />
      <ellipse cx="548" cy="551" rx="112" ry="27" fill="#edcd98" />
      {/* armchair */}
      <g transform="translate(436 542)">
        <ellipse cy="3" rx="66" ry="11" fill="#5a3b28" opacity=".35" />
        <path d="M-48 -26L-54 2M44 -26L50 2M-26 -22L-28 -6M26 -22L28 -6" stroke="#8a5234" strokeWidth="7" strokeLinecap="round" />
        <path d="M-50 -46C-58 -108 -34 -122 -6 -118C14 -116 20 -92 18 -48Z" fill="#2f8a6e" />
        <path d="M-42 -56C-46 -102 -28 -112 -10 -110C2 -108 8 -94 8 -56Z" fill="#45ab86" />
        <rect x="-50" y="-52" width="102" height="28" rx="13" fill="#2f8a6e" />
        <rect x="-38" y="-58" width="92" height="20" rx="10" fill="#55bd94" />
        <path d="M-56 -66H-30M32 -62H60" stroke="#b97a4a" strokeWidth="10" strokeLinecap="round" />
        <path d="M-48 -64V-34M52 -60V-32" stroke="#8a5234" strokeWidth="6" />
        <g transform="rotate(-12 -16 -76)">
          <rect x="-34" y="-92" width="36" height="34" rx="10" fill="#7fd0c0" />
          <path d="M-24 -84l14 18M-10 -84l-14 18" stroke="#d8f4ee" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
      {/* table */}
      <g transform="translate(580 556)">
        <ellipse cy="4" rx="68" ry="11" fill="#5a3b28" opacity=".35" />
        <path d="M-40 -34L-48 2M40 -34L48 2M-8 -30L-10 8M12 -30L14 8" stroke="#7a4428" strokeWidth="8" strokeLinecap="round" />
        <ellipse cy="-34" rx="66" ry="17" fill="#8a5234" />
        <ellipse cy="-39" rx="66" ry="17" fill="#d0935a" />
        <ellipse cx="-14" cy="-43" rx="36" ry="7" fill="#e5b076" />
        <path d="M-16 -66C-18 -80 12 -80 10 -66C14 -54 6 -43 -3 -43C-12 -43 -20 -54 -16 -66Z" fill="#8fc6b8" />
        <path d="M10 -66q13 -2 11 8q-3 7 -12 5M-15 -62l-13 -10" stroke="#8fc6b8" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <ellipse cx="-3" cy="-76" rx="9" ry="3.5" fill="#6aa99c" />
        <path d="M22 -56H40L37 -42H25Z" fill="#f4e6cf" />
        {[0, 1].map((i) => <path key={i} className="smoke" style={{ "--sd": `${i * 3.4}s` } as CSSProperties} d="M31 -60q-7 -8 0 -15t0 -15" stroke="#fff4dc" strokeWidth="2.6" fill="none" strokeLinecap="round" />)}
      </g>
    </g>
  );
}

function Cat() {
  return (
    <g transform="translate(712 576) scale(1.15)">
      <ellipse cy="2" rx="34" ry="6" fill="#12332c" opacity=".35" />
      <g className="breathe">
        <ellipse cy="-14" rx="29" ry="17" fill="#e8934a" />
        <path d="M-5 -30q4 8 0 14M8 -30q5 8 2 15M19 -25q4 6 2 12" stroke="#bc662e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M27 -10C35 4 6 8 -13 0" stroke="#bc662e" strokeWidth="8" fill="none" strokeLinecap="round" />
        <circle cx="-20" cy="-17" r="13.5" fill="#f2a862" />
        <path d="M-33 -22L-31 -38L-20 -29ZM-18 -30L-8 -37L-8 -21Z" fill="#f2a862" />
        <path d="M-27 -18q3.5 3.5 7 0M-17 -18q3.5 3.5 7 0" stroke="#5a2e18" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        <circle cx="-18.5" cy="-11.5" r="1.7" fill="#d9606e" />
      </g>
    </g>
  );
}

/** Two sagging strands from tree to tree. [x0, y0, cx, cy, x1, y1] */
const STRANDS = [[218, 168, 450, 292, 700, 214], [700, 214, 900, 262, 1100, 150]];
const along = ([x0, y0, cx, cy, x1, y1]: number[], t: number) => {
  const u = 1 - t;
  return [f(u * u * x0 + 2 * u * t * cx + t * t * x1), f(u * u * y0 + 2 * u * t * cy + t * t * y1)];
};
const BULB = ["#ffd45e", "#8fd8f0", "#ffd45e", "#ff9a7a", "#fff0a8"];
const BULBS = STRANDS.flatMap((s) => [0.1, 0.27, 0.44, 0.61, 0.78, 0.93].map((t) => along(s, t)));
const FLAGS = STRANDS.flatMap((s) => [0.18, 0.35, 0.52, 0.7, 0.86].map((t) => along(s, t)));

function Bunting() {
  return (
    <g>
      {STRANDS.map(([x0, y0, cx, cy, x1, y1]) => <path key={x0} d={`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`} stroke="#2e2430" strokeWidth="2" fill="none" />)}
      {FLAGS.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="w" style={sway(6, 3.6, i * 0.4)}><path d="M-9 0H9L0 21Z" fill={["#e8574a", "#4fa8e0", "#f2c14e", "#7cc46a"][i % 4]} /><path d="M0 0H9L0 21Z" fill="#000" opacity=".16" /></g>
        </g>
      ))}
      {BULBS.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 3} y={y} width="6" height="7" rx="1.5" fill="#2e2430" />
          <circle cx={x} cy={y + 15} r="9.5" fill={BULB[i % 5]} />
          <circle cx={x - 3} cy={y + 12} r="3" fill="#fff" opacity=".75" />
        </g>
      ))}
    </g>
  );
}

/** Lamp light, drawn above the night tint so it keeps glowing after dark. */
export function lights(uid: string, night: number): ReactNode {
  const pool = (x: number, y: number, rx: number, ry: number, o = 1, fill = "lamp", key?: number) => <ellipse key={key ?? `${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${uid}${fill})`} opacity={o} />;
  return (
    <g style={{ pointerEvents: "none", mixBlendMode: "screen" }} opacity={Math.min(1, 0.4 + night * 1.4)}>
      <defs>
        <radialGradient id={`${uid}lamp`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd36a" stopOpacity=".9" /><stop offset=".4" stopColor="#ffa940" stopOpacity=".32" /><stop offset="1" stopColor="#ff8a30" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${uid}cool`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#9fe4ff" stopOpacity=".7" /><stop offset="1" stopColor="#5fb8e8" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="glow">{BULBS.map(([x, y], i) => pool(x, y + 15, 32, 32, 0.95, i % 5 === 1 ? "cool" : "lamp", i))}</g>
      {pool(716, 258, 122, 112)}
      {pool(716, 258, 34, 34, 1, "lamp", 99)}
      {pool(989, 366, 108, 96)}
      {pool(640, 540, 290, 86, 0.55)}
      {pool(900, 492, 170, 44, 0.6)}
    </g>
  );
}

/** A billowing cumulus built from overlapping domes. */
function Cumulus({ x, y, s, o }: { x: number; y: number; s: number; o: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {[[-110, 14, 46], [-60, -12, 58], [4, -36, 70], [70, -10, 56], [122, 16, 42]].map(([cx, cy, r]) => <circle key={cx} cx={cx} cy={cy} r={r} fill="var(--g-cloud)" />)}
      <rect x="-152" y="14" width="316" height="46" rx="23" fill="var(--g-cloud)" />
    </g>
  );
}

const TRUNK_L = "M96 522C150 494 168 452 166 396C164 330 128 282 106 226C90 180 96 130 126 84L172 92C150 134 150 172 164 206C182 168 220 146 290 136L300 160C242 178 210 212 206 256C202 300 222 350 228 408C234 462 250 492 300 516C268 508 244 512 226 530C208 508 180 506 160 530C146 510 124 510 96 522Z";

export function scenery(uid: string): ReactNode {
  return (
    <g>
      <defs>
        <filter id={`${uid}brush`} x="-5%" y="-10%" width="110%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".028" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="13" />
        </filter>
        <linearGradient id={`${uid}lawn`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5f9a4a" /><stop offset=".4" stopColor="#4a8a43" /><stop offset="1" stopColor="#235238" /></linearGradient>
        <radialGradient id={`${uid}sunpatch`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#cbe06a" stopOpacity=".65" /><stop offset="1" stopColor="#cbe06a" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${uid}wood`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b9764a" /><stop offset="1" stopColor="#8c5136" /></linearGradient>
        <linearGradient id={`${uid}pane`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0b0" /><stop offset="1" stopColor="#ffb648" /></linearGradient>
        <linearGradient id={`${uid}bark`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4a2c2a" /><stop offset=".55" stopColor="#7d4a34" /><stop offset="1" stopColor="#a96a42" /></linearGradient>
      </defs>
      {/* painted clouds */}
      <g filter={`url(#${uid}brush)`}>
        <Cumulus x={420} y={276} s={1.25} o={0.34} />
        <Cumulus x={800} y={214} s={0.9} o={0.26} />
        <Cumulus x={560} y={322} s={1.5} o={0.42} />
      </g>
      {[[380, 96, 0.34, 90], [760, 70, 0.26, 116], [930, 128, 0.2, 100]].map(([x, y, s, t]) => (
        <g key={x} className="cloud" style={{ "--cd": `${t}s` } as CSSProperties}><Cumulus x={x} y={y} s={s} o={0.55} /></g>
      ))}
      {/* distant woods */}
      <g filter={`url(#${uid}brush)`}>
        <path d="M-20 372C100 322 190 356 280 330C380 300 440 372 540 356C640 318 720 350 800 330C920 300 1060 344 1220 316V450H-20Z" fill="#1f4c55" />
        {[[322, 190], [372, 140], [560, 168], [606, 116], [776, 150], [1150, 180]].map(([x, h]) => (
          <path key={x} d={`M${x} ${420 - h}C${x + h * 0.12} ${420 - h * 0.7} ${x + h * 0.26} ${420 - h * 0.2} ${x + h * 0.16} 420H${x - h * 0.16}C${x - h * 0.26} ${420 - h * 0.2} ${x - h * 0.12} ${420 - h * 0.7} ${x} ${420 - h}Z`} fill="#173d46" />
        ))}
      </g>
      {[[20, 392, 110, 74], [268, 402, 86, 54], [446, 376, 78, 66], [530, 414, 92, 44], [652, 404, 80, 52], [1160, 386, 110, 84]].map(([x, y, rx, ry], i) => <Mass key={x} x={x} y={y} rx={rx} ry={ry} t={FAR} seed={40 + i} />)}
      <Mass x={446} y={366} rx={58} ry={54} t={BUSH} seed={61} />
      <rect x="442" y="400" width="9" height="40" fill="#4a2c2a" />
      {/* lawn */}
      <path d="M-20 436C200 414 420 446 640 430C860 416 1040 440 1220 424V660H-20Z" fill={`url(#${uid}lawn)`} />
      <ellipse cx="600" cy="530" rx="380" ry="92" fill={`url(#${uid}sunpatch)`} />
      {[[250, 442, 74, 30], [380, 446, 62, 26], [620, 440, 70, 28]].map(([x, y, rx, ry], i) => <Mass key={x} x={x} y={y} rx={rx} ry={ry} t={BUSH} seed={70 + i} />)}
      {/* little strokes of grass across the lawn */}
      <path d={Array.from({ length: 150 }, (_, i) => { const x = (i * 193) % 1210, y = 452 + ((i * 71) % 190); return `M${x} ${y}q2 -7 5 -9M${x + 5} ${y}q0 -6 -3 -10`; }).join("")} stroke="#9cc65a" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity=".6" />
      <Cabin uid={uid} />
      <Pot x={776} y={496} s={1.05} seed={11} />
      <Pot x={1062} y={510} s={1.2} seed={12} bloom="#ef7d86" />
      <Pot x={300} y={508} s={1.3} seed={13} />
      <Pot x={356} y={482} s={0.8} seed={14} bloom="#f2c14e" />
      <LampPost />
      <Nook />
      <Cat />
      {/* the two old trees */}
      <ellipse cx="196" cy="526" rx="130" ry="15" fill="#12332c" opacity=".45" />
      <path d={TRUNK_L} fill={`url(#${uid}bark)`} />
      <path d="M196 500C200 430 176 360 150 300M214 440C204 380 184 320 178 262M148 236C130 190 128 140 146 104M200 214C222 184 250 166 282 154" stroke="#c8885a" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
      <path d="M130 508C150 470 148 420 138 380M166 480C168 440 160 400 150 366" stroke="#3a201f" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".65" />
      <ellipse cx="180" cy="352" rx="11" ry="20" fill="#3a201f" />
      <g transform="translate(1320 -6) scale(-1 1)">
        <path d={TRUNK_L} fill={`url(#${uid}bark)`} />
        <path d="M196 500C200 430 176 360 150 300M214 440C204 380 184 320 178 262M200 214C222 184 250 166 282 154" stroke="#4a2c2a" strokeWidth="4" fill="none" strokeLinecap="round" opacity=".7" />
      </g>
      <Bunting />
      <Canopy seed={100} list={[[30, 90, 130, 96], [180, 34, 150, 78], [340, 56, 112, 70], [96, 166, 94, 58], [452, 28, 84, 50], [270, 112, 90, 48]]} />
      <Canopy seed={200} list={[[1190, 86, 130, 100], [1044, 30, 142, 76], [900, 40, 98, 62], [1130, 176, 94, 56], [804, 4, 74, 42], [976, 106, 84, 46]]} />
    </g>
  );
}

/** Mossy stones, tall grass and flowers close to the viewer, with drifting leaves. */
export function foreground(): ReactNode {
  return (
    <g style={{ pointerEvents: "none" }}>
      <Grass x={36} y={640} s={1.7} d={0} c="#14403a" c2="#266044" />
      <Rock x={96} y={652} w={84} h={58} />
      <Rock x={200} y={666} w={58} h={36} />
      <Grass x={178} y={660} s={1.25} d={1.4} />
      <Grass x={262} y={662} s={0.9} d={2.2} />
      <Grass x={1168} y={636} s={1.8} d={0.8} c="#14403a" c2="#266044" />
      <Rock x={1086} y={650} w={90} h={62} />
      <Rock x={968} y={668} w={62} h={40} />
      <Grass x={1000} y={662} s={1.2} d={3} />
      <Grass x={894} y={664} s={0.85} d={1} />
      <Rock x={1190} y={668} w={60} h={48} />
      {[[250, 628], [280, 642], [52, 592], [900, 634], [930, 650], [1150, 590], [330, 652]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="w" style={sway(3, 5, i)}>
            <path d="M0 18V2" stroke="#3f7d44" strokeWidth="2" />
            {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-5" rx="3.6" ry="5.5" transform={`rotate(${a})`} fill={i % 2 ? "#f6f0dc" : "#f2b0c0"} />)}
            <circle r="2.8" fill="#f2c14e" />
          </g>
        </g>
      ))}
      {[[200, 140, 0], [330, 110, 3.5], [900, 130, 6.5], [1050, 170, 1.8], [460, 70, 8.5]].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="petal" style={delay(d)}><path d="M-7 0Q0 -8 8 0Q0 5 -7 0Z" fill="#93bf52" /></g></g>
      ))}
    </g>
  );
}
