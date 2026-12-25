import { type C2, alpha, curve, dark, light, lin, luma, mix, puff, rad, seeded } from "./kit.ts";

export const LOGO_MARKS = ["Star", "Heart", "Crown", "Moon", "Bolt", "Butterfly", "Diamond", "Flower", "Wings", "Planet"];
export const LOGO_FONTS = ["Bold", "Serif", "Wide", "Thin", "Slanted"];
export const LOGO_LAYOUTS = ["Mark on top", "Mark beside", "Badge", "Name only"];
export type Logo = { mark: number; font: number; layout: number; c: string; c2: string };
export const STICKS = ["Globe", "Heart", "Star", "Crown", "Bell flower", "Moon", "Diamond", "Bird"];
export type Stick = { shape: number; c: string; grip: string };
export const COVERS = ["Sunrise", "Checks", "Night sky", "Paper cut", "Neon grid", "Marble"];
export type Cover = { bg: number; art: number; c1: string; c2: string };
export const COVER_ART = ["Group photo", "Logo", "Faces", "Big mark"];

export function mark(x: C2, kind: number, cx: number, cy: number, r: number) {
  x.save();
  x.translate(cx, cy);
  x.scale(r / 50, r / 50);
  const p = new Path2D(
    [
      "M0 -50 L14 -17 L49 -15 L22 8 L31 43 L0 23 L-31 43 L-22 8 L-49 -15 L-14 -17Z",
      "M0 44 C-62 2 -46 -44 -20 -42 C-8 -41 0 -30 0 -22 C0 -30 8 -41 20 -42 C46 -44 62 2 0 44Z",
      "M-46 34 L-50 -24 L-24 0 L0 -42 L24 0 L50 -24 L46 34Z",
      "M14 -46 A48 48 0 1 0 44 22 A40 40 0 1 1 14 -46Z",
      "M12 -50 L-32 8 L-4 8 L-14 50 L34 -12 L4 -12Z",
      "M0 -14 C10 -52 52 -50 48 -18 C46 0 28 6 14 4 C36 10 34 42 16 42 C6 42 1 26 0 14 C-1 26 -6 42 -16 42 C-34 42 -36 10 -14 4 C-28 6 -46 0 -48 -18 C-52 -50 -10 -52 0 -14Z",
      "M-26 -38 L26 -38 L50 -10 L0 46 L-50 -10Z",
      "M0 -8 C-10 -52 22 -52 8 -8 C44 -38 56 -4 12 4 C52 22 24 50 4 12 C-4 56 -34 40 -8 8 C-56 20 -52 -20 -10 -2 C-36 -34 -14 -52 0 -8Z",
      "M0 30 C-8 8 -8 -6 0 -16 C8 -6 8 8 0 30Z M-9 22 C-34 24 -40 12 -38 10 C-50 4 -52 -10 -48 -10 C-56 -20 -52 -36 -48 -34 C-34 -22 -16 -20 -12 -4 C-9 4 -8 14 -9 22Z M9 22 C34 24 40 12 38 10 C50 4 52 -10 48 -10 C56 -20 52 -36 48 -34 C34 -22 16 -20 12 -4 C9 4 8 14 9 22Z",
      "M-28 0 A28 28 0 1 0 28 0 A28 28 0 1 0 -28 0Z M-50 14 C-34 26 34 4 50 -14 C44 10 -30 34 -50 14Z",
    ][kind % 10]!,
  );
  x.fill(p);
  x.restore();
}
const FACE = ["900 {} Manrope, Arial, sans-serif", "700 {} Fraunces, Georgia, serif", "800 {} Manrope, Arial, sans-serif", "300 {} Manrope, Arial, sans-serif", "italic 900 {} Manrope, Arial, sans-serif"];
/** Write text in a logo face, shrinking it to the width it has. Returns the size used. */
function word(x: C2, text: string, font: number, cx: number, cy: number, w: number, size: number) {
  const t = font === 2 || font === 0 ? text.toUpperCase() : text;
  const s = font === 2 ? t.split("").join("\u2009\u200a") : t;
  let z = size;
  const set = () => (x.font = FACE[font % 5]!.replace("{}", `${z}px`));
  set();
  const m = x.measureText(s).width;
  if (m > w) {
    z = (z * w) / m;
    set();
  }
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(s, cx, cy + z * 0.04);
  x.textBaseline = "alphabetic";
}
/** Draw a group logo inside a box centred on (cx, cy). */
export function logo(x: C2, l: Logo, name: string, cx: number, cy: number, w: number, h: number, ink = "") {
  x.save();
  const main = ink || l.c;
  const two = ink || l.c2;
  if (l.layout === 0) {
    x.fillStyle = two;
    mark(x, l.mark, cx, cy - h * 0.2, Math.min(h * 0.28, w * 0.3));
    x.fillStyle = main;
    word(x, name, l.font, cx, cy + h * 0.29, w * 0.96, h * 0.32);
  } else if (l.layout === 1) {
    const r = Math.min(h * 0.32, w * 0.13);
    x.fillStyle = two;
    mark(x, l.mark, cx - w * 0.38, cy, r);
    x.fillStyle = main;
    word(x, name, l.font, cx + w * 0.12, cy, w * 0.7, h * 0.4);
  } else if (l.layout === 2) {
    const r = Math.min(w, h) * 0.48;
    x.strokeStyle = main;
    x.lineWidth = r * 0.08;
    x.beginPath();
    x.arc(cx, cy, r * 0.95, 0, 7);
    x.stroke();
    x.globalAlpha = 0.28;
    x.fillStyle = two;
    mark(x, l.mark, cx, cy, r * 0.74);
    x.globalAlpha = 1;
    x.fillStyle = main;
    word(x, name, l.font, cx, cy, r * 1.62, r * 0.52);
  } else {
    x.fillStyle = main;
    word(x, name, l.font, cx, cy - h * 0.04, w * 0.96, h * 0.46);
    x.fillStyle = two;
    x.fillRect(cx - w * 0.16, cy + h * 0.25, w * 0.32, Math.max(1.5, h * 0.035));
  }
  x.restore();
}

