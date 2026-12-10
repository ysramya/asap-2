import type { CSSProperties, ReactNode } from "react";
import { Bird, Blossom, Bush, Leaf, Rosette, Tulip, sway } from "./Storybook";

/**
 * A private backyard: the cottage and its steps on the right, a blossom tree
 * in a round stone bed with a swing on the left, a fence closing the space in,
 * and a winding path to the door. Light comes from the upper left of every form.
 */
const f = (v: number) => Math.round(v * 10) / 10;
const delay = (s: number) => ({ animationDelay: `${-s}s` }) as CSSProperties;

/** Soft clustered canopy: shaded underside, gradient body, lit crown, leaf flecks. */
function Crown({ x, y, r, uid, d, blooms = 0 }: { x: number; y: number; r: number; uid: string; d: number; blooms?: number }) {
  const lobes = [[-0.78, 0.14, 0.52], [0.8, 0.1, 0.5], [-0.42, -0.34, 0.62], [0.4, -0.38, 0.6], [0, 0.06, 0.78]];
  const shape = (dx: number, dy: number, k: number, fill: string) =>
    lobes.map(([lx, ly, lr], i) => <ellipse key={i} cx={f(lx * r + dx)} cy={f(ly * r * 0.72 + dy)} rx={f(lr * r * k)} ry={f(lr * r * k * 0.76)} fill={fill} />);
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="w" style={sway(0.5, 8 + (d % 3), d)}>
        {shape(r * 0.05, r * 0.14, 1.02, "#1f6b42")}
        {shape(0, 0, 1, `url(#${uid}leaf)`)}
        {[[-0.42, -0.5], [0.16, -0.58], [-0.1, -0.32], [-0.72, -0.1], [0.46, -0.34], [-0.4, -0.12], [0.1, -0.1], [0.72, -0.04]].map(([a, b], i) => (
          <path key={i} d={`M${f(a * r)} ${f(b * r * 0.72)}q${f(r * 0.1)} ${f(-r * 0.13)} ${f(r * 0.23)} ${f(-r * 0.03)}q${f(-r * 0.09)} ${f(r * 0.12)} ${f(-r * 0.23)} ${f(r * 0.03)}Z`} fill="#b7df62" opacity={i < 5 ? 0.9 : 0.55} />
        ))}
        {[[-0.55, -0.22], [0.3, -0.42], [0.62, 0.14], [-0.2, 0.2], [0.02, -0.55], [-0.82, 0.18], [0.36, 0.06]].slice(0, blooms).map(([a, b], i) => (
          <g key={i}>
            <Blossom x={f(a * r)} y={f(b * r * 0.72)} s={11} a={i * 43} />
            <Blossom x={f(a * r + 15)} y={f(b * r * 0.72 + 7)} s={7} a={i * 71} c="#fbb4cc" c2="#ffd3e0" />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Dome-clipped shrub from the reference, with a lit shoulder. */
function Topiary({ x, y, w, h, uid, dots }: { x: number; y: number; w: number; h: number; uid: string; dots?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="2" rx={w * 1.1} ry="8" fill="#1d5c34" opacity=".28" />
      <path d={`M${-w} 0C${-w} ${-h * 1.34} ${w} ${-h * 1.34} ${w} 0Z`} fill={`url(#${uid}leaf)`} />
      <path d={`M${w * 0.1} ${-h}C${w * 0.8} ${-h * 0.9} ${w} ${-h * 0.4} ${w} 0H${w * 0.45}C${w * 0.75} ${-h * 0.35} ${w * 0.55} ${-h * 0.75} ${w * 0.1} ${-h}Z`} fill="#1f6b42" opacity=".6" />
      {[[-0.55, -0.45], [-0.25, -0.75], [0.15, -0.55], [-0.05, -0.28], [0.45, -0.3], [-0.5, -0.15]].map(([a, b], i) => (
        dots ? <circle key={i} cx={a * w} cy={b * h} r="3.4" fill={dots} /> : <path key={i} d={`M${a * w} ${b * h}q6 -8 12 -2q-5 7 -12 2Z`} fill="#b7df62" />
      ))}
    </g>
  );
}

function Window({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-37" y="-4" width="13" height="54" rx="3" fill="#3f8f86" />
      <rect x="24" y="-4" width="13" height="54" rx="3" fill="#3f8f86" />
      {[5, 13, 21, 29, 37].map((k) => <path key={k} d={`M-35 ${k}h9M26 ${k}h9`} stroke="#2c6d68" strokeWidth="2" />)}
      <path d="M-23 50V8A23 21 0 0 1 23 8V50Z" fill="#fff4dc" />
      <path d="M-17 46V9A17 16 0 0 1 17 9V46Z" fill="#ffd56b" />
      <path d="M-17 46V9A17 16 0 0 1 -2 -6C-6 12 -12 22 -17 26Z" fill="#ffeec0" />
      <path d="M0 -6V46M-17 20H17" stroke="#fff4dc" strokeWidth="3" />
      <circle cy="20" r="30" fill="#ffd56b" className="glow2" />
      <rect x="-29" y="50" width="58" height="12" rx="3" fill="#a9603c" />
      {[-20, -7, 7, 20].map((k, i) => (
        <g key={k}><Leaf x={k} y={52} a={i % 2 ? 35 : -35} len={14} w={5} fill="#46a040" /><Blossom x={k} y={47} s={6.5} c={i % 2 ? "#f4506a" : "#ff8fb0"} c2="#ffb4c6" /></g>
      ))}
    </g>
  );
}

function Cottage({ uid }: { uid: string }) {
  return (
    <g>
      <ellipse cx="900" cy="462" rx="196" ry="16" fill="#1d5c34" opacity=".3" />
      {/* chimney and smoke */}
      <rect x="978" y="170" width="34" height="76" fill="#c4614a" />
      <rect x="1000" y="170" width="12" height="76" fill="#a64a3c" />
      <rect x="972" y="162" width="46" height="13" rx="3" fill="#f2d9b4" />
      {[0, 1, 2].map((i) => <circle key={i} className="smoke" style={{ "--sd": `${i * 2.3}s` } as CSSProperties} cx={995 + i * 5} cy={148 - i * 6} r={9 + i * 3} fill="#fff" />)}
      {/* walls */}
      <path d="M752 460V282L900 188L1048 282V460Z" fill={`url(#${uid}wall)`} />
      <path d="M752 460V282L780 264V460Z" fill="#b85b45" opacity=".45" />
      {[[792, 300], [996, 296], [1012, 308], [770, 420], [786, 432], [1016, 430], [946, 248], [840, 252], [856, 264], [980, 440], [826, 330]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="20" height="8" rx="2" fill="#c96a4c" opacity=".55" />)}
      <rect x="752" y="446" width="296" height="14" fill="#cdb49c" />
      {/* roof shadow, then tiled roof */}
      <path d="M752 282L900 188L1048 282V302L900 208L752 302Z" fill="#7d2f2c" opacity=".28" />
      <path d="M722 290L900 164L1078 290L1062 306L900 192L738 306Z" fill="#d9503f" />
      <path d="M722 290L900 164V192L738 306Z" fill="#ee6a4f" />
      {Array.from({ length: 8 }, (_, i) => {
        const k = (i + 0.6) / 8.4;
        return <path key={i} d={`M${f(900 - 170 * k)} ${f(169 + 121 * k)}q4 15 16 9M${f(900 + 170 * k)} ${f(169 + 121 * k)}q-4 15 -16 9`} stroke="#a8352f" strokeWidth="2.4" fill="none" strokeLinecap="round" />;
      })}
      <path d="M718 290L900 161L1082 290" stroke="#ffd9b8" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="900" cy="244" r="19" fill="#fff4dc" /><circle cx="900" cy="244" r="13" fill="#8fd3e8" /><path d="M900 231V257M887 244H913" stroke="#fff4dc" strokeWidth="2.5" />
      <Window x={806} y={346} />
      <Window x={994} y={346} />
      {/* door with awning */}
      <path d="M860 448V344A40 40 0 0 1 940 344V448Z" fill="#fff4dc" />
      <path d="M869 448V345A31 31 0 0 1 931 345V448Z" fill="#a04a3a" />
      <path d="M900 314V448M884 320V448M916 320V448" stroke="#7c3228" strokeWidth="2.5" />
      <circle cx="900" cy="352" r="9" fill="#ffd56b" stroke="#fff4dc" strokeWidth="2.5" />
      <circle cx="920" cy="394" r="4" fill="#ffc933" />
      {/* wreath */}
      {Array.from({ length: 10 }, (_, i) => <Leaf key={i} x={f(900 + Math.cos(i * 0.628) * 14)} y={f(384 + Math.sin(i * 0.628) * 14)} a={i * 36 + 90} len={13} w={5} fill={i % 2 ? "#46a040" : "#73bd46"} />)}
      <circle cx="900" cy="398" r="4" fill="#f4506a" />
      {[846, 954].map((x) => (
        <g key={x} transform={`translate(${x} 358)`}>
          <circle r="22" fill="#ffd56b" className="glow2" />
          <path d="M-7 -9H7L5 10H-5Z" fill="#ffe38a" stroke="#4a3a40" strokeWidth="2.5" /><path d="M-10 -9L0 -18L10 -9Z" fill="#4a3a40" />
        </g>
      ))}
      {/* steps */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={852 - i * 14} y={446 + i * 11} width={96 + i * 28} height="8" rx="3" fill="#f6ead6" />
          <rect x={852 - i * 14} y={453 + i * 11} width={96 + i * 28} height="5" rx="2" fill="#bda58e" />
        </g>
      ))}
      {/* climbing roses up the right corner */}
      <path d="M1046 462C1026 420 1056 392 1038 352C1024 320 1050 306 1036 290" stroke="#3d7d34" strokeWidth="4" fill="none" />
      {[[1044, 446], [1032, 418], [1048, 392], [1036, 362], [1030, 330], [1044, 308], [1030, 292], [1010, 284]].map(([x, y], i) => (
        <g key={y}><Leaf x={x} y={y} a={i % 2 ? 70 : -70} len={20} w={7} fill="#46a040" /><Rosette x={x + (i % 2 ? 7 : -7)} y={y - 6} s={i % 3 ? 8 : 10} c="#e8447f" c2="#ff7fab" /></g>
      ))}
    </g>
  );
}

function StoneRing({ front }: { front?: boolean }) {
  const cx = 318, cy = 490, rx = 132, ry = 34;
  if (!front)
    return (
      <g>
        <ellipse cx={cx + 8} cy={cy + 26} rx={rx + 16} ry={ry} fill="#1d5c34" opacity=".28" />
        <path d={`M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}v22A${rx} ${ry} 0 0 1 ${cx - rx} ${cy + 22}Z`} fill="#a9aec6" />
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#eef0f7" />
        <ellipse cx={cx} cy={cy + 2} rx={rx - 17} ry={ry - 10} fill="#8a6248" />
      </g>
    );
  return (
    <g>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i + 0.6) * (Math.PI / 9.2);
        const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        return <path key={i} d={`M${f(x)} ${f(y)}v22`} stroke="#8288a6" strokeWidth="2.5" />;
      })}
      {[[222, 496], [246, 506], [276, 512], [364, 512], [394, 506], [418, 494]].map(([x, y], i) => (
        <g key={x}>
          <Bush x={x} y={y + 4} s={0.28} tone={1} />
          <Blossom x={x - 7} y={y - 10} s={8} c={i % 2 ? "#f4506a" : "#ff8fb0"} c2="#ffb4c6" />
          <Blossom x={x + 9} y={y - 4} s={6.5} c={i % 2 ? "#ffb02e" : "#f4506a"} c2="#ffd06a" eye="#d96a1a" />
        </g>
      ))}
    </g>
  );
}

