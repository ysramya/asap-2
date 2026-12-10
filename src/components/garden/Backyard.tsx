import type { CSSProperties, ReactNode } from "react";
import { Blade, Specimen, sway } from "./Meadow";

/**
 * An enclosed, lived-in backyard painted in the same botanical watercolour hand
 * as the meadow: fence and gate, two shady trees (one in a round stone bed), a
 * stepping path, planted borders, pots, string lights.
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
const INK = "#7d6654";
const LEAVES = ["#5f7d45", "#7f9858", "#4c6b42", "#9bb072", "#6f8c5c"];

/** An irregular, soft-edged pool of paint. */
function blob(x: number, y: number, rx: number, ry: number, r: R) {
  const n = 11;
  const p = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = 0.82 + r() * 0.36;
    return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
  });
  const m = (i: number) => [(p[i][0] + p[(i + 1) % n][0]) / 2, (p[i][1] + p[(i + 1) % n][1]) / 2];
  let d = `M${f(m(n - 1)[0])} ${f(m(n - 1)[1])}`;
  for (let i = 0; i < n; i++) d += `Q${f(p[i][0])} ${f(p[i][1])} ${f(m(i)[0])} ${f(m(i)[1])}`;
  return d + "Z";
}

/** A mass of foliage: two washes of colour, then individual painted leaves. */
function Foliage({ x, y, rx, ry, seed, leaves, size = 17, tone = 0 }: { x: number; y: number; rx: number; ry: number; seed: number; leaves: number; size?: number; tone?: number }) {
  const r = seeded(seed);
  return (
    <g>
      <path d={blob(x, y, rx, ry, r)} fill={LEAVES[(tone + 1) % 5]} opacity=".55" />
      <path d={blob(x + rx * 0.12, y - ry * 0.18, rx * 0.72, ry * 0.65, r)} fill={LEAVES[(tone + 3) % 5]} opacity=".6" />
      {Array.from({ length: leaves }, (_, i) => {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.06;
        const lx = x + Math.cos(a) * rx * d, ly = y + Math.sin(a) * ry * d;
        const lit = ly < y - ry * 0.15 && lx > x - rx * 0.4;
        return <Blade key={i} x={lx} y={ly} a={between(r, -140, 140)} len={between(r, size * 0.7, size * 1.25)} w={size * 0.27} fill={lit ? (i % 3 ? "#a9bd78" : "#c3cf8e") : LEAVES[(i + tone) % 5]} />;
      })}
    </g>
  );
}

function Canopy({ puffs, seed }: { puffs: [number, number, number, number][]; seed: number }) {
  return (
    <>
      {puffs.map(([x, y, rx, ry], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g className="w" style={sway(0.45 + (i % 3) * 0.12, 8 + (i % 3), i)}>
            <Foliage x={0} y={0} rx={rx} ry={ry} seed={seed + i} leaves={Math.round(rx * 0.75)} tone={i % 3} />
          </g>
        </g>
      ))}
    </>
  );
}

/** A border bed: soil shadow, low greenery, then flowers of mixed height. */
function Bed({ x, y, w, h, seed, scale = 1 }: { x: number; y: number; w: number; h: number; seed: number; scale?: number }) {
  const r = seeded(seed);
  const kinds = ["daisy", "cornflower", "sprig", "grass", "poppy", "blush", "bells", "grass", "gold", "thistle", "blossom", "pink"] as const;
  const n = Math.round(w / (17 * scale));
  return (
    <g>
      <ellipse cx={x + w / 2} cy={y + 3} rx={w * 0.58} ry={9 * scale} fill="#6d7f4a" opacity=".4" />
      <path d={blob(x + w / 2, y - 9 * scale, w * 0.52, 15 * scale, r)} fill="#7f9858" opacity=".7" />
      {Array.from({ length: n }, (_, i) => {
        const px = x + (i + r() * 0.8) * (w / n), k = kinds[Math.floor(r() * kinds.length)];
        return (
          <g key={i} transform={`translate(${f(px)} ${f(y + between(r, -7, 5))}) scale(${scale})`}>
            <g className="w" style={sway(between(r, 1, 2), between(r, 5.5, 8), px / 220)}><Specimen kind={k} h={between(r, h * 0.55, h)} r={r} /></g>
          </g>
        );
      })}
    </g>
  );
}

