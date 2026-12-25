import { alpha, both, type C2, curve, dark, light, lin, luma, mix, type Pt, puff, rad, seeded } from "./kit.ts";

export type Look = {
  skin: number;
  face: number;
  eye: number;
  iris: string;
  brow: number;
  lip: string;
  mark: number;
  man: boolean;
  tall: number;
  hair: number;
  hairC: string;
  tipC: string;
  shadow: string;
  gem: number;
};
export type Mood = "calm" | "smile" | "sing" | "wink" | "blink" | "sad";

export const SKINS = ["#fbe3d4", "#f6d4bd", "#efc4a5", "#e0ab87", "#c98d68"];
export const HAIRS = [
  "Long and straight", "Full fringe", "Loose waves", "High ponytail", "Twin tails", "Airy fringe", "Princess cut", "Space buns",
  "Comma fringe", "Soft two block", "Middle part", "Wolf cut", "Swept back", "Soft perm", "Pixie", "Side braid",
];

type Hair = { base: string; deep: string; lite: string; gloss: string; tip: string };
function tones(c: string, tip: string): Hair {
  const l = luma(c);
  return {
    base: c,
    deep: dark(c, l > 0.6 ? 0.34 : 0.45),
    lite: light(c, l > 0.6 ? 0.35 : 0.2),
    gloss: l > 0.6 ? "#ffffff" : light(mix(c, "#b9a8d8", 0.45), 0.35),
    tip: tip || c,
  };
}

/** One lock of hair: wide at the root, bending to a fine tip. */
function lock(x: C2, h: Hair, x0: number, y0: number, x1: number, y1: number, w: number, bend: number, shade = 0) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  w *= 1.18;
  const mx = x0 + dx * 0.5 + nx * bend;
  const my = y0 + dy * 0.5 + ny * bend;
  const p = new Path2D();
  p.moveTo(x0, y0);
  p.bezierCurveTo(x0 - nx * w * 0.5 + dx * 0.02, y0 - ny * w * 0.5 + dy * 0.02, mx - nx * w * 0.62, my - ny * w * 0.62, x1, y1);
  p.bezierCurveTo(mx + nx * w * 0.62, my + ny * w * 0.62, x0 + nx * w * 0.5 + dx * 0.02, y0 + ny * w * 0.5 + dy * 0.02, x0, y0);
  p.closePath();
  const body = mix(h.base, h.deep, shade);
  x.fillStyle = lin(x, x0, y0, x1, y1, [
    [0, mix(body, h.deep, 0.08)],
    [0.38, body],
    [0.6, mix(body, h.lite, 0.45 * (1 - shade))],
    [1, mix(h.tip, h.deep, 0.18 + shade * 0.4)],
  ]);
  x.fill(p);
  x.save();
  x.clip(p);
  x.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    x.strokeStyle = i === 0 ? alpha(h.lite, 0.34 * (1 - shade)) : alpha(h.deep, 0.3);
    x.lineWidth = w * (i === 0 ? 0.16 : 0.07);
    x.beginPath();
    x.moveTo(x0 + nx * w * 0.24 * i, y0 + ny * w * 0.24 * i);
    x.quadraticCurveTo(mx + nx * w * 0.3 * i, my + ny * w * 0.3 * i, x1, y1);
    x.stroke();
  }
  x.restore();
  x.strokeStyle = lin(x, x0, y0, x1, y1, [[0, alpha(h.deep, 0)], [0.4, alpha(h.deep, 0.35)], [1, alpha(h.deep, 0.55)]]);
  x.lineWidth = 0.6;
  x.stroke(p);
}

/** A mass of hair with strands running from the crown. */
function mass(x: C2, h: Hair, p: Path2D, top: number, bottom: number, seed: number, wave = 0, shade = 0, half = 52) {
  x.fillStyle = lin(x, 0, top, 0, bottom, [
    [0, mix(h.base, h.deep, 0.15 + shade)],
    [0.35, mix(h.base, h.deep, shade)],
    [0.75, mix(mix(h.base, h.tip, 0.6), h.deep, shade)],
    [1, mix(h.tip, h.deep, 0.15 + shade)],
  ]);
  x.fill(p);
  x.save();
  x.clip(p);
  const r = seeded(seed);
  const n = 46;
  for (let i = 0; i < n; i++) {
    const t = (i + r()) / n;
    const u = (t - 0.5) * 2;
    x.strokeStyle = r() < 0.5 ? alpha(h.deep, 0.16 + r() * 0.2) : alpha(h.lite, (0.1 + r() * 0.22) * (1 - shade));
    x.lineWidth = 0.5 + r() * 1.7;
    x.beginPath();
    const xx = u * half * 1.12;
    x.moveTo(u * 9, top);
    const m1 = top + (bottom - top) * 0.3;
    const m2 = top + (bottom - top) * 0.66;
    x.bezierCurveTo(xx * 0.95, top + 8, xx, m1, xx + wave * Math.sin(i), m1 + (m2 - m1) * 0.5);
    x.bezierCurveTo(xx - wave * 1.4, m2, xx + wave * 1.4, m2 + (bottom - m2) * 0.4, xx + (r() - 0.5) * 6, bottom + 4);
    x.stroke();
  }
  x.restore();
}