function Swing() {
  return (
    <g transform="translate(418 262)">
      <g className="swing">
        <path d="M-24 0L-21 158M24 0L21 158" stroke="#c9a070" strokeWidth="3.5" />
        <rect x="-33" y="156" width="66" height="11" rx="4" fill="#d98a4e" />
        <rect x="-33" y="163" width="66" height="4" rx="2" fill="#a9603c" />
        <rect x="-22" y="143" width="34" height="15" rx="7" fill="#ee5a86" />
        <path d="M-14 145v11M-2 145v11" stroke="#ffd3e0" strokeWidth="2.5" />
      </g>
    </g>
  );
}

/** A ginger cat asleep in a curl, breathing slowly. */
function Cat() {
  return (
    <g transform="translate(872 546) scale(1.35)">
      <ellipse cy="2" rx="32" ry="6" fill="#1d5c34" opacity=".3" />
      <g className="breathe">
        <ellipse cy="-13" rx="28" ry="16" fill="#f29b45" />
        <path d="M-6 -28q4 8 0 14M6 -29q5 8 2 15M17 -25q4 6 2 12" stroke="#d9762a" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <path d="M26 -10C34 4 6 8 -12 0" stroke="#d9762a" strokeWidth="8" fill="none" strokeLinecap="round" />
        <circle cx="-19" cy="-17" r="14.5" fill="#d9762a" />
        <circle cx="-19" cy="-17" r="13" fill="#ffbd6e" />
        <path d="M-32 -22L-31 -39L-19 -29ZM-18 -30L-7 -39L-7 -21Z" fill="#ffbd6e" stroke="#d9762a" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M-29 -26L-28.5 -34L-23 -29ZM-15 -29L-10 -34L-10 -26Z" fill="#f78f9f" />
        <path d="M-27 -18q3.5 3.5 7 0M-17 -18q3.5 3.5 7 0" stroke="#6b3a1e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <circle cx="-18.5" cy="-11.5" r="1.8" fill="#e8607a" />
      </g>
    </g>
  );
}