/** Tall slim conifer, washed in cool green. */
function Cypress({ x, h }: { x: number; h: number }) {
  const r = seeded(x);
  return (
    <g transform={`translate(${x} 390)`}>
      <path d={`M0 ${-h}C${h * 0.12} ${-h * 0.75} ${h * 0.2} ${-h * 0.25} ${h * 0.12} 0H${-h * 0.12}C${-h * 0.2} ${-h * 0.25} ${-h * 0.12} ${-h * 0.75} 0 ${-h}Z`} fill="#6c8a78" opacity=".75" />
      {Array.from({ length: 22 }, (_, i) => {
        const t = i / 22, y = -h * 0.9 + t * h * 0.88, half = h * 0.13 * Math.min(1, t * 1.8);
        return <Blade key={i} x={between(r, -half, half)} y={y} a={between(r, -25, 25)} len={15} w={3.5} fill={i % 3 ? "#527260" : "#8aa58a"} />;
      })}
    </g>
  );
}

function Fence() {
  const pickets: ReactNode[] = [];
  for (let x = -14; x < 1214; x += 25) {
    if (x > 776 && x < 896) continue; // the garden gate
    const top = 338 + ((x * 7) % 9);
    pickets.push(<path key={x} d={`M${x} 436V${top + 9}L${x + 8} ${top}L${x + 16} ${top + 9}V436Z`} fill="#efe2c8" stroke={INK} strokeWidth=".9" />);
  }
  return (
    <g>
      <path d="M-20 362H788M884 362H1220M-20 408H788M884 408H1220" stroke="#d8c5a4" strokeWidth="9" />
      {pickets}
    </g>
  );
}

/** Rose arch over a little wooden gate. */
function Gate() {
  return (
    <g transform="translate(838 436)">
      {[-30, -14, 2, 18].map((x) => <rect key={x} x={x} y="-70" width="12" height="70" fill="#c9a279" stroke={INK} strokeWidth=".9" />)}
      <path d="M-32 -56H32M-32 -18H32M-30 -20L30 -54" stroke={INK} strokeWidth="2.5" />
      <path d="M-52 4V-86A52 52 0 0 1 52 -86V4M-40 4V-86A40 40 0 0 1 40 -86V4" fill="none" stroke={INK} strokeWidth="2" />
      {Array.from({ length: 22 }, (_, i) => {
        const side = i < 6, right = i >= 16;
        const t = Math.PI * (1 - (i - 6) / 9);
        const x = side ? -46 : right ? 46 : Math.cos(t) * 46, y = side ? -i * 16 : right ? -(21 - i) * 16 : -86 - Math.sin(t) * 46;
        return (
          <g key={i} transform={`translate(${f(x)} ${f(y)})`}>
            <Blade x={0} y={0} a={(i * 67) % 360} len={17} w={4.5} fill={LEAVES[i % 5]} />
            <Blade x={0} y={0} a={(i * 139) % 360} len={14} w={4} fill={LEAVES[(i + 2) % 5]} />
            {i % 2 === 0 && <g><circle r="6.5" fill={i % 4 ? "#e8869a" : "#f6c0c8"} /><path d="M-3.5 0A3.5 3.5 0 1 1 1 3.2M-1 0A1.4 1.4 0 1 1 1 1" stroke="#b9566e" strokeWidth=".9" fill="none" /></g>}
          </g>
        );
      })}
    </g>
  );
}

function StoneRing() {
  const cx = 322, cy = 500, rx = 128, ry = 32;
  return (
    <g>
      <ellipse cx={cx} cy={cy + 16} rx={rx + 12} ry={ry} fill="#6d7f4a" opacity=".35" />
      <ellipse cx={cx} cy={cy} rx={rx - 4} ry={ry - 4} fill="#a98f6e" />
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2, x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
        return <ellipse key={i} cx={f(x)} cy={f(y)} rx={17 + (i % 3) * 2} ry={9 + (i % 2) * 2} fill={["#d9cfc0", "#c7bcae", "#e6ddcd"][i % 3]} stroke={INK} strokeWidth=".9" />;
      })}
    </g>
  );
}

