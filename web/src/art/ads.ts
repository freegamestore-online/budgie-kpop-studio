import { BRANDS, TV } from "../game/brands.ts";
import { castReady, people, waiting } from "./cast.ts";
import { alpha, type C2, dark, heart, light, lin, puff, rad } from "./kit.ts";
import type { Figure } from "./people.ts";
import type { Mood, Pose } from "./look.ts";
import { dance, idle, MOVES, posed } from "./pose.ts";
import { boards, city, plant, still } from "./room.ts";
import type { Dancer } from "./stage.ts";
type Way = { fill: string; edge: string };
const blob = (x: C2, f: Way, path: () => void, wide = 2) => {
  x.beginPath();
  path();
  x.fillStyle = f.fill;
  x.fill();
  x.lineWidth = wide;
  x.strokeStyle = f.edge;
  x.stroke();
};
const box = (x: C2, l: number, t: number, w: number, h: number, r: number) => x.roundRect(l, t, w, h, r);

/** What each brand sells, drawn around a middle point. `r` is half its height. */
export function product(x: C2, b: number, cx: number, cy: number, r: number) {
  const { c: [a, z] } = BRANDS[b]!;
  const A = { fill: a, edge: dark(a, 0.45) };
  const Z = { fill: z, edge: dark(z, 0.35) };
  const line = Math.max(1, r * 0.05);
  x.save();
  x.translate(cx, cy);
  x.lineJoin = x.lineCap = "round";
  if (b === 0) {
    // A chain with a moon and a star on a cushion
    blob(x, A, () => box(x, -r * 0.85, r * 0.3, r * 1.7, r * 0.65, r * 0.25), line);
    x.strokeStyle = z;
    x.lineWidth = r * 0.08;
    x.beginPath();
    x.ellipse(0, -r * 0.45, r * 0.6, r * 0.62, 0, 0.35, Math.PI - 0.35);
    x.stroke();
    x.save();
    x.translate(0, r * 0.32);
    x.rotate(-0.5);
    blob(x, Z, () => { x.arc(0, 0, r * 0.36, 0.7, Math.PI * 2 - 0.7); x.arc(r * 0.2, 0, r * 0.28, Math.PI * 2 - 0.95, 0.95, true); }, line);
    x.restore();
    x.fillStyle = "#fffbe2";
    for (const [px, py, s] of [[-0.55, -0.6, 0.12], [0.62, -0.35, 0.16], [0.5, 0.1, 0.09]] as const) { x.save(); x.translate(px * r, py * r); for (let i = 0; i < 2; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.ellipse(0, 0, s * r, s * r * 0.28, 0, 0, 7); x.fill(); } x.restore(); }
  } else if (b === 1) {
    const c = { fill: "#d98a3a", edge: "#8a4a16" };
    for (const [px, py, s] of [[-0.4, -0.42, 0.36], [0.4, -0.45, 0.36], [0, -0.62, 0.38], [-0.05, -0.3, 0.36]] as const) blob(x, c, () => x.ellipse(px * r, py * r, s * r, s * r * 0.8, px, 0, 7), line);
    x.fillStyle = "#f3bd72";
    for (const [px, py] of [[-0.5, -0.55], [0.3, -0.6], [-0.05, -0.75], [0.1, -0.35]] as const) { x.beginPath(); x.ellipse(px * r, py * r, r * 0.1, r * 0.05, -0.4, 0, 7); x.fill(); }
    const tub = () => { x.moveTo(-r * 0.82, -r * 0.2); x.lineTo(r * 0.82, -r * 0.2); x.lineTo(r * 0.6, r * 0.95); x.lineTo(-r * 0.6, r * 0.95); x.closePath(); };
    blob(x, { fill: "#fff8ea", edge: Z.edge }, tub, line);
    x.save(); x.clip(); x.fillStyle = z;
    for (let i = -2; i <= 2; i++) { x.beginPath(); x.moveTo(i * r * 0.4 - r * 0.1, -r * 0.2); x.lineTo(i * r * 0.4 + r * 0.1, -r * 0.2); x.lineTo(i * r * 0.29 + r * 0.07, r); x.lineTo(i * r * 0.29 - r * 0.07, r); x.fill(); }
    x.restore();
    blob(x, A, () => x.arc(0, r * 0.38, r * 0.33, 0, 7), line);
    x.fillStyle = "#fff"; heart(x, 0, r * 0.36, r * 0.17);
  } else if (b === 2) {
    const bun = { fill: "#e9a552", edge: "#94571c" };
    blob(x, bun, () => box(x, -r * 0.8, r * 0.5, r * 1.6, r * 0.42, r * 0.2), line);
    blob(x, { fill: "#7a4322", edge: "#4d2611" }, () => box(x, -r * 0.86, r * 0.24, r * 1.72, r * 0.3, r * 0.14), line);
    blob(x, { fill: "#ffd257", edge: "#c6911f" }, () => { x.moveTo(-r * 0.82, r * 0.14); x.lineTo(r * 0.82, r * 0.14); x.lineTo(r * 0.45, r * 0.4); x.lineTo(r * 0.1, r * 0.2); x.lineTo(-r * 0.5, r * 0.36); x.closePath(); }, line);
    blob(x, { fill: "#7cc661", edge: "#3f7f35" }, () => { x.moveTo(-r * 0.92, r * 0.08); for (let i = 0; i <= 8; i++) x.quadraticCurveTo((-0.92 + i * 0.23 - 0.06) * r, r * 0.26, (-0.92 + i * 0.23 + 0.02) * r, r * 0.08); x.lineTo(r * 0.85, -r * 0.05); x.lineTo(-r * 0.85, -r * 0.05); }, line);
    blob(x, bun, () => { x.moveTo(-r * 0.84, 0); x.bezierCurveTo(-r * 0.84, -r * 0.75, r * 0.84, -r * 0.75, r * 0.84, 0); x.closePath(); }, line);
    x.fillStyle = "#fff1cf";
    for (const [px, py] of [[-0.45, -0.25], [-0.15, -0.42], [0.2, -0.4], [0.48, -0.2], [0, -0.2]] as const) { x.beginPath(); x.ellipse(px * r, py * r, r * 0.06, r * 0.035, px, 0, 7); x.fill(); }
    blob(x, Z, () => { x.moveTo(-r * 0.26, -r * 0.5); x.lineTo(0, -r); x.lineTo(r * 0.26, -r * 0.5); x.quadraticCurveTo(0, -r * 0.62, -r * 0.26, -r * 0.5); }, line);
    x.fillStyle = "#fff"; x.beginPath(); x.arc(0, -r, r * 0.09, 0, 7); x.fill();
  } else if (b === 3) {
    // A hoodie on a hanger
    x.strokeStyle = "#8c6b4a"; x.lineWidth = r * 0.07;
    x.beginPath(); x.arc(0, -r * 0.88, r * 0.12, Math.PI, Math.PI * 2.4); x.lineTo(0, -r * 0.62); x.stroke();
    blob(x, A, () => { x.moveTo(-r * 0.3, -r * 0.6); x.lineTo(-r * 0.72, -r * 0.36); x.lineTo(-r * 0.95, r * 0.62); x.lineTo(-r * 0.66, r * 0.7); x.lineTo(-r * 0.52, r * 0.1); x.lineTo(-r * 0.54, r * 0.9); x.lineTo(r * 0.54, r * 0.9); x.lineTo(r * 0.52, r * 0.1); x.lineTo(r * 0.66, r * 0.7); x.lineTo(r * 0.95, r * 0.62); x.lineTo(r * 0.72, -r * 0.36); x.lineTo(r * 0.3, -r * 0.6); x.closePath(); }, line);
    blob(x, { fill: light(a, 0.3), edge: A.edge }, () => { x.moveTo(-r * 0.34, -r * 0.55); x.quadraticCurveTo(0, -r * 0.9, r * 0.34, -r * 0.55); x.quadraticCurveTo(0, -r * 0.1, -r * 0.34, -r * 0.55); }, line);
    blob(x, { fill: light(a, 0.25), edge: A.edge }, () => { x.moveTo(-r * 0.3, r * 0.3); x.lineTo(r * 0.3, r * 0.3); x.lineTo(r * 0.42, r * 0.65); x.lineTo(-r * 0.42, r * 0.65); x.closePath(); }, line);
    x.strokeStyle = z; x.lineWidth = r * 0.05;
    x.beginPath(); x.moveTo(-r * 0.1, -r * 0.3); x.lineTo(-r * 0.12, r * 0.05); x.moveTo(r * 0.1, -r * 0.3); x.lineTo(r * 0.12, r * 0.02); x.stroke();
  } else if (b === 4) {
    x.rotate(-0.16);
    blob(x, A, () => { x.moveTo(-r * 0.85, -r * 0.5); x.quadraticCurveTo(-r * 0.6, -r * 0.35, -r * 0.3, -r * 0.55); x.quadraticCurveTo(0, -r * 0.1, r * 0.45, 0); x.quadraticCurveTo(r * 1, r * 0.08, r * 0.98, r * 0.42); x.lineTo(-r * 0.88, r * 0.42); x.quadraticCurveTo(-r, 0, -r * 0.85, -r * 0.5); }, line);
    blob(x, { fill: "#fffaf0", edge: Z.edge }, () => box(x, -r * 0.95, r * 0.36, r * 1.98, r * 0.26, r * 0.13), line);
    blob(x, Z, () => { x.moveTo(-r * 0.75, r * 0.3); x.quadraticCurveTo(-r * 0.2, r * 0.25, r * 0.1, -r * 0.1); x.quadraticCurveTo(-r * 0.1, r * 0.34, -r * 0.6, r * 0.34); }, line * 0.6);
    x.strokeStyle = "#fff"; x.lineWidth = r * 0.07;
    x.beginPath(); for (let i = 0; i < 3; i++) { x.moveTo((-0.3 + i * 0.2) * r, (-0.38 + i * 0.16) * r); x.lineTo((-0.08 + i * 0.2) * r, (-0.46 + i * 0.17) * r); } x.stroke();
  } else if (b === 5) {
    blob(x, A, () => box(x, -r * 0.45, -r * 0.85, r * 0.9, r * 1.75, r * 0.16), line);
    x.save(); x.clip(); x.fillStyle = z;
    x.beginPath(); x.moveTo(-r, r * 0.3); x.bezierCurveTo(-r * 0.2, -r * 0.3, r * 0.1, r * 0.9, r, r * 0.05); x.lineTo(r, r); x.lineTo(-r, r); x.fill();
    x.fillStyle = alpha("#ffffff", 0.45); x.fillRect(-r * 0.36, -r, r * 0.12, r * 2);
    x.fillStyle = alpha("#ffffff", 0.8); for (const [px, py, s] of [[0.1, 0.5, 0.07], [0.25, 0.3, 0.05], [-0.08, 0.68, 0.05], [0.2, 0.7, 0.06]] as const) { x.beginPath(); x.arc(px * r, py * r, s * r, 0, 7); x.fill(); }
    x.restore();
    blob(x, { fill: "#ff9d3c", edge: "#b45a10" }, () => x.arc(r * 0.05, -r * 0.22, r * 0.25, 0, 7), line);
    blob(x, { fill: "#6fbf5a", edge: "#357a2c" }, () => x.ellipse(r * 0.2, -r * 0.48, r * 0.14, r * 0.07, -0.6, 0, 7), line * 0.7);
    blob(x, { fill: "#e6e9f2", edge: "#8b90a5" }, () => x.ellipse(0, -r * 0.85, r * 0.41, r * 0.09, 0, 0, 7), line);
  } else if (b === 6) {
    x.strokeStyle = A.edge; x.lineWidth = r * 0.26;
    x.beginPath(); x.arc(0, 0, r * 0.72, Math.PI, 0); x.stroke();
    x.strokeStyle = a; x.lineWidth = r * 0.19;
    x.beginPath(); x.arc(0, 0, r * 0.72, Math.PI, 0); x.stroke();
    for (const s of [-1, 1]) { blob(x, A, () => box(x, s * r * 0.72 - r * 0.22, -r * 0.1, r * 0.44, r * 0.85, r * 0.2), line); blob(x, Z, () => box(x, s * r * 0.56 - r * 0.13, 0, r * 0.26, r * 0.66, r * 0.13), line); }
    x.strokeStyle = z; x.lineWidth = r * 0.07;
    x.beginPath(); for (let i = -2; i <= 2; i++) { const k = [0.12, 0.28, 0.4, 0.28, 0.12][i + 2]! * r; x.moveTo(i * r * 0.12, r * 0.3 - k * 0.6); x.lineTo(i * r * 0.12, r * 0.3 + k * 0.6); } x.stroke();
  } else if (b === 7) {
    x.rotate(-0.1);
    blob(x, { fill: "#fff", edge: "#a7a090" }, () => box(x, -r * 0.55, -r * 0.8, r * 1.35, r * 1.65, r * 0.08), line);
    blob(x, A, () => box(x, -r * 0.65, -r * 0.88, r * 1.35, r * 1.65, r * 0.1), line);
    x.strokeStyle = "#7f7a8c"; x.lineWidth = r * 0.06;
    x.beginPath(); for (let i = 0; i < 7; i++) { x.moveTo(-r * 0.76, (-0.7 + i * 0.22) * r); x.lineTo(-r * 0.54, (-0.7 + i * 0.22) * r); } x.stroke();
    blob(x, Z, () => box(x, -r * 0.3, -r * 0.55, r * 0.75, r * 0.45, r * 0.06), line * 0.7);
    x.fillStyle = "#ff8fb4"; heart(x, r * 0.08, r * 0.3, r * 0.22);
    x.translate(r * 0.78, 0); x.rotate(0.5);
    blob(x, { fill: "#ffd24d", edge: "#b98412" }, () => x.rect(-r * 0.07, -r * 0.7, r * 0.14, r * 1.2), line * 0.7);
    blob(x, { fill: "#f6dcb4", edge: "#8a6a3a" }, () => { x.moveTo(-r * 0.07, r * 0.5); x.lineTo(r * 0.07, r * 0.5); x.lineTo(0, r * 0.72); x.closePath(); }, line * 0.7);
  } else {
    blob(x, { fill: "#e8b06a", edge: "#9a6426" }, () => { x.moveTo(-r * 0.42, r * 0.02); x.lineTo(r * 0.42, r * 0.02); x.lineTo(0, r); x.closePath(); }, line);
    x.save(); x.clip(); x.strokeStyle = alpha("#9a6426", 0.6); x.lineWidth = line;
    x.beginPath(); for (let i = -4; i < 6; i++) { x.moveTo(i * r * 0.2 - r, 0); x.lineTo(i * r * 0.2 + r * 0.3, r); x.moveTo(i * r * 0.2 + r, 0); x.lineTo(i * r * 0.2 - r * 0.3, r); } x.stroke(); x.restore();
    for (const [px, py, c] of [[-0.3, -0.14, a], [0.3, -0.14, z], [0, -0.55, "#fff0c4"]] as const) { blob(x, { fill: c, edge: dark(c, 0.32) }, () => x.arc(px * r, py * r, r * 0.37, 0, 7), line); x.fillStyle = alpha("#ffffff", 0.6); x.beginPath(); x.ellipse((px - 0.12) * r, (py - 0.16) * r, r * 0.1, r * 0.06, -0.6, 0, 7); x.fill(); }
    blob(x, { fill: "#e8415f", edge: "#8f1c34" }, () => x.arc(r * 0.04, -r * 0.92, r * 0.09, 0, 7), line * 0.7);
  }
  x.restore();
}