/** Quadratic strands of bulbs: [x0, y0, cx, cy, x1, y1, bulbs]. */
const STRANDS = [[-20, 236, 90, 330, 214, 252, 7], [396, 226, 566, 342, 730, 288, 10], [1062, 280, 1130, 332, 1220, 244, 5]];
const BULBS = STRANDS.flatMap(([x0, y0, cx, cy, x1, y1, n]) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 0.6) / (n + 0.4), u = 1 - t;
    return [f(u * u * x0 + 2 * u * t * cx + t * t * x1), f(u * u * y0 + 2 * u * t * cy + t * t * y1)];
  }),
);

function StringLights() {
  return (
    <g>
      {STRANDS.map(([x0, y0, cx, cy, x1, y1]) => <path key={x0} d={`M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`} stroke="#4a3430" strokeWidth="2" fill="none" />)}
      {BULBS.map(([x, y], i) => (
        <g key={i}>
          <rect x={x - 2.5} y={y} width="5" height="5" fill="#4a3430" />
          <ellipse cx={x} cy={y + 10} rx="5.5" ry="7" fill="#ffe38a" />
          <ellipse cx={x - 1.5} cy={y + 8} rx="2" ry="3" fill="#fff8d8" />
        </g>
      ))}
    </g>
  );
}

/**
 * Warm lamp light, drawn above the night tint so it stays bright after dark:
 * bulbs, windows, door lamps, and light spilling onto the path and the tree.
 */