function Pot({ x, y, s, kind, seed }: { x: number; y: number; s: number; kind: "blush" | "gold" | "cornflower" | "pink"; seed: number }) {
  const r = seeded(seed);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cy="2" rx="30" ry="6" fill="#6d7f4a" opacity=".4" />
      {[-12, 0, 12].map((dx, i) => (
        <g key={dx} transform={`translate(${dx} -30) rotate(${dx})`}><g className="w" style={sway(1.8, 6, i)}><Specimen kind={i === 1 ? kind : i ? "grass" : "blossom"} h={34 + i * 6} r={r} /></g></g>
      ))}
      <path d="M-22 -32H22L15 0H-15Z" fill="#cf8a66" stroke={INK} strokeWidth="1" />
      <rect x="-25" y="-37" width="50" height="8" rx="2" fill="#dd9d78" stroke={INK} strokeWidth="1" />
    </g>
  );
}

/** Warm bulbs strung between the two trees. */
function Lights() {
  const pt = (t: number): [number, number] => [f(420 + 640 * t), f(232 + 4 * t * (1 - t) * 74 + 16 * t)];
  return (
    <g>
      <path d="M420 232Q740 388 1060 248" stroke={INK} strokeWidth="1.2" fill="none" />
      {Array.from({ length: 13 }, (_, i) => {
        const [x, y] = pt((i + 0.5) / 13);
        return (
          <g key={i}>
            <circle cx={x} cy={y + 7} r="11" fill="#ffd77a" className="glow2" style={{ animationDelay: `${-i * 0.6}s` } as CSSProperties} />
            <ellipse cx={x} cy={y + 6} rx="3.6" ry="5" fill="#ffe29a" stroke="#b98a3c" strokeWidth=".8" />
          </g>
        );
      })}
    </g>
  );
}

const TRUNK = "#8a6a52";