/** A fan light. (cx, cy) is the middle of the head of the light; r its radius. */
export function stick(x: C2, s: Stick, cx: number, cy: number, r: number, glow = 1, badge?: Logo) {
  x.save();
  x.translate(cx, cy);
  x.fillStyle = lin(x, -r * 0.3, 0, r * 0.3, 0, [[0, light(s.grip, 0.35)], [0.45, s.grip], [1, dark(s.grip, 0.45)]]);
  x.beginPath();
  x.roundRect(-r * 0.24, r * 0.7, r * 0.48, r * 2.3, r * 0.16);
  x.fill();
  x.fillStyle = lin(x, -r * 0.6, 0, r * 0.6, 0, [[0, light(s.grip, 0.5)], [0.5, light(s.grip, 0.15)], [1, dark(s.grip, 0.3)]]);
  x.beginPath();
  x.roundRect(-r * 0.6, r * 0.78, r * 1.2, r * 0.3, r * 0.14);
  x.fill();
  x.beginPath();
  x.arc(0, r * 1.62, r * 0.11, 0, 7);
  x.fillStyle = s.c;
  x.fill();
  if (glow) puff(x, 0, 0, r * 2.1, r * 2.1, s.c, 0.34 * glow);
  const lit = rad(x, 0, 0, r * 1.15, [[0, "#ffffff"], [0.4, light(s.c, 0.55)], [1, s.c]], -r * 0.25, -r * 0.3);
  if (s.shape === 0 || s.shape === 7) {
    x.fillStyle = rad(x, 0, 0, r, [[0, alpha("#ffffff", 0.85)], [0.55, alpha(light(s.c, 0.5), 0.6)], [1, alpha(s.c, 0.75)]], -r * 0.3, -r * 0.35);
    x.beginPath();
    x.arc(0, 0, r, 0, 7);
    x.fill();
    x.fillStyle = dark(s.c, 0.5);
    if (s.shape === 7) x.fill(curve([[r * 0.5, -r * 0.1], [r * 0.1, -r * 0.55], [-r * 0.35, -r * 0.25], [-r * 0.65, r * 0.3], [-r * 0.1, r * 0.2], [r * 0.25, r * 0.4]]));
    else mark(x, badge?.mark ?? 0, 0, 0, r * 0.55);
  } else {
    x.fillStyle = lit;
    x.strokeStyle = light(s.c, 0.7);
    x.lineWidth = Math.max(0.6, r * 0.06);
    if (s.shape === 4) {
      const p = curve([[0, -r], [r * 0.6, -r * 0.6], [r * 0.7, r * 0.1], [r * 1.05, r * 0.55], [r * 0.45, r * 0.5], [0, r * 0.75], [-r * 0.45, r * 0.5], [-r * 1.05, r * 0.55], [-r * 0.7, r * 0.1], [-r * 0.6, -r * 0.6]]);
      x.fill(p);
    } else mark(x, [0, 1, 0, 2, 0, 3, 6, 0][s.shape]!, 0, 0, r * 1.08);
    puff(x, -r * 0.25, -r * 0.3, r * 0.4, r * 0.3, "#ffffff", 0.7);
  }
  x.restore();
}