const BACK: Record<string, Pt[]> = {
  long: [[0, -66], [27, -60], [45, -40], [51, -8], [52, 40], [54, 90], [51, 138], [42, 160], [30, 152], [18, 163], [6, 156]],
  waves: [[0, -67], [30, -61], [49, -40], [55, -6], [54, 30], [63, 62], [58, 92], [66, 122], [56, 150], [42, 146], [30, 160], [14, 150]],
  half: [[0, -66], [27, -60], [44, -40], [49, -8], [49, 30], [44, 60], [30, 72], [12, 66]],
  short: [[0, -66], [27, -61], [42, -42], [45, -16], [43, 4], [38, 20], [30, 32], [14, 36]],
  wolf: [[0, -69], [30, -63], [48, -42], [53, -12], [50, 14], [56, 36], [47, 48], [51, 74], [38, 70], [32, 90], [18, 78]],
  up: [[0, -64], [26, -59], [42, -40], [46, -14], [43, 6], [36, 24], [20, 36]],
};

type Style = { back: keyof typeof BACK; front: string; wave?: number; extra?: "pony" | "twin" | "buns" | "braid" };
const STYLES: Style[] = [
  { back: "long", front: "curtain" },
  { back: "long", front: "full" },
  { back: "waves", front: "side", wave: 5 },
  { back: "up", front: "wisps", extra: "pony" },
  { back: "up", front: "full", extra: "twin" },
  { back: "waves", front: "airy", wave: 2 },
  { back: "long", front: "hime" },
  { back: "long", front: "wisps", extra: "buns" },
  { back: "short", front: "comma" },
  { back: "short", front: "bowl" },
  { back: "short", front: "part" },
  { back: "wolf", front: "shag" },
  { back: "short", front: "swept" },
  { back: "short", front: "perm", wave: 6 },
  { back: "short", front: "pixie" },
  { back: "up", front: "side", extra: "braid" },
];

/** Everything behind the neck and shoulders. Drawn before the body. */
export function backHair(x: C2, k: Look) {
  const h = tones(k.hairC, k.tipC);
  const s = STYLES[k.hair] ?? STYLES[0]!;
  if (s.extra === "pony") {
    for (const [x1, y1, w, b] of [[66, 128, 32, -40], [54, 170, 36, -36], [38, 160, 30, -22]] as const) lock(x, h, 6, -62, x1, y1, w, b, 0.12);
    puff(x, 34, -30, 14, 26, h.gloss, 0.3);
  }
  if (s.extra === "twin") {
    for (const m of [-1, 1]) {
      for (const [x1, y1, w, b] of [[84, 124, 27, -34], [70, 164, 30, -32], [56, 140, 24, -20]] as const) lock(x, h, 40 * m, -40, x1 * m, y1, w, b * m, 0.08);
      puff(x, 66 * m, -8, 10, 22, h.gloss, 0.32);
    }
  }
  if (s.extra === "buns") {
    for (const m of [-1, 1]) {
      const p = new Path2D();
      p.ellipse(31 * m, -64, 18, 17, 0, 0, 7);
      x.fillStyle = rad(x, 31 * m, -64, 20, [[0, h.lite], [0.55, h.base], [1, h.deep]], 27 * m, -71);
      x.fill(p);
      x.save();
      x.clip(p);
      for (let i = 0; i < 7; i++) {
        x.strokeStyle = alpha(i % 2 ? h.deep : h.lite, 0.4);
        x.lineWidth = 1.2;
        x.beginPath();
        x.ellipse(31 * m, -64, 3 + i * 2.4, 2.5 + i * 2.2, 0.5 * m, i, i + 4.6);
        x.stroke();
      }
      x.restore();
    }
  }
  mass(x, h, both(BACK[s.back]!), -66, s.back === "long" || s.back === "waves" ? 160 : 70, k.hair * 7 + 3, s.wave ?? 0, 0.3);
}

