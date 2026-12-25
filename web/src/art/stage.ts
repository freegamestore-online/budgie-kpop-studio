import { Doll, type Fit, type Pose } from "./body.ts";
import { backdrop, type Cover, type Logo, logo, robot, type Stick, stick } from "./goods.ts";
import type { Look, Mood } from "./head.ts";
import { alpha, type C2, heart, light, lin, mix, puff, sheet } from "./kit.ts";
import { dance, idle, MOVES, slots } from "./pose.ts";

export type Dancer = { id: number; look: Look; fit: Fit };
export type Show = {
  cast: Dancer[];
  moves: number[];
  form: number;
  c1: string;
  c2: string;
  cover?: Cover;
  logo?: Logo;
  name?: string;
  stick?: Stick;
  fans: number;
};
const cache = new Map<string, Doll>();
/** Figures are costly to draw, so each look is painted once at the size it is needed. */
export function doll(d: Dancer, s: number): Doll {
  const z = Math.max(0.2, Math.ceil(s * 10) / 10);
  const key = JSON.stringify([d.look, d.fit, z]);
  let had = cache.get(key);
  if (had) cache.delete(key);
  else had = new Doll(d.look, d.fit, z);
  cache.set(key, had);
  if (cache.size > 72) cache.delete(cache.keys().next().value!);
  return had;
}
/** Fit a set of floor positions into a box; gives scale and offsets. */
function frame(pos: [number, number][], w: number, h: number, head: number) {
  const xs = pos.map((p) => p[0]);
  const half = Math.max(...xs.map(Math.abs)) + 88;
  const deep = Math.max(...pos.map((p) => p[1]));
  return Math.min(w / (half * 2), h / (head + deep * 0.62));
}
/** A posed group picture on a clear background. `top` keeps space free above the heads. */
export function lineup(x: C2, cast: Dancer[], w: number, h: number, dpr: number, t = 0, form = 0, mood: Mood = "calm", foot = 0.96, top = 0) {
  if (!cast.length) return;
  const pos = slots(form, cast.length);
  const s = frame(pos, w, h * foot - top, 752);
  const deep = Math.max(...pos.map((p) => p[1]));
  const far = Math.max(...pos.map((p) => Math.abs(p[0])));
  const wide = far ? Math.max(1, Math.min(1.6, (w / 2 / s - 100) / far)) : 1;
  const base = h * foot - Math.max(0, h * foot - top - (752 + deep * 0.62) * s) * 0.45;
  pos
    .map((p, i) => ({ p, d: cast[i]!, i }))
    .sort((a, b) => b.p[1] - a.p[1])
    .forEach(({ p, d, i }) => {
      const z = s * (1 - p[1] * 0.0006);
      const [px, py] = [w / 2 + p[0] * s * wide, base - p[1] * s * 0.62];
      puff(x, px, py, 62 * z, 13 * z, "#140c22", 0.4);
      x.save();
      x.translate(px, py);
      x.scale(z, z);
      const blink = (t * 0.9 + i * 1.37) % 4 < 0.12;
      doll(d, z * dpr).draw(x, idle(t, i), blink && t ? "blink" : mood);
      x.restore();
    });
}
/** Head and shoulders, for cards and faces. */
export function portrait(x: C2, d: Dancer, w: number, h: number, dpr: number, mood: Mood = "calm", zoom = 1, pose?: Pose) {
  const s = (Math.min(w / 190, h / 230) * zoom) / (d.look.tall * (d.look.man ? 1.05 : 1));
  x.save();
  x.translate(w / 2, h * 0.5 + 548 * s * d.look.tall * (d.look.man ? 1.05 : 1));
  x.scale(s, s);
  doll(d, s * dpr).draw(x, pose, mood);
  x.restore();
}

