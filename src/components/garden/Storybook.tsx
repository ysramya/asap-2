import type { CSSProperties, ReactNode } from "react";

/**
 * Bright storybook vector garden: clear blue sky, rolling hills, blossom
 * boughs framing both sides, a picket fence with birds, bushes and tulips.
 * Flat colour with one lighter and one darker tone per shape.
 */
const f = (v: number) => Math.round(v * 10) / 10;
export const sway = (a: number, t: number, d = 0) => ({ "--a": a, "--ta": `${t}s`, "--da": `${f(-d)}s`, "--tb": `${f(t * 1.7)}s`, "--db": `${f(-d * 2)}s` }) as CSSProperties;
const delay = (s: number) => ({ animationDelay: `${-s}s` }) as CSSProperties;

export function Leaf({ x = 0, y = 0, a = 0, len, w, fill }: { x?: number; y?: number; a?: number; len: number; w: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <path d={`M0 0C${w} ${f(-len * 0.25)} ${w} ${f(-len * 0.7)} 0 ${-len}C${-w} ${f(-len * 0.7)} ${-w} ${f(-len * 0.25)} 0 0Z`} fill={fill} />
      <path d={`M0 -2V${f(-len * 0.75)}`} stroke="#fff" strokeWidth="1" opacity=".28" />
    </g>
  );
}

/** Five rounded petals. */
export function Blossom({ x = 0, y = 0, s, c = "#f78fb3", c2 = "#fbb4cc", eye = "#d9487c", a = 0 }: { x?: number; y?: number; s: number; c?: string; c2?: string; eye?: string; a?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a}) scale(${f(s / 10)})`}>
      {[0, 72, 144, 216, 288].map((r, i) => <path key={r} transform={`rotate(${r})`} d="M0 0C-8 -3 -8 -12 -2.5 -12L0 -10L2.5 -12C8 -12 8 -3 0 0Z" fill={i % 2 ? c2 : c} />)}
      <circle r="3" fill={eye} />
      <circle r="1.3" fill="#ffe27a" />
    </g>
  );
}

export function Rosette({ x, y, s, c = "#d92f86", c2 = "#f25aa6" }: { x: number; y: number; s: number; c?: string; c2?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${f(s / 10)})`}>
      <circle r="10" fill={c} />
      <path d="M-8 -2C-6 -10 7 -10 8 -1C4 -5 -3 -6 -8 -2Z" fill={c2} />
      <path d="M-6 2C-3 9 6 8 7 1M-4 -1C-2 4 4 4 4 -1C3 -5 -2 -4 -1 -1" stroke={c2} strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Tulip({ h, c = "#e8374a", c2 = "#ff6b6b" }: { h: number; c?: string; c2?: string }) {
  return (
    <>
      <path d={`M0 0Q4 ${-h / 2} 0 ${-h}`} stroke="#2f8a3c" strokeWidth="4" fill="none" />
      <Leaf a={-22} len={h * 0.8} w={9} fill="#3da147" />
      <Leaf a={26} len={h * 0.62} w={8} fill="#57b848" />
      <g transform={`translate(0 ${-h})`}>
        <path d="M-13 -22C-16 -6 -12 6 0 7C12 6 16 -6 13 -22L6 -12L0 -25L-6 -12Z" fill={c} />
        <path d="M0 7C-8 3 -8 -12 0 -25C8 -12 8 3 0 7Z" fill={c2} />
      </g>
    </>
  );
}

/** A rounded bush made of overlapping scallops. */
export function Bush({ x, y, s, tone = 0 }: { x: number; y: number; s: number; tone?: number }) {
  const [dark, mid, light] = [["#2f8038", "#46a040", "#73bd46"], ["#3f8f34", "#62ad3c", "#93cb48"], ["#236b3c", "#338744", "#54a44a"]][tone % 3];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-46, -14, 30], [46, -14, 30], [-22, -34, 32], [24, -36, 34], [0, -14, 40]].map(([cx, cy, r]) => <circle key={`${cx}`} cx={cx} cy={cy} r={r} fill={dark} />)}
      {[[-44, -20, 24], [-20, -40, 26], [24, -42, 28], [44, -20, 22], [2, -22, 30]].map(([cx, cy, r]) => <circle key={`${cx}`} cx={cx} cy={cy} r={r} fill={mid} />)}
      {[[-52, -30], [-30, -52], [-8, -40], [14, -62], [34, -50], [48, -28], [8, -20], [-24, -16], [28, -22]].map(([cx, cy]) => (
        <path key={`${cx}`} d={`M${cx} ${cy}q8 -10 15 -3q-7 10 -15 3Z`} fill={light} />
      ))}
    </g>
  );
}

