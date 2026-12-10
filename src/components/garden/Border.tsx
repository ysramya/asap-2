import type { CSSProperties, ReactNode } from "react";

/**
 * The planted border: bold flat shapes with a few light strokes, in the manner
 * of a gouache garden print. Every plant is drawn from its base at (0,0) so it
 * sways around the soil.
 */
type R = () => number;
const between = (r: R, a: number, b: number) => a + (b - a) * r();
const pick = <T,>(r: R, list: T[]) => list[Math.floor(r() * list.length)];
const n = (v: number) => Math.round(v * 10) / 10;

const LEAF = ["#1f6b45", "#2f8a52", "#4e9a4a", "#7fb04f", "#2c7a68"];
const BLOOM = ["#ee2f7b", "#e8384f", "#ff8a5c", "#f7a21b", "#ff6f91", "#b0479c"];

/** Pointed leaf with a pale midrib, rooted at (x,y), angle in degrees from upright. */
export function Leaf({ x = 0, y = 0, a, len, w, fill }: { x?: number; y?: number; a: number; len: number; w: number; fill: string }) {
  return (
    <g transform={`translate(${n(x)} ${n(y)}) rotate(${n(a)})`}>
      <path d={`M0 0C${n(w)} ${n(-len * 0.3)} ${n(w * 0.8)} ${n(-len * 0.75)} 0 ${n(-len)}C${n(-w * 0.8)} ${n(-len * 0.75)} ${n(-w)} ${n(-len * 0.3)} 0 0Z`} fill={fill} />
      <path d={`M0 -2Q${n(w * 0.15)} ${n(-len * 0.5)} 0 ${n(-len * 0.86)}`} stroke="#d9edb0" strokeWidth="1" fill="none" opacity=".55" strokeLinecap="round" />
    </g>
  );
}

const stem = (h: number, lean: number) => <path d={`M0 0Q${n(-lean * 0.4)} ${n(-h * 0.55)} ${n(lean)} ${n(-h)}`} stroke="#3f7d43" strokeWidth="3" fill="none" strokeLinecap="round" />;

function Tulips(r: R) {
  const color = pick(r, ["#ff8a5c", "#e8384f", "#f7a21b", "#ff6f91"]);
  return [0, 1, 2].map((i) => {
    const h = between(r, 72, 134), lean = (i - 1) * between(r, 12, 24);
    return (
      <g key={i}>
        {stem(h, lean)}
        <Leaf a={(i - 1) * 24 + between(r, -8, 8)} len={h * 0.5} w={8} fill={LEAF[i + 1]} />
        <g transform={`translate(${n(lean)} ${n(-h)}) rotate(${n(lean * 0.5)})`}>
          <path d="M-13 -16C-15 2 -8 8 0 8C8 8 15 2 13 -16L6 -7L0 -19L-6 -7Z" fill={color} />
          <path d="M0 -19C-8 -8 -6 2 0 8C6 2 8 -8 0 -19Z" fill="#fff" opacity=".22" />
        </g>
      </g>
    );
  });
}

function Spire(r: R) {
  const color = pick(r, ["#ee2f7b", "#8e5bb5", "#5a73c4", "#e8384f"]);
  const h = between(r, 100, 150);
  return (
    <>
      {[-58, -30, 30, 58, -8, 12].map((a, i) => <Leaf key={i} a={a} len={between(r, 40, 68)} w={7} fill={LEAF[i % 3]} />)}
      {stem(h, 0)}
      {Array.from({ length: 13 }, (_, i) => {
        const t = i / 13, x = (i % 2 ? 1 : -1) * (11 - t * 8), y = -h * (0.45 + t * 0.58), s = 8.5 - t * 4.5;
        return (
          <g key={`b${i}`}>
            <ellipse cx={n(x)} cy={n(y)} rx={n(s)} ry={n(s * 1.15)} fill={color} />
            <circle cx={n(x - s * 0.3)} cy={n(y - s * 0.35)} r={n(s * 0.28)} fill="#fff" opacity=".4" />
          </g>
        );
      })}
    </>
  );
}