/** Hair that falls in front of the shoulders. Drawn after the body and before the face. */
export function frontHair(x: C2, k: Look) {
  const h = tones(k.hairC, k.tipC);
  const s = STYLES[k.hair] ?? STYLES[0]!;
  if (s.back === "long" || s.back === "waves") {
    const w = s.wave ?? 0;
    for (const m of [-1, 1]) {
      lock(x, h, 44 * m, 8, (43 + w) * m, 148, 20, (-7 - w * 2) * m, 0.1);
      lock(x, h, 40 * m, 12, (32 - w) * m, 134, 13, (5 + w * 2) * m, 0.02);
    }
  }
  if (s.extra === "braid") for (const side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const y = 38 + i * 12;
      const xx = (41 - Math.sin(i * 0.3) * 6) * side;
      for (const m of [-1, 1]) lock(x, h, xx + 8 * m, y - 9, xx - 3 * m, y + 11, 11.5 - i * 0.42, 4 * m, m < 0 ? 0.15 : 0);
    }
    lock(x, h, 36 * side, 164, 34 * side, 186, 9, 2);
  }
}

const FACES: { jaw: number; chin: number; cheek: number }[] = [
  { jaw: 25, chin: 53.5, cheek: 36.5 },
  { jaw: 23.5, chin: 55, cheek: 35.5 },
  { jaw: 26.5, chin: 52.5, cheek: 37.5 },
  { jaw: 24.5, chin: 55.5, cheek: 36 },
];
export function faceShape(k: Look): Path2D {
  const f = FACES[k.face % FACES.length]!;
  const j = f.jaw + (k.man ? 1.6 : 0);
  const c = f.chin + (k.man ? 1.5 : 0);
  return both([[0, -54], [22, -50], [35, -32], [f.cheek + 0.6, -8], [f.cheek, 12], [f.cheek - 3.8, 26], [j, 38], [j * 0.6, c - 5.5], [j * 0.27, c - 1], [0, c]]);
}

type Eye = { w: number; h: number; tilt: number; lid: number };
const EYES: Eye[] = [
  { w: 11.4, h: 7.8, tilt: 0.4, lid: 1 },
  { w: 11.8, h: 6.9, tilt: 1.7, lid: 0.8 },
  { w: 11.2, h: 7.6, tilt: -0.6, lid: 1 },
  { w: 11.8, h: 6.4, tilt: 0.9, lid: 0 },
  { w: 11.6, h: 8.2, tilt: 1, lid: 1.2 },
];