/** The backdrop of an album cover, used for the cover itself and for the stage screen. */
export function backdrop(x: C2, c: Cover, w: number, h: number) {
  const r = seeded(c.bg * 13 + 9);
  const [a, b] = [c.c1, c.c2];
  x.fillStyle = lin(x, 0, 0, 0, h, [[0, a], [1, b]]);
  x.fillRect(0, 0, w, h);
  if (c.bg === 0) {
    x.fillStyle = light(b, 0.55);
    x.beginPath();
    x.arc(w / 2, h * 0.62, w * 0.36, 0, 7);
    x.fill();
    for (let i = 0; i < 7; i++) {
      x.fillStyle = alpha(mix(a, b, i / 7), 0.8);
      x.fillRect(0, h * (0.62 + i * 0.055), w, h * 0.013 * (i + 1) * 0.7);
    }
  } else if (c.bg === 1) {
    const n = 8;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) {
      x.fillStyle = alpha(light(b, 0.5), 0.55);
      x.fillRect((i * w) / n, (j * h) / n, w / n, h / n);
    }
  } else if (c.bg === 2) {
    x.fillStyle = lin(x, 0, 0, 0, h, [[0, dark(a, 0.7)], [1, dark(b, 0.35)]]);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      x.fillStyle = alpha("#ffffff", 0.3 + r() * 0.7);
      x.beginPath();
      x.arc(r() * w, r() * h, w * (0.001 + r() * 0.0045), 0, 7);
      x.fill();
    }
    puff(x, w * 0.78, h * 0.2, w * 0.13, w * 0.13, "#fff4d0", 1);
  } else if (c.bg === 3) {
    for (let i = 0; i < 6; i++) {
      x.fillStyle = mix(a, light(b, 0.3), i / 5);
      x.beginPath();
      x.moveTo(0, h);
      for (let k = 0; k <= 8; k++) x.lineTo((k * w) / 8, h * (0.12 + i * 0.15) + Math.sin(k * 1.4 + i * 2.1) * h * 0.07);
      x.lineTo(w, h);
      x.fill();
    }
  } else if (c.bg === 4) {
    x.fillStyle = dark(a, 0.72);
    x.fillRect(0, 0, w, h);
    x.strokeStyle = b;
    x.lineWidth = Math.max(0.7, w * 0.004);
    for (let i = -8; i <= 8; i++) {
      x.beginPath();
      x.moveTo(w / 2 + i * w * 0.05, h * 0.55);
      x.lineTo(w / 2 + i * w * 0.3, h);
      x.stroke();
    }
    for (let i = 0; i < 7; i++) {
      x.beginPath();
      x.moveTo(0, h * (0.55 + (i / 7) ** 1.8 * 0.46));
      x.lineTo(w, h * (0.55 + (i / 7) ** 1.8 * 0.46));
      x.stroke();
    }
    puff(x, w / 2, h * 0.52, w * 0.5, h * 0.2, light(b, 0.3), 0.7);
  } else {
    x.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      x.strokeStyle = alpha(i % 3 ? light(a, 0.6) : light(b, 0.3), 0.25 + r() * 0.35);
      x.lineWidth = w * (0.004 + r() * 0.03);
      x.beginPath();
      const y = r() * h;
      x.moveTo(-5, y);
      x.bezierCurveTo(w * 0.3, y + (r() - 0.5) * h * 0.6, w * 0.6, y + (r() - 0.5) * h * 0.6, w + 5, y + (r() - 0.5) * h * 0.4);
      x.stroke();
    }
  }
}
export const inkOn = (c: string) => (luma(c) > 0.58 ? "#1d1826" : "#ffffff");

/** The fans: friendly little robots, never people. */
export function robot(x: C2, cx: number, cy: number, r: number, c: string, i: number, t = 0) {
  x.save();
  x.translate(cx, cy + Math.sin(t * 3 + i) * r * 0.06);
  const body = (["#dfe6ee", "#f1e3cf", "#cfe7dc", "#e6daf0"] as const)[i % 4]!;
  const sh = (l: number, y: number, w: number, h: number, q: number) => {
    x.beginPath();
    x.roundRect(l, y, w, h, q);
    x.fillStyle = lin(x, l, 0, l + w, 0, [[0, light(body, 0.5)], [0.4, body], [1, dark(body, 0.35)]]);
    x.fill();
  };
  sh(-r * 0.62, r * 0.72, r * 1.24, r * 0.9, r * 0.3);
  sh(-r, -r * 0.7, r * 2, r * 1.45, r * 0.5);
  x.fillStyle = "#241f33";
  x.beginPath();
  x.roundRect(-r * 0.78, -r * 0.46, r * 1.56, r * 0.98, r * 0.34);
  x.fill();
  x.fillStyle = x.strokeStyle = light(c, 0.45);
  x.lineWidth = r * 0.12;
  x.lineCap = "round";
  for (const m of [-1, 1]) {
    x.beginPath();
    if (i % 3 === 0) x.arc(r * 0.34 * m, r * 0.04, r * 0.15, Math.PI, 0);
    else if (i % 3 === 1) x.arc(r * 0.34 * m, -r * 0.03, r * 0.05, 0, 7);
    else mark(x, 1, r * 0.34 * m, -r * 0.02, r * 0.2);
    if (i % 3 !== 2) x.stroke();
  }
  x.beginPath();
  x.arc(0, r * 0.14, r * 0.17, 0.3, Math.PI - 0.3);
  x.stroke();
  x.strokeStyle = dark(body, 0.4);
  x.lineWidth = r * 0.07;
  x.beginPath();
  x.moveTo(0, -r * 0.7);
  x.lineTo(0, -r * 1.02);
  x.stroke();
  x.fillStyle = c;
  x.beginPath();
  x.arc(0, -r * 1.1, r * 0.14, 0, 7);
  x.fill();
  x.restore();
}
