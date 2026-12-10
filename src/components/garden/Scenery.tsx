import type { CSSProperties, ReactNode } from "react";
import { Leaf } from "./Border";

/**
 * A formal garden at golden hour: layered hills and cypresses, a brick garden
 * house with stone steps, a winding path, a tree in a round stone bed, and a
 * dense foreground. One light source (upper right) shades every form, and
 * colour cools and pales with distance.
 */
const sway = (a: number, t: number, d = 0) => ({ "--a": a, "--ta": `${t}s`, "--da": `${-d}s`, "--tb": `${t * 1.7}s`, "--db": `${-d * 2}s` }) as CSSProperties;
const f = (v: number) => Math.round(v * 10) / 10;

type Tones = [shadow: string, base: string, light: string, rim: string];
const NEAR: Tones = ["#0f4a3c", "#1d6b46", "#3b8f4a", "#8cc24f"];
const MID: Tones = ["#1c5a4a", "#2f7a50", "#4f9a55", "#9cca5c"];
const BUSH: Tones = ["#2a6b3a", "#4a8f3c", "#78b043", "#bcd65a"];
const FAR: Tones = ["#2d6a66", "#3b7f72", "#549478", "#86b585"];

/** One leaf mass: shaded underside, body, lit cap and a few bright leaf strokes. */
function Puff({ x, y, rx, ry, t, dabs = true }: { x: number; y: number; rx: number; ry: number; t: Tones; dabs?: boolean }) {
  const P = (px: number, py: number) => `${f(x + px * rx)} ${f(y + py * ry)}`;
  const body = `M${P(-1, 0.15)}C${P(-1.08, -0.4)} ${P(-0.72, -0.62)} ${P(-0.56, -0.62)}C${P(-0.5, -1)} ${P(0, -1.14)} ${P(0.24, -0.86)}C${P(0.56, -1)} ${P(0.9, -0.66)} ${P(0.84, -0.4)}C${P(1.14, -0.22)} ${P(1.1, 0.4)} ${P(0.76, 0.48)}C${P(0.6, 0.88)} ${P(0.1, 0.9)} ${P(-0.12, 0.66)}C${P(-0.46, 0.94)} ${P(-0.98, 0.62)} ${P(-1, 0.15)}Z`;
  return (
    <g>
      <path d={body} fill={t[0]} />
      <path d={`M${P(-0.9, 0)}C${P(-0.94, -0.46)} ${P(-0.66, -0.58)} ${P(-0.52, -0.56)}C${P(-0.46, -0.94)} ${P(0, -1.08)} ${P(0.24, -0.8)}C${P(0.54, -0.94)} ${P(0.86, -0.62)} ${P(0.8, -0.36)}C${P(1.06, -0.18)} ${P(1.02, 0.24)} ${P(0.76, 0.28)}C${P(0.4, 0.5)} ${P(0.1, 0.1)} ${P(-0.16, 0.26)}C${P(-0.46, 0.44)} ${P(-0.86, 0.34)} ${P(-0.9, 0)}Z`} fill={t[1]} />
      <path d={`M${P(-0.42, -0.5)}C${P(-0.34, -0.88)} ${P(0.04, -1.0)} ${P(0.26, -0.74)}C${P(0.56, -0.86)} ${P(0.82, -0.56)} ${P(0.74, -0.3)}C${P(0.54, -0.44)} ${P(0.3, -0.46)} ${P(0.18, -0.32)}C${P(0, -0.56)} ${P(-0.22, -0.54)} ${P(-0.42, -0.5)}Z`} fill={t[2]} />
      {dabs && [[0.18, -0.82], [0.46, -0.68], [0.62, -0.46], [-0.2, -0.66], [0.02, -0.5], [-0.58, -0.28], [0.34, -0.14], [-0.34, 0.02]].map(([px, py], i) => (
        <path key={i} d={`M${P(px, py)}q${f(rx * 0.1)} ${f(-ry * 0.06)} ${f(rx * 0.15)} ${f(ry * 0.07)}q${f(-rx * 0.1)} ${f(ry * 0.05)} ${f(-rx * 0.15)} ${f(-ry * 0.07)}Z`} fill={t[3]} opacity={i < 5 ? 0.95 : 0.55} />
      ))}
    </g>
  );
}