export function Bird({ x, y, s, body, wing, belly, flip, d }: { x: number; y: number; s: number; body: string; wing: string; belly: string; flip?: boolean; d: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <g className="hop" style={delay(d)}>
        <path d="M-4 -8V0M5 -8V0M-8 0H-1M2 0H9" stroke="#a3622f" strokeWidth="2" strokeLinecap="round" />
        <g className="tail" style={delay(d)}><path d="M-12 -17L-34 -8L-31 -3L-8 -9Z" fill={wing} /></g>
        <ellipse cy="-18" rx="16" ry="13" fill={body} />
        <path d="M-6 -10C2 -3 14 -8 15 -17C8 -13 0 -13 -6 -10Z" fill={belly} />
        <g className="flap" style={delay(d)}><path d="M-12 -22C-2 -28 8 -22 6 -15C-2 -9 -12 -13 -17 -11Z" fill={wing} /></g>
        <g className="peck" style={delay(d)}>
          <circle cx="11" cy="-31" r="10" fill={body} />
          <path d="M8 -40Q10 -47 17 -45Q13 -43 14 -39Z" fill={wing} />
          <path d="M19 -34L29 -30L19 -27Z" fill="#f29b2c" />
          <circle cx="14" cy="-33" r="2.2" fill="#232830" /><circle cx="14.7" cy="-33.7" r=".7" fill="#fff" />
        </g>
      </g>
    </g>
  );
}

/** A flowering bough reaching in from the left edge; mirrored for the right. */
function Bough() {
  const blooms = [[40, 176, 17], [68, 204, 20], [36, 224, 15], [96, 182, 14], [112, 214, 19], [88, 238, 12], [150, 190, 16], [136, 164, 12], [178, 214, 13], [196, 196, 10], [18, 140, 18], [60, 134, 13], [100, 120, 16], [130, 98, 11], [30, 262, 16], [62, 252, 11], [232, 232, 12], [256, 250, 9], [14, 192, 13]];
  return (
    <g>
      <path d="M-40 330C10 300 40 262 62 222C90 176 150 214 214 232C240 240 262 244 284 238L282 244C256 258 220 254 196 246C150 230 104 216 82 240C56 280 26 330 -40 372Z" fill="#7a4a35" />
      <path d="M52 232C46 188 54 152 100 122C120 108 140 100 158 82L160 88C150 106 130 118 112 132C76 160 74 190 76 214ZM96 214C122 178 148 168 196 160C216 156 232 146 242 136L242 143C234 160 214 168 198 170C160 176 140 190 122 216Z" fill="#8c573e" />
      <path d="M-30 338C14 306 44 268 66 226C86 190 130 204 176 220" stroke="#a9704f" strokeWidth="4" fill="none" strokeLinecap="round" />
      {[[158, 86, 30], [150, 92, -50], [242, 138, 50], [236, 146, 120], [284, 240, 80], [270, 244, 150], [214, 232, 20], [120, 112, -70], [180, 164, -20], [74, 160, -80], [40, 206, -100], [128, 222, 160], [208, 160, 140], [96, 140, 80]].map(([x, y, a]) => (
        <Leaf key={`${x}-${y}`} x={x} y={y} a={a} len={30} w={9} fill={a % 40 ? "#4f8f3a" : "#6dab44"} />
      ))}
      {blooms.map(([x, y, s], i) => <Blossom key={i} x={x} y={y} s={s} a={i * 37} c={i % 3 ? "#f78fb3" : "#f4719f"} />)}
    </g>
  );
}

function Fence({ base }: { base: number }) {
  return (
    <g>
      {[base - 52, base - 20].map((y) => (
        <g key={y}><rect x="-20" y={y} width="1240" height="10" fill="#f6dc8c" /><rect x="-20" y={y + 7} width="1240" height="3" fill="#dcb862" /></g>
      ))}
      {Array.from({ length: 36 }, (_, i) => {
        const x = -8 + i * 34.6;
        return (
          <g key={i} transform={`translate(${f(x)} ${base})`}>
            <path d="M0 0V-68L9 -80L18 -68V0Z" fill="#fff1b8" />
            <path d="M12 0V-76L18 -68V0Z" fill="#ecd07e" />
            <circle cx="7" cy="-47" r="1.6" fill="#b8924a" /><circle cx="7" cy="-15" r="1.6" fill="#b8924a" />
          </g>
        );
      })}
    </g>
  );
}