export function scenery(): ReactNode {
  return (
    <g>
      {[[200, 130, 120, 22], [650, 96, 100, 17], [940, 190, 140, 20]].map(([x, y, rx, ry], i) => (
        <g key={x} className="cloud" style={{ "--cd": `${75 + i * 17}s` } as CSSProperties}>
          <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="var(--g-cloud)" opacity=".5" />
          <ellipse cx={x + rx * 0.3} cy={y - ry * 0.6} rx={rx * 0.5} ry={ry} fill="var(--g-cloud)" opacity=".45" />
        </g>
      ))}
      {/* distant hills and neighbouring greenery beyond the fence */}
      <path d="M-20 330C140 270 280 320 430 296C600 262 760 326 920 290C1050 264 1140 296 1220 280V440H-20Z" fill="#b7bccb" opacity=".55" />
      {[[40, 190], [96, 140], [468, 128], [520, 176], [566, 134], [690, 158], [736, 112], [956, 150], [1004, 118]].map(([x, h]) => <Cypress key={x} x={x} h={h} />)}
      {[[170, 362, 84, 46], [420, 368, 66, 40], [622, 356, 78, 54], [930, 364, 70, 42], [1180, 346, 90, 62]].map(([x, y, rx, ry], i) => (
        <Foliage key={x} x={x} y={y} rx={rx} ry={ry} seed={300 + i} leaves={42} size={15} tone={i} />
      ))}
      {/* lawn */}
      <path d="M-20 422C220 412 420 428 640 418C860 408 1040 424 1220 414V660H-20Z" fill="#b4c487" />
      <path d="M-20 500C200 470 420 520 660 496C880 474 1060 500 1220 482V660H-20Z" fill="#a5b878" opacity=".75" />
      <path d="M-20 586C260 552 500 612 780 580C980 560 1120 584 1220 570V660H-20Z" fill="#94aa69" opacity=".7" />
      <Fence />
      <Gate />
      {/* sandy path from your feet to the gate, with stepping stones */}
      <path d="M440 660C470 596 668 586 668 540C668 502 560 496 590 470C620 450 760 456 808 434H870C846 464 668 462 650 478C636 496 770 502 770 546C770 594 668 612 676 660Z" fill="#e8d3ac" stroke="#c4a87c" strokeWidth="1.5" />
      {[[560, 640, 34], [622, 604, 28], [700, 570, 25], [708, 530, 21], [650, 504, 16], [636, 480, 13], [706, 461, 11], [786, 450, 10]].map(([x, y, rx], i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={rx * 0.4} fill="#f4e8cc" stroke={INK} strokeWidth=".8" />
      ))}
      {/* planted borders hugging the fence */}
      <Bed x={-10} y={448} w={200} h={72} seed={1} scale={0.9} />
      <Bed x={452} y={442} w={220} h={52} seed={2} scale={0.75} />
      <Bed x={690} y={444} w={78} h={46} seed={3} scale={0.7} />
      <Bed x={906} y={448} w={150} h={58} seed={4} scale={0.8} />
      <Bed x={1120} y={460} w={96} h={80} seed={5} scale={0.95} />
      {/* shade tree in its stone ring */}
      <StoneRing />
      <path d="M294 506C316 480 312 440 308 404C302 356 280 320 232 288L246 276C276 292 298 308 312 328C314 284 304 246 286 216L304 208C326 240 336 272 336 300C352 266 380 244 420 230L428 244C390 262 360 294 350 332C340 378 340 450 358 506C340 498 324 500 294 506Z" fill={TRUNK} stroke={INK} strokeWidth="1.2" />
      <path d="M322 480C320 430 330 380 326 336M340 440C338 390 350 340 374 300M300 320C284 306 270 298 256 290" stroke="#b99a7c" strokeWidth="2" fill="none" strokeLinecap="round" />
      <Bed x={228} y={504} w={70} h={36} seed={6} scale={0.7} />
      <Bed x={352} y={506} w={76} h={36} seed={7} scale={0.7} />
      {/* second tree */}
      <ellipse cx="1090" cy="502" rx="60" ry="10" fill="#6d7f4a" opacity=".4" />
      <path d="M1066 504C1086 478 1086 420 1082 370C1078 322 1060 292 1030 264L1044 254C1068 272 1082 288 1092 306C1094 270 1090 240 1080 214L1098 208C1112 238 1118 266 1116 296C1130 270 1150 250 1180 238L1188 250C1156 272 1128 308 1124 348C1118 400 1116 460 1132 504C1112 496 1092 496 1066 504Z" fill={TRUNK} stroke={INK} strokeWidth="1.2" />
      <Lights />
      <Canopy seed={100} puffs={[[196, 208, 80, 52], [446, 206, 72, 48], [306, 130, 108, 70], [214, 150, 80, 56], [400, 142, 84, 58], [270, 212, 76, 46], [376, 202, 76, 46]]} />
      <Canopy seed={200} puffs={[[1180, 172, 82, 64], [1048, 198, 72, 54], [1116, 130, 86, 64], [1100, 234, 74, 46], [1190, 244, 62, 46]]} />
      {/* terracotta pots and a few tufts on the lawn */}
      <Pot x={744} y={448} s={0.7} kind="blush" seed={11} />
      <Pot x={938} y={466} s={0.75} kind="gold" seed={12} />
      <Pot x={486} y={560} s={0.95} kind="cornflower" seed={13} />
      <Pot x={448} y={574} s={0.7} kind="pink" seed={14} />
      {[[190, 560], [420, 620], [560, 520], [820, 610], [980, 540], [860, 500], [150, 520], [1040, 600]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {[-36, -12, 12, 36].map((a) => <Blade key={a} x={a / 6} y={0} a={a} len={17} w={2.6} fill="#6f8a4e" />)}
        </g>
      ))}
    </g>
  );
}

/** Flower borders in the two near corners, framing the yard. */
export function foreground(): ReactNode {
  return (
    <g style={{ pointerEvents: "none" }}>
      <Bed x={-20} y={650} w={150} h={140} seed={21} scale={1.2} />
      <Bed x={110} y={664} w={190} h={78} seed={22} scale={1.1} />
      <Bed x={300} y={674} w={110} h={46} seed={23} />
      <Bed x={830} y={674} w={110} h={46} seed={24} />
      <Bed x={920} y={664} w={170} h={80} seed={25} scale={1.1} />
      <Bed x={1070} y={650} w={150} h={138} seed={26} scale={1.2} />
    </g>
  );
}
