import type { Pose } from "./body.ts";
import { budgie } from "./budgie.ts";
import type { Mood } from "./head.ts";
import { type C2, heart, light, lin, mix, puff } from "./kit.ts";
import { idle } from "./pose.ts";
import { boards, city, hearts, plant, still, strip } from "./room.ts";
import { type Dancer, doll } from "./stage.ts";

/** Where the line stands: from the front, round the corner, and back along the wall to the door. */
const PATH: [number, number, number][] = [[0.62, 0.84, 0.64], [0.86, 0.79, 0.57], [0.92, 0.69, 0.46], [0.6, 0.63, 0.38], [0.1, 0.6, 0.34]];
/** Where each stretch of the line begins, so that people stand evenly spaced for their size. */
const REACH = PATH.reduce<number[]>((a, p, i) => {
  const q = PATH[i - 1];
  return [...a, q ? a[i - 1]! + Math.hypot(p[0] - q[0], p[1] - q[1]) / (p[2] + q[2]) : 0];
}, []);
function spot(u: number): [number, number, number] {
  const d = Math.max(0, Math.min(0.9999, u)) * REACH.at(-1)!;
  const i = Math.max(0, REACH.findIndex((r) => r > d) - 1);
  const k = (d - REACH[i]!) / (REACH[i + 1]! - REACH[i]!);
  const [a, b] = [PATH[i]!, PATH[i + 1]!];
  return [0, 1, 2].map((j) => a[j]! + (b[j]! - a[j]!) * k) as [number, number, number];
}
const FRONT: [number, number, number] = [0.32, 0.97, 0.96];

/** Everything in the room that stays put. */
function scene(x: C2, w: number, h: number, c: string) {
  const floor = h * 0.56;
  x.fillStyle = lin(x, 0, 0, 0, floor, [[0, "#e3d4fb"], [0.5, "#fbdcee"], [1, "#fff0f6"]]);
  x.fillRect(0, 0, w, floor);
  hearts(x, 0, h * 0.13, w, h * 0.29, Math.max(3.5, h * 0.011), "rgba(255,255,255,0.6)");
  // Wall panels
  x.strokeStyle = "rgba(214,120,176,0.32)";
  x.lineWidth = Math.max(1, h * 0.004);
  for (let i = 0; i < 6; i++) x.strokeRect(w * (0.012 + i * 0.166), h * 0.42, w * 0.146, floor - h * 0.455);
  // Door, with light behind its glass
  const [dl, dw, dt] = [w * 0.025, w * 0.13, h * 0.2];
  x.fillStyle = "#fffaf2";
  x.fillRect(dl - w * 0.012, dt - h * 0.018, dw + w * 0.024, floor - dt + h * 0.018);
  x.fillStyle = lin(x, dl, 0, dl + dw, 0, [[0, mix(c, "#ffffff", 0.35)], [1, mix(c, "#ffffff", 0.08)]]);
  x.fillRect(dl, dt, dw, floor - dt);
  x.fillStyle = lin(x, 0, dt, 0, floor, [[0, "#fff3cf"], [1, "#ffd9a8"]]);
  x.fillRect(dl + dw * 0.2, dt + h * 0.03, dw * 0.6, h * 0.16);
  x.fillStyle = "#ffe2a0";
  x.fillRect(dl + dw * 0.8, dt + (floor - dt) * 0.55, dw * 0.09, h * 0.03);
  city(x, w * 0.53, h * 0.19, w * 0.2, h * 0.24, false, 1);
  city(x, w * 0.77, h * 0.19, w * 0.2, h * 0.24, false, 4);
  // Star, moon and heart posters
  for (const [px, c1, c2, kind] of [[0.215, "#a893ea", "#ffc2de", 1], [0.335, "#ff9dc6", "#ffe3b0", 0], [0.44, "#83cbe8", "#c8f5df", 2]] as const) {
    const [pw, ph] = [Math.min(w * 0.09, h * 0.13), Math.min(w * 0.125, h * 0.18)];
    const [l, t] = [w * px - pw / 2, h * 0.23];
    x.fillStyle = "rgba(120,60,120,0.18)";
    x.fillRect(l + pw * 0.05, t + ph * 0.05, pw, ph);
    x.fillStyle = lin(x, l, t, l, t + ph, [[0, c1], [1, c2]]);
    x.fillRect(l, t, pw, ph);
    x.fillStyle = "#fffafd";
    const [cx, cy, r] = [l + pw / 2, t + ph * 0.42, pw * 0.3];
    if (!kind) heart(x, cx, cy, r);
    else {
      x.beginPath();
      if (kind === 1) for (let i = 0; i < 10; i++) x.lineTo(cx + Math.sin(i * 0.6283) * r * (i % 2 ? 0.45 : 1), cy - Math.cos(i * 0.6283) * r * (i % 2 ? 0.45 : 1));
      else {
        x.arc(cx, cy, r, 0.6, 4.9);
        x.arc(cx + r * 0.42, cy - r * 0.2, r * 0.8, 4.4, 1.05, true);
      }
      x.fill();
    }
    x.fillRect(l + pw * 0.2, t + ph * 0.8, pw * 0.6, ph * 0.045);
  }
  strip(x, 0, h * 0.012, w, Math.max(2, h * 0.009), "#ff9ed2");
  x.fillStyle = "#fffaf2";
  x.fillRect(0, floor - h * 0.022, w, h * 0.022);
  boards(x, w, h, floor, "#f0b9cf", "#fff2f8");
  for (const a of [0.63, 0.87]) {
    x.fillStyle = "rgba(255,255,255,0.22)";
    x.beginPath();
    x.moveTo(w * (a - 0.08), floor);
    x.lineTo(w * (a + 0.08), floor);
    x.lineTo(w * (a - 0.08), h);
    x.lineTo(w * (a - 0.34), h);
    x.fill();
  }
  // The lit spot where each person stands
  puff(x, w * FRONT[0], h * 0.84, Math.min(w * 0.3, h * 0.4), h * 0.07, "#fffafd", 0.9);
  plant(x, w * 0.205, h * 0.6, Math.min(w * 0.05, h * 0.075));
  // Sign in lights
  const bw = Math.min(w * 0.6, h * 0.9);
  const [bl, bt, bh] = [w / 2 - bw / 2, h * 0.04, h * 0.115];
  puff(x, w / 2, bt + bh / 2, bw * 0.66, bh * 1.2, light(c, 0.3), 0.55);
  x.fillStyle = lin(x, 0, bt, 0, bt + bh, [[0, mix(c, "#b06ad0", 0.25)], [1, mix(c, "#9a58c4", 0.6)]]);
  x.beginPath();
  x.roundRect(bl, bt, bw, bh, bh * 0.28);
  x.fill();
  x.strokeStyle = "#fff3f9";
  x.lineWidth = Math.max(1.5, h * 0.006);
  x.stroke();
  const n = 12;
  for (let i = 0; i <= n; i++) for (const y of [bt, bt + bh]) {
    const px = bl + bh * 0.3 + ((bw - bh * 0.6) * i) / n;
    puff(x, px, y, h * 0.018, h * 0.018, "#ffe39a", 0.9);
    x.fillStyle = i % 2 ? "#ffffff" : "#fff0a8";
    heart(x, px, y, h * 0.0085);
  }
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = `800 ${h * 0.064}px Fraunces, Georgia, serif`;
  x.fillStyle = "rgba(110,40,120,0.45)";
  x.fillText("AUDITION", w / 2, bt + bh * 0.56, bw * 0.84);
  x.fillStyle = "#fffaf0";
  x.fillText("AUDITION", w / 2, bt + bh * 0.53, bw * 0.84);
}