const cloud = "M-70 14C-86 14 -86 -4 -64 -4C-60 -22 -30 -24 -20 -12C-12 -34 30 -34 36 -10C52 -20 74 -8 68 2C92 0 92 14 74 14Z";

export function scenery(): ReactNode {
  return (
    <g>
      {[[150, 78, 0.95, 80], [420, 190, 0.7, 64], [610, 70, 0.6, 96], [820, 170, 1.05, 74], [1090, 62, 0.75, 88]].map(([x, y, s, t]) => (
        <g key={x} className="cloud" style={{ "--cd": `${t}s` } as CSSProperties}>
          <path transform={`translate(${x} ${y}) scale(${s})`} d={cloud} fill="var(--g-cloud)" />
        </g>
      ))}
      {/* far hills, then nearer ones */}
      <path d="M-20 340C120 292 250 300 380 336C500 296 640 262 790 284C940 262 1090 290 1220 318V470H-20Z" fill="#a9d65c" />
      <path d="M-20 360C140 330 300 372 470 356C640 338 700 300 850 312C1000 322 1100 356 1220 348V470H-20Z" fill="#c3e26a" />
      {/* distant cypresses */}
      {[[452, 352, 70], [478, 354, 94], [504, 352, 58], [748, 316, 66], [772, 318, 46], [196, 344, 52], [1010, 336, 58]].map(([x, y, h]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d={`M0 ${-h}C${h * 0.24} ${-h * 0.6} ${h * 0.2} 0 0 0C${-h * 0.2} 0 ${-h * 0.24} ${-h * 0.6} 0 ${-h}Z`} fill="#2f8045" />
          <path d={`M0 ${-h}C${h * 0.24} ${-h * 0.6} ${h * 0.2} 0 0 0Z`} fill="#256b3c" />
        </g>
      ))}
      <path d="M-20 392C180 356 330 408 540 384C720 364 860 340 1030 372C1110 388 1170 384 1220 374V480H-20Z" fill="#a5d24c" />
      <path d="M660 318C640 346 560 372 520 440H590C600 386 656 348 672 320Z" fill="#d9b869" />
      {/* garden lawn */}
      <path d="M-20 442C300 428 600 446 900 434C1040 430 1140 436 1220 432V660H-20Z" fill="#93c83f" />
      <path d="M-20 520C220 494 460 546 720 516C940 492 1080 524 1220 506V660H-20Z" fill="#83bc39" />
      <path d="M-20 600C260 574 520 622 800 592C1000 574 1120 598 1220 584V660H-20Z" fill="#74ae33" />
      {/* bushes behind the fence */}
      <Bush x={60} y={440} s={1.5} tone={2} />
      <Bush x={180} y={446} s={1.05} />
      <Bush x={1020} y={444} s={1.05} tone={1} />
      <Bush x={1140} y={440} s={1.55} tone={2} />
      {[[300, 434, 13], [326, 426, 10], [904, 430, 12], [884, 438, 8]].map(([x, y, r]) => <ellipse key={x} cx={x} cy={y} rx={r * 1.5} ry={r} fill="#a9b4c8" />)}
      <Fence base={470} />
      {/* birds on the fence pickets */}
      <Bird x={354} y={392} s={1.15} body="#7cc6ee" wing="#3f8fd0" belly="#dff3fc" d={0} />
      <Bird x={426} y={392} s={1.25} body="#52b6e6" wing="#2573b8" belly="#bfe8f8" flip d={2.3} />
      <Bird x={770} y={392} s={1.2} body="#f4793a" wing="#cf4526" belly="#ffd9a0" d={4.1} />
      <Bird x={838} y={392} s={1.05} body="#c9a072" wing="#8f6a46" belly="#f6e8cf" flip d={1.2} />
      {/* planting along the foot of the fence */}
      {[[40, 486, 0.9, 1], [130, 494, 0.62, 0], [1080, 492, 0.65, 1], [1172, 486, 0.95, 0]].map(([x, y, s, t]) => <Bush key={x} x={x} y={y} s={s} tone={t} />)}
      {[[24, 452], [58, 466], [96, 486], [128, 468], [150, 492]].map(([x, y], i) => <Blossom key={x} x={x} y={y} s={9} c="#ff9a2e" c2="#ffb44a" eye="#e2641a" a={i * 29} />)}
      {[[1048, 478], [1084, 460], [1128, 480], [1164, 452], [1190, 482]].map(([x, y]) => <Rosette key={x} x={x} y={y} s={12} />)}
      {/* grass tufts */}
      {[[250, 520], [372, 596], [520, 540], [690, 612], [800, 528], [960, 566], [600, 490], [210, 610], [880, 624]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="w" style={sway(2.5, 5, i)}>{[-32, -10, 12, 34].map((a) => <Leaf key={a} a={a} len={18} w={3.5} fill="#5fa032" />)}</g></g>
      ))}
      {/* blossom boughs */}
      <g className="w" style={sway(0.5, 9)}><Bough /></g>
      <g transform="translate(1200 -6) scale(-1 1)"><g className="w" style={sway(0.55, 10, 3)}><Bough /></g></g>
    </g>
  );
}