function eye(x: C2, k: Look, m: number, mood: Mood, skin: string) {
  const e = EYES[k.eye % EYES.length]!;
  const h = e.h * (k.man ? 1.02 : 1.2) * (mood === "smile" ? 0.86 : mood === "sad" ? 0.9 : 1);
  const w = e.w * (k.man ? 1.04 : 1.12);
  const cx = 18.2 * m;
  const cy = 10;
  const shut = mood === "blink" || (mood === "wink" && m > 0);
  const lash = dark(mix(k.hairC, "#2b1a22", 0.8), 0.35);
  // Work in a frame where +x points to the outer corner.
  const p = (px: number, py: number): Pt => [cx + px * m, cy + py];
  if (shut) {
    const up = mood === "wink" ? -1 : 1;
    x.strokeStyle = lash;
    x.lineCap = "round";
    x.lineWidth = 1.9;
    x.stroke(curve([p(-w * 0.9, 1.4 - up * 1.6), p(-w * 0.38, 1.2 + 2.6 * up), p(w * 0.3, 1 + 2.9 * up), p(w, 1 - up * 1.4)], false));
    x.lineWidth = 1.1;
    x.stroke(curve([p(w * 0.86, 0.6 - up * 0.6), p(w * 1.28, -0.6 - up * 0.4)], false));
    return;
  }
  const inner = p(-w, 1.8);
  const outer = p(w, -e.tilt);
  const shape = new Path2D();
  shape.moveTo(...inner);
  shape.bezierCurveTo(...p(-w * 0.62, -h * 0.95), ...p(w * 0.35, -h * 1.5), ...outer);
  shape.bezierCurveTo(...p(w * 0.75, h * 0.72), ...p(-w * 0.35, h * 1.08), ...inner);
  // Socket shade and the soft lid colour.
  puff(x, cx + 1.5 * m, cy - h * 0.8, w * 1.35, h * 1.05, k.shadow || dark(mix(skin, "#b4574e", 0.45), 0.12), k.shadow ? 0.72 : k.man ? 0.3 : 0.4);
  x.fillStyle = lin(x, 0, cy - h, 0, cy + h, [[0, "#c9c0cf"], [0.45, "#f7f3f4"], [1, "#fffdfb"]]);
  x.fill(shape);
  x.save();
  x.clip(shape);
  // Iris
  const ix = cx - 0.3 * m;
  const iy = cy - 0.2;
  const r = h * 1.02 + 0.5;
  x.beginPath();
  x.ellipse(ix, iy, r * 0.92, r, 0, 0, 7);
  x.fillStyle = lin(x, 0, iy - r, 0, iy + r, [[0, dark(k.iris, 0.72)], [0.42, dark(k.iris, 0.28)], [0.8, light(k.iris, 0.22)], [1, light(k.iris, 0.42)]]);
  x.fill();
  x.strokeStyle = dark(k.iris, 0.75);
  x.lineWidth = 0.8;
  x.stroke();
  x.save();
  x.clip();
  x.strokeStyle = alpha(light(k.iris, 0.5), 0.35);
  x.lineWidth = 0.35;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * 6.283;
    x.beginPath();
    x.moveTo(ix + Math.cos(a) * r * 0.42, iy + Math.sin(a) * r * 0.42);
    x.lineTo(ix + Math.cos(a) * r * 0.86, iy + Math.sin(a) * r * 0.86);
    x.stroke();
  }
  x.restore();
  x.fillStyle = "#120a14";
  x.beginPath();
  x.ellipse(ix, iy + 0.2, r * 0.38, r * 0.43, 0, 0, 7);
  x.fill();
  // Shade from the upper lid
  x.fillStyle = lin(x, 0, cy - h * 1.15, 0, cy + h * 0.1, [[0, alpha("#1a0d22", 0.62)], [1, alpha("#1a0d22", 0)]]);
  x.fillRect(cx - w * 1.2, cy - h * 1.4, w * 2.4, h * 1.6);
  puff(x, ix, iy + r * 0.62, r * 0.62, r * 0.32, light(k.iris, 0.7), 0.65);
  x.restore();
  // Catchlights sit on the same side in both eyes, as one light would put them.
  x.fillStyle = "#ffffff";
  x.beginPath();
  x.ellipse(ix - r * 0.32, iy - r * 0.36, r * 0.25, r * 0.29, -0.3, 0, 7);
  x.fill();
  x.fillStyle = alpha("#ffffff", 0.75);
  x.beginPath();
  x.arc(ix + r * 0.36, iy + r * 0.34, r * 0.11, 0, 7);
  x.fill();
  // Upper lashes: a tapered band with a small flick
  const thick = k.man ? 1.2 : 1.75;
  const line = new Path2D();
  line.moveTo(...inner);
  line.bezierCurveTo(...p(-w * 0.62, -h * 0.95), ...p(w * 0.35, -h * 1.5), ...outer);
  line.lineTo(...p(w * (k.man ? 1.12 : 1.3), -e.tilt - (k.man ? 0.8 : 1.9)));
  line.bezierCurveTo(...p(w * 0.5, -h * 1.5 - thick), ...p(-w * 0.55, -h * 0.98 - thick), ...inner);
  x.fillStyle = lash;
  x.fill(line);
  if (!k.man) {
    x.strokeStyle = lash;
    x.lineCap = "round";
    x.lineWidth = 0.6;
    for (const [a, l] of [[0.68, 1.6], [0.84, 2.2]] as const) {
      const [sx, sy] = [w * (a * 1.6 - 0.55), -h * (1.18 - (a - 0.3) * 0.9)];
      x.beginPath();
      x.moveTo(...p(sx, sy));
      x.lineTo(...p(sx + l * 0.65, sy - l * 0.8));
      x.stroke();
    }
  }
  // Lower lash line, crease and the soft fold under the eye
  x.strokeStyle = alpha(dark(mix(skin, "#8a4038", 0.5), 0.25), 0.55);
  x.lineWidth = 0.55;
  x.stroke(curve([p(w * 0.98, -e.tilt + 0.6), p(w * 0.55, h * 0.66), p(-w * 0.1, h * 0.86)], false));
  if (e.lid) {
    x.strokeStyle = alpha(dark(mix(skin, "#8a4038", 0.55), 0.2), 0.65);
    x.lineWidth = 0.65;
    x.stroke(curve([p(-w * 0.7, -h * 0.82 - 1.3 * e.lid), p(0, -h * 1.2 - 1.9 * e.lid), p(w * 0.66, -h * 0.94 - 1.6 * e.lid), p(w * 1.08, -e.tilt - 2.2)], false));
  }
  puff(x, cx, cy + h + 2.2, w * 0.8, 1.6, light(skin, 0.7), 0.5);
}