export function lights(uid: string, night: number): ReactNode {
  const pool = (x: number, y: number, rx: number, ry: number, o = 1, key?: string | number) => <ellipse key={key ?? `${x}-${y}`} cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${uid}lamp)`} opacity={o} />;
  return (
    <g style={{ pointerEvents: "none", mixBlendMode: "screen" }} opacity={Math.min(1, 0.55 + night)}>
      <defs>
        <radialGradient id={`${uid}lamp`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffc65c" stopOpacity=".85" /><stop offset=".45" stopColor="#ff9e3d" stopOpacity=".34" /><stop offset="1" stopColor="#ff8a30" stopOpacity="0" /></radialGradient>
      </defs>
      <g className="glow">{BULBS.map(([x, y], i) => pool(x, y + 10, 24, 24, 0.9, i))}</g>
      {pool(806, 368, 62, 58)}
      {pool(994, 368, 62, 58)}
      {pool(900, 352, 34, 34)}
      {pool(846, 358, 40, 40)}
      {pool(954, 358, 40, 40)}
      {pool(890, 492, 190, 52, 0.7)}
      {pool(760, 560, 170, 54, 0.4)}
      {pool(318, 466, 190, 70, 0.45)}
      {pool(418, 410, 76, 70, 0.4)}
    </g>
  );
}

const cloud = "M-70 14C-86 14 -86 -4 -64 -4C-60 -22 -30 -24 -20 -12C-12 -34 30 -34 36 -10C52 -20 74 -8 68 2C92 0 92 14 74 14Z";
const PATH = "M430 660C470 590 660 596 668 552C676 512 610 504 648 486C690 466 800 470 866 468H938C890 486 748 484 730 500C712 518 804 524 802 566C798 618 690 622 668 660Z";

export function scenery(uid: string): ReactNode {
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}leaf`} x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stopColor="#8fce4a" /><stop offset=".5" stopColor="#4fa843" /><stop offset="1" stopColor="#2c8044" /></linearGradient>
        <linearGradient id={`${uid}wall`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f6a878" /><stop offset="1" stopColor="#df7a58" /></linearGradient>
        <linearGradient id={`${uid}lawn`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8d84c" /><stop offset="1" stopColor="#5fa536" /></linearGradient>
        <linearGradient id={`${uid}trunk`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b9735a" /><stop offset=".45" stopColor="#94533f" /><stop offset="1" stopColor="#6e3a30" /></linearGradient>
      </defs>
      {[[150, 92, 0.95, 80], [560, 74, 0.7, 96], [690, 160, 0.9, 72], [1100, 80, 0.8, 88]].map(([x, y, s, t]) => (
        <g key={x} className="cloud" style={{ "--cd": `${t}s` } as CSSProperties}>
          <path transform={`translate(${x} ${y}) scale(${s})`} d={cloud} fill="var(--g-cloud)" />
        </g>
      ))}
      {/* neighbourhood beyond the fence */}
      <path d="M-20 332C140 276 300 318 450 300C600 262 720 318 880 296C1040 268 1130 300 1220 290V440H-20Z" fill="#b5dd78" />
      {[[40, 190], [82, 140], [488, 150], [520, 108], [632, 168], [668, 122], [1130, 176], [1172, 128]].map(([x, h]) => (
        <g key={x} transform={`translate(${x} 390)`}>
          <path d={`M0 ${-h}C${h * 0.24} ${-h * 0.62} ${h * 0.21} 0 0 0C${-h * 0.21} 0 ${-h * 0.24} ${-h * 0.62} 0 ${-h}Z`} fill="#3d9457" />
          <path d={`M0 ${-h}C${h * 0.24} ${-h * 0.62} ${h * 0.21} 0 0 0Z`} fill="#2d7a4a" />
        </g>
      ))}
      {[[110, 362, 1.15, 0], [220, 372, 0.85, 1], [560, 366, 1.2, 1], [660, 378, 0.8, 0], [1096, 360, 1.3, 0], [1190, 372, 1, 1]].map(([x, y, s, t]) => <Bush key={x} x={x} y={y} s={s} tone={t} />)}
      {/* a deep wall of greenery so the yard feels tucked away */}
      {[-10, 130, 250, 370, 500, 610, 720, 1090, 1210].map((x, i) => <Bush key={`b${x}`} x={x} y={372} s={1.9 + (i % 3) * 0.22} tone={2} />)}
      {[50, 190, 310, 440, 560, 668, 760, 1050, 1150].map((x, i) => <Bush key={`m${x}`} x={x} y={398} s={1.35 + (i % 2) * 0.25} tone={i % 2 ? 0 : 2} />)}
      {/* lawn */}
      <path d="M-20 432C300 420 600 438 900 428C1040 424 1140 430 1220 426V660H-20Z" fill={`url(#${uid}lawn)`} />
      {/* fence closes the yard in */}
      {[384, 428].map((y) => <g key={y}><rect x="-20" y={y} width="1240" height="11" fill="#b8733f" /><rect x="-20" y={y + 8} width="1240" height="3" fill="#8f542c" /></g>)}
      {Array.from({ length: 41 }, (_, i) => (
        <g key={i} transform={`translate(${-12 + i * 30.4} 454)`}>
          <path d="M0 0V-98Q0 -108 11 -110Q22 -108 22 -98V0Z" fill="#e0a266" />
          <path d="M15 0V-108Q22 -105 22 -98V0Z" fill="#c4834a" />
          <circle cx="9" cy="-64" r="1.7" fill="#7a4524" /><circle cx="9" cy="-21" r="1.7" fill="#7a4524" />
        </g>
      ))}
      <ellipse cx="560" cy="456" rx="660" ry="12" fill="#3f8030" opacity=".28" />
      {/* ivy and little blooms spilling over the fence */}
      {Array.from({ length: 64 }, (_, i) => {
        const x = -10 + i * 19, drop = [0, 8, 18, 30, 14, 4][i % 6];
        return (
          <g key={`iv${i}`}>
            <Leaf x={x} y={346 + drop * 0.5} a={150 + ((i * 47) % 70)} len={17} w={7} fill={i % 2 ? "#4f9a3c" : "#37803a"} />
            <Leaf x={x + 7} y={346 + drop} a={100 + ((i * 83) % 150)} len={14} w={6} fill={i % 3 ? "#5fac40" : "#2f7236"} />
            {i % 7 === 3 && <Blossom x={x} y={352 + drop} s={7} c="#fbb4cc" c2="#ffd9e4" />}
          </g>
        );
      })}
      <Bird x={534} y={345} s={0.95} body="#52b6e6" wing="#2573b8" belly="#dff3fc" d={0} />
      <Bird x={594} y={345} s={0.85} body="#f4793a" wing="#cf4526" belly="#ffd9a0" flip d={2.6} />
      {/* planting along the fence */}
      <Topiary x={72} y={466} w={62} h={80} uid={uid} dots="#fff3b0" />
      <Topiary x={162} y={462} w={42} h={46} uid={uid} />
      <Topiary x={534} y={462} w={46} h={56} uid={uid} dots="#ffb4c6" />
      <Topiary x={610} y={460} w={34} h={36} uid={uid} />
      <Topiary x={1110} y={470} w={58} h={64} uid={uid} />
      {[[488, 458], [572, 466], [640, 458], [126, 478]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><g className="w" style={sway(3, 5, i)}><Tulip h={34} c={i % 2 ? "#ff9a2e" : "#e8374a"} c2={i % 2 ? "#ffbe55" : "#ff6b6b"} /></g></g>)}
      {/* path to the door */}
      <path d={PATH} transform="translate(0 5)" fill="#b98a4e" opacity=".55" />
      <path d={PATH} fill="#f6dca6" />
      {[[560, 628, 26], [626, 598, 20], [718, 566, 19], [734, 534, 15], [690, 508, 12], [712, 487, 10], [796, 478, 10]].map(([x, y, r]) => (
        <g key={x}><ellipse cx={x} cy={y + 3} rx={r} ry={r * 0.38} fill="#d9b678" /><ellipse cx={x} cy={y} rx={r} ry={r * 0.38} fill="#fff0cd" /></g>
      ))}
      <StringLights />
      <Cottage uid={uid} />
      {/* clipped balls in pots beside the steps */}
      {[788, 1056].map((x) => (
        <g key={x} transform={`translate(${x} 482)`}>
          <ellipse cy="2" rx="24" ry="6" fill="#1d5c34" opacity=".3" />
          <path d="M-17 -30H17L12 0H-12Z" fill="#e0815a" /><path d="M5 -30H17L12 0H5Z" fill="#c4633f" /><rect x="-20" y="-36" width="40" height="9" rx="3" fill="#ee9a70" />
          <circle cy="-56" r="21" fill={`url(#${uid}leaf)`} /><path d="M-13 -64q8 -11 18 -8q-8 3 -10 10Z" fill="#b7df62" />
        </g>
      ))}
      {/* the old tree in its stone bed, with a swing */}
      <StoneRing />
      <path d="M262 496C292 474 296 436 294 390C292 336 272 296 218 258L240 240C266 258 286 272 300 292C304 244 292 206 270 174L298 164C322 200 330 236 330 270C352 242 392 232 458 252L456 270C406 262 366 276 346 306C332 340 330 420 340 456C346 476 360 488 380 498C356 492 338 496 326 506C314 492 296 494 262 496Z" fill={`url(#${uid}trunk)`} />
      <path d="M308 470C306 424 312 372 308 330M322 380C324 340 336 306 362 284M284 312C268 288 254 276 240 264" stroke="#d09478" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity=".8" />
      <StoneRing front />
      <Swing />
      <Crown x={1196} y={96} r={92} uid={uid} d={2} blooms={4} />
      <Crown x={1112} y={26} r={78} uid={uid} d={5} blooms={3} />
      <Crown x={96} y={96} r={70} uid={uid} d={3} blooms={2} />
      <Crown x={178} y={208} r={86} uid={uid} d={0} blooms={4} />
      <Crown x={438} y={182} r={84} uid={uid} d={2} blooms={5} />
      <Crown x={262} y={130} r={104} uid={uid} d={4} blooms={5} />
      <Crown x={376} y={102} r={80} uid={uid} d={1} blooms={3} />
      <Crown x={300} y={206} r={72} uid={uid} d={3} blooms={4} />
      <Cat />
      {/* watering can */}
      <g transform="translate(250 564)">
        <ellipse cy="2" rx="30" ry="6" fill="#1d5c34" opacity=".3" />
        <path d="M-18 -34H18L15 0H-15Z" fill="#4fb3a8" /><path d="M4 -34H18L15 0H4Z" fill="#3a948c" />
        <path d="M16 -24L40 -40L45 -34L18 -10Z" fill="#4fb3a8" /><ellipse cx="43" cy="-38" rx="4" ry="8" transform="rotate(45 43 -38)" fill="#7fd0c6" />
        <path d="M-16 -32C-34 -34 -32 -8 -15 -10M-12 -34C-10 -50 10 -50 12 -34" stroke="#3a948c" strokeWidth="4.5" fill="none" />
      </g>
      {[[188, 530], [380, 596], [470, 500], [840, 604], [960, 540], [610, 568]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="w" style={sway(2.5, 5, i)}>{[-32, -10, 12, 34].map((a) => <Leaf key={a} a={a} len={16} w={3.2} fill="#559a30" />)}</g></g>
      ))}
    </g>
  );
}