function Daisies(r: R) {
  const petal = pick(r, ["#fffaf0", "#fffaf0", "#ff7ab0", "#b0479c"]);
  return (
    <>
      {[-40, -14, 16, 42].map((a, i) => <Leaf key={i} a={a} len={between(r, 22, 38)} w={9} fill={LEAF[(i + 1) % 4]} />)}
      {[0, 1, 2, 3].map((i) => {
        const x = (i - 1.5) * 15 + between(r, -4, 4), y = -between(r, 24, 56), s = between(r, 7, 10);
        return (
          <g key={`f${i}`}>
            <path d={`M0 0Q${n(x * 0.3)} ${n(y * 0.6)} ${n(x)} ${n(y)}`} stroke="#3f7d43" strokeWidth="2" fill="none" />
            <g transform={`translate(${n(x)} ${n(y)})`}>
              {[0, 45, 90, 135].map((a) => <ellipse key={a} rx={n(s * 1.15)} ry={n(s * 0.42)} fill={petal} transform={`rotate(${a})`} />)}
              <circle r={n(s * 0.38)} fill="#f7b32b" />
            </g>
          </g>
        );
      })}
    </>
  );
}

function Pompoms(r: R) {
  const color = pick(r, ["#f7861b", "#ee2f7b", "#e8384f", "#ff7ab0"]);
  return (
    <>
      {[-46, 38, -14].map((a, i) => <Leaf key={i} a={a} len={between(r, 44, 62)} w={17} fill={i % 2 ? "#2c7a68" : "#1f6b45"} />)}
      {[0, 1, 2].map((i) => {
        const x = (i - 1) * 22, h = between(r, 48, 82), s = between(r, 11, 15);
        return (
          <g key={`p${i}`}>
            {stem(h, x)}
            <g transform={`translate(${n(x)} ${n(-h)})`}>
              <circle r={n(s)} fill={color} />
              {Array.from({ length: 11 }, (_, j) => {
                const t = j * 2.4, d = Math.sqrt(j / 11) * s * 0.78;
                return <circle key={j} cx={n(Math.cos(t) * d)} cy={n(Math.sin(t) * d)} r="1.7" fill="#ffe3a8" opacity=".85" />;
              })}
            </g>
          </g>
        );
      })}
    </>
  );
}

function Strap(r: R) {
  return Array.from({ length: 9 }, (_, i) => {
    const a = -56 + i * 14 + between(r, -6, 6);
    return <Leaf key={i} a={a} len={between(r, 48, 96)} w={6.5} fill={LEAF[(i * 2) % 5]} />;
  });
}

function Bush(r: R) {
  const flowers = pick(r, BLOOM);
  const bloom = r() > 0.4;
  return (
    <>
      <path d="M-46 2C-52 -18 -34 -32 -18 -26C-14 -44 18 -46 22 -26C40 -34 54 -14 46 2Z" fill={pick(r, ["#7fb04f", "#97bf4e", "#5c9c45"])} />
      {Array.from({ length: 16 }, (_, i) => {
        const x = between(r, -36, 36), y = between(r, -26, -4);
        return bloom
          ? <g key={i}><circle cx={n(x)} cy={n(y)} r="5" fill={flowers} /><circle cx={n(x)} cy={n(y)} r="1.5" fill="#fff2c9" /></g>
          : <path key={i} d={`M${n(x)} ${n(y)}q4 -5 8 -1`} stroke="#d9edb0" strokeWidth="1.4" fill="none" strokeLinecap="round" />;
      })}
    </>
  );
}

/** Clipped cone covered in small leaf dabs. */
function Cone(r: R) {
  const h = between(r, 120, 158), w = h * 0.31;
  return (
    <>
      <path d="M0 0V-38" stroke="#4a3a25" strokeWidth="6" strokeLinecap="round" />
      <path d={`M0 ${n(-h)}C${n(w * 0.7)} ${n(-h * 0.75)} ${n(w * 1.3)} ${n(-h * 0.3)} ${n(w * 0.7)} -30Q0 -18 ${n(-w * 0.7)} -30C${n(-w * 1.3)} ${n(-h * 0.3)} ${n(-w * 0.7)} ${n(-h * 0.75)} 0 ${n(-h)}Z`} fill="#17603f" />
      {Array.from({ length: 34 }, (_, i) => {
        const t = 0.06 + (i / 34) * 0.72, y = -h + t * h, half = w * Math.min(1, t * 1.7) * 0.74;
        const x = between(r, -half, half);
        return <path key={i} d={`M${n(x)} ${n(y)}q4 1 4 7q-5 -1 -4 -7Z`} fill={i % 3 ? "#4e9a4a" : "#8cc063"} />;
      })}
    </>
  );
}