function mouth(x: C2, k: Look, mood: Mood, skin: string) {
  const y = 38.6;
  const lip = k.man ? mix(k.lip, skin, 0.45) : k.lip;
  const w = mood === "smile" || mood === "wink" ? 9.6 : 7.4;
  const up = mood === "smile" || mood === "wink" ? 2.2 : mood === "sad" ? -2 : 0.5;
  puff(x, 0, y + 6.4, 7, 2, dark(mix(skin, "#a5584c", 0.4), 0.1), 0.4);
  if (mood === "sing" || mood === "smile") {
    const open = mood === "sing" ? 7 : 4.4;
    const p = new Path2D();
    p.moveTo(-w, y - up);
    p.quadraticCurveTo(0, y + (mood === "sing" ? -2.6 : 1), w, y - up);
    p.quadraticCurveTo(w * 0.62, y + open, 0, y + open);
    p.quadraticCurveTo(-w * 0.62, y + open, -w, y - up);
    x.fillStyle = "#6d1f30";
    x.fill(p);
    x.save();
    x.clip(p);
    x.fillStyle = "#fffaf6";
    x.beginPath();
    x.ellipse(0, y - 1.2, w * 0.82, mood === "sing" ? 2.2 : 3.4, 0, 0, 7);
    x.fill();
    puff(x, 0, y + open, 5, 3, "#e8848c", 0.9);
    x.restore();
    x.strokeStyle = dark(lip, 0.12);
    x.lineWidth = 1.5;
    x.lineCap = "round";
    x.stroke(p);
    x.strokeStyle = alpha(light(lip, 0.5), 0.7);
    x.lineWidth = 0.7;
    x.beginPath();
    x.moveTo(-3, y + open + 0.6);
    x.lineTo(2.4, y + open + 0.6);
    x.stroke();
    return;
  }
  const top = new Path2D();
  top.moveTo(-w, y - up);
  top.quadraticCurveTo(-w * 0.45, y - 3.1, -1.5, y - 2.9);
  top.quadraticCurveTo(0, y - 2.1, 1.5, y - 2.9);
  top.quadraticCurveTo(w * 0.45, y - 3.1, w, y - up);
  top.quadraticCurveTo(w * 0.4, y + 0.9, 0, y + 0.35);
  top.quadraticCurveTo(-w * 0.4, y + 0.9, -w, y - up);
  x.fillStyle = lin(x, 0, y - 3, 0, y + 1, [[0, light(lip, 0.08)], [1, dark(lip, 0.24)]]);
  x.fill(top);
  const low = new Path2D();
  low.moveTo(-w * 0.86, y - up * 0.7);
  low.quadraticCurveTo(-w * 0.4, y + 0.9, 0, y + 0.35);
  low.quadraticCurveTo(w * 0.4, y + 0.9, w * 0.86, y - up * 0.7);
  low.quadraticCurveTo(w * 0.45, y + 4.6, 0, y + 4.5);
  low.quadraticCurveTo(-w * 0.45, y + 4.6, -w * 0.86, y - up * 0.7);
  x.fillStyle = lin(x, 0, y, 0, y + 4.6, [[0, dark(lip, 0.1)], [0.5, light(lip, 0.16)], [1, lip]]);
  x.fill(low);
  x.strokeStyle = dark(lip, 0.5);
  x.lineWidth = 0.7;
  x.lineCap = "round";
  x.beginPath();
  x.moveTo(-w, y - up);
  x.quadraticCurveTo(-w * 0.4, y + 0.9, 0, y + 0.35);
  x.quadraticCurveTo(w * 0.4, y + 0.9, w, y - up);
  x.stroke();
  puff(x, -1.6, y + 2.5, 2.8, 0.9, "#ffffff", k.man ? 0.25 : 0.65);
}

/** Styles that leave the ears showing. */
export const isUp = (k: Look) => ["up", "short"].includes((STYLES[k.hair] ?? STYLES[0]!).back);

