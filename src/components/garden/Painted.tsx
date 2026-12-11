import type { CSSProperties, ReactNode } from "react";

/**
 * The backyard is a painted illustration (public/garden/backyard.jpg, AI
 * generated). Code adds what a still painting can't: butterflies, falling
 * leaves, and light that follows the time of day.
 */
const delay = (s: number) => ({ animationDelay: `${-s}s` }) as CSSProperties;

export function scenery(): ReactNode {
  return <image href="/garden/backyard.jpg" x="0" y="-12" width="1200" height="670" preserveAspectRatio="xMidYMid slice" />;
}

function Butterfly({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="flutter" style={delay(d)}>
        <g className="wings">
          <path d="M0 0C-4 -20 -26 -22 -22 -6C-21 0 -12 2 0 1C-14 4 -17 16 -8 16C-3 15 0 8 0 3C0 8 3 15 8 16C17 16 14 4 0 1C12 2 21 0 22 -6C26 -22 4 -20 0 0Z" fill="#fffdf4" stroke="#6b4a35" strokeWidth="1.4" strokeLinejoin="round" />
        </g>
        <path d="M0 -4V10M0 -4L-5 -12M0 -4L5 -12" stroke="#4a3222" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** The garden cat, sitting on the porch and breathing softly. */
function Cat() {
  return (
    <g transform="translate(822 449)">
      <ellipse cx="3" cy="-1" rx="28" ry="5" fill="#4a2f1c" opacity=".35" />
      <g className="breathe">
        <image href="/garden/cat/porch.png" x="-30" y="-78" width="61" height="80" />
      </g>
    </g>
  );
}

export function foreground(): ReactNode {
  return (
    <g style={{ pointerEvents: "none" }}>
      {[[110, 90, 0], [250, 120, 3.2], [340, 60, 6.4], [60, 170, 8.6], [420, 90, 1.7]].map(([x, y, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="petal" style={delay(d)}><path d="M-9 0Q0 -9 10 0Q0 6 -9 0Z" fill="#7da24a" stroke="#3f5c2c" strokeWidth="1" /></g>
        </g>
      ))}
      <Cat />
      <Butterfly x={430} y={380} s={0.95} d={0} />
      <Butterfly x={660} y={400} s={0.7} d={7} />
    </g>
  );
}

/** Where the string lights hang: start, sag point, end. */
const STRINGS = [
  [[700, 285], [800, 340], [900, 280]],
  [[900, 280], [1020, 335], [1150, 270]],
  [[40, 330], [170, 385], [300, 335]],
] as const;

/**
 * Time-of-day grading over the whole painting. `night` runs from 0 (midday)
 * through about 0.15 (late afternoon) to 0.34 (full night).
 */
export function lights(uid: string, night: number): ReactNode {
  const dusk = Math.max(0, Math.min(1, night / 0.15)) * Math.max(0, Math.min(1, (0.34 - night) / 0.14));
  const dark = Math.max(0, Math.min(1, (night - 0.18) / 0.16));
  const lamp = Math.max(dark, dusk * 0.35);
  const blend = (mode: "multiply" | "screen") => ({ mixBlendMode: mode, pointerEvents: "none" }) as CSSProperties;
  return (
    <g style={{ pointerEvents: "none" }}>
      <defs>
        <linearGradient id={`${uid}dusk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98ac8" /><stop offset=".55" stopColor="#ffb27a" /><stop offset="1" stopColor="#f2a672" /></linearGradient>
        <radialGradient id={`${uid}lamp`} cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd36a" stopOpacity=".95" /><stop offset=".45" stopColor="#ffa33c" stopOpacity=".4" /><stop offset="1" stopColor="#ff8a30" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1200" height="660" fill={`url(#${uid}dusk)`} opacity={dusk * 0.1} style={blend("multiply")} />
      <rect width="1200" height="660" fill="#3a4a8c" opacity={dark * 0.52} style={blend("multiply")} />
      <g opacity={lamp} style={blend("screen")}>
        <g className="glow">
          <ellipse cx="895" cy="350" rx="120" ry="110" fill={`url(#${uid}lamp)`} />
          <ellipse cx="1150" cy="305" rx="95" ry="80" fill={`url(#${uid}lamp)`} />
        </g>
        <ellipse cx="880" cy="450" rx="220" ry="62" fill={`url(#${uid}lamp)`} opacity=".7" />
      </g>
      {/* String lights, only after dark. */}
      <g opacity={Math.max(dark, dusk * 0.6)}>
        {STRINGS.map(([a, b, c], s) => {
          // A quadratic sag from a to c, with bulbs spaced along it.
          const at = (t: number, i: 0 | 1) => (1 - t) * (1 - t) * a[i] + 2 * (1 - t) * t * b[i] + t * t * c[i];
          return (
            <g key={s}>
              <path d={`M${a}Q${b} ${c}`} fill="none" stroke="#2c1d14" strokeWidth="1.5" />
              {Array.from({ length: 9 }, (_, n) => {
                const t = (n + 0.5) / 9, x = at(t, 0), y = at(t, 1) + 5;
                return (
                  <g key={n}>
                    <circle className="glow2" style={delay(n * 0.45 + s)} cx={x} cy={y} r="14" fill={`url(#${uid}lamp)`} />
                    <circle cx={x} cy={y} r="3.6" fill="#fff2b3" />
                  </g>
                );
              })}
            </g>
          );
        })}
      </g>
      <g opacity={dark}>
        {[[480, 400], [560, 470], [340, 350], [980, 520], [720, 360], [250, 500]].map(([x, y], i) => (
          <circle key={x} className="mote" style={{ "--md": `${9 + i}s`, "--ml": `${-i * 2.1}s` } as CSSProperties} cx={x} cy={y} r="3" fill="#fff3a0" />
        ))}
      </g>
    </g>
  );
}