const text = (x: C2, s: string, cx: number, cy: number, size: number, wide: number, fill: string, edge: string) => {
  x.save();
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.lineJoin = "round";
  x.font = `800 ${size}px Fredoka, ui-rounded, system-ui, sans-serif`;
  const k = Math.min(1, wide / x.measureText(s).width);
  x.translate(cx, cy);
  x.scale(k, k);
  x.lineWidth = size * 0.26;
  x.strokeStyle = edge;
  x.strokeText(s, 0, 0);
  x.fillStyle = fill;
  x.fillText(s, 0, 0);
  x.restore();
};
const glow = (x: C2, cx: number, cy: number, r: number, c: string, a: number) => {
  x.fillStyle = rad(x, cx, cy, r, [[0, alpha(c, a)], [1, alpha(c, 0)]]);
  x.fillRect(cx - r, cy - r, r * 2, r * 2);
};

/** Everyone in the picture: whoever is in front, larger, and the rest behind. */
function stand(x: C2, w: number, h: number, dpr: number, t: number, cast: Dancer[], star: number, o: { mood: Mood; beat?: number; foot: number; big: number; left?: number }) {
  if (!castReady()) return waiting(x, w, h);
  const front = cast.find((d) => d.id === star) ?? cast[0]!;
  const rest = cast.filter((d) => d !== front);
  const tall = h * o.big;
  const s = tall / 1.75;
  const mid = w * (o.left ?? 0.5);
  const list: Figure[] = rest.map((d, i) => {
    const row = i >= 6 ? 1 : 0;
    const n = Math.min(6, rest.length - row * 6);
    const k = row ? i - 6 : i;
    const wide = Math.min(w * 0.94, n * s * 0.52 + s * 0.6);
    // The place in the middle is left free for whoever is in front
    const side = k % 2 ? 1 : -1;
    const step = (Math.floor(k / 2) + 0.5) / Math.ceil(n / 2);
    const z = 0.8 - row * 0.1;
    const px = Math.max(s * 0.2, Math.min(w - s * 0.2, w / 2 + side * (s * 0.24 + step * (wide / 2 - s * 0.24))));
    const blink = (t + i * 1.37) % 3.9 < 0.1;
    return { d, x: px, y: h * o.foot - s * 0.12 - row * s * 0.12, s: s * z, pose: posed(d.id, i, t), mood: blink ? "blink" : o.mood, still: !t };
  });
  list.reverse();
  const pose: Pose = o.beat !== undefined ? dance(MOVES[front.id % MOVES.length]!, o.beat) : t ? idle(t, front.id % 5) : posed(front.id, 0, t);
  list.push({ d: front, x: mid, y: h * o.foot, s, pose, mood: (t * 0.9) % 4 < 0.1 && t ? "blink" : o.mood, still: !t });
  for (const f of list) puff(x, f.x, f.y, f.s * 0.19, f.s * 0.035, "#3a1c4a", 0.4);
  people(x, w, h, dpr, list, t);
}

