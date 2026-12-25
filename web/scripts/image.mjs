// Small PNG reader, PNG and JPEG writers, so the build needs no extra packages.
import { crc32, deflateSync, inflateSync } from "node:zlib";

/** Read an 8-bit PNG into RGBA. */
export function unpng(b) {
  let at = 8;
  let [w, h, depth, type] = [0, 0, 0, 0];
  let pal;
  let clear;
  const data = [];
  while (at < b.length) {
    const n = b.readUInt32BE(at);
    const kind = b.toString("latin1", at + 4, at + 8);
    const c = b.subarray(at + 8, at + 8 + n);
    if (kind === "IHDR") [w, h, depth, type] = [c.readUInt32BE(0), c.readUInt32BE(4), c[8], c[9]];
    else if (kind === "PLTE") pal = c;
    else if (kind === "tRNS") clear = c;
    else if (kind === "IDAT") data.push(c);
    at += n + 12;
  }
  if (depth !== 8) throw new Error(`Cannot read a ${depth}-bit PNG`);
  const raw = inflateSync(Buffer.concat(data));
  const k = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  const row = w * k;
  const px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const v = raw[y * (row + 1) + 1 + x];
      const l = x >= k ? px[y * row + x - k] : 0;
      const u = y ? px[(y - 1) * row + x] : 0;
      const c = x >= k && y ? px[(y - 1) * row + x - k] : 0;
      let add = 0;
      if (f === 1) add = l;
      else if (f === 2) add = u;
      else if (f === 3) add = (l + u) >> 1;
      else if (f === 4) { const p = l + u - c; const [pa, pb, pc] = [Math.abs(p - l), Math.abs(p - u), Math.abs(p - c)]; add = pa <= pb && pa <= pc ? l : pb <= pc ? u : c; }
      px[y * row + x] = v + add;
    }
  }
  const d = Buffer.alloc(w * h * 4, 255);
  for (let i = 0; i < w * h; i++) {
    if (type === 3) { const p = px[i]; for (let c = 0; c < 3; c++) d[i * 4 + c] = pal[p * 3 + c]; d[i * 4 + 3] = clear?.[p] ?? 255; }
    else if (k < 3) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = px[i * k]; if (k === 2) d[i * 4 + 3] = px[i * k + 1]; }
    else for (let c = 0; c < k; c++) d[i * 4 + c] = px[i * k + c];
  }
  return { w, h, d };
}
/** Halve until the width fits. */
export function shrink(img, size) {
  let { w, h, d } = img;
  while (w > size) {
    const [a, b] = [w >> 1, h >> 1];
    const o = Buffer.alloc(a * b * 4);
    for (let y = 0; y < b; y++) for (let x = 0; x < a; x++) {
      const p = [(y * 2 * w + x * 2) * 4, (y * 2 * w + x * 2 + 1) * 4, ((y * 2 + 1) * w + x * 2) * 4, ((y * 2 + 1) * w + x * 2 + 1) * 4];
      const s = p.reduce((v, i) => v + d[i + 3], 0);
      for (let c = 0; c < 3; c++) o[(y * a + x) * 4 + c] = s ? p.reduce((v, i) => v + d[i + c] * d[i + 3], 0) / s : (d[p[0] + c] + d[p[3] + c]) / 2;
      o[(y * a + x) * 4 + 3] = s / 4;
    }
    [w, h, d] = [a, b, o];
  }
  return { w, h, d };
}
export function png(d, w, h, k) {
  const raw = Buffer.alloc((w * k + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * k + 1)] = y ? 2 : 0;
    for (let x = 0; x < w * k; x++) raw[y * (w * k + 1) + 1 + x] = d[y * w * k + x] - (y ? d[(y - 1) * w * k + x] : 0);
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
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, k === 4 ? 6 : 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// ---------- JPEG, plain baseline with full colour detail ----------
const ZIG = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
const QY = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const COS = Array.from({ length: 8 }, (_, u) => Array.from({ length: 8 }, (_, x) => Math.cos(((2 * x + 1) * u * Math.PI) / 16) * (u ? 0.5 : Math.SQRT1_2 / 2)));
/** Best code lengths for how often each symbol comes up, none longer than 16 bits. */
function codes(freq) {
  const f = [...freq, 1];
  const size = new Array(257).fill(0);
  const next = new Array(257).fill(-1);
  for (;;) {
    let [a, b] = [-1, -1];
    for (let i = 0; i < 257; i++) if (f[i]) { if (a < 0 || f[i] <= f[a]) { b = a; a = i; } else if (b < 0 || f[i] <= f[b]) b = i; }
    if (b < 0) break;
    f[a] += f[b];
    f[b] = 0;
    for (size[a]++; next[a] >= 0; size[a]++) a = next[a];
    next[a] = b;
    for (size[b]++; next[b] >= 0; size[b]++) b = next[b];
  }
  const n = new Array(64).fill(0);
  for (const s of size) if (s) n[s]++;
  for (let i = 63; i > 16; i--) while (n[i]) { let j = i - 2; while (!n[j]) j--; n[i] -= 2; n[i - 1]++; n[j + 1] += 2; n[j]--; }
  let i = 16;
  while (!n[i]) i--;
  n[i]--;
  const vals = [];
  for (let s = 1; s < 64; s++) for (let v = 0; v < 256; v++) if (size[v] === s) vals.push(v);
  const map = new Map();
  let [c, k] = [0, 0];
  for (let s = 1; s <= 16; s++) { for (let q = 0; q < n[s]; q++) map.set(vals[k++], [c++, s]); c <<= 1; }
  return { n: n.slice(1, 17), vals, map };
}
/** Write RGB pixels as a JPEG. */
export function jpeg(rgb, w, h, quality) {
  const sc = quality < 50 ? 5000 / quality : 200 - quality * 2;
  const q = QY.map((v) => Math.max(1, Math.min(255, Math.round((v * sc) / 100))));
  const [bw, bh] = [Math.ceil(w / 8), Math.ceil(h / 8)];
  const out = [];
  const freq = [new Array(256).fill(0), new Array(256).fill(0)];
  const dc = [0, 0, 0];
  const bits = (v) => 32 - Math.clz32(Math.abs(v));
  const [s, t] = [new Float64Array(64), new Float64Array(64)];
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) for (let c = 0; c < 3; c++) {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const i = (Math.min(h - 1, by * 8 + y) * w + Math.min(w - 1, bx * 8 + x)) * 3;
      const [r, g, b] = [rgb[i], rgb[i + 1], rgb[i + 2]];
      s[y * 8 + x] = c === 0 ? 0.299 * r + 0.587 * g + 0.114 * b - 128 : c === 1 ? -0.168736 * r - 0.331264 * g + 0.5 * b : 0.5 * r - 0.418688 * g - 0.081312 * b;
    }
    for (let y = 0; y < 8; y++) for (let u = 0; u < 8; u++) { let v = 0; for (let x = 0; x < 8; x++) v += s[y * 8 + x] * COS[u][x]; t[y * 8 + u] = v; }
    const z = new Array(64);
    for (let k = 0; k < 64; k++) { const p = ZIG[k]; const [v, u] = [p >> 3, p & 7]; let a = 0; for (let y = 0; y < 8; y++) a += t[y * 8 + u] * COS[v][y]; z[k] = Math.round(a / q[p]); }
    const d = z[0] - dc[c];
    dc[c] = z[0];
    out.push([0, bits(d), d]);
    freq[0][bits(d)]++;
    let run = 0;
    for (let k = 1; k < 64; k++) {
      if (!z[k]) { run++; continue; }
      while (run > 15) { out.push([1, 0xf0, 0]); freq[1][0xf0]++; run -= 16; }
      const sym = (run << 4) | bits(z[k]);
      out.push([1, sym, z[k]]);
      freq[1][sym]++;
      run = 0;
    }
    if (run) { out.push([1, 0, 0]); freq[1][0]++; }
  }
  const huff = freq.map(codes);
  const body = [];
  let [acc, cnt] = [0, 0];
  const put = (v, n) => {
    for (let i = n - 1; i >= 0; i--) {
      acc = (acc << 1) | ((v >> i) & 1);
      if (++cnt === 8) { body.push(acc); if (acc === 255) body.push(0); acc = 0; cnt = 0; }
    }
  };
  for (const [k, sym, v] of out) {
    const [c, n] = huff[k].map.get(sym);
    put(c, n);
    const m = sym & 15;
    if (m) put(v < 0 ? v + (1 << m) - 1 : v, m);
  }
  if (cnt) put(127, 8 - cnt);
  const seg = (m, d) => [255, m, (d.length + 2) >> 8, (d.length + 2) & 255, ...d];
  return Buffer.concat([
    Buffer.from([255, 216, ...seg(0xe0, [74, 70, 73, 70, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]), ...seg(0xdb, [0, ...ZIG.map((p) => q[p])]),
      ...seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, 3, 1, 17, 0, 2, 17, 0, 3, 17, 0]),
      ...seg(0xc4, [0, ...huff[0].n, ...huff[0].vals]), ...seg(0xc4, [16, ...huff[1].n, ...huff[1].vals]), ...seg(0xda, [3, 1, 0, 2, 0, 3, 0, 0, 63, 0])]),
    Buffer.from(body), Buffer.from([255, 217]),
  ]);
}
