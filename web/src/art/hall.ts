import type { Pose } from "./body.ts";
import { budgie } from "./budgie.ts";
import type { Mood } from "./head.ts";
import { type C2, lin, puff } from "./kit.ts";
import { idle } from "./pose.ts";
import { type Dancer, doll } from "./stage.ts";

/** Where the line stands: from the front, round the corner, and back along the wall to the door. */
const PATH: [number, number, number][] = [[0.62, 0.84, 0.64], [0.86, 0.79, 0.57], [0.92, 0.69, 0.46], [0.6, 0.63, 0.38], [0.1, 0.6, 0.34]];
function spot(u: number): [number, number, number] {
  const p = Math.max(0, Math.min(0.9999, u)) * (PATH.length - 1);
  const i = Math.floor(p);
  const k = p - i;
  const [a, b] = [PATH[i]!, PATH[i + 1]!];
  return [0, 1, 2].map((j) => a[j]! + (b[j]! - a[j]!) * k) as [number, number, number];
}
const FRONT: [number, number, number] = [0.32, 0.97, 0.96];

/** The audition room, seen from the producer's chair. `walk` runs from 0 to 1 as the next person comes up. */
export function hall(x: C2, w: number, h: number, dpr: number, t: number, o: { now?: Dancer; line: Dancer[]; walk: number; pose?: Pose; mood?: Mood; c: string }) {
  const floor = h * 0.56;
  x.fillStyle = lin(x, 0, 0, 0, floor, [[0, "#f3ead9"], [1, "#e4d6c0"]]);
  x.fillRect(0, 0, w, floor);
  x.fillStyle = lin(x, 0, floor, 0, h, [[0, "#b98f64"], [1, "#d8b184"]]);
  x.fillRect(0, floor, w, h - floor);
  x.strokeStyle = "rgba(90,55,30,0.18)";
  x.lineWidth = 1;
  for (let i = -6; i <= 6; i++) {
    x.beginPath();
    x.moveTo(w / 2 + i * w * 0.09, floor);
    x.lineTo(w / 2 + i * w * 0.24, h);
    x.stroke();
  }
  // Door, windows, skirting
  x.fillStyle = "#8a6a4f";
  x.fillRect(w * 0.02, h * 0.2, w * 0.13, floor - h * 0.2);
  x.fillStyle = "#4d5b57";
  x.fillRect(w * 0.032, h * 0.215, w * 0.106, floor - h * 0.215);
  x.fillStyle = "rgba(190,226,238,0.85)";
  for (const a of [0.56, 0.78]) x.fillRect(w * a, h * 0.2, w * 0.17, h * 0.2);
  x.fillStyle = "rgba(255,255,255,0.7)";
  for (const a of [0.643, 0.863]) x.fillRect(w * a, h * 0.2, w * 0.007, h * 0.2);
  x.fillStyle = "#cbb898";
  x.fillRect(0, floor - h * 0.012, w, h * 0.012);
  // Banner
  const bw = Math.min(w * 0.62, h * 0.95);
  x.fillStyle = o.c;
  x.fillRect(w / 2 - bw / 2, h * 0.035, bw, h * 0.115);
  x.fillStyle = "#ffffff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = `800 ${h * 0.07}px Fraunces, Georgia, serif`;
  x.fillText("AUDITION", w / 2, h * 0.095, bw * 0.9);
  const unit = Math.min(w / 300, (h * 0.86) / 740);
  const stand = (d: Dancer, [px, py, z]: [number, number, number], i: number, small: boolean, pose?: Pose, mood: Mood = "calm") => {
    const s = unit * z;
    puff(x, px * w, py * h, 60 * s, 12 * s, "#2a1810", 0.4);
    x.save();
    x.translate(px * w, py * h);
    x.scale(s, s);
    const blink = (t * 0.9 + i * 1.37) % 4 < 0.12;
    doll(d, (small ? unit * 0.55 : unit) * dpr).draw(x, pose ?? idle(t, i), blink ? "blink" : mood);
    x.restore();
  };
  const u = o.walk * o.walk * (3 - 2 * o.walk);
  for (let i = o.line.length - 1; i >= 0; i--) stand(o.line[i]!, spot((i + 1 - u) / 12.4), o.line[i]!.id, true);
  if (o.now) {
    const from = spot(0);
    const at = FRONT.map((v, j) => from[j]! + (v - from[j]!) * u) as [number, number, number];
    const step = Math.sin(o.walk * 16) * 14;
    stand(o.now, at, o.now.id, false, u < 0.98 ? { ...idle(t, 0), ly: Math.max(0, step) * -1, ry: Math.min(0, step), y: Math.abs(step) * 0.3 } : o.pose, o.mood ?? "smile");
  }
  // Your desk, with your papers and your manager on it
  const top = h * 0.86;
  x.fillStyle = "rgba(40,22,12,0.25)";
  x.fillRect(0, top - h * 0.012, w, h * 0.02);
  x.fillStyle = lin(x, 0, top, 0, h * 0.95, [[0, "#6f4a33"], [1, "#8c6044"]]);
  x.fillRect(0, top, w, h * 0.1);
  x.fillStyle = "#4f3324";
  x.fillRect(0, h * 0.955, w, h * 0.045);
  const sheet = (cx: number, a: number) => {
    x.save();
    x.translate(cx, h * 0.905);
    x.transform(1, 0, a, 0.42, 0, 0);
    x.fillStyle = "#fffdf6";
    x.fillRect(-h * 0.07, -h * 0.09, h * 0.14, h * 0.18);
    x.fillStyle = "#b9b2a4";
    for (let i = 0; i < 4; i++) x.fillRect(-h * 0.05, -h * 0.06 + i * h * 0.035, h * (i === 3 ? 0.06 : 0.1), h * 0.009);
    x.restore();
  };
  sheet(w * 0.16, 0.25);
  sheet(w * 0.52, -0.12);
  const r = Math.min(h * 0.1, w * 0.12);
  budgie(x, w - r * 1.15, h * 0.915 - r * 1.1, r, t);
}
