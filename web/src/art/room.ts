import { alpha, type C2, heart, light, lin, mix, puff, sheet } from "./kit.ts";

/** Rooms do not move, so each is painted once for its size and colours. */
const kept = new Map<string, HTMLCanvasElement>();
/** How many pixels to paint for each point. */
export const sharp = (x: C2) => Math.min(2, Math.abs(x.getTransform?.().a ?? 1) || 1);
export function still(x: C2, key: string, w: number, h: number, paint: (x: C2) => void, top = 0, fine?: number) {
  const z = fine ?? sharp(x);
  const id = `${key} ${w | 0} ${h | 0} ${z}`;
  let img = kept.get(id);
  if (!img) {
    const [c, y] = sheet(w * z, h * z);
    y.scale(z, z);
    paint(y);
    kept.set(id, (img = c));
    if (kept.size > 10) kept.delete(kept.keys().next().value!);
  }
  x.drawImage(img, 0, top, w, h);
}

/** Boards that run away from you, with the light of the room lying on them. */
export function boards(x: C2, w: number, h: number, floor: number, c: string, glow: string) {
  x.fillStyle = lin(x, 0, floor, 0, h, [[0, mix(c, "#b98ad0", 0.4)], [0.35, c], [1, light(c, 0.22)]]);
  x.fillRect(0, floor, w, h - floor);
  const d = h - floor;
  for (let i = -9; i < 9; i++) {
    const [a, b, e, f] = [w / 2 + i * w * 0.075, w / 2 + (i + 1) * w * 0.075, w / 2 + (i + 1) * w * 0.2, w / 2 + i * w * 0.2];
    x.fillStyle = alpha((i * 7 + 90) % 3 ? "#a0508a" : "#fff4fb", 0.03 + ((i * 5 + 90) % 4) * 0.018);
    x.beginPath();
    x.moveTo(a, floor);
    x.lineTo(b, floor);
    x.lineTo(e, h);
    x.lineTo(f, h);
    x.fill();
    x.strokeStyle = "rgba(160,80,130,0.22)";
    x.lineWidth = 1;
    x.beginPath();
    x.moveTo(a, floor);
    x.lineTo(f, h);
    x.stroke();
    // Board ends, closer together the further away they are
    for (let k = 0; k < 3; k++) {
      const u = ((((i * 37 + k * 61) % 100) + 100) % 100 / 100) ** 1.6;
      x.beginPath();
      x.moveTo(a + (f - a) * u, floor + d * u);
      x.lineTo(b + (e - b) * u, floor + d * u);
      x.stroke();
    }
  }
  puff(x, w / 2, floor + d * 0.28, w * 0.5, d * 0.3, glow, 0.4);
  x.fillStyle = lin(x, 0, floor, 0, floor + d * 0.18, [[0, "rgba(150,90,160,0.28)"], [1, "rgba(150,90,160,0)"]]);
  x.fillRect(0, floor, w, d * 0.18);
}
/** Hearts on the wallpaper, in even rows. */
export function hearts(x: C2, l: number, t: number, w: number, h: number, r: number, c: string) {
  x.fillStyle = c;
  const [dx, dy] = [r * 6, r * 5];
  for (let j = 0; (j + 0.6) * dy < h; j++) for (let i = 0; i <= w / dx; i++) heart(x, l + (i + (j % 2 ? 0.75 : 0.25)) * dx, t + (j + 0.6) * dy, r * (j % 2 ? 0.8 : 1));
}
/** A tall window with the city behind it. */
export function city(x: C2, l: number, t: number, w: number, h: number, dusk: boolean, seed: number) {
  x.save();
  x.beginPath();
  x.rect(l, t, w, h);
  x.clip();
  x.fillStyle = lin(x, 0, t, 0, t + h, dusk ? [[0, "#4a4390"], [0.5, "#b86fae"], [1, "#ffc09a"]] : [[0, "#a9d4fb"], [0.55, "#e3e0fd"], [1, "#ffe3ef"]]);
  x.fillRect(l, t, w, h);
  if (!dusk) for (const [a, b, r] of [[0.25, 0.22, 0.3], [0.42, 0.18, 0.24], [0.8, 0.38, 0.28]] as const) puff(x, l + w * a, t + h * b, w * r, w * r * 0.4, "#ffffff", 0.9);
  for (const far of [1, 0]) for (let i = 0; i < 8; i++) {
    const q = ((i * 53 + seed * 31 + far * 17) % 40) / 40;
    const bw = w * (0.12 + q * 0.08);
    const bh = h * (far ? 0.32 + q * 0.24 : 0.14 + q * 0.24);
    const bx = l + (i / 7.4) * w - bw * 0.3;
    x.fillStyle = dusk ? (far ? "#8a5f9e" : "#3d2f63") : far ? "#cfc9f2" : "#a99fdc";
    x.fillRect(bx, t + h - bh, bw, bh);
    x.fillStyle = dusk ? alpha("#ffe39a", 0.85) : alpha("#ffffff", 0.45);
    const u = Math.max(1, bw * 0.13);
    if (!far) for (let j = 0; j < 3; j++) for (let k = 0; k < bh / (u * 3); k++) if ((j * 3 + k * 5 + i) % 4) x.fillRect(bx + bw * (0.18 + j * 0.27), t + h - bh + u + k * u * 3, u, u * 1.4);
  }
  x.fillStyle = lin(x, l, t, l + w, t + h, [[0, "rgba(255,255,255,0.4)"], [0.34, "rgba(255,255,255,0.05)"], [0.35, "rgba(255,255,255,0.22)"], [0.55, "rgba(255,255,255,0.02)"], [1, "rgba(255,255,255,0)"]]);
  x.fillRect(l, t, w, h);
  x.restore();
  const b = Math.max(2, h * 0.018);
  x.strokeStyle = "#fffaf2";
  x.lineWidth = b;
  x.strokeRect(l, t, w, h);
  x.fillStyle = "#fffaf2";
  x.fillRect(l + w / 2 - b / 2, t, b, h);
  x.fillRect(l - b, t + h, w + b * 2, b * 1.6);
  x.fillStyle = "rgba(60,30,60,0.14)";
  x.fillRect(l - b, t + h + b * 1.6, w + b * 2, b);
}
/** A line of light with its glow. */
export function strip(x: C2, l: number, y: number, w: number, r: number, c: string) {
  x.save();
  x.translate(0, y);
  x.fillStyle = lin(x, 0, -r * 5, 0, r * 14, [[0, alpha(c, 0)], [0.26, alpha(c, 0.55)], [1, alpha(c, 0)]]);
  x.fillRect(l, -r * 5, w, r * 19);
  x.fillStyle = light(c, 0.75);
  x.fillRect(l, -r / 2, w, r);
  x.restore();
}
export function plant(x: C2, cx: number, foot: number, r: number) {
  puff(x, cx, foot, r * 0.7, r * 0.13, "#2a1810", 0.45);
  for (let i = 0; i < 11; i++) {
    const a = -1.45 + (i / 10) * 2.9;
    const len = r * (1.5 + ((i * 7) % 5) * 0.13);
    const [ex, ey] = [cx + Math.sin(a) * len * 0.8, foot - r * 0.7 - Math.cos(a * 0.8) * len];
    x.fillStyle = lin(x, cx, foot - r, ex, ey, [[0, "#5fae95"], [1, i % 2 ? "#a5e3c4" : "#82cfb0"]]);
    x.beginPath();
    x.moveTo(cx, foot - r * 0.7);
    x.quadraticCurveTo(cx + Math.sin(a) * len * 0.1 - r * 0.16, ey + r * 0.4, ex, ey);
    x.quadraticCurveTo(cx + Math.sin(a) * len * 0.7 + r * 0.12, ey + r * 0.8, cx, foot - r * 0.7);
    x.fill();
  }
  x.fillStyle = lin(x, cx - r * 0.45, 0, cx + r * 0.45, 0, [[0, "#ffffff"], [0.5, "#ffd9e9"], [1, "#eeb0cd"]]);
  x.beginPath();
  x.moveTo(cx - r * 0.46, foot - r * 0.8);
  x.lineTo(cx + r * 0.46, foot - r * 0.8);
  x.lineTo(cx + r * 0.34, foot);
  x.lineTo(cx - r * 0.34, foot);
  x.fill();
}
/** The company studio behind a group: a soft wash of its two colours, hearts, city windows and a lit ceiling. */
export function studio(x: C2, w: number, h: number, a: string, b: string) {
  still(x, `studio ${a} ${b}`, w, h, (y) => {
    const floor = h * 0.74;
    const [c1, c2] = [mix(a, "#ffe9f5", 0.42), mix(b, "#fff2fa", 0.5)];
    const wall = mix(c1, c2, 0.4);
    y.fillStyle = lin(y, 0, 0, 0, floor, [[0, mix(c1, "#b79be8", 0.14)], [0.55, wall], [1, mix(c2, "#ffffff", 0.35)]]);
    y.fillRect(0, 0, w, floor);
    hearts(y, 0, h * 0.07, w, floor - h * 0.1, Math.max(5, Math.min(w, h) * 0.02), "rgba(255,255,255,0.42)");
    const ww = Math.min(w * 0.27, h * 0.3);
    for (const m of [-1, 1]) city(y, w / 2 + m * w * 0.32 - ww / 2, h * 0.2, ww, h * 0.38, false, m + 2);
    if (w > h * 1.5) city(y, w / 2 - ww / 2, h * 0.2, ww, h * 0.38, false, 5);
    strip(y, 0, h * 0.055, w, Math.max(2, h * 0.008), "#ffb5dc");
    y.fillStyle = "#fff6fb";
    y.fillRect(0, floor - h * 0.022, w, h * 0.022);
    boards(y, w, h, floor, "#f0bfd2", "#fff4fa");
    puff(y, w / 2, h * 0.5, w * 0.42, h * 0.42, "#ffffff", 0.42);
  });
}
