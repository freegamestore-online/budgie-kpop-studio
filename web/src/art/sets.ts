import { alpha, type C2, dark, light, lin, mix, puff, rad } from "./kit.ts";
import { boards, city, still } from "./room.ts";

/** Where a concept's pictures are taken: the sky from top to floor, the ground, and what stands there. */
type Place = { sky: [string, string, string]; ground: string; what: "hills" | "town" | "disco" | "neon" | "wall" | "palace" | "beach" | "clouds" | "burst" | "wood" | "window" | "sea" | "pitch" | "snow" | "space" | "tale" };
/** In the order of CONCEPTS. */
export const PLACES: Place[] = [
  { sky: ["#8fd0f7", "#cfeafd", "#fff6da"], ground: "#a9dd9a", what: "hills" },
  { sky: ["#15121f", "#35284f", "#6a4a78"], ground: "#4a3f5e", what: "town" },
  { sky: ["#3b2a5c", "#c4527c", "#ffb27a"], ground: "#d9825f", what: "disco" },
  { sky: ["#141832", "#2b2f6a", "#7b3f9c"], ground: "#3a3f72", what: "neon" },
  { sky: ["#c98f6f", "#d9a583", "#e6bb98"], ground: "#a9a3a0", what: "wall" },
  { sky: ["#f3e7cf", "#f8efdd", "#fff8ea"], ground: "#d8bd8d", what: "palace" },
  { sky: ["#59c3e8", "#a8e4f2", "#fff0c9"], ground: "#f3d9a2", what: "beach" },
  { sky: ["#b9a6ec", "#e3cdf5", "#ffe3ee"], ground: "#e9d4f3", what: "clouds" },
  { sky: ["#c4142f", "#e0283c", "#ff5a3c"], ground: "#2a1a22", what: "burst" },
  { sky: ["#1c1838", "#3b2f66", "#5d7a6a"], ground: "#3c5148", what: "wood" },
  { sky: ["#fdf1e2", "#fff7ec", "#fffaf2"], ground: "#ead6bd", what: "window" },
  { sky: ["#c9e6ee", "#e9f3ee", "#fdeedd"], ground: "#f1e2c6", what: "sea" },
  { sky: ["#5aa9ee", "#9fd0f8", "#dff0ff"], ground: "#63b56d", what: "pitch" },
  { sky: ["#a9c2e6", "#d3e0f4", "#f6f3fb"], ground: "#f4f7fd", what: "snow" },
  { sky: ["#0f1233", "#2a2569", "#6a4fb0"], ground: "#8d90c4", what: "space" },
  { sky: ["#8fc2c9", "#cfe3c8", "#fbeac0"], ground: "#8fae6a", what: "tale" },
];
/** Numbers that look random but never change, so a place is the same each time. */
const at = (i: number, k = 1) => (((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1) + 1) % 1;
const blob = (x: C2, cx: number, cy: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
function star(x: C2, cx: number, cy: number, r: number, c: string) {
  x.fillStyle = c;
  x.beginPath();
  for (let i = 0; i < 10; i++) x.lineTo(cx + Math.sin((i * Math.PI) / 5) * r * (i % 2 ? 0.45 : 1), cy - Math.cos((i * Math.PI) / 5) * r * (i % 2 ? 0.45 : 1));
  x.fill();
}
function ridge(x: C2, w: number, y: number, low: number, tall: number, n: number, c: string, k: number, sharp = false) {
  x.fillStyle = c;
  x.beginPath();
  x.moveTo(0, low);
  for (let i = 0; i <= n; i++) {
    const [a, b] = [(i / n) * w, y - at(i, k) * tall];
    if (sharp) x.lineTo(a, b);
    else x.quadraticCurveTo(a - w / n / 2, b - tall * 0.3, a, b);
  }
  x.lineTo(w, low);
  x.fill();
}
function cloud(x: C2, cx: number, cy: number, r: number, a = 0.9) {
  for (const [p, q, z] of [[-1, 0.15, 0.7], [0, -0.1, 1], [1, 0.12, 0.8], [1.8, 0.25, 0.5]] as const) puff(x, cx + p * r, cy + q * r, r * z, r * z * 0.62, "#ffffff", a);
}
function pine(x: C2, cx: number, foot: number, tall: number, c: string, snow = false) {
  for (let i = 0; i < 4; i++) {
    const [y, half] = [foot - tall * (0.12 + i * 0.22), tall * (0.27 - i * 0.055)];
    for (const [d, q] of [[0, c], ...(snow ? [[tall * 0.07, "#ffffff"]] : [])] as [number, string][]) {
      x.fillStyle = q;
      x.beginPath();
      x.moveTo(cx, y - tall * 0.3);
      x.lineTo(cx + half * (d ? 0.62 : 1), y - d);
      x.lineTo(cx - half * (d ? 0.62 : 1), y - d);
      x.fill();
    }
  }
}
function sea(x: C2, w: number, h: number, top: number, floor: number, c: string) {
  x.fillStyle = lin(x, 0, top, 0, floor, [[0, c], [1, light(c, 0.55)]]);
  x.fillRect(0, top, w, floor - top + h * 0.02);
  x.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 26; i++) x.fillRect(at(i) * w, top + at(i, 2) ** 1.4 * (floor - top), w * (0.03 + at(i, 3) * 0.07), Math.max(1, h * 0.003));
}

/** The place for a concept, with room for a group to stand. */
export function place(x: C2, w: number, h: number, concept: number, cols: readonly string[]) {
  const p = PLACES[concept] ?? PLACES[0]!;
  still(x, `place ${concept} ${cols.join()}`, w, h, (y) => paint(y, w, h, p, cols));
}
function paint(x: C2, w: number, h: number, p: Place, cols: readonly string[]) {
  const floor = h * 0.74;
  const u = Math.min(w, h * 1.1);
  x.fillStyle = lin(x, 0, 0, 0, floor, [[0, p.sky[0]], [0.55, p.sky[1]], [1, p.sky[2]]]);
  x.fillRect(0, 0, w, h);
  const stars = (n: number, c: string, low = floor * 0.7) => { for (let i = 0; i < n; i++) { x.globalAlpha = 0.35 + at(i, 4) * 0.65; blob(x, at(i, 5) * w, at(i, 6) * low, u * (0.0015 + at(i, 7) * 0.003), c); } x.globalAlpha = 1; };
  const { what } = p;
  if (what === "hills") {
    blob(x, w * 0.82, h * 0.16, u * 0.08, "#fff3b0");
    cloud(x, w * 0.2, h * 0.16, u * 0.08);
    cloud(x, w * 0.62, h * 0.27, u * 0.06);
    ridge(x, w, floor * 0.86, floor + 2, h * 0.16, 5, "#bfe6b4", 1);
    ridge(x, w, floor * 0.95, floor + 2, h * 0.1, 4, "#9ad58c", 2);
    // Festival flags on a string
    for (let i = 0; i < 13; i++) {
      const [a, b] = [(i / 12) * w, h * 0.05 + Math.sin((i / 12) * Math.PI) * h * 0.06];
      x.fillStyle = cols[i % 3]!;
      x.beginPath();
      x.moveTo(a - u * 0.025, b);
      x.lineTo(a + u * 0.025, b);
      x.lineTo(a, b + u * 0.055);
      x.fill();
    }
  } else if (what === "town") {
    stars(70, "#e6e2f4");
    blob(x, w * 0.8, h * 0.17, u * 0.075, "#f1ecdf");
    blob(x, w * 0.8 + u * 0.03, h * 0.155, u * 0.066, "#1d182b");
    for (const far of [1, 0]) for (let i = 0; i < 9; i++) {
      const [bw, bh, bx] = [w * 0.13, h * (far ? 0.32 : 0.18) + at(i, 8 + far) * h * 0.2, (i / 8.4) * w - w * 0.03];
      x.fillStyle = far ? "#2c2342" : "#1a1528";
      x.fillRect(bx, floor - bh, bw, bh);
      if (!far) for (let k = 0; k < 18; k++) if (at(i * 20 + k, 3) > 0.5) { x.fillStyle = at(k, i) > 0.8 ? cols[1]! : "rgba(244,222,170,0.75)"; x.fillRect(bx + bw * (0.14 + (k % 3) * 0.28), floor - bh * (0.9 - Math.floor(k / 3) * 0.14), bw * 0.13, bh * 0.06); }
    }
  } else if (what === "disco") {
    const [cx, cy, r] = [w / 2, floor * 0.72, u * 0.34];
    x.save();
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.clip();
    for (let i = 0; i < 9; i++) { x.fillStyle = mix("#ffe08a", "#ff5f7f", i / 8); x.fillRect(cx - r, cy - r + (i / 9) * r * 2, r * 2, (r * 2) / 9 - i * r * 0.012); }
    x.restore();
    const [bx, by, br] = [w * 0.16, h * 0.17, u * 0.085];
    x.strokeStyle = "#f7d6c0";
    x.beginPath();
    x.moveTo(bx, 0);
    x.lineTo(bx, by - br);
    x.stroke();
    x.fillStyle = rad(x, bx, by, br, [[0, "#ffffff"], [1, "#9a86b8"]], bx - br * 0.3, by - br * 0.3);
    x.beginPath();
    x.arc(bx, by, br, 0, 7);
    x.fill();
    x.strokeStyle = "rgba(80,50,110,0.35)";
    for (let i = -3; i <= 3; i++) { const q = Math.sqrt(Math.max(0, 1 - (i / 4) ** 2)) * br; x.beginPath(); x.moveTo(bx - q, by + (i / 4) * br); x.lineTo(bx + q, by + (i / 4) * br); x.stroke(); x.beginPath(); x.ellipse(bx, by, Math.abs(i / 4) * br, br, 0, 0, 7); x.stroke(); }
    for (let i = 0; i < 26; i++) { x.globalAlpha = 0.5; blob(x, at(i, 2) * w, at(i, 3) * floor, u * 0.008, "#fff1cf"); }
    x.globalAlpha = 1;
  } else if (what === "neon") {
    for (let i = 0; i < 8; i++) {
      const [bw, bh, bx] = [w * 0.14, h * 0.28 + at(i, 9) * h * 0.3, (i / 7.4) * w - w * 0.03];
      x.fillStyle = "#1b1e42";
      x.fillRect(bx, floor - bh, bw, bh);
      const c = [cols[1]!, cols[2]!, "#ffd84d", "#6fb7ff"][i % 4]!;
      x.save();
      x.shadowColor = c;
      x.shadowBlur = u * 0.03;
      x.strokeStyle = c;
      x.lineWidth = Math.max(1.5, u * 0.006);
      if (i % 3) x.strokeRect(bx + bw * 0.25, floor - bh * 0.85, bw * 0.3, bh * 0.4);
      else { x.beginPath(); x.arc(bx + bw / 2, floor - bh * 0.7, bw * 0.24, 0, 7); x.stroke(); }
      x.restore();
    }
    x.strokeStyle = "rgba(190,220,255,0.28)";
    x.lineWidth = 1;
    for (let i = 0; i < 70; i++) { const [a, b] = [at(i, 11) * w, at(i, 12) * floor]; x.beginPath(); x.moveTo(a, b); x.lineTo(a - u * 0.008, b + u * 0.04); x.stroke(); }
  } else if (what === "wall") {
    const [bw, bh] = [u * 0.09, u * 0.034];
    for (let j = 0; j * bh < floor; j++) for (let i = -1; i * bw < w; i++) { x.fillStyle = mix("#b5694c", "#d08e6c", at(i * 31 + j, 2)); x.fillRect(i * bw + (j % 2 ? bw / 2 : 0) + 1, j * bh + 1, bw - 2, bh - 2); }
    ([[0.2, 0.3, 0], [0.8, 0.24, 2], [0.55, 0.16, 1]] as const).forEach(([a, b, c], n) => {
      const q = cols[c]!;
      x.globalAlpha = 0.88;
      for (let i = 0; i < 9; i++) blob(x, w * a + (at(i, n + 20) - 0.5) * u * 0.24, h * b + (at(i, n + 30) - 0.5) * u * 0.14, u * (0.02 + at(i, n + 40) * 0.055), q);
      x.fillStyle = q;
      for (let i = 0; i < 4; i++) x.fillRect(w * a + (i - 1.5) * u * 0.05, h * b, u * 0.008, u * (0.08 + at(i, n) * 0.1));
      x.globalAlpha = 1;
    });
    star(x, w * 0.8, h * 0.24, u * 0.045, "#ffffff");
  } else if (what === "palace") {
    const n = Math.max(3, Math.round(w / (u * 0.34)));
    for (let i = 0; i < n; i++) {
      const [cw, cx] = [w / n, ((i + 0.5) * w) / n];
      const [r, top] = [cw * 0.33, h * 0.24];
      x.fillStyle = lin(x, 0, top - r, 0, floor, [[0, "#a9d2ee"], [1, "#f6f0e0"]]);
      x.beginPath();
      x.moveTo(cx - r, floor);
      x.lineTo(cx - r, top);
      x.arc(cx, top, r, Math.PI, 0);
      x.lineTo(cx + r, floor);
      x.fill();
      x.strokeStyle = cols[2]!;
      x.lineWidth = Math.max(2, u * 0.01);
      x.stroke();
      x.fillStyle = "#8fb88a";
      x.fillRect(cx - r, floor - h * 0.08, r * 2, h * 0.08);
    }
    for (let i = 0; i <= n; i++) {
      const cx = (i * w) / n;
      x.fillStyle = lin(x, cx - u * 0.03, 0, cx + u * 0.03, 0, [[0, "#e6d8bc"], [0.4, "#fffdf5"], [1, "#cdb991"]]);
      x.fillRect(cx - u * 0.028, h * 0.07, u * 0.056, floor - h * 0.07);
      x.fillStyle = cols[2]!;
      x.fillRect(cx - u * 0.04, h * 0.07, u * 0.08, h * 0.018);
      x.fillRect(cx - u * 0.04, floor - h * 0.02, u * 0.08, h * 0.02);
    }
    x.fillStyle = cols[2]!;
    x.fillRect(0, h * 0.035, w, h * 0.012);
  } else if (what === "beach" || what === "sea") {
    const soft = what === "sea";
    blob(x, w * (soft ? 0.24 : 0.78), h * 0.2, u * 0.08, soft ? "#fffdf2" : "#fff0a0");
    cloud(x, w * (soft ? 0.7 : 0.25), h * 0.17, u * 0.09, soft ? 0.7 : 0.9);
    sea(x, w, h, h * 0.48, floor, soft ? "#9fcfd6" : "#1f9fc4");
    const [bx, by] = [w * (soft ? 0.76 : 0.14), h * 0.49];
    x.fillStyle = "#ffffff";
    x.beginPath();
    x.moveTo(bx, by - u * 0.11);
    x.lineTo(bx + u * 0.06, by);
    x.lineTo(bx, by);
    x.fill();
    x.fillStyle = cols[2]!;
    x.fillRect(bx - u * 0.04, by + u * 0.006, u * 0.1, u * 0.016);
    if (!soft) for (const [a, s] of [[0.06, 1], [0.95, 0.85]] as const) {
      const r = u * 0.15 * s;
      x.fillStyle = "#fff8ea";
      x.fillRect(w * a - u * 0.005, h * 0.42, u * 0.01, floor - h * 0.4);
      for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#ffffff" : cols[0]!; x.beginPath(); x.moveTo(w * a, h * 0.42 - r * 0.55); x.ellipse(w * a, h * 0.43, r, r * 0.6, 0, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI); x.fill(); }
    }
  } else if (what === "clouds") {
    for (let i = 0; i < 22; i++) star(x, at(i, 3) * w, at(i, 4) * floor * 0.7, u * (0.008 + at(i, 5) * 0.016), i % 3 ? "#ffffff" : "#ffe9a8");
    x.strokeStyle = "rgba(255,255,255,0.8)";
    x.lineWidth = u * 0.016;
    for (let i = 0; i < 4; i++) { x.strokeStyle = alpha(["#ffb3cf", "#ffe0a3", "#bfe8d8", "#c3c4f7"][i]!, 0.6); x.beginPath(); x.arc(w * 0.5, floor, u * (0.52 - i * 0.017), Math.PI, 0); x.stroke(); }
    for (let i = 0; i < 9; i++) cloud(x, (i / 8) * w, floor - at(i, 6) * h * 0.1, u * 0.1);
  } else if (what === "burst") {
    for (let i = 0; i < 28; i += 2) {
      x.fillStyle = "rgba(24,14,20,0.82)";
      x.beginPath();
      x.moveTo(w / 2, floor * 0.6);
      x.lineTo(w / 2 + Math.cos((i / 28) * Math.PI * 2) * (w + h), floor * 0.6 + Math.sin((i / 28) * Math.PI * 2) * (w + h));
      x.lineTo(w / 2 + Math.cos(((i + 1) / 28) * Math.PI * 2) * (w + h), floor * 0.6 + Math.sin(((i + 1) / 28) * Math.PI * 2) * (w + h));
      x.fill();
    }
    puff(x, w / 2, floor * 0.6, u * 0.42, u * 0.42, cols[2]!, 0.9);
    for (let j = 0; j < 9; j++) for (let i = 0; i < 9 - j; i++) for (const q of [0, 1]) blob(x, q ? w - i * u * 0.035 - u * 0.02 : i * u * 0.035 + u * 0.02, j * u * 0.035 + u * 0.02, u * 0.013 * (1 - (i + j) / 11), "#ffffff");
  } else if (what === "wood") {
    stars(50, "#d9f2c8");
    blob(x, w / 2, h * 0.27, u * 0.24, "#f3efc4");
    for (const [a, b, r] of [[-0.08, -0.05, 0.05], [0.09, 0.03, 0.035], [0, 0.1, 0.028]] as const) blob(x, w / 2 + a * u, h * 0.27 + b * u, r * u, "#dcd8a4");
    for (let i = 0; i < 10; i++) pine(x, (i / 9) * w, floor + h * 0.01, h * (0.3 + at(i, 3) * 0.24) * (Math.abs(i - 4.5) < 2 ? 0.6 : 1), "#1d2b33");
    // Friendly eyes that look out of the trees
    for (const [a, b, c] of [[0.09, 0.6, 1], [0.9, 0.56, 2], [0.24, 0.67, 2], [0.76, 0.66, 1]] as const) for (const q of [-1, 1]) {
      blob(x, w * a + q * u * 0.017, h * b, u * 0.013, light(cols[c]!, 0.35));
      blob(x, w * a + q * u * 0.017, h * b + u * 0.002, u * 0.006, "#16121f");
    }
  } else if (what === "window") {
    const [a, b, ww, hh] = [w * 0.5 - u * 0.36, h * 0.08, u * 0.72, h * 0.5];
    city(x, a, b, ww, hh, false, 4);
    x.fillStyle = "rgba(255,252,244,0.62)";
    x.fillRect(a, b, ww, hh);
    for (const q of [-1, 1]) for (let i = 0; i < 6; i++) {
      const c = w / 2 + q * (u * 0.4 - i * u * 0.022);
      x.fillStyle = i % 2 ? "rgba(255,255,255,0.85)" : alpha(mix(cols[1]!, "#ffffff", 0.6), 0.85);
      x.beginPath();
      x.moveTo(c, h * 0.04);
      x.quadraticCurveTo(c + q * u * 0.02, h * 0.4, c + q * u * 0.05, floor);
      x.lineTo(c + q * u * 0.09, floor);
      x.lineTo(c + q * u * 0.03, h * 0.04);
      x.fill();
    }
  } else if (what === "pitch") {
    cloud(x, w * 0.5, h * 0.12, u * 0.07, 0.8);
    for (let j = 0; j < 7; j++) {
      const y = h * 0.4 + j * h * 0.045;
      x.fillStyle = j % 2 ? "#8b95b8" : "#a3adcb";
      x.fillRect(0, y, w, h * 0.046);
      for (let i = 0; i < 60; i++) blob(x, at(i + j * 60, 2) * w, y + h * 0.02, u * 0.0085, [cols[0]!, "#ffffff", cols[2]!, "#f4c9b0"][Math.floor(at(i + j * 60, 3) * 4)]!);
    }
    x.fillStyle = cols[0]!;
    x.fillRect(0, floor - h * 0.045, w, h * 0.05);
    for (let i = 0; i < 12; i++) star(x, ((i + 0.5) / 12) * w, floor - h * 0.02, u * 0.014, "#ffffff");
    for (const a of [0.12, 0.88]) {
      x.fillStyle = "#5a6480";
      x.fillRect(w * a - u * 0.006, h * 0.12, u * 0.012, h * 0.3);
      puff(x, w * a, h * 0.1, u * 0.15, u * 0.1, "#fffbe0", 0.85);
      for (let i = 0; i < 6; i++) blob(x, w * a + ((i % 3) - 1) * u * 0.034, h * 0.085 + Math.floor(i / 3) * u * 0.034, u * 0.014, "#ffffff");
    }
  } else if (what === "snow") {
    ridge(x, w, floor * 0.78, floor + 2, h * 0.24, 6, "#c4d3ec", 3, true);
    for (let i = 0; i < 9; i++) pine(x, (i / 8) * w, floor + h * 0.015, h * (0.22 + at(i, 3) * 0.24) * (Math.abs(i - 4) < 2 ? 0.55 : 1), "#5c8478", true);
    for (let i = 0; i < 90; i++) { x.globalAlpha = 0.9; blob(x, at(i, 13) * w, at(i, 14) * h, u * (0.002 + at(i, 15) * 0.005), "#ffffff"); }
    x.globalAlpha = 1;
  } else if (what === "space") {
    stars(120, "#ffffff", floor);
    const [cx, cy, r] = [w * 0.78, h * 0.24, u * 0.14];
    x.strokeStyle = alpha(cols[2]!, 0.75);
    x.lineWidth = u * 0.014;
    x.beginPath();
    x.ellipse(cx, cy, r * 1.7, r * 0.4, -0.35, Math.PI, Math.PI * 2);
    x.stroke();
    x.fillStyle = rad(x, cx, cy, r, [[0, "#ffd6ea"], [0.6, "#d58ad8"], [1, "#6b4aa8"]], cx - r * 0.35, cy - r * 0.35);
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.fill();
    x.beginPath();
    x.ellipse(cx, cy, r * 1.7, r * 0.4, -0.35, 0, Math.PI);
    x.stroke();
    blob(x, w * 0.16, h * 0.36, u * 0.045, "#a8d9e8");
    blob(x, w * 0.16 + u * 0.012, h * 0.36 + u * 0.008, u * 0.036, "#7fb4d2");
    ridge(x, w, floor * 0.99, floor + 2, h * 0.06, 7, "#a5a8d8", 5);
  } else {
    // A castle far away, and mushrooms as tall as trees
    const [cx, b] = [w * 0.5, floor * 0.82];
    for (const [a, t] of [[-0.1, 0.16], [0, 0.26], [0.1, 0.18]] as const) {
      x.fillStyle = "#e7d8c9";
      x.fillRect(cx + a * u - u * 0.03, b - t * u, u * 0.06, t * u + 4);
      x.fillStyle = cols[0]!;
      x.beginPath();
      x.moveTo(cx + a * u, b - (t + 0.1) * u);
      x.lineTo(cx + a * u + u * 0.042, b - t * u);
      x.lineTo(cx + a * u - u * 0.042, b - t * u);
      x.fill();
    }
    ridge(x, w, floor * 0.88, floor + 2, h * 0.1, 5, "#a9c98a", 6);
    for (const [a, t] of [[0.07, 0.42], [0.93, 0.36], [0.22, 0.2], [0.8, 0.18]] as const) {
      const [mx, r] = [w * a, h * t * 0.42];
      x.fillStyle = "#fbf1de";
      x.fillRect(mx - r * 0.18, floor - h * t, r * 0.36, h * t + 3);
      x.fillStyle = a < 0.5 ? cols[0]! : dark(cols[2]!, 0.05);
      x.beginPath();
      x.ellipse(mx, floor - h * t, r, r * 0.75, 0, Math.PI, 0);
      x.fill();
      for (const [p, q, z] of [[-0.5, -0.25, 0.12], [0.1, -0.5, 0.14], [0.55, -0.2, 0.1]] as const) blob(x, mx + p * r, floor - h * t + q * r, z * r, "#fff8ea");
    }
  }
  if (what === "window" || what === "palace" || what === "disco") return boards(x, w, h, floor, p.ground, "#fff6e0");
  x.fillStyle = lin(x, 0, floor, 0, h, [[0, dark(p.ground, 0.12)], [0.25, p.ground], [1, light(p.ground, 0.25)]]);
  x.fillRect(0, floor, w, h - floor);
  if (what === "neon" || what === "burst" || what === "town") {
    for (let i = 0; i < 9; i++) puff(x, (i / 8) * w, floor + h * 0.05 + at(i, 2) * h * 0.1, u * 0.09, h * 0.02, cols[(i % 2) + 1]!, 0.4);
  } else if (what === "pitch") {
    for (let i = 0; i < 6; i += 2) { x.fillStyle = "rgba(255,255,255,0.1)"; x.beginPath(); x.moveTo(w * (i / 6), floor); x.lineTo(w * ((i + 1) / 6), floor); x.lineTo(w * ((i + 1) / 6) * 1.6 - w * 0.3, h); x.lineTo(w * (i / 6) * 1.6 - w * 0.3, h); x.fill(); }
    x.strokeStyle = "rgba(255,255,255,0.85)";
    x.lineWidth = u * 0.008;
    x.beginPath();
    x.ellipse(w / 2, h * 0.9, u * 0.5, h * 0.09, 0, 0, 7);
    x.stroke();
  } else for (let i = 0; i < 40; i++) { x.globalAlpha = 0.28; blob(x, at(i, 21) * w, floor + at(i, 22) * (h - floor), u * (0.003 + at(i, 23) * 0.006), i % 2 ? "#ffffff" : dark(p.ground, 0.2)); }
  x.globalAlpha = 1;
}