/** The audition room, seen from the producer's chair. `walk` runs from 0 to 1 as the next person comes up. */
export function hall(x: C2, w: number, h: number, dpr: number, t: number, o: { now?: Dancer; line: Dancer[]; walk: number; pose?: Pose; mood?: Mood; c: string }) {
  still(x, `hall ${o.c}`, w, h, (y) => scene(y, w, h, o.c));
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
  for (let i = o.line.length - 1; i >= 0; i--) stand(o.line[i]!, spot((i + 1 - u) / (Math.max(14, o.line.length) - 0.6)), o.line[i]!.id, true);
  if (o.now) {
    const from = spot(0);
    const at = FRONT.map((v, j) => from[j]! + (v - from[j]!) * u) as [number, number, number];
    const step = Math.sin(o.walk * 16) * 14;
    stand(o.now, at, o.now.id, false, u < 0.98 ? { ...idle(t, 0), ly: Math.max(0, step) * -1, ry: Math.min(0, step), y: Math.abs(step) * 0.3 } : o.pose, o.mood ?? "smile");
  }
  // Your desk, with your papers and your manager on it
  const top = h * 0.86;
  x.fillStyle = "rgba(110,40,90,0.2)";
  x.fillRect(0, top - h * 0.012, w, h * 0.02);
  still(x, "desk", w, h * 0.14 + 1, (y) => {
    y.fillStyle = lin(y, 0, 0, 0, h * 0.09, [[0, "#ffffff"], [0.14, "#ffe6f1"], [1, "#f7bdd8"]]);
    y.fillRect(0, 0, w, h * 0.1);
    y.strokeStyle = "rgba(220,120,170,0.2)";
    y.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      y.beginPath();
      y.moveTo(0, h * (0.014 + i * 0.018));
      y.bezierCurveTo(w * 0.3, h * (0.006 + i * 0.02), w * 0.6, h * (0.026 + i * 0.016), w, h * (0.012 + i * 0.019));
      y.stroke();
    }
    puff(y, w * 0.3, h * 0.012, w * 0.3, h * 0.02, "#ffffff", 0.8);
    y.fillStyle = lin(y, 0, h * 0.095, 0, h * 0.14, [[0, "#e79ac0"], [1, "#cf7cab"]]);
    y.fillRect(0, h * 0.095, w, h * 0.05);
  }, top);
  const sheet = (cx: number, a: number) => {
    x.save();
    x.translate(cx, h * 0.905);
    x.transform(1, 0, a, 0.42, 0, 0);
    x.fillStyle = "#ffffff";
    x.fillRect(-h * 0.07, -h * 0.09, h * 0.14, h * 0.18);
    x.fillStyle = "#d9b8d2";
    for (let i = 0; i < 4; i++) x.fillRect(-h * 0.05, -h * 0.06 + i * h * 0.035, h * (i === 3 ? 0.06 : 0.1), h * 0.009);
    x.restore();
  };
  sheet(w * 0.12, 0.25);
  sheet(w * 0.55, -0.12);
  // Your name plate, so it reads as your place
  const pw = Math.min(w * 0.24, h * 0.24);
  const px = w * 0.335;
  x.fillStyle = "#a77fe0";
  x.beginPath();
  x.roundRect(px - pw / 2, h * 0.893, pw, h * 0.05, h * 0.014);
  x.fill();
  x.fillStyle = "#ffffff";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.font = `800 ${Math.min(h * 0.027, pw * 0.13)}px Manrope, Arial, sans-serif`;
  x.fillText("PRODUCER", px, h * 0.919, pw * 0.86);
  const r = Math.min(h * 0.1, w * 0.12);
  budgie(x, w - r * 1.15, h * 0.915 - r * 1.1, r, t);
}