/** Face, ears and the hair over the forehead. Origin at the middle of the face, chin near y = 58. */
export function head(x: C2, k: Look, mood: Mood = "calm") {
  const skin = SKINS[k.skin] ?? SKINS[1]!;
  const h = tones(k.hairC, k.tipC);
  const s = STYLES[k.hair] ?? STYLES[0]!;
  const warm = mix(skin, "#e0705f", 0.35);
  // Ears
  if (s.back === "up" || s.back === "short") {
    for (const m of [-1, 1]) {
      const e = curve([[36 * m, 2], [40.5 * m, -1], [42 * m, 6], [40 * m, 15], [36.5 * m, 20], [35 * m, 12]]);
      x.fillStyle = lin(x, 34 * m, 0, 42 * m, 0, [[0, dark(warm, 0.08)], [1, skin]]);
      x.fill(e);
      x.strokeStyle = alpha(dark(warm, 0.3), 0.5);
      x.lineWidth = 0.7;
      x.stroke(curve([[38 * m, 3], [40 * m, 6], [38 * m, 13]], false));
    }
  }
  const f = faceShape(k);
  x.fillStyle = rad(x, 0, 4, 62, [[0, light(skin, 0.32)], [0.42, light(skin, 0.1)], [0.72, skin], [1, dark(mix(skin, "#c9705f", 0.4), 0.12)]], -9, -6);
  x.fill(f);
  x.save();
  x.clip(f);
  // Turning planes: far cheek, jaw and temples fall into shade, near cheek catches light.
  puff(x, 38, 26, 22, 34, dark(warm, 0.14), 0.62);
  puff(x, -40, 30, 14, 30, dark(warm, 0.12), 0.42);
  puff(x, 0, 59, 26, 9, dark(warm, 0.1), 0.4);
  puff(x, -20, 21, 11, 8, "#ffffff", 0.3);
  puff(x, 0, -22, 26, 15, "#ffffff", 0.18);
  for (const m of [-1, 1]) puff(x, 22 * m, 25, 11.5, 6.5, "#f2707a", k.man ? 0.13 : 0.3);
  // Shade cast by the hair
  x.fillStyle = lin(x, 0, -46, 0, s.front === "swept" ? -22 : 2, [[0, alpha(dark(warm, 0.35), 0.75)], [1, alpha(dark(warm, 0.25), 0)]]);
  x.fillRect(-50, -60, 100, 64);
  x.restore();
  x.strokeStyle = alpha(dark(warm, 0.35), 0.45);
  x.lineWidth = 0.7;
  x.stroke(f);
  // Nose: a shaded side, a lit bridge and tip, two quiet nostrils
  puff(x, 3.4, 18, 3, 11, dark(warm, 0.12), 0.34);
  puff(x, -0.6, 14, 1.8, 11, "#ffffff", 0.36);
  puff(x, -0.5, 25, 2.6, 2.2, "#ffffff", 0.55);
  x.strokeStyle = alpha(dark(warm, 0.42), 0.7);
  x.lineWidth = 0.75;
  x.lineCap = "round";
  x.stroke(curve([[1.2, 29.4], [3, 29.1], [4.1, 27.4]], false));
  x.stroke(curve([[-1.3, 29.4], [-2.6, 29.2], [-3.4, 28.2]], false));
  puff(x, 0, 31.4, 4.6, 1.9, dark(warm, 0.18), 0.42);
  mouth(x, k, mood, skin);
  for (const m of [-1, 1]) eye(x, k, m, mood, skin);
  // Brows
  const bc = mix(dark(k.hairC, 0.35), "#3a2622", luma(k.hairC) > 0.5 ? 0.5 : 0.25);
  for (const m of [-1, 1]) {
    const lift = mood === "sad" ? 4 : 0;
    const arch = [0.4, 1.6, -0.2][k.brow % 3]!;
    const t = k.man ? 2.6 : 1.9;
    const y = k.man ? -6.8 : -8.8;
    const p = new Path2D();
    p.moveTo(8.4 * m, y + 1.6 - lift);
    p.quadraticCurveTo(17 * m, y - 1.4 - arch, 28.5 * m, y + 1.2);
    p.quadraticCurveTo(17.5 * m, y - 1.4 - arch + t, 8.6 * m, y + 1.6 + t * 0.85 - lift);
    p.closePath();
    x.fillStyle = lin(x, 8 * m, 0, 29 * m, 0, [[0, alpha(bc, 0.45)], [0.35, alpha(bc, 0.92)], [1, alpha(bc, 0.8)]]);
    x.fill(p);
  }
  if (k.mark) {
    x.fillStyle = alpha("#4a2622", 0.85);
    x.beginPath();
    const [mx, my] = ([[22, 17.5], [-9.5, 45], [26, 28]] as const)[(k.mark - 1) % 3]!;
    x.arc(mx, my, 0.95, 0, 7);
    x.fill();
  }
  if (k.gem) {
    for (const m of k.gem === 3 ? [1] : [-1, 1]) for (let i = 0; i < 3; i++) {
      const [gx, gy] = [(20 + i * 4.6) * m, 20.5 - i * i * 0.9];
      x.fillStyle = k.gem === 1 ? "#ffffff" : k.gem === 2 ? "#ffd75e" : "#ff7fa8";
      x.beginPath();
      for (let q = 0; q < 8; q++) {
        const [a, d] = [(q / 8) * 6.283, q % 2 ? 0.7 : 2.1 - i * 0.25];
        x.lineTo(gx + Math.cos(a) * d, gy + Math.sin(a) * d);
      }
      x.fill();
      puff(x, gx, gy, 3, 3, "#ffffff", 0.6);
    }
  }
  fringe(x, h, s);
}