let wall: { key: string; img: HTMLCanvasElement } | undefined;
function screen(o: Show, w: number, h: number): HTMLCanvasElement {
  const key = JSON.stringify([o.cover, o.logo, o.name, o.c1, o.c2, w | 0, h | 0]);
  if (wall?.key === key) return wall.img;
  const [img, x] = sheet(w, h);
  backdrop(x, o.cover ?? { bg: 5, art: 0, c1: light(o.c1, 0.3), c2: light(o.c2, 0.4) }, w, h);
  x.fillStyle = "rgba(255,226,243,0.68)";
  x.fillRect(0, 0, w, h);
  if (o.logo && o.name) logo(x, o.logo, o.name, w / 2, h * 0.17, w * 0.7, h * 0.27, "#6d3a78");
  wall = { key, img };
  return img;
}
/** One frame of a performance. beat counts from the start of the song; lead is who is singing. */
export function perform(x: C2, o: Show, w: number, h: number, dpr: number, t: number, beat: number, lead: number[], heat: number) {
  const floor = h * 0.8;
  const hit = 1 - (beat % 1);
  x.fillStyle = lin(x, 0, 0, 0, h, [[0, "#d9c6f7"], [0.7, mix("#ffd0e6", o.c1, 0.18)], [1, "#c9b2ee"]]);
  x.fillRect(0, 0, w, h);
  const sh = floor - h * 0.16;
  const sw = Math.min(w * 0.94, sh * 2.4);
  x.drawImage(screen(o, sw, sh), (w - sw) / 2, h * 0.03, sw, sh);
  x.strokeStyle = alpha("#ffffff", 0.75 + hit * 0.25);
  x.lineWidth = 4;
  x.strokeRect((w - sw) / 2, h * 0.03, sw, sh);
  x.fillStyle = lin(x, 0, floor - h * 0.13, 0, h, [[0, mix("#f9d4ea", o.c2, 0.15)], [0.5, mix("#e2c4f0", o.c1, 0.2)], [1, "#b79be0"]]);
  x.fillRect(0, floor - h * 0.13, w, h);
  // Moving beams
  x.save();
  for (let i = 0; i < 6; i++) {
    const a = Math.sin(t * 0.8 + i * 1.3) * 0.38;
    const px = (w * (i + 0.5)) / 6;
    const col = i % 2 ? o.c1 : o.c2;
    x.fillStyle = lin(x, px, 0, px + Math.sin(a) * h, h, [[0, alpha(light(col, 0.75), 0.5 + heat * 0.2)], [1, alpha("#ffffff", 0)]]);
    x.beginPath();
    x.moveTo(px - 3, 0);
    x.lineTo(px + 3, 0);
    x.lineTo(px + Math.sin(a) * h + w * 0.07, h * 0.9);
    x.lineTo(px + Math.sin(a) * h - w * 0.07, h * 0.9);
    x.fill();
  }
  x.restore();
  // Hearts drift down, and more of them when the room is loud
  for (let i = 0; i < (heat > 0.6 ? 26 : 9); i++) {
    x.fillStyle = ["#ff9cc8", light(o.c2, 0.45), "#ffffff"][i % 3]!;
    x.save();
    x.translate((i * 97 + Math.sin(t + i) * 20) % w, (t * (50 + (i % 5) * 14) + i * 71) % h);
    x.rotate(Math.sin(t * 1.6 + i) * 0.5);
    heart(x, 0, 0, 4 + (i % 3) * 1.5);
    x.restore();
  }
  // Dancers: whoever sings steps to the front
  const n = o.cast.length;
  const pos = slots(o.form, n, t);
  const order = [...o.cast.keys()].sort((a, b) => Number(lead.includes(o.cast[b]!.id)) - Number(lead.includes(o.cast[a]!.id)) || a - b);
  const s = frame(pos, w, floor - h * 0.06, 700);
  const mv = MOVES[o.moves[Math.floor(beat / 8) % Math.max(1, o.moves.length)] ?? 0] ?? MOVES[0]!;
  order
    .map((who, k) => ({ d: o.cast[who]!, p: pos[k]!, who }))
    .sort((a, b) => b.p[1] - a.p[1])
    .forEach(({ d, p, who }) => {
      const z = s * (1 - p[1] * 0.0006);
      const [px, py] = [w / 2 + p[0] * s, floor + h * 0.05 - p[1] * s * 0.62];
      const on = lead.includes(d.id);
      puff(x, px, py, 74 * z, 16 * z, on ? "#ffffff" : "#5d3c86", on ? 0.75 : 0.35);
      x.save();
      x.translate(px, py);
      x.scale(z, z);
      const blink = (t + who * 1.37) % 3.7 < 0.1;
      doll(d, z * dpr).draw(x, beat < 0 ? idle(t, who) : dance(mv, beat + (who % 3) * 0.03), on ? (beat % 1 < 0.7 ? "sing" : "calm") : blink ? "blink" : "smile");
      x.restore();
    });
  // The robot crowd and their lights
  const rows = 2;
  const r = Math.max(7, w / 34);
  const cnt = Math.ceil(w / (r * 2.7));
  for (let j = 0; j < rows; j++) for (let i = 0; i <= cnt; i++) {
    if (((i * 7 + j * 3) % 10) / 10 > o.fans) continue;
    const cx = i * r * 2.7 + (j ? r * 1.3 : 0);
    const cy = h - r * (1.5 - j * 1.25);
    if (o.stick) stick(x, o.stick, cx + r * 1.1 + Math.sin(beat * Math.PI + i) * r * 0.45, cy - r * 1.9 - Math.abs(Math.sin(beat * Math.PI)) * r * 0.5, r * 0.52, 0.8, o.logo);
    robot(x, cx, cy, r * 0.86, o.c1, i + j, t * 2);
  }
}