/** Flower beds in the near corners that frame the view, petals and butterflies. */
export function foreground(): ReactNode {
  const tulips = [[218, 62], [256, 44], [300, 56], [346, 34], [872, 36], [918, 58], [962, 46], [1004, 66]];
  return (
    <g style={{ pointerEvents: "none" }}>
      <defs>
        <radialGradient id="cozy-edge" cx=".52" cy=".55" r=".72"><stop offset=".55" stopColor="#4a2410" stopOpacity="0" /><stop offset="1" stopColor="#4a2410" stopOpacity=".42" /></radialGradient>
      </defs>
      <rect width="1200" height="660" fill="#ff9a3c" opacity=".1" style={{ mixBlendMode: "multiply" }} />
      <rect width="1200" height="660" fill="url(#cozy-edge)" />
      <Bush x={34} y={662} s={1.75} tone={2} />
      <Bush x={156} y={684} s={1.2} tone={1} />
      <Bush x={1062} y={684} s={1.2} tone={1} />
      <Bush x={1172} y={660} s={1.8} tone={2} />
      {[[36, 586], [86, 560], [120, 614], [58, 634], [170, 634], [12, 546]].map(([x, y], i) => <Blossom key={x} x={x} y={y} s={i % 2 ? 15 : 12} c="#ff6f3c" c2="#ff9456" eye="#d9481a" a={i * 23} />)}
      {[[1066, 620, 18], [1120, 566, 22], [1172, 614, 17], [1148, 520, 13], [1032, 648, 13], [1190, 566, 14]].map(([x, y, s]) => <Rosette key={x} x={x} y={y} s={s} />)}
      {tulips.map(([x, h], i) => (
        <g key={x} transform={`translate(${x} 654)`}>
          <g className="w" style={sway(3, 4.6 + (i % 3) * 0.6, i * 0.5)}><Tulip h={h} c={i % 3 ? "#e8374a" : "#ee5a86"} c2={i % 3 ? "#ff6b6b" : "#fb8cab"} /></g>
        </g>
      ))}
      {[[170, 250, 0], [320, 240, 4], [430, 220, 7.5], [250, 190, 2]].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="petal" style={delay(d)}><path d="M0 0C-7 -3 -6 -11 0 -10C7 -9 7 -2 0 0Z" fill="#f78fb3" /></g></g>
      ))}
      <g transform="translate(560 420)">
        <g className="flutter">
          <g className="wings"><path d="M0 0C-4 -16 -22 -14 -15 -2C-20 8 -6 12 0 2C6 12 20 8 15 -2C22 -14 4 -16 0 0Z" fill="#ffc933" /></g>
          <rect x="-1.2" y="-7" width="2.4" height="13" rx="1.2" fill="#5b3a2a" />
        </g>
      </g>
    </g>
  );
}