/** The scene of an advert: the brand's colours, its product and the group. */
export function advert(x: C2, w: number, h: number, dpr: number, t: number, o: { b: number; place: number; cast: Dancer[]; star: number; rolling?: boolean }) {
  const { n, c: [a, z] } = BRANDS[o.b]!;
  const floor = h * 0.74;
  still(x, `ad${o.b}-${o.place}`, w, h, (x) => {
    if (o.place === 1) {
      x.fillStyle = lin(x, 0, 0, 0, floor, [[0, light(a, 0.35)], [0.6, "#ffd9e4"], [1, "#fff1d6"]]);
      x.fillRect(0, 0, w, h);
      city(x, 0, h * 0.14, w, floor - h * 0.14, false, 5 + o.b);
      x.fillStyle = lin(x, 0, floor, 0, h, [[0, "#d9d2de"], [1, "#b9aec4"]]);
      x.fillRect(0, floor, w, h - floor);
      x.fillStyle = "#f6f1f8"; x.fillRect(0, floor - h * 0.012, w, h * 0.02);
      x.strokeStyle = "#ffffff"; x.lineWidth = Math.max(2, w * 0.006);
      x.beginPath(); for (let i = 0; i <= 12; i++) { x.moveTo((i / 12) * w, floor); x.lineTo((i / 12) * w, floor - h * 0.1); } x.moveTo(0, floor - h * 0.1); x.lineTo(w, floor - h * 0.1); x.stroke();
      plant(x, w * 0.07, h * 0.86, w * 0.07);
    } else if (o.place === 2) {
      x.fillStyle = lin(x, 0, 0, 0, floor, [[0, light(z, 0.55)], [1, light(z, 0.25)]]);
      x.fillRect(0, 0, w, h);
      boards(x, w, h, floor, light(a, 0.55), "#fff6e0");
      const r = Math.min(w * 0.055, h * 0.05);
      for (let row = 0; row < 3; row++) {
        const y = h * (0.3 + row * 0.15);
        for (let i = 0; i < 7; i++) if (Math.abs(i - 3) > 0) product(x, o.b, w * (0.08 + i * 0.14), y - r, r);
        x.fillStyle = dark(a, 0.2); x.fillRect(w * 0.02, y, w * 0.96, h * 0.014);
        x.fillStyle = alpha("#3a1c4a", 0.14); x.fillRect(w * 0.02, y + h * 0.014, w * 0.96, h * 0.014);
      }
      const m = 10;
      for (let i = 0; i < m; i++) { x.fillStyle = i % 2 ? "#fffaf2" : a; x.beginPath(); x.moveTo((i / m) * w, 0); x.lineTo(((i + 1) / m) * w, 0); x.lineTo(((i + 1) / m) * w, h * 0.045); x.arc(((i + 0.5) / m) * w, h * 0.045, w / m / 2, 0, Math.PI); x.fill(); }
    } else {
      // A paper sweep that curves from the wall to the floor
      x.fillStyle = lin(x, 0, 0, 0, h, [[0, light(a, 0.18)], [0.68, light(a, 0.42)], [0.76, light(a, 0.3)], [1, light(a, 0.1)]]);
      x.fillRect(0, 0, w, h);
      x.fillStyle = alpha(z, 0.85); x.beginPath(); x.arc(w * 0.5, h * 0.42, Math.min(w * 0.42, h * 0.32), 0, 7); x.fill();
      x.fillStyle = alpha("#ffffff", 0.35); x.beginPath(); x.arc(w * 0.12, h * 0.24, w * 0.08, 0, 7); x.arc(w * 0.9, h * 0.6, w * 0.1, 0, 7); x.fill();
      for (const [px, bw, bh] of [[0.09, 0.2, 0.15], [0.94, 0.2, 0.1]] as const) { x.fillStyle = lin(x, w * (px - bw / 2), 0, w * (px + bw / 2), 0, [[0, light(z, 0.3)], [1, dark(z, 0.12)]]); x.beginPath(); x.roundRect(w * (px - bw / 2), h * (0.8 - bh), w * bw, h * bh, 6); x.fill(); }
    }
    glow(x, w / 2, h * 0.4, Math.max(w, h) * 0.5, "#fffdf0", 0.4);
  });
  text(x, n, w / 2, h * 0.115, h * 0.1, w * 0.8, "#ffffff", dark(a, 0.35));
  stand(x, w, h, dpr, t, o.cast, o.star, { mood: "smile", beat: o.rolling ? t * 1.7 : undefined, foot: 0.93, big: 0.66 });
  const r = Math.min(w * 0.13, h * 0.13);
  const px = Math.min(w - r * 1.15, w / 2 + h * 0.3);
  const py = h * 0.86 - r * 0.2;
  puff(x, px, py + r * 1.02, r, r * 0.16, "#3a1c4a", 0.4);
  product(x, o.b, px, py + (t ? Math.sin(t * 2.2) * r * 0.05 : 0), r);
}