/** Bushes in the near corners, tulips along the bottom, drifting petals and butterflies. */
export function foreground(): ReactNode {
  const tulips = [[250, 66], [288, 48], [330, 74], [372, 44], [414, 58], [470, 36], [730, 40], [786, 62], [830, 46], [876, 76], [918, 52], [956, 64]];
  return (
    <g style={{ pointerEvents: "none" }}>
      <Bush x={40} y={668} s={1.8} tone={0} />
      <Bush x={180} y={686} s={1.25} tone={1} />
      <Bush x={1010} y={686} s={1.25} tone={1} />
      <Bush x={1150} y={668} s={1.85} tone={2} />
      {[[30, 590], [78, 562], [116, 612], [54, 636], [170, 628], [210, 652], [14, 552]].map(([x, y], i) => <Blossom key={x} x={x} y={y} s={i % 2 ? 13 : 10} c={i % 2 ? "#ff7f32" : "#f78fb3"} c2={i % 2 ? "#ff9f4a" : "#fbb4cc"} a={i * 23} />)}
      {[[1062, 618, 18], [1118, 572, 21], [1170, 616, 17], [1140, 520, 13], [1016, 646, 12], [1190, 560, 15], [1090, 650, 14]].map(([x, y, s]) => <Rosette key={x} x={x} y={y} s={s} />)}
      {tulips.map(([x, h], i) => (
        <g key={x} transform={`translate(${x} 652)`}>
          <g className="w" style={sway(3.2, 4.6 + (i % 3) * 0.6, i * 0.45)}><Tulip h={h} c={i % 3 ? "#e8374a" : "#ee5a86"} c2={i % 3 ? "#ff6b6b" : "#fb8cab"} /></g>
        </g>
      ))}
      {[...Array(30)].map((_, i) => (
        <g key={i} transform={`translate(${f(230 + i * 26)} 664)`}><g className="w" style={sway(3, 5, i * 0.3)}><Leaf a={((i * 37) % 50) - 25} len={22 + ((i * 13) % 24)} w={5} fill={i % 2 ? "#3f9138" : "#5aa83a"} /></g></g>
      ))}
      {[[90, 230, 0], [180, 190, 3.5], [250, 250, 7], [980, 220, 2], [1070, 180, 5.5], [1130, 260, 9]].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="petal" style={delay(d)}><path d="M0 0C-7 -3 -6 -11 0 -10C7 -9 7 -2 0 0Z" fill="#f78fb3" /></g>
        </g>
      ))}
      {[[300, 500, "#ffc933", 0], [900, 340, "#ff7fb0", 5]].map(([x, y, c, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="flutter" style={delay(d as number)}>
            <g className="wings"><path d="M0 0C-4 -16 -22 -14 -15 -2C-20 8 -6 12 0 2C6 12 20 8 15 -2C22 -14 4 -16 0 0Z" fill={c as string} /></g>
            <rect x="-1.2" y="-7" width="2.4" height="13" rx="1.2" fill="#5b3a2a" />
          </g>
        </g>
      ))}
    </g>
  );
}
