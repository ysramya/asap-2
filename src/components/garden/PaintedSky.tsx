import type { CSSProperties, ReactNode } from "react";

/**
 * Repaints the sky of the backyard painting for the time of day. A mask
 * (public/garden/sky-mask.png) keeps the colour behind the tree, fence and house.
 *
 * `h` is the sky hour, where 6 is today's sunrise and 19.5 is today's sunset.
 * `cover` is how much of the painted midday sky gets replaced.
 */
type Key = { h: number; top: string; mid: string; low: string; cover: number };
const NIGHT = { top: "#0a1038", mid: "#1d2a66", low: "#46508a", cover: 1 };
const KEYS: Key[] = [
  { h: 0, ...NIGHT },
  { h: 4.8, ...NIGHT },
  { h: 6.2, top: "#6a78c0", mid: "#f29cab", low: "#ffd08a", cover: 0.95 }, // sunrise
  { h: 8, top: "#58aef0", mid: "#bfe3f8", low: "#fff0cf", cover: 0.6 },    // morning
  { h: 11, top: "#1f8fe8", mid: "#6cc0f5", low: "#d4f0ff", cover: 0.25 },  // broad daylight
  { h: 14.5, top: "#1f8fe8", mid: "#6cc0f5", low: "#d4f0ff", cover: 0.25 },
  { h: 17.3, top: "#6c92d6", mid: "#ffc477", low: "#ffe08c", cover: 0.85 }, // golden afternoon
  { h: 19.3, top: "#4b3f8f", mid: "#ee6a6e", low: "#ffa24a", cover: 0.97 }, // sunset
  { h: 20, top: "#24246a", mid: "#5d3f88", low: "#c8648a", cover: 1 },      // dusk
  { h: 20.8, ...NIGHT },
  { h: 24, ...NIGHT },
];
const STARS = Array.from({ length: 90 }, (_, i) => [(i * 137.5) % 1200, (i * 61.8) % 320, i % 7 ? 1.3 : 2.6]);

const mix = (a: string, b: string, t: number) => {
  const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(",")})`;
};

export function paintedSky(uid: string, h: number): ReactNode {
  const i = Math.max(1, KEYS.findIndex((k) => k.h >= h));
  const a = KEYS[i - 1], b = KEYS[i], t = (h - a.h) / (b.h - a.h || 1);
  const cover = a.cover + (b.cover - a.cover) * t;
  const stars = h < 6 ? Math.min(1, (6 - h) / 1.2) : h > 19.8 ? Math.min(1, (h - 19.8) / 0.8) : 0;
  const day = h >= 6 && h <= 19.5;
  const p = (h - 6) / 13.5; // the sun's path from left to right
  const sun = { x: 380 + 440 * p, y: 300 - Math.sin(Math.PI * Math.max(0, Math.min(1, p))) * 210 };
  const low = day && (p < 0.18 || p > 0.82);
  const painting = { href: "/garden/backyard.jpg", x: 0, y: -12, width: 1200, height: 670, preserveAspectRatio: "xMidYMid slice" };
  return (
    <g style={{ pointerEvents: "none" }}>
      <defs>
        <mask id={`${uid}skymask`} maskUnits="userSpaceOnUse" x="0" y="-12" width="1200" height="670">
          <image {...painting} href="/garden/sky-mask.png" />
        </mask>
        <linearGradient id={`${uid}skyfill`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="340">
          <stop offset="0" stopColor={mix(a.top, b.top, t)} />
          <stop offset=".6" stopColor={mix(a.mid, b.mid, t)} />
          <stop offset="1" stopColor={mix(a.low, b.low, t)} />
        </linearGradient>
        <radialGradient id={`${uid}halo`}><stop offset="0" stopColor="#fff6c8" stopOpacity=".95" /><stop offset="1" stopColor="#ffd070" stopOpacity="0" /></radialGradient>
      </defs>
      <g mask={`url(#${uid}skymask)`}>
        <rect y="-12" width="1200" height="400" fill={`url(#${uid}skyfill)`} opacity={cover} />
        {/* let the painted clouds show through softly */}
        <image {...painting} opacity={stars > 0.5 ? 0.08 : 0.22} style={{ mixBlendMode: "screen" } as CSSProperties} />
        <g opacity={stars}>{STARS.map(([x, y, r], n) => <circle key={n} className={n % 5 ? undefined : "glow2"} cx={x} cy={y} r={r} fill="#fff" />)}</g>
        {day ? (
          <g transform={`translate(${sun.x} ${sun.y})`}>
            <circle r={low ? 130 : 90} fill={`url(#${uid}halo)`} />
            <circle r={low ? 38 : 30} fill={low ? "#ffb03a" : "#fff3a8"} />
          </g>
        ) : (
          <g transform="translate(560 115)">
            <circle r="80" fill={`url(#${uid}halo)`} opacity=".35" />
            <circle r="34" fill="#fdf8dc" />
            <circle cx="-9" cy="-8" r="7" fill="#e6e0bf" /><circle cx="11" cy="7" r="5" fill="#e6e0bf" /><circle cx="-5" cy="14" r="3.5" fill="#e6e0bf" />
          </g>
        )}
      </g>
    </g>
  );
}