function Cypress(r: R) {
  const h = between(r, 190, 236);
  return (
    <>
      <path d={`M0 ${-n(h)}C14 ${n(-h * 0.82)} 36 ${n(-h * 0.36)} 22 -8Q0 6 -22 -8C-32 ${n(-h * 0.36)} -10 ${n(-h * 0.8)} 0 ${-n(h)}Z`} fill="#3c7a3d" />
      <path d={`M0 ${-n(h)}C14 ${n(-h * 0.82)} 36 ${n(-h * 0.36)} 22 -8Q12 -1 2 -2Z`} fill="#2c6232" />
      {Array.from({ length: 11 }, (_, i) => {
        const y = -24 - (i / 11) * (h - 60), x = (i % 2 ? 1 : -1) * between(r, 3, 12);
        return <path key={i} d={`M${n(x)} ${n(y)}q${n(-x * 0.2)} -10 ${n(-x * 0.5)} -20`} stroke="#a9d17c" strokeWidth="1.5" fill="none" strokeLinecap="round" />;
      })}
    </>
  );
}

const KINDS = { tulips: Tulips, spire: Spire, daisies: Daisies, pompoms: Pompoms, strap: Strap, bush: Bush, cone: Cone, cypress: Cypress };
type Kind = keyof typeof KINDS;

/** [kind, x, baseY, scale], listed back to front. Taller at the sides so the sky stays open. */
const BACK: [Kind, number, number, number][] = [
  ["cypress", 70, 450, 1], ["cone", 148, 454, 1], ["cypress", 876, 448, 0.92], ["cone", 322, 450, 0.85], ["cypress", 1150, 450, 1.05], ["cone", 1062, 456, 1.05],
  ["spire", 214, 456, 0.95], ["tulips", 392, 456, 0.9], ["spire", 470, 450, 0.62], ["tulips", 760, 452, 0.78], ["spire", 826, 458, 0.9], ["tulips", 960, 458, 1], ["spire", 1108, 460, 0.9], ["tulips", 20, 460, 1],
  ["strap", 270, 462, 0.8], ["strap", 540, 456, 0.55], ["strap", 700, 458, 0.6], ["strap", 910, 464, 0.85],
  ["pompoms", 120, 468, 0.9], ["pompoms", 350, 468, 0.75], ["pompoms", 870, 470, 0.8], ["pompoms", 1020, 470, 0.9],
  ["bush", 50, 474, 1], ["bush", 235, 474, 0.9], ["bush", 440, 468, 0.65], ["bush", 620, 462, 0.5], ["bush", 800, 468, 0.7], ["bush", 1180, 476, 1],
  ["daisies", 180, 480, 0.85], ["daisies", 305, 478, 0.75], ["daisies", 505, 470, 0.6], ["daisies", 735, 472, 0.65], ["daisies", 950, 482, 0.85], ["daisies", 1090, 480, 0.8],
];
const FRONT: [Kind, number, number, number][] = [
  ["strap", 22, 646, 1.35], ["pompoms", 78, 650, 1.25], ["daisies", 160, 646, 1.2], ["bush", 6, 658, 1.5],
  ["strap", 1184, 646, 1.35], ["spire", 1138, 652, 1.05], ["daisies", 1048, 648, 1.2], ["bush", 1196, 660, 1.5],
];

function plant(r: R, [kind, x, y, s]: [Kind, number, number, number], key: string): ReactNode {
  const tree = kind === "cone" || kind === "cypress";
  const period = between(r, 5.5, 8.5) * (tree ? 1.4 : 1);
  const sway = { "--a": tree ? 0.7 : 1.8, "--ta": `${n(period)}s`, "--da": `${n(-period * (1 - x / 2400))}s`, "--tb": `${n(period * 1.7)}s`, "--db": `${n(-r() * 9)}s` } as CSSProperties;
  return (
    <g key={key} transform={`translate(${x} ${y}) scale(${n(s * (y > 600 ? 1.15 : 1.32))})`}>
      <ellipse cy="1" rx={tree ? 30 : 36} ry="6" fill="var(--g-shadow)" opacity=".2" />
      <g className="w" style={sway}>{KINDS[kind](r)}</g>
    </g>
  );
}

export const backBorder = (r: R) => <g>{BACK.map((p, i) => plant(r, p, `bb${i}`))}</g>;
export const frontBorder = (r: R) => <g style={{ pointerEvents: "none" }}>{FRONT.map((p, i) => plant(r, p, `fb${i}`))}</g>;