/** The set of a TV or radio show. */
export function tvset(x: C2, w: number, h: number, dpr: number, t: number, o: { k: number; cast: Dancer[]; star: number; mood: Mood; doing?: boolean }) {
  const v = TV[o.k]!;
  const [a, z] = v.c;
  const floor = h * 0.72;
  still(x, `tv${o.k}`, w, h, (x) => {
    x.fillStyle = lin(x, 0, 0, 0, floor, [[0, light(z, 0.2)], [1, light(a, 0.4)]]);
    x.fillRect(0, 0, w, h);
    if (v.art === 1) {
      x.fillStyle = lin(x, 0, 0, 0, floor, [[0, "#9ed4ff"], [1, "#eaf8ff"]]); x.fillRect(0, 0, w, floor);
      x.fillStyle = "#ffffff"; for (const [px, py, s] of [[0.15, 0.3, 0.07], [0.24, 0.31, 0.09], [0.82, 0.26, 0.08], [0.9, 0.28, 0.06]] as const) { x.beginPath(); x.ellipse(px * w, py * h, s * w, s * w * 0.55, 0, 0, 7); x.fill(); }
      // Rows of people in the stand
      for (let row = 0; row < 4; row++) { x.fillStyle = ["#c9b6e8", "#bda7e0", "#b098d6", "#a38acb"][row]!; x.fillRect(0, h * (0.44 + row * 0.06), w, h * 0.07); for (let i = 0; i < 22; i++) { x.fillStyle = ["#ff9fbe", "#ffe08a", "#8ad8d2", "#ffffff", "#b3a2ff"][(i * 3 + row) % 5]!; x.beginPath(); x.arc(((i + (row % 2) / 2) / 21) * w, h * (0.455 + row * 0.06), w * 0.016, 0, 7); x.fill(); } }
      x.fillStyle = lin(x, 0, floor - h * 0.05, 0, h, [[0, "#8edb7f"], [1, "#5fb865"]]); x.fillRect(0, floor - h * 0.05, w, h);
      x.strokeStyle = alpha("#ffffff", 0.8); x.lineWidth = 3; x.beginPath(); for (let i = -3; i <= 3; i++) { x.moveTo(w / 2 + i * w * 0.12, floor - h * 0.05); x.lineTo(w / 2 + i * w * 0.32, h); } x.stroke();
    } else {
      boards(x, w, h, floor, light(a, 0.35), "#fff6e0");
      if (v.art === 0) {
        for (let i = 0; i < 24; i++) { x.fillStyle = alpha((i + Math.floor(i / 8)) % 2 ? "#ffffff" : a, 0.45); x.fillRect(((i % 8) / 8) * w, h * (0.42 + Math.floor(i / 8) * 0.1), w / 8 - 2, h * 0.1 - 2); }
        for (const l of [0.02, 0.7]) { x.fillStyle = "#fffaf2"; x.beginPath(); x.roundRect(w * l, h * 0.24, w * 0.28, h * 0.15, 8); x.fill(); x.fillStyle = a; x.beginPath(); x.arc(w * (l + 0.14), h * 0.315, 4, 0, 7); x.fill(); }
        for (const [px, c] of [[0.1, "#ff7f7f"], [0.2, "#7fc8a9"], [0.8, "#ffd257"], [0.9, "#8f9cf0"]] as const) { x.fillStyle = c; x.beginPath(); x.roundRect(w * px - w * 0.04, h * 0.55, w * 0.08, h * 0.08, 6); x.fill(); x.fillStyle = dark(c, 0.3); x.fillRect(w * px - w * 0.045, h * 0.54, w * 0.09, h * 0.014); }
        x.fillStyle = "#c98d5a"; x.fillRect(0, h * 0.63, w, h * 0.02); x.fillStyle = "#fff3e2"; x.fillRect(0, h * 0.65, w, h * 0.09);
      } else if (v.art === 2) {
        for (let i = 0; i < 40; i++) { x.fillStyle = i % 2 ? "#9d7fd1" : "#8a6bc2"; x.fillRect(((i % 10) / 10) * w, h * (0.22 + Math.floor(i / 10) * 0.12), w / 10, h * 0.12); }
        x.fillStyle = "#3a2a5c"; x.beginPath(); x.roundRect(w * 0.2, h * 0.26, w * 0.6, h * 0.24, 12); x.fill();
        x.strokeStyle = "#ffd6ec"; x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 40; i++) { const y = h * 0.38 + Math.sin(i * 1.1) * Math.sin((i / 40) * Math.PI) * h * 0.08; i ? x.lineTo(w * (0.24 + i * 0.013), y) : x.moveTo(w * 0.24, y); } x.stroke();
        plant(x, w * 0.08, h * 0.84, w * 0.08);
      } else if (v.art === 3) {
        for (let i = 0; i < 5; i++) { x.fillStyle = alpha(["#ff9fbe", "#ffe08a", "#8ad8d2", "#b3a2ff", "#ffffff"][i]!, 0.8); x.beginPath(); x.roundRect(w * (0.03 + i * 0.194), h * 0.26, w * 0.165, h * 0.4, 14); x.fill(); x.fillStyle = "#ffffff"; heart(x, w * (0.112 + i * 0.194), h * 0.45, w * 0.045); }
        for (let i = 0; i < 18; i++) { x.fillStyle = alpha(["#ff9fbe", "#ffe08a", "#7fb6ff"][(i + Math.floor(i / 6)) % 3]!, 0.55); const y = Math.floor(i / 6); const k = 1 + y * 0.35; x.beginPath(); x.ellipse(w / 2 + ((i % 6) - 2.5) * w * 0.17 * k, floor + h * (0.05 + y * 0.09), w * 0.075 * k, h * 0.032 * k, 0, 0, 7); x.fill(); }
      } else {
        x.fillStyle = lin(x, 0, 0, 0, floor, [[0, "#5b2a63"], [1, "#a14b7d"]]); x.fillRect(0, 0, w, floor);
        for (let i = 0; i < 11; i++) { x.fillStyle = lin(x, (i / 11) * w, 0, ((i + 1) / 11) * w, 0, [[0, "#d9446f"], [0.5, "#f27a9c"], [1, "#b8315a"]]); x.fillRect((i / 11) * w, 0, w / 11 + 1, h * (i < 2 || i > 8 ? 0.72 : 0.22)); }
        for (const px of [0.28, 0.5, 0.72]) glow(x, w * px, h * 0.3, w * 0.24, "#fff0c0", 0.5);
      }
    }
  });
  text(x, v.n, w / 2, h * 0.11, h * 0.085, w * 0.92, "#ffffff", dark(a, 0.5));
  stand(x, w, h, dpr, t, o.cast, o.star, { mood: o.mood, beat: o.doing ? t * 2 : undefined, foot: 0.95, big: 0.66 });
}
