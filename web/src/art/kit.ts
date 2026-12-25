/** Small canvas helpers shared by everything that is drawn. */
export type C2 = CanvasRenderingContext2D;
export type Pt = readonly [number, number];

export function sheet(w: number, h: number): [HTMLCanvasElement, C2] {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return [c, c.getContext("2d")!];
}

export function rgb(hex: string): [number, number, number] {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
export function mix(a: string, b: string, t: number): string {
  const p = rgb(a);
  const q = rgb(b);
  return `#${p.map((v, i) => clamp(v + (q[i]! - v) * t).toString(16).padStart(2, "0")).join("")}`;
}
/** Shadows lean cool and lights lean warm, which keeps drawn colours lively. */
export const dark = (c: string, t: number) => mix(c, "#1c1030", t);
export const light = (c: string, t: number) => mix(c, "#fff6ea", t);
export function alpha(c: string, a: number): string {
  const [r, g, b] = rgb(c);
  return `rgba(${r},${g},${b},${a})`;
}
export function luma(c: string): number {
  const [r, g, b] = rgb(c);
  return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
}

export type Stop = readonly [number, string];
export function lin(x: C2, x0: number, y0: number, x1: number, y1: number, stops: readonly Stop[]) {
  const g = x.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
export function rad(x: C2, cx: number, cy: number, r: number, stops: readonly Stop[], fx = cx, fy = cy) {
  const g = x.createRadialGradient(fx, fy, 0, cx, cy, r);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
/** A soft round glow or shade. */
export function puff(x: C2, cx: number, cy: number, rx: number, ry: number, color: string, a: number) {
  x.save();
  x.translate(cx, cy);
  x.scale(1, ry / rx);
  x.fillStyle = rad(x, 0, 0, rx, [
    [0, alpha(color, a)],
    [0.5, alpha(color, a * 0.55)],
    [1, alpha(color, 0)],
  ]);
  x.beginPath();
  x.arc(0, 0, rx, 0, 7);
  x.fill();
  x.restore();
}
/** Smooth closed or open curve through points. */
export function curve(pts: readonly Pt[], closed = true): Path2D {
  const p = new Path2D();
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  p.moveTo(...at(0));
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  if (closed) p.closePath();
  return p;
}
export const mirror = (pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => [-x, y] as const);
/** Half an outline drawn down the right side, closed with its mirror image. */
export const both = (half: readonly Pt[]): Path2D => curve([...half, ...mirror(half).reverse()]);

export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A soft heart, `r` wide each side of its middle. */
export function heart(x: C2, cx: number, cy: number, r: number) {
  x.beginPath();
  x.moveTo(cx, cy + r * 0.95);
  x.bezierCurveTo(cx - r * 1.75, cy - r * 0.15, cx - r * 0.85, cy - r * 1.25, cx, cy - r * 0.42);
  x.bezierCurveTo(cx + r * 0.85, cy - r * 1.25, cx + r * 1.75, cy - r * 0.15, cx, cy + r * 0.95);
  x.closePath();
  x.fill();
}
