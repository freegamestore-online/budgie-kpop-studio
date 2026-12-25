// Draws the app icon, Kiwi the budgie with headphones, as PNG files. Runs before every build.
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const oval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
const heart = (x, y, cx, cy, r) => {
  const [a, b] = [((x - cx) / r) * 1.15, -((y - cy) / r) * 1.15 + 0.12];
  return (a * a + b * b - 1) ** 3 - a * a * b * b * b < 0;
};
const PINK = [255, 156, 198];
const WHITE = [255, 255, 255];
const HEARTS = [[0.13, 0.17, 0.05], [0.88, 0.13, 0.036], [0.9, 0.86, 0.055], [0.1, 0.83, 0.038]];

/** Colour at (x, y), both from 0 to 1. A round budgie that stays inside the safe circle. */
function color(x, y) {
  const m = Math.abs(x - 0.5);
  // Headphones with hearts
  if (heart(m, y, 0.309, 0.455, 0.028)) return WHITE;
  if (oval(m, y, 0.3, 0.455, 0.056, 0.084)) return mix([255, 193, 221], [245, 127, 178], (y - 0.37) / 0.17);
  const band = Math.hypot((x - 0.5) / 0.297, (y - 0.44) / 0.272);
  if (y < 0.44 && Math.abs(band - 1) < 0.066) return band > 1.012 && band < 1.036 && x < 0.44 && x > 0.28 ? [255, 222, 238] : PINK;
  // Face
  if (oval(m - 0.121, y, x < 0.5 ? 0.02 : -0.02, 0.382, 0.025, 0.028)) return WHITE;
  if (oval(m - 0.121, y, x < 0.5 ? -0.02 : 0.02, 0.44, 0.012, 0.013)) return WHITE;
  if (oval(m, y, 0.121, 0.441, 0.038, 0.034)) return [138, 95, 174];
  if (oval(m, y, 0.121, 0.41, 0.06, 0.073)) return [67, 38, 77];
  if (y > 0.448 && y < 0.55 && (m / 0.042) ** 1.6 + ((y - 0.472) / (y < 0.472 ? 0.026 : 0.062)) ** 2 < 1) return mix([255, 197, 154], [255, 150, 116], (y - 0.45) / 0.08);
  const body = oval(x, y, 0.5, 0.5, 0.29, y < 0.5 ? 0.313 : 0.325);
  if (body) {
    // Feathers: butter yellow over mint, with a scalloped edge
    const edge = 0.585 + Math.abs(Math.sin((x - 0.5) * 21 + Math.PI / 2)) * 0.032;
    let c = y < edge ? mix([255, 246, 184], [255, 224, 124], (y - 0.2) / 0.38) : mix([178, 240, 218], [124, 209, 206], (y - 0.58) / 0.24);
    if (heart(x, y, 0.5, 0.725, 0.06)) return PINK;
    if (y >= edge) c = mix(c, [226, 255, 244], 0.7 * (1 - Math.hypot((x - 0.5) / 0.17, (y - 0.73) / 0.13)));
    return mix(c, [255, 143, 184], 1.5 * (1 - Math.hypot((m - 0.196) / 0.062, (y - 0.5) / 0.045)));
  }
  // Feather tuft, wings and feet
  if (oval(x, y, 0.5, 0.165, 0.028, 0.055)) return [255, 232, 143];
  const [u, v] = [m * 0.88 - (y - 0.19) * 0.47, m * 0.47 + (y - 0.19) * 0.88];
  if (oval(u, v, 0.012, 0, 0.024, 0.045)) return [255, 226, 128];
  if (oval(m, y, 0.292, 0.65, 0.05, 0.09)) return mix([134, 217, 207], [116, 184, 226], (y - 0.56) / 0.18);
  if (oval(m, y, 0.055, 0.83, 0.021, 0.027) || oval(m, y, 0.092, 0.825, 0.021, 0.027)) return [255, 180, 143];
  if (HEARTS.some(([a, b, r]) => heart(x, y, a, b, r))) return [255, 240, 248];
  return mix(mix([255, 196, 224], [204, 184, 250], (x + y * 1.4) / 2.4), WHITE, 0.45 * (1 - Math.hypot(x - 0.5, y - 0.48) / 0.52));
}

function png(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const sum = [0, 0, 0];
    for (let k = 0; k < 16; k++) color((x + ((k % 4) + 0.5) / 4) / size, (y + ((k >> 2) + 0.5) / 4) / size).forEach((v, i) => (sum[i] += v / 16));
    sum.forEach((v, i) => (raw[y * (size * 3 + 1) + 1 + x * 3 + i] = Math.round(v)));
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body) >>> 0, body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0);
  head.writeUInt32BE(size, 4);
  head.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

const dir = new URL("../public/", import.meta.url);
mkdirSync(dir, { recursive: true });
for (const s of [192, 512]) writeFileSync(new URL(`icon-${s}.png`, dir), png(s));