/** Cap over the skull down to the hairline, then the locks that make each style. */
function fringe(x: C2, h: Hair, s: Style) {
  const L = (a: number, b: number, c: number, d: number, w: number, bend: number, sh = 0) => lock(x, h, a, b, c, d, w, bend, sh);
  const top = s.front === "swept" ? -76 : s.back === "wolf" || s.front === "perm" ? -70 : -66.5;
  const part = s.front === "side" ? -14 : s.front === "comma" ? 15 : s.front === "airy" ? 6 : 0;
  const side = s.back === "wolf" ? 48 : 45;
  const low = s.back === "short" || s.back === "up" ? 2 : 12;
  const line = s.front === "swept" ? -33 : -31;
  const cap = curve([
    [0, top], [27, top + 5], [side - 3, -42], [side, -12], [side - 3, low], [37.5, low - 4],
    [35, -16], [26, line + 6], [12 + part * 0.4, line], [part, line - 5], [-12 + part * 0.4, line], [-26, line + 6], [-35, -16], [-37.5, low - 4],
    [-side + 3, low], [-side, -12], [-side + 3, -42], [-27, top + 5],
  ]);
  mass(x, h, cap, top, 24, 11, 0, 0, 48);
  switch (s.front) {
    case "full":
    case "hime":
      for (const [a, c] of [[-34, -36], [34, 36], [-26, -28], [26, 27], [-18, -19], [18, 19], [-10, -11], [10, 11], [0, 1]] as const) L(a * 0.62, -54, c, -4 + Math.abs(c) * 0.12, 13.5, a * 0.22, Math.abs(a) > 30 ? 0.12 : 0);
      if (s.front === "hime") for (const m of [-1, 1]) {
        L(37 * m, -34, 37 * m, 40, 17, -8 * m, 0.02);
        L(41 * m, -30, 43 * m, 38, 14, -6 * m, 0.1);
      } else for (const m of [-1, 1]) L(40 * m, -34, 37.5 * m, 46, 11, -9 * m, 0.05);
      break;
    case "airy":
      for (const [a, c, w] of [[-30, -31, 8], [-20, -23, 7], [-9, -13, 6.5], [2, -2, 7], [12, 9, 6.5], [22, 19, 7], [31, 30, 8]] as const) L(a * 0.55, -54, c, -6 + (c % 3), w, 4);
      for (const m of [-1, 1]) {
        L(42 * m, -34, 38 * m, 50, 17, -11 * m, 0.04);
        L(45 * m, -20, 45 * m, 57, 14, -7 * m, 0.12);
      }
      break;
    case "curtain":
    case "part":
      for (const m of [-1, 1]) {
        const d = s.front === "part" ? -22 : 0;
        L(3 * m, -58, 35 * m, 20 + d * 0.6, 17, -20 * m, 0.02);
        L(4 * m, -60, 40 * m, 36 + d, 18, -24 * m, 0.08);
        L(2 * m, -54, 27 * m, -2 + d * 0.1, 10, -12 * m);
        if (s.front === "curtain") {
          L(39 * m, -22, 41 * m, 62, 13, -6 * m, 0.08);
          L(3 * m, -52, 20 * m, -9, 6.5, -9 * m);
        }
      }
      break;
    case "side":
      L(-14, -58, 34, -2, 20, -21, 0.02);
      L(-14, -61, 40, 24, 20, -27, 0.08);
      L(-13, -55, 22, -12, 11, -12);
      L(-15, -58, -36, 10, 16, 13, 0.02);
      L(-15, -61, -41, 36, 15, 14, 0.1);
      for (const m of [-1, 1]) L(41 * m, -18, 42 * m, 62, 12, -7 * m, 0.08);
      break;
    case "wisps":
      for (const m of [-1, 1]) {
        L(26 * m, -44, 37 * m, 38, 7.5, -11 * m);
        L(33 * m, -34, 40 * m, 22, 7, -5 * m, 0.08);
        L(4 * m, -50, 17 * m, -10, 5.5, -7 * m);
      }
      break;
    case "comma":
      L(15, -58, -33, -7, 19, 20, 0.02);
      L(15, -62, -40, 8, 19, 25, 0.1);
      L(14, -56, -21, -6, 16, 19);
      L(13, -54, -7, -3, 13, 13);
      L(15, -57, 9, -7, 9, 7, 0.02);
      L(16, -58, 36, -4, 16, -13, 0.04);
      L(17, -61, 41, 8, 14, -13, 0.12);
      break;
    case "bowl":
      for (const [a, c, y] of [[-34, -37, 4], [34, 37, 4], [-27, -31, -2], [27, 30, -2], [-18, -22, -3], [20, 21, -4], [-8, -12, -2], [11, 11, -3], [0, -1, -1]] as const) L(a * 0.55 + 4, -58, c, y, 13.5, a * 0.2 + 3, Math.abs(a) > 30 ? 0.12 : 0);
      break;
    case "shag":
      for (const [a, c, y, w] of [[-32, -38, 14, 12], [32, 38, 14, 12], [-24, -30, 0, 11], [24, 31, 1, 11], [-14, -20, -3, 10], [15, 20, -4, 10], [-5, -9, -5, 9], [6, 8, -2, 9]] as const) L(a * 0.55, -60, c, y, w, a * 0.24, Math.abs(a) > 30 ? 0.1 : 0);
      for (const m of [-1, 1]) L(44 * m, -26, 47 * m, 42, 13, -8 * m, 0.1);
      break;
    case "swept":
      for (const [a, c, y, w] of [[-34, -42, -48, 15], [34, 43, -46, 15], [-25, -30, -66, 16], [26, 34, -66, 16], [-14, -14, -77, 16], [15, 20, -77, 16], [0, 4, -81, 17]] as const) L(a, -36, c, y, w, a * -0.12 - 3, 0.03);
      L(-6, -38, -21, -14, 6, -7);
      break;
    case "perm":
      for (const [a, b, c, y, w] of [[-30, -52, -40, 2, 16], [30, -52, 40, 2, 16], [-22, -56, -31, -6, 15], [22, -56, 30, -6, 15], [-12, -58, -21, -4, 14], [13, -58, 19, -6, 14], [-3, -58, -9, -6, 13], [6, -58, 7, -3, 13]] as const) {
        L(a, b, c, y, w, a > 0 ? 9 : -9);
        L(a * 1.1, b - 4, (a + c) / 2 + 3, y - 14, w * 0.7, a > 0 ? -7 : 7, 0.05);
      }
      break;
    default: // pixie
      L(18, -60, -36, -4, 20, 22, 0.02);
      L(17, -58, -24, -10, 15, 17);
      L(18, -57, -9, -12, 12, 13);
      L(19, -60, 38, 2, 16, -13, 0.04);
      for (const m of [-1, 1]) L(41 * m, -24, 38 * m, 22, 11, -7 * m, 0.1);
  }
  // Gloss: a soft ring of light round the crown, broken up by the strands
  x.save();
  x.globalCompositeOperation = "source-atop";
  const r = seeded(7);
  for (let i = -15; i <= 15; i++) {
    const u = i / 15;
    const y = -45 + u * u * 20;
    const len = 5 + r() * 7;
    const g = lin(x, 0, y - len, 0, y + len, [[0, alpha(h.gloss, 0)], [0.5, alpha(h.gloss, (0.2 + r() * 0.34) * (1 - u * u * 0.55))], [1, alpha(h.gloss, 0)]]);
    x.strokeStyle = g;
    x.lineWidth = 2.1 + r() * 1.6;
    x.beginPath();
    x.moveTo(u * 34, y - len);
    x.quadraticCurveTo(u * 37.5, y, u * 40, y + len);
    x.stroke();
  }
  x.restore();
}