/** [x, y, rx, ry] puffs, back to front. */
function Crown({ puffs, t, d = 0 }: { puffs: [number, number, number, number][]; t: Tones; d?: number }) {
  return (
    <>
      {puffs.map(([x, y, rx, ry], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="w" style={sway(0.45 + (i % 3) * 0.15, 8 + (i % 4), d + i)}><Puff x={0} y={0} rx={rx} ry={ry} t={t} /></g>
        </g>
      ))}
    </>
  );
}

const Cypress = ({ x, y, h, fill, lit }: { x: number; y: number; h: number; fill: string; lit: string }) => {
  const w = h * 0.17;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 ${-h}C${f(w * 0.5)} ${f(-h * 0.82)} ${f(w * 1.2)} ${f(-h * 0.45)} ${f(w)} ${f(-h * 0.12)}Q${f(w * 0.7)} 4 0 4Q${f(-w * 0.7)} 4 ${f(-w)} ${f(-h * 0.12)}C${f(-w * 1.2)} ${f(-h * 0.45)} ${f(-w * 0.5)} ${f(-h * 0.82)} 0 ${-h}Z`} fill={fill} />
      <path d={`M0 ${-h}C${f(w * 0.5)} ${f(-h * 0.82)} ${f(w * 1.2)} ${f(-h * 0.45)} ${f(w)} ${f(-h * 0.12)}Q${f(w * 0.8)} -2 ${f(w * 0.3)} 0C${f(w * 0.75)} ${f(-h * 0.35)} ${f(w * 0.35)} ${f(-h * 0.72)} 0 ${-h}Z`} fill={lit} />
    </g>
  );
};

/** Clipped dome with a lit shoulder and tiny blossoms. */
const Dome = ({ x, y, w, h, t, blossom }: { x: number; y: number; w: number; h: number; t: Tones; blossom?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cy="2" rx={w * 1.08} ry={h * 0.12} fill="#0d3b2c" opacity=".28" />
    <path d={`M${-w} 0C${-w} ${-h * 1.32} ${w} ${-h * 1.32} ${w} 0Q0 ${h * 0.16} ${-w} 0Z`} fill={t[1]} />
    <path d={`M${-w} 0C${-w} ${-h * 0.55} ${-w * 0.72} ${-h * 0.88} ${-w * 0.34} ${-h * 0.96}C${-w * 0.66} ${-h * 0.55} ${-w * 0.52} ${-h * 0.18} ${-w * 0.14} ${h * 0.07}Q${-w * 0.7} ${h * 0.08} ${-w} 0Z`} fill={t[0]} />
    <path d={`M${-w * 0.1} ${-h * 0.98}C${w * 0.5} ${-h * 1.02} ${w * 0.9} ${-h * 0.6} ${w * 0.92} ${-h * 0.2}C${w * 0.58} ${-h * 0.66} ${w * 0.28} ${-h * 0.84} ${-w * 0.1} ${-h * 0.98}Z`} fill={t[2]} />
    {[[-0.45, -0.5], [-0.15, -0.74], [0.24, -0.62], [0.52, -0.36], [0.05, -0.36], [-0.3, -0.22], [0.3, -0.16], [0.4, -0.7]].map(([a, b], i) => (
      <circle key={i} cx={f(a * w)} cy={f(b * h)} r={f(Math.max(1.4, w * 0.045))} fill={blossom ?? t[3]} />
    ))}
  </g>
);

function Hedge({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const n = Math.round(w / 24), step = w / n;
  let top = `M${x} ${y}V${y - h}`;
  for (let i = 0; i < n; i++) top += `q${f(step / 2)} -9 ${f(step)} 0`;
  return (
    <g>
      <path d={`${top}V${y}Z`} fill="#1f6140" />
      <path d={`${top}v9H${x}Z`} fill="#4c9348" />
      {Array.from({ length: n * 2 }, (_, i) => <path key={i} d={`M${f(x + 6 + (i * (w - 14)) / (n * 2))} ${y - h + 13 + ((i * 7) % Math.max(6, h - 18))}q4 -4 8 0`} stroke="#6fae4c" strokeWidth="1.8" fill="none" strokeLinecap="round" />)}
    </g>
  );
}

function GardenHouse({ glow }: { glow: string }) {
  const bricks: ReactNode[] = [];
  [[-62, -104], [-48, -90], [34, -112], [50, -62], [-58, -44], [40, -30], [-44, -128], [18, -136], [58, -96]].forEach(([x, y], i) =>
    bricks.push(<rect key={i} x={x} y={y} width="15" height="6" rx="1.5" fill={i % 2 ? "#a9533f" : "#e2937054"} />));
  return (
    <g transform="translate(842 424)">
      <ellipse cy="6" rx="104" ry="11" fill="#0d3b2c" opacity=".3" />
      {/* walls: lit front, shaded left return */}
      <path d="M-70 0V-122L0 -170L70 -122V0Z" fill="#cf7456" />
      <path d="M-70 0V-122L-46 -138V0Z" fill="#aa5544" />
      {bricks}
      {/* tiled roof with eaves and shadow */}
      <path d="M-74 -118L0 -166L74 -118V-106L0 -154L-74 -106Z" fill="#7c3030" opacity=".45" />
      <path d="M-88 -118L0 -180L88 -118L80 -108L0 -164L-80 -108Z" fill="#b5463a" />
      <path d="M0 -180L88 -118L80 -108L0 -164Z" fill="#d8654a" />
      {[0.18, 0.36, 0.54, 0.72, 0.9].map((k) => <path key={k} d={`M${f(-88 * k)} ${f(-180 + 62 * k)}l5 12M${f(88 * k)} ${f(-180 + 62 * k)}l-5 12`} stroke="#8e3430" strokeWidth="2" />)}
      <circle cy="-128" r="11" fill="#f3e3c4" /><circle cy="-128" r="7" fill={glow} />
      {/* arched door in a stone surround */}
      <path d="M-31 -22V-76A31 31 0 0 1 31 -76V-22Z" fill="#f0dcbb" />
      <path d="M-23 -22V-75A23 23 0 0 1 23 -75V-22Z" fill="#7c3338" />
      <path d="M0 -98V-22M-12 -94V-22M12 -94V-22" stroke="#5c222b" strokeWidth="1.6" />
      <circle cx="7" cy="-54" r="2.4" fill="#f4c45f" />
      {[-46, 46].map((x) => (
        <g key={x} transform={`translate(${x} -68)`}>
          <circle r="17" fill="#ffd77a" className="glow2" />
          <path d="M-6 -8H6L4 8H-4Z" fill="#39404a" /><path d="M-3 -5H3L2 5H-2Z" fill="#ffe29a" /><path d="M-8 -8L0 -14L8 -8Z" fill="#39404a" />
        </g>
      ))}
      {/* steps */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-40 - i * 9} y={-24 + i * 9} width={80 + i * 18} height="6" rx="2" fill="#e8e0d2" />
          <rect x={-40 - i * 9} y={-18 + i * 9} width={80 + i * 18} height="4" fill="#9b93a6" />
        </g>
      ))}
    </g>
  );
}

/** Round stone bed built from individual blocks, with the main tree growing from it. */
function StoneBed() {
  const cx = 318, cy = 488, rx = 142, ry = 38;
  const at = (a: number, dy = 0): string => `${f(cx + Math.cos(a) * rx)} ${f(cy + Math.sin(a) * ry + dy)}`;
  return (
    <g>
      <ellipse cx={cx - 8} cy={cy + 27} rx={rx + 16} ry={ry} fill="#0d3b2c" opacity=".24" />
      <path d={`M${at(0)}A${rx} ${ry} 0 0 1 ${at(Math.PI)}v22A${rx} ${ry} 0 0 0 ${at(0, 22)}Z`} fill="#7d86a4" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#d9dbe4" />
      <ellipse cx={cx} cy={cy + 2} rx={rx - 15} ry={ry - 9} fill="#8d92ac" />
      <ellipse cx={cx} cy={cy + 4} rx={rx - 19} ry={ry - 12} fill="#2f6b3c" />
      {Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * Math.PI + 0.14;
        return <path key={i} d={`M${at(a)}l0 22`} stroke="#5d6585" strokeWidth="2" />;
      })}
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        return <path key={`t${i}`} d={`M${at(a)}L${f(cx + Math.cos(a) * (rx - 15))} ${f(cy + 2 + Math.sin(a) * (ry - 9))}`} stroke="#a9adc2" strokeWidth="1.6" />;
      })}
      <path d={`M${at(0.15, 1)}A${rx} ${ry} 0 0 1 ${at(Math.PI - 0.15, 1)}`} stroke="#f4f4f8" strokeWidth="2.5" fill="none" />
    </g>
  );
}

/** Layered rose seen slightly from above. */
function Rose({ x, y, r, c, d = 0, stem = 70 }: { x: number; y: number; r: number; c: [string, string, string]; d?: number; stem?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g transform={`translate(0 ${stem})`}>
        <g className="w" style={sway(1.8, 6.5, d)}>
          <path d={`M0 0Q${r * 0.5} ${-stem * 0.5} 0 ${-stem}`} stroke="#2c6b3f" strokeWidth="4" fill="none" strokeLinecap="round" />
          <Leaf x={3} y={-stem * 0.28} a={62} len={r * 2.1} w={r * 0.62} fill="#2f7d48" />
          <Leaf x={3} y={-stem * 0.45} a={-66} len={r * 1.8} w={r * 0.55} fill="#4a9a4c" />
          <g transform={`translate(0 ${-stem})`}>
            <path d={`M${-r} ${-r * 0.1}C${-r * 1.2} ${r * 0.9} ${r * 1.2} ${r * 0.9} ${r} ${-r * 0.1}C${r * 1.1} ${-r * 0.95} ${r * 0.3} ${-r * 0.7} 0 ${-r * 0.95}C${-r * 0.3} ${-r * 0.7} ${-r * 1.1} ${-r * 0.95} ${-r} ${-r * 0.1}Z`} fill={c[0]} />
            <path d={`M${-r * 0.72} ${-r * 0.22}C${-r * 0.7} ${r * 0.52} ${r * 0.7} ${r * 0.52} ${r * 0.72} ${-r * 0.22}C${r * 0.4} ${-r * 0.72} ${-r * 0.4} ${-r * 0.72} ${-r * 0.72} ${-r * 0.22}Z`} fill={c[1]} />
            <ellipse cy={-r * 0.24} rx={r * 0.4} ry={r * 0.28} fill={c[0]} />
            <path d={`M${-r * 0.24} ${-r * 0.26}q${r * 0.24} ${-r * 0.2} ${r * 0.46} ${r * 0.02}`} stroke={c[2]} strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d={`M${-r * 0.82} ${r * 0.28}C${-r * 0.3} ${r * 0.74} ${r * 0.4} ${r * 0.7} ${r * 0.82} ${r * 0.24}`} stroke={c[2]} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".8" />
          </g>
        </g>
      </g>
    </g>
  );
}

const RED: [string, string, string] = ["#a81f4e", "#d9376a", "#ff8fa8"];
const CORAL: [string, string, string] = ["#d9482f", "#f4704a", "#ffb48f"];
const PINK: [string, string, string] = ["#a8408f", "#d466b8", "#f6a8e0"];

/** Small flowering mound with many five-dot blooms. */
function FlowerBush({ x, y, s, bloom, light }: { x: number; y: number; s: number; bloom: string; light: string }) {
  const spots = [[-46, -18], [-26, -34], [-2, -22], [20, -40], [42, -22], [-14, -48], [8, -4], [-36, -2], [34, -4], [52, -8], [0, -36]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Puff x={-26} y={-8} rx={42} ry={30} t={BUSH} />
      <Puff x={28} y={-10} rx={44} ry={32} t={BUSH} />
      <Puff x={0} y={-24} rx={42} ry={32} t={BUSH} />
      {spots.map(([a, b], i) => (
        <g key={i} transform={`translate(${a} ${b})`}>
          <ellipse cy="2" rx="8" ry="6.5" fill="#8e2a2a" opacity=".35" />
          <ellipse rx="7.5" ry="6.5" fill={bloom} />
          <ellipse cx="1.5" cy="-2" rx="4" ry="2.8" fill={light} />
        </g>
      ))}
    </g>
  );
}

function Agave({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="1" rx="30" ry="6" fill="#0d3b2c" opacity=".28" />
      {[-68, 66, -44, 42, -20, 22, 0].map((a, i) => <Leaf key={a} a={a} len={34 + i * 4} w={7} fill={["#1f5f50", "#2a735a", "#3a8a64"][i % 3]} />)}
    </g>
  );
}

function Pot({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="-6" cy="2" rx="42" ry="7" fill="#0d3b2c" opacity=".28" />
      <Puff x={-14} y={-48} rx={26} ry={20} t={FAR} />
      <Puff x={16} y={-50} rx={26} ry={22} t={FAR} />
      <Puff x={0} y={-62} rx={24} ry={20} t={FAR} />
      <path d="M-34 -42H34L26 0H-26Z" fill="#aeb4cc" />
      <path d="M4 -42H34L26 0H4Z" fill="#c9cddd" />
      <rect x="-38" y="-48" width="76" height="9" rx="2.5" fill="#e4e6ef" />
    </g>
  );
}

function Sky({ uid }: { uid: string }) {
  const cloud = "M-130 30C-150 8 -112 -14 -86 -4C-84 -38 -34 -48 -12 -22C4 -58 72 -50 76 -14C104 -26 142 -4 130 30Z";
  const flat = "M-90 8C-90 -4 -62 -6 -52 -4C-46 -22 -8 -24 2 -10C16 -26 52 -18 52 -4C72 -8 92 -2 90 8Z";
  return (
    <g>
      {/* warm cloud bank along the horizon */}
      {[[40, 322, 1.25], [250, 336, 0.9], [440, 316, 1.15], [650, 330, 1.35], [905, 306, 1.2], [1150, 296, 1.3]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path d={cloud} fill={`url(#${uid}bank)`} />
        </g>
      ))}
      {[[170, 112, 0.8, 80], [520, 168, 0.95, 96], [800, 84, 0.65, 72], [1060, 146, 0.75, 110]].map(([x, y, s, t]) => (
        <g key={x} className="cloud" style={{ "--cd": `${t}s` } as CSSProperties}>
          <g transform={`translate(${x} ${y}) scale(${s})`}>
            <path d={flat} fill="var(--g-cloud)" opacity=".42" />
            <path d={flat} transform="translate(8 -3) scale(.82)" fill="var(--g-cloud)" opacity=".35" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function scenery(uid: string): ReactNode {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}bank`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff0d4" /><stop offset=".55" stopColor="#fbc99a" /><stop offset="1" stopColor="#e99d8c" /></linearGradient>
        <linearGradient id={`${uid}hill`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a7fb8" /><stop offset="1" stopColor="#6d86a8" /></linearGradient>
        <linearGradient id={`${uid}lawn`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8fbc4a" /><stop offset=".45" stopColor="#5f9c3f" /><stop offset="1" stopColor="#2f6b36" /></linearGradient>
        <linearGradient id={`${uid}path`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4d6a2" /><stop offset="1" stopColor="#d9a878" /></linearGradient>
        <linearGradient id={`${uid}trunk`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#47213a" /><stop offset=".55" stopColor="#70304a" /><stop offset="1" stopColor="#a8555a" /></linearGradient>
        <radialGradient id={`${uid}warm`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fff0b8" stopOpacity=".42" /><stop offset="1" stopColor="#fff0b8" stopOpacity="0" /></radialGradient>
      </defs>
      <Sky uid={uid} />
      {/* distant ridges, paler with distance */}
      <path d="M-20 360C70 318 130 296 205 322C270 344 330 330 400 358C520 338 590 292 668 308C740 322 790 352 880 340C970 300 1060 290 1130 320C1170 336 1200 332 1220 326V430H-20Z" fill={`url(#${uid}hill)`} />
      <path d="M-20 392C80 352 150 350 230 378C300 338 380 340 440 380C520 360 600 376 660 392C760 360 860 366 940 390C1040 348 1140 350 1220 372V440H-20Z" fill="#4c7f84" />
      {/* cypresses */}
      {[[26, 150], [66, 112], [436, 118], [470, 158], [506, 128], [566, 150], [606, 182], [640, 122], [1010, 108], [1180, 130]].map(([x, h]) => (
        <Cypress key={x} x={x} y={410} h={h} fill="#24475f" lit="#33607a" />
      ))}
      {/* middle-distance topiary and shrubbery */}
      <Dome x={206} y={418} w={74} h={70} t={FAR} />
      <Dome x={560} y={420} w={70} h={92} t={MID} blossom="#e7ee9a" />
      <Dome x={664} y={420} w={58} h={54} t={FAR} />
      <Dome x={452} y={422} w={52} h={46} t={MID} />
      <Dome x={1012} y={420} w={66} h={60} t={FAR} />
      <Dome x={76} y={424} w={60} h={82} t={BUSH} />
      <Dome x={146} y={430} w={44} h={52} t={MID} />
      {/* lawn */}
      <path d="M-20 414C200 404 420 418 620 410C840 402 1040 416 1220 406V660H-20Z" fill={`url(#${uid}lawn)`} />
      <ellipse cx="760" cy="500" rx="360" ry="86" fill={`url(#${uid}warm)`} />
      <Hedge x={590} y={440} w={164} h={30} />
      <Hedge x={928} y={442} w={292} h={44} />
      <Hedge x={-20} y={440} w={190} h={26} />
      {/* path: shaded kerb, surface, and a worn highlight */}
      <path d="M400 660C440 600 640 580 636 538C630 498 524 480 540 456C556 436 700 430 826 438L874 440C760 448 612 448 604 464C592 486 752 504 748 548C746 592 640 618 662 660Z" fill="#a87a62" transform="translate(-7 0)" />
      <path d="M400 660C440 600 640 580 636 538C630 498 524 480 540 456C556 436 700 430 826 438L874 440C760 448 612 448 604 464C592 486 752 504 748 548C746 592 640 618 662 660Z" fill={`url(#${uid}path)`} />
      <path d="M520 660C546 614 700 594 708 548C712 516 596 494 580 470" stroke="#fbe6bd" strokeWidth="14" fill="none" strokeLinecap="round" opacity=".55" />
      <GardenHouse glow="#8fc4cf" />
      {/* clipped balls and urns beside the steps */}
      <Dome x={718} y={436} w={26} h={42} t={NEAR} />
      <Dome x={972} y={446} w={30} h={46} t={NEAR} />
      <Dome x={756} y={452} w={14} h={22} t={BUSH} />
      {[[742, 462], [948, 466]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse cy="1" rx="17" ry="4" fill="#0d3b2c" opacity=".3" />
          <path d="M-11 -26H11L7 0H-7Z" fill="#d9d5dd" /><rect x="-14" y="-31" width="28" height="6" rx="2" fill="#f1eef2" />
          <Puff x={0} y={-40} rx={15} ry={12} t={BUSH} />
        </g>
      ))}
      {/* stone bed and main tree */}
      <StoneBed />
      <Agave x={400} y={492} s={0.85} />
      <FlowerBush x={236} y={494} s={0.62} bloom="#d9376a" light="#ff8fa8" />
      <path d="M284 496C304 478 310 446 308 402C306 352 292 322 236 286C214 272 200 256 194 236L212 230C224 258 248 270 274 284C294 295 306 306 314 318C316 270 304 232 282 198L302 190C328 224 338 262 338 296C356 260 388 238 428 226L436 242C396 258 364 292 354 332C344 378 342 442 354 470C360 484 372 492 386 498C364 494 352 498 342 506C332 494 322 494 314 508C306 498 296 494 284 496Z" fill={`url(#${uid}trunk)`} />
      <path d="M328 480C326 430 332 380 330 340M344 420C342 380 352 334 372 298M292 306C272 290 250 280 232 266" stroke="#c9746a" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".75" />
      <Crown t={NEAR} puffs={[[196, 216, 76, 50], [430, 208, 78, 52], [300, 138, 98, 68], [220, 158, 80, 56], [390, 144, 82, 58], [150, 246, 56, 34], [262, 212, 74, 46], [366, 200, 80, 48], [478, 238, 46, 28], [318, 96, 66, 44]]} />
      <FlowerBush x={374} y={510} s={0.58} bloom="#e8456a" light="#ff9ab0" />
      {/* lawn planting */}
      <Dome x={662} y={492} w={30} h={20} t={BUSH} />
      <Dome x={900} y={494} w={38} h={24} t={BUSH} />
      <Agave x={826} y={566} s={1.15} />
      <Dome x={858} y={604} w={34} h={22} t={MID} />
      <Dome x={1000} y={540} w={46} h={28} t={BUSH} />
      <Pot x={560} y={598} s={0.92} />
      <Agave x={500} y={622} s={0.6} />
      {/* right tree */}
      <ellipse cx="1096" cy="496" rx="62" ry="10" fill="#0d3b2c" opacity=".34" />
      <path d="M1074 498C1090 480 1094 440 1092 390C1090 340 1074 306 1040 270L1056 258C1080 280 1094 296 1102 312C1104 276 1100 242 1088 210L1108 204C1122 236 1128 268 1126 300C1140 270 1160 250 1190 236L1198 250C1166 272 1138 306 1132 344C1126 392 1126 456 1138 498C1122 490 1110 494 1104 504C1096 494 1086 494 1074 498Z" fill={`url(#${uid}trunk)`} />
      <Crown t={MID} d={3} puffs={[[1176, 170, 78, 62], [1058, 190, 74, 56], [1120, 120, 80, 62], [1016, 248, 52, 36], [1096, 232, 76, 50], [1186, 242, 66, 48], [1054, 138, 52, 40]]} />
    </g>
  );
}

/** Dark, textured foliage that frames the picture, with blooms catching the light. */
export function foreground(): ReactNode {
  const dark: Tones = ["#08282a", "#0e3b34", "#175240", "#2f7a4c"];
  const mass = (list: number[][]) => list.map(([x, y, rx, ry], i) => <Puff key={i} x={x} y={y} rx={rx} ry={ry} t={dark} />);
  return (
    <g style={{ pointerEvents: "none" }}>
      {mass([[40, 646, 100, 56], [190, 666, 96, 46], [320, 678, 80, 36], [-6, 602, 62, 46]])}
      <FlowerBush x={92} y={636} s={1.15} bloom="#ee5a33" light="#ff9a6a" />
      <FlowerBush x={220} y={662} s={0.85} bloom="#ee5a33" light="#ff9a6a" />
      {[-30, -8, 14].map((a, i) => <g key={a} transform={`translate(${290 + i * 14} 664)`}><g className="w" style={sway(2.4, 6, i)}><Leaf a={a} len={74} w={12} fill="#2a6f6a" /></g></g>)}
      {mass([[1170, 616, 100, 76], [1052, 654, 104, 58], [940, 680, 88, 40], [1196, 534, 56, 48]])}
      {[[906, 668, -40, 60], [938, 670, -12, 84], [1000, 648, 24, 70], [1130, 584, -48, 76], [1186, 590, 20, 90], [1080, 628, 52, 66]].map(([x, y, a, l], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="w" style={sway(2, 7, i)}><Leaf a={a} len={l} w={l * 0.26} fill={i % 2 ? "#3a8a4a" : "#226a42"} /></g></g>
      ))}
      <Rose x={1052} y={566} r={22} c={RED} d={1} stem={84} />
      <Rose x={1094} y={612} r={19} c={RED} d={3} stem={60} />
      <Rose x={1166} y={512} r={25} c={CORAL} d={2} stem={110} />
      <Rose x={1112} y={534} r={15} c={PINK} d={5} stem={90} />
      <Rose x={1008} y={624} r={18} c={PINK} d={4} stem={50} />
      <Rose x={956} y={604} r={12} c={PINK} d={0} stem={68} />
    </g>
  );
}
