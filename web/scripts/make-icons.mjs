// Draws the app icon, Kiwi the budgie with headphones, as PNG files. Runs before every build.
import { mkdirSync, writeFileSync } from "node:fs";
import { crc32, deflateSync } from "node:zlib";

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
const oval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;

/** Colour at (x, y), both from 0 to 1. */
function color(x, y) {
  const m = Math.abs(x - 0.5);
  const d = Math.hypot(x - 0.5, y - 0.46);
  if (oval(m, y, 0.255, 0.47, 0.062, 0.115)) return mix([238, 98, 108], [168, 47, 69], (y - 0.36) / 0.22);
  if (Math.abs(d - 0.275) < 0.026 && y < 0.45) return [34, 38, 54];
  if (y > 0.4 && y < 0.62 && (m / 0.062) ** 1.4 + ((y - 0.49) / (y < 0.49 ? 0.05 : 0.1)) ** 2 < 1) return mix([255, 202, 110], [214, 128, 40], (y - 0.45) / 0.15);
  if (oval(m, y, 0.103, 0.387, 0.013, 0.015)) return [255, 255, 255];
  if (oval(m, y, 0.11, 0.41, 0.036, 0.046)) return [28, 22, 34];
  if (oval(m, y, 0.165, 0.525, 0.045, 0.034)) return [96, 130, 228];
  if (oval(m, y, 0.05, 0.65, 0.015, 0.015) || oval(m, y, 0.125, 0.635, 0.015, 0.015)) return [40, 36, 46];
  if (m > 0.13 && y < 0.36 && d < 0.235 && Math.sin((y + m * 0.7) * 120) > 0.55) return [178, 160, 66];
  if (oval(x, y, 0.5, 0.45, 0.24, 0.25)) return mix([255, 232, 120], [246, 214, 76], y);
  if (oval(x, y, 0.5, 0.88, 0.29, 0.29)) return mix([140, 216, 118], [66, 164, 92], (y - 0.6) / 0.4);
  return mix([28, 122, 66], [14, 70, 46], (x + y) / 2);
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
