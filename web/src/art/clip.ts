// The little films for the video app.
import { castReady, people, waiting } from "./cast.ts";
import { type C2, heart, lin, mix, puff } from "./kit.ts";
import type { Figure } from "./people.ts";
import { dance, idle, MOVES, singing } from "./pose.ts";
import { boards, city, plant, still, strip } from "./room.ts";
import { place } from "./sets.ts";
import { type Dancer, METRE } from "./stage.ts";
import { type Line, plan, troupe } from "./troupe.ts";

export type Film = { kind: number; cast: Dancer[]; star: number; moves: number[]; form: number; concept: number; cols: readonly string[]; lines: Line[]; c1: string; c2: string };
/** A bright practice room with a wall of mirrors and a rail. */
function mirrors(x: C2, w: number, h: number) {
  still(x, "clip mirrors", w, h, (y) => {
    const floor = h * 0.7;
    y.fillStyle = lin(y, 0, 0, 0, floor, [[0, "#e9dcfa"], [1, "#fff1f8"]]);
    y.fillRect(0, 0, w, floor);
    boards(y, w, h, floor, "#e6bd97", "#fff2df");
    const n = Math.max(3, Math.round(w / (h * 0.3)));
    for (let i = 0; i < n; i++) {
      const [l, r] = [(i / n) * w + 2, ((i + 1) / n) * w - 2];
      y.fillStyle = lin(y, l, 0, r, floor, [[0, "#dcebf8"], [0.5, "#f7fbff"], [1, "#cfdff1"]]);
      y.fillRect(l, h * 0.12, r - l, floor - h * 0.14);
      y.fillStyle = "rgba(255,255,255,0.5)";
      y.beginPath();
      y.moveTo(l + (r - l) * 0.15, floor - h * 0.02);
      y.lineTo(l + (r - l) * 0.55, h * 0.12);
      y.lineTo(l + (r - l) * 0.75, h * 0.12);
      y.lineTo(l + (r - l) * 0.35, floor - h * 0.02);
      y.fill();
    }
    for (const k of [0, 1]) strip(y, w * (0.1 + k * 0.45), h * 0.05, w * 0.35, Math.max(2, h * 0.008), "#fff2cf");
    y.fillStyle = "#c98f62";
    y.fillRect(0, h * 0.47, w, Math.max(3, h * 0.012));
    for (let i = 0; i <= n; i++) y.fillRect((i / n) * w - 2, h * 0.47, 4, h * 0.05);
  });
}
function street(x: C2, w: number, h: number, a: string) {
  still(x, `clip street ${a}`, w, h, (y) => {
    const floor = h * 0.74;
    // Wide enough that the middle post of the window lands outside the picture
    city(y, -w * 0.05, -4, w * 2.4, floor + 8, true, 4);
    y.fillStyle = lin(y, 0, floor, 0, h, [[0, "#8f7bb8"], [1, "#5f4c8c"]]);
    y.fillRect(0, floor, w, h - floor);
    y.fillStyle = mix(a, "#ffffff", 0.35);
    y.fillRect(0, floor - h * 0.012, w, h * 0.012);
    for (let i = 0; i <= 14; i++) y.fillRect((i / 14) * w - 1.5, floor - h * 0.11, 3, h * 0.11);
    y.fillRect(0, floor - h * 0.115, w, Math.max(3, h * 0.012));
    for (let i = 0; i < 15; i++) {
      const [px, py] = [(i / 14) * w, h * 0.07 + Math.sin((i / 14) * Math.PI * 2) ** 2 * h * 0.05];
      puff(y, px, py, h * 0.035, h * 0.035, "#ffe9a8", 0.8);
      y.fillStyle = "#fffbe8";
      y.beginPath();
      y.arc(px, py, h * 0.008, 0, 7);
      y.fill();
    }
    puff(y, w / 2, floor + h * 0.08, w * 0.4, h * 0.09, "#ffe4b8", 0.45);
  });
}
function nook(x: C2, w: number, h: number, a: string) {
  still(x, `clip nook ${a}`, w, h, (y) => {
    const floor = h * 0.8;
    const wall = mix(a, "#fff3ee", 0.72);
    y.fillStyle = lin(y, 0, 0, 0, floor, [[0, mix(wall, "#c9a7dd", 0.18)], [1, wall]]);
    y.fillRect(0, 0, w, floor);
    const ww = Math.min(w * 0.72, h * 0.8);
    y.fillStyle = "#fffaf4";
    y.fillRect(w / 2 - ww / 2 - 7, h * 0.07 - 7, ww + 14, h * 0.56 + 14);
    city(y, w / 2 - ww / 2, h * 0.07, ww, h * 0.56, false, 3);
    y.fillStyle = "#fffaf4";
    y.fillRect(w / 2 - 3, h * 0.07, 6, h * 0.56);
    boards(y, w, h, floor, "#e2b48c", "#fff0dc");
    plant(y, w / 2 + Math.min(w * 0.4, h * 0.42), h * 0.9, h * 0.09);
  });
}
/** One frame of a video. `beat` keeps running, with or without sound. */
export function film(x: C2, w: number, h: number, dpr: number, t: number, beat: number, o: Film) {
  if (o.kind === 0) place(x, w, h, o.concept, o.cols);
  else if (o.kind === 1) mirrors(x, w, h);
  else if (o.kind === 2) street(x, w, h, o.c1);
  else nook(x, w, h, o.c1);
  const list: Figure[] = [];
  if (o.kind > 1) {
    const d = o.cast.find((p) => p.id === o.star) ?? o.cast[0]!;
    const s = Math.min((h * 0.84) / 735, w / 420);
    const b = Math.max(0, beat);
    const move = MOVES[o.moves[Math.floor(b / 8) % o.moves.length]!]!;
    const pose = beat < 0 ? idle(t, 0) : o.kind === 2 ? dance(move, b) : singing(d.id, b, 0.6, t);
    const [px, py] = [w / 2, h * 0.94];
    puff(x, px, py, 84 * s, 17 * s, "#3a2262", 0.42);
    list.push({ d, x: px, y: py, s: METRE * s, pose, mood: t % 3.7 < 0.1 ? "blink" : o.kind === 3 && beat >= 0 ? (b % 1 < 0.7 ? "sing" : "calm") : b % 16 > 13 ? "wink" : "smile" });
  } else {
    const ids = o.cast.map((d) => d.id);
    const p = plan(ids, o.form, o.lines, w > h * 0.9);
    const who = troupe(p, ids, o.moves, beat, t, performance.now() / 1000);
    const base = h * 0.94;
    const s = Math.min(w / ((p.half + 165) * 2), (base - h * 0.05) / (735 + (p.deep - p.near) * 0.42));
    const rise = Math.max(0.3, Math.min(0.55, ((base - h * 0.06) / s - 735) / Math.max(1, p.deep - p.near)));
    const wide = Math.max(1, Math.min(1.7, (w / 2 / s - 165) / Math.max(1, p.half)));
    who.map((d, i) => ({ d, i })).sort((a, b) => b.d.z - a.d.z).forEach(({ d, i }) => {
      const z = s * (1 - (d.z - p.near) * 0.00022);
      const [px, py] = [w / 2 + d.x * s * wide, base - (d.z - p.near) * s * rise];
      puff(x, px, py, 84 * z, 17 * z, "#3a2262", 0.42);
      list.push({ d: o.cast[i]!, x: px, y: py, s: METRE * z, pose: d.pose, sure: beat >= 0, mood: d.sings ? (beat % 1 < 0.7 ? "sing" : "calm") : (t + i * 1.37) % 3.7 < 0.1 ? "blink" : beat % 16 > 14 ? "joy" : "smile" });
    });
  }
  if (castReady()) people(x, w, h, dpr, list, t);
  else waiting(x, w, h);
}
/** Hearts that float up beside the picture, more of them while likes pour in. */
export function likes(x: C2, w: number, h: number, t: number, n: number) {
  for (let i = 0; i < n; i++) {
    const u = (t * (0.22 + (i % 5) * 0.035) + i * 0.137) % 1;
    x.globalAlpha = Math.min(1, u * 8) * (1 - u) ** 0.7;
    x.fillStyle = ["#ff6fa8", "#ffb3d2", "#ff8fbd", "#ffffff"][i % 4]!;
    heart(x, w * 0.9 + Math.sin(u * 9 + i * 1.7) * w * 0.05 - (i % 3) * w * 0.02, h * (0.74 - u * 0.66), 5 + (i % 4) * 2.4);
  }
  x.globalAlpha = 1;
}
