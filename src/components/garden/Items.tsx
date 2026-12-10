import type { YardKind } from "@/types";
import { sway } from "./Storybook";

/**
 * Plants and furnishings painted to match the backyard (AI generated,
 * public/garden/items). Each is anchored at the middle of its base.
 */
const ART: Record<YardKind, { w: number; h: number; tall: number }> = {
  flower: { w: 224, h: 360, tall: 78 },
  shrub: { w: 393, h: 360, tall: 70 },
  creeper: { w: 337, h: 360, tall: 130 },
  tree: { w: 288, h: 360, tall: 175 },
  lantern: { w: 246, h: 360, tall: 115 },
  planter: { w: 375, h: 324, tall: 62 },
  bench: { w: 439, h: 275, tall: 72 },
  table: { w: 499, h: 238, tall: 66 },
  firepit: { w: 391, h: 283, tall: 62 },
  bbq: { w: 340, h: 360, tall: 90 },
  pond: { w: 477, h: 312, tall: 76 },
  gazebo: { w: 401, h: 360, tall: 165 },
};
const GROWTH: Partial<Record<YardKind, number[]>> = {
  flower: [0.42, 0.68, 1],
  shrub: [0.45, 0.7, 1],
  creeper: [0.55, 0.78, 1],
  tree: [0.32, 0.55, 0.78, 1],
};

/** Returns the painted art for a yard item. */
export function flatItem(kind: YardKind, growth: number, seed: number) {
  const art = ART[kind];
  if (!art) return null;
  const steps = GROWTH[kind];
  const h = art.tall * (steps ? steps[Math.min(growth, steps.length - 1)] : 1);
  const w = (h * art.w) / art.h;
  const image = <image href={`/garden/items/${kind}.png`} x={-w / 2} y={4 - h} width={w} height={h} />;
  return (
    <g>
      <ellipse cy="2" rx={w * 0.42} ry={Math.max(4, w * 0.07)} fill="#3d5a2a" opacity=".28" />
      {steps ? <g className="w" style={sway(1.8, 6, seed % 5)}>{image}</g> : image}
      {kind === "lantern" && <circle cx={w * 0.22} cy={-h * 0.6} r={h * 0.24} fill="#ffd77a" className="glow2" />}
      {kind === "firepit" && <circle cy={-h * 0.65} r={h * 0.5} fill="#ffb347" className="glow2" />}
    </g>
  );
}
