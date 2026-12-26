import { castReady, people, photo, waiting } from "./cast.ts";
import { backdrop, type Cover, type Logo, logo, type Stick } from "./goods.ts";
import { type Mood, type Pose, REST } from "./look.ts";
import { alpha, type C2, heart, light, lin, mix, puff, sheet } from "./kit.ts";
import { crowd } from "./crowd.ts";
import type { Figure, Person } from "./people.ts";
import { idle, slots, posed } from "./pose.ts";
import { type Line, plan, troupe } from "./troupe.ts";

export type Dancer = Person;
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
  /** Who sings when. Without it, everyone dances together. */
  lines?: Line[];
  /** How well each one dances, from 0 to 1. With it, weak dancers slip up. */
  skill?: number[];
  /** Which time they perform it, so the slips aren't the same again. */
  take?: number;
};
/** Points to a metre: a person is about 660 points tall. */
export const METRE = 400;
/** Fit a set of floor positions into a box; gives the scale. */
function frame(pos: [number, number][], w: number, h: number, head: number) {
  const half = Math.max(...pos.map((p) => Math.abs(p[0]))) + 118;
  const deep = Math.max(...pos.map((p) => p[1]));
  return Math.min(w / (half * 2), h / (head + deep * 0.62));
}
/** A posed group picture on a clear background. `top` keeps space free above the heads. */
export function lineup(x: C2, cast: Dancer[], w: number, h: number, dpr: number, t = 0, form = 0, mood: Mood = "calm", foot = 0.96, top = 0) {
  if (!cast.length) return;
  const pos = slots(form, cast.length);
  const s = frame(pos, w, h * foot - top, 740);
  const deep = Math.max(...pos.map((p) => p[1]));
  const far = Math.max(...pos.map((p) => Math.abs(p[0])));
  const wide = far ? Math.max(1, Math.min(1.6, (w / 2 / s - 100) / far)) : 1;
  const base = h * foot - Math.max(0, h * foot - top - (740 + deep * 0.62) * s) * 0.45;
  const list: Figure[] = pos
    .map((p, i) => ({ p, d: cast[i]!, i }))
    .sort((a, b) => b.p[1] - a.p[1])
    .map(({ p, d, i }) => {
      const z = s * (1 - p[1] * 0.0006);
      const [px, py] = [w / 2 + p[0] * s * wide, base - p[1] * s * 0.62];
      puff(x, px, py, 74 * z, 14 * z, "#3a1c4a", 0.42);
      const blink = (t * 0.9 + i * 1.37) % 4 < 0.12;
      return { d, x: px, y: py, s: METRE * z, pose: cast.length > 1 && mood !== "sad" && mood !== "sing" ? posed(d.id, i + cast[0]!.id, t) : idle(t, d.id % 5), mood: blink && t ? "blink" : mood, still: !t };
    });
  if (castReady()) people(x, w, h, dpr, list, t);
  else waiting(x, w, h);
}
/** Head and shoulders, for cards and faces. */
export function portrait(x: C2, d: Dancer, w: number, h: number, dpr: number, mood: Mood = "calm", zoom = 1, pose?: Pose) {
  if (!castReady()) return;
  const s = Math.min(w / 0.4, h / 0.46) * zoom;
  const eyes = (d.look.man ? 1.6 : 1.47) * d.look.tall;
  photo(x, w, h, dpr, { d, x: w / 2, y: h * 0.47 + eyes * s, s, pose: pose ?? { ...REST, look: ((d.id * 7) % 5) * 4 - 8, yaw: ((d.id * 7) % 5) * 4 - 8, nod: ((d.id * 3) % 5) - 2 }, mood });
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
/** Where the picture looks: at everyone, or at one member from head to toe. `k` runs from 0 to 1 as it moves in. */
export type Eye = { id?: number; k: number; x: number; y: number; z: number; t: number };
export const eye = (): Eye => ({ k: 0, x: 0, y: 0, z: 1, t: 0 });
/** One frame of a performance. beat counts from the start of the song. */
export function perform(x: C2, o: Show, w: number, h: number, dpr: number, t: number, beat: number, heat: number, cam?: Eye) {
  const ids = o.cast.map((d) => d.id);
  const p = plan(ids, o.form, o.lines ?? [], w > h * 0.9);
  const now = performance.now() / 1000;
  const who = troupe(p, ids, o.moves, beat, t, now, o.skill, o.take);
  // The picture is wide enough for every place anyone will stand in during the song
  const packed = o.fans > 0;
  const base = h * (packed ? 0.87 : 0.93);
  const s = Math.min(w / ((p.half + 165) * 2), (base - h * 0.04) / (735 + (p.deep - p.near) * 0.42));
  const rise = Math.max(0.42, Math.min(0.72, ((base - h * 0.06) / s - 735) / Math.max(1, p.deep - p.near)));
  // Where there is room to the sides, they use it
  const wide = Math.max(1, Math.min(1.7, (w / 2 / s - 165) / Math.max(1, p.half)));
  const back = base - (p.deep - p.near) * s * rise;
  const floor = Math.min(base - h * 0.14, back - h * 0.03);
  const hit = beat < 0 ? 0 : (1 - (beat % 1)) ** 2;
  const at = who.map((d, i) => {
    const z = s * (1 - (d.z - p.near) * 0.00022);
    return { d, i, z, px: w / 2 + d.x * s * wide, py: base - (d.z - p.near) * s * rise };
  }).sort((a, b) => b.d.z - a.d.z);
  // The view glides to one member and back. Whoever stands close by makes room
  const star = cam && at.find((v) => o.cast[v.i]!.id === cam.id);
  const near = cam && (cam.k > 0.001 || star);
  let [cx, cy, foot, zoom] = [w / 2, base, base, 1];
  if (cam && near) {
    const dt = Math.min(0.1, Math.max(0, now - cam.t));
    if (star) {
      const g = cam.k < 0.001 ? 1 : 1 - Math.exp(-dt * 9);
      cam.x += (star.px - cam.x) * g;
      cam.y += (star.py - cam.y) * g;
      cam.z += (Math.max(1, Math.min((h * 0.84) / (735 * star.z), (w * 0.98) / (430 * star.z))) - cam.z) * g;
    }
    cam.k = Math.max(0, Math.min(1, cam.k + (star ? dt : -dt) * 1.4));
    const e = cam.k * cam.k * (3 - 2 * cam.k);
    zoom = 1 + (cam.z - 1) * e;
    const free = w / 2 / zoom;
    cx = Math.max(free, Math.min(w - free, w / 2 + (cam.x - w / 2) * e));
    cy = base + (cam.y - base) * e;
    foot = Math.max(h - (h - cy) * zoom, Math.min(cy * zoom, base + (h * 0.91 - base) * e));
    for (const v of at) {
      const d = v.px - cam.x;
      if (v !== star) v.px += (d / Math.hypot(d, 60 * v.z)) * 200 * v.z * e;
    }
  }
  if (cam) cam.t = now;
  x.fillStyle = lin(x, 0, 0, 0, h, [[0, "#cdb6f2"], [0.7, mix("#ffc6e0", o.c1, 0.18)], [1, "#b99fe4"]]);
  x.fillRect(0, 0, w, h);
  x.save();
  x.translate(w / 2 - cx * zoom, foot - cy * zoom);
  x.scale(zoom, zoom);
  const sh = floor - h * 0.05;
  const sw = Math.min(w * 0.94, sh * 2.4);
  x.drawImage(screen(o, sw, sh), (w - sw) / 2, h * 0.03, sw, sh);
  x.strokeStyle = alpha("#ffffff", 0.75 + hit * 0.25);
  x.lineWidth = 4;
  x.strokeRect((w - sw) / 2, h * 0.03, sw, sh);
  x.fillStyle = lin(x, 0, floor, 0, h, [[0, mix("#f4c9e4", o.c2, 0.15)], [0.5, mix("#d6b3ea", o.c1, 0.2)], [1, "#9d7fcf"]]);
  x.fillRect(0, floor, w, h - floor);
  // The room dims a little when someone has the light to themselves
  const alone = Math.max(0, ...who.map((d) => d.glow));
  x.fillStyle = alpha("#4b2a86", 0.26 * alone);
  x.fillRect(0, 0, w, h);
  // Moving beams
  for (let i = 0; i < 6; i++) {
    const a = Math.sin(t * 0.8 + i * 1.3) * 0.38;
    const px = (w * (i + 0.5)) / 6;
    const col = i % 2 ? o.c1 : o.c2;
    x.fillStyle = lin(x, px, 0, px + Math.sin(a) * h, h, [[0, alpha(light(col, 0.75), (0.42 + heat * 0.2) * (1 - alone * 0.45))], [1, alpha("#ffffff", 0)]]);
    x.beginPath();
    x.moveTo(px - 3, 0);
    x.lineTo(px + 3, 0);
    x.lineTo(px + Math.sin(a) * h + w * 0.07, h * 0.9);
    x.lineTo(px + Math.sin(a) * h - w * 0.07, h * 0.9);
    x.fill();
  }
  // Hearts drift down, and more of them when the room is loud
  for (let i = 0; i < (heat > 0.6 ? 26 : 9); i++) {
    x.fillStyle = ["#ff9cc8", light(o.c2, 0.45), "#ffffff"][i % 3]!;
    x.save();
    x.translate((i * 97 + Math.sin(t + i) * 20) % w, (t * (50 + (i % 5) * 14) + i * 71) % h);
    x.rotate(Math.sin(t * 1.6 + i) * 0.5);
    heart(x, 0, 0, 4 + (i % 3) * 1.5);
    x.restore();
  }
  // A spotlight follows whoever sings
  for (const { d, z, px, py } of at) if (d.glow > 0.02) {
    const from = w / 2 + (px - w / 2) * 0.35;
    x.fillStyle = lin(x, from, 0, px, py, [[0, alpha("#fffdf2", 0.62 * d.glow)], [0.75, alpha("#fff6dc", 0.3 * d.glow)], [1, alpha("#fff6dc", 0.12 * d.glow)]]);
    x.beginPath();
    x.moveTo(from - 7, 0);
    x.lineTo(from + 7, 0);
    x.lineTo(px + 175 * z, py);
    x.ellipse(px, py, 175 * z, 46 * z, 0, 0, Math.PI);
    x.fill();
    x.fillStyle = alpha("#fffbea", 0.62 * d.glow);
    x.beginPath();
    x.ellipse(px, py, 175 * z, 46 * z, 0, 0, 7);
    x.fill();
  }
  const list: Figure[] = at.map(({ d, i, z, px, py }) => {
    puff(x, px, py, 84 * z, 17 * z, "#4a2a72", 0.42);
    const blink = (t + i * 1.37) % 3.7 < 0.1;
    return { d: o.cast[i]!, x: w / 2 + (px - cx) * zoom, y: foot + (py - cy) * zoom, s: METRE * z * zoom, pose: d.pose, sure: beat >= 0 && !o.skill, mood: d.oops ? "sad" : d.sings ? (beat % 1 < 0.7 ? "sing" : "calm") : blink ? "blink" : beat % 16 > 14 ? "joy" : "smile" };
  });
  x.restore();
  if (castReady()) people(x, w, h, dpr, list, t);
  else waiting(x, w, h);
  if (packed && !(cam && cam.k > 0.99)) crowd(x, w, h, dpr, t, beat < 0 ? t * 1.4 : beat, { size: Math.max(70, Math.min(150, METRE * s * 0.72)), full: o.fans, loud: heat, light: o.stick, logo: o.logo, drop: 0.62 - (cam ? cam.k * 1.5 : 0) });
}
