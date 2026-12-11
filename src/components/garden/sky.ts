"use client";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";

/** The sky follows the viewer's clock. Colours blend between these moments. */
type Key = { h: number; top: string; mid: string; low: string; glow: string; night: number };
const KEYS: Key[] = [
  { h: 0, top: "#1b2150", mid: "#3d3a78", low: "#7a5a92", glow: "#b9b4ee", night: 0.34 },
  { h: 4.5, top: "#2c2f68", mid: "#5f4f8e", low: "#b0749a", glow: "#c9b4e0", night: 0.28 },
  { h: 6.25, top: "#6d86c4", mid: "#e0a8b4", low: "#ffd6a8", glow: "#ffc796", night: 0.08 },
  { h: 8.5, top: "#4f9fd8", mid: "#9fd3ec", low: "#eef6e0", glow: "#fff0b8", night: 0 },
  { h: 13, top: "#3d8fd4", mid: "#86c8ee", low: "#e4f4ee", glow: "#fff3c0", night: 0 },
  { h: 16.5, top: "#464a94", mid: "#8d6aa6", low: "#f0a48c", glow: "#ffbc80", night: 0.14 },
  { h: 18.5, top: "#363a80", mid: "#7a579a", low: "#d9808a", glow: "#ffac72", night: 0.2 },
  { h: 20, top: "#262c66", mid: "#504282", low: "#946096", glow: "#d0a0c8", night: 0.28 },
  { h: 21.5, top: "#1b2150", mid: "#3d3a78", low: "#7a5a92", glow: "#b9b4ee", night: 0.34 },
  { h: 24, top: "#1b2150", mid: "#3d3a78", low: "#7a5a92", glow: "#b9b4ee", night: 0.34 },
];
const RISE = 6, SET = 19.5;

const mix = (a: string, b: string, t: number) => {
  const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t)).join(",")})`;
};

/**
 * Today's approximate sunrise and sunset, from the date and time zone only (no location
 * permission). Assumes a mid latitude; flips seasons for southern-hemisphere zones.
 */
export function sunTimes(d: Date) {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const south = /^(Australia|Antarctica)|Auckland|Sao_Paulo|Buenos_Aires|Santiago|Montevideo|Johannesburg|Maputo/.test(zone);
  const day = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / 86400000);
  const decl = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365) * (south ? -1 : 1);
  const rad = Math.PI / 180;
  const half = Math.acos(-Math.tan(40 * rad) * Math.tan(decl * rad)) / rad / 15 + 0.1;
  const jan = new Date(d.getFullYear(), 0, 1).getTimezoneOffset(), jul = new Date(d.getFullYear(), 6, 1).getTimezoneOffset();
  const noon = d.getTimezoneOffset() < Math.max(jan, jul) ? 13 : 12; // daylight saving
  return { rise: noon - half, set: noon + half };
}

/** Stretches the clock so today's sunrise and sunset land on the sky's 6:00 and 19:30. */
const toSkyHour = (h: number, { rise, set }: { rise: number; set: number }) =>
  h < rise ? (h / rise) * RISE : h <= set ? RISE + ((h - rise) / (set - rise)) * (SET - RISE) : SET + ((h - set) / (24 - set)) * (24 - SET);

export function skyAt(h: number) {
  const i = Math.max(1, KEYS.findIndex((k) => k.h >= h));
  const a = KEYS[i - 1], b = KEYS[i], t = (h - a.h) / (b.h - a.h || 1);
  const day = h >= RISE && h <= SET;
  // Sun (or moon) travels left to right along an arc.
  const p = day ? (h - RISE) / (SET - RISE) : ((h - SET + 24) % 24) / (24 - SET + RISE);
  const night = a.night + (b.night - a.night) * t;
  return {
    hour: h,
    day,
    label: h < 5 ? "night" : h < 8 ? "sunrise" : h < 12 ? "morning" : h < 17 ? "afternoon" : h < 20.5 ? "sunset" : "night",
    x: Math.round(360 + 520 * p),
    y: Math.round(330 - Math.sin(Math.PI * p) * 220),
    night,
    stars: Math.max(0, Math.min(1, (night - 0.15) / 0.3)),
    style: {
      "--g-sky1": mix(a.top, b.top, t),
      "--g-sky2": mix(a.mid, b.mid, t),
      "--g-sky3": mix(a.low, b.low, t),
      "--g-glow": mix(a.glow, b.glow, t),
    } as CSSProperties,
  };
}

/** A valid time zone from `?tz=`, if one was asked for. */
export function previewZone(): string | undefined {
  const tz = new URLSearchParams(window.location.search).get("tz");
  if (!tz) return undefined;
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return tz; } catch { return undefined; }
}

const nowHour = () => {
  // `?hour=21` previews another time of day.
  const q = new URLSearchParams(window.location.search).get("hour");
  if (q !== null && Number(q) >= 0 && Number(q) < 24) return Number(q);
  const d = new Date();
  // `?tz=Europe/London` previews the garden as seen somewhere else.
  const tz = previewZone();
  if (!tz) return d.getHours() + d.getMinutes() / 60;
  const [h, m] = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: tz }).split(":").map(Number);
  return h + m / 60;
};

/** Current time of day, refreshed every minute and when the tab becomes visible. */
export function useSky() {
  const [hour, setHour] = useState(13);
  useEffect(() => {
    const tick = () => setHour(nowHour());
    tick();
    const id = window.setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", tick); };
  }, []);
  return skyAt(typeof window === "undefined" ? hour : toSkyHour(hour, sunTimes(new Date())));
}
