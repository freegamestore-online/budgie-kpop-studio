// Fetches the singers before every build. They are real people singing "Row, Row, Row Your Boat",
// from VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo (ISMIR 2018,
// https://doi.org/10.5281/zenodo.1442513), licensed CC BY 4.0. Changes made here: cut, levelled,
// resampled to 24 kHz and packed small, with a list of where every pulse of the voice falls.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const FROM = {
  A: "https://raw.githubusercontent.com/UnlimitedEditing/vocalset-references/30dd90a57aff7a9471a299c811719655cae0e4bb",
  B: "https://raw.githubusercontent.com/pierrecinema/ai-music-studio/c66737ffef7dbf06c786a4d7ba439d596638a4ca/apps/server/data/voices",
};
// File, its checksum, then for all 27 syllables where the sound starts and where its vowel starts
// (steps in hundredths of a second), then where each of the four lines ends.
const TAKES = {
  b1: ["A/male1_row.wav", "601f875d9f550b1ac2e6ea95814b0634fcb6d8567b258f0f8522f704500f0911", "28 27 68 19 67 21 40 15 24 9 83 9 51 10 22 17 48 3 16 22 167 38 22 4 10 6 20 14 36 3 15 4 22 10 18 13 26 5 17 12 29 4 17 4 22 15 48 8 21 15 50 5 25 19", "400 722 1137 1492"],
  b2: ["A/male2_row.wav", "ae79273352598a75726a6bcc24b539768ae3ee6ed97a461e686efe2c9209deba", "18 27 73 24 92 23 61 14 20 12 98 13 68 10 16 9 81 3 15 24 206 23 26 7 20 7 17 18 44 8 23 4 15 17 38 9 26 5 13 17 30 8 26 7 19 25 64 7 34 8 72 5 27 19", "461 821 1334 1715"],
  b3: ["A/male3_row.wav", "458f0867605ed8ecbc1278263512dc43da0e891ee890b2940ae52c60c7392e9c", "4 28 64 17 62 17 38 14 17 7 78 8 38 14 19 5 51 4 16 17 158 22 22 4 11 5 18 13 30 3 16 6 15 11 25 7 18 3 17 17 29 4 11 4 14 20 44 3 22 12 48 9 21 14", "345 641 1001 1312"],
  b4: ["B/m1-vibrato/prompt.wav", "c770c30cb1ebe39b3402b863db56bd4e13d81c7d3519ae69249f64a07090df26", "14 24 76 20 65 17 56 15 17 12 90 8 45 13 22 7 47 3 9 26 161 22 28 7 10 7 19 14 24 8 14 6 27 8 19 4 19 9 25 10 28 7 12 8 22 13 44 8 15 13 49 5 21 21", "405 704 1104 1335"],
  b5: ["B/m2-vibrato/prompt.wav", "ccbb1786e804973eef7a80f9b0ae5b1effcbd630f8580456df52f7582d23b900", "10 18 48 13 73 11 35 19 17 10 71 6 42 13 13 9 53 3 9 19 161 16 32 3 18 8 17 14 30 6 20 3 19 9 12 4 20 12 32 20 27 4 15 8 20 21 48 6 16 15 61 9 16 15", "324 603 1022 1251"],
  b6: ["B/m7-vibrato/prompt.wav", "7f8e25e3049257cb4d8da8dcad701578ea1cdae4bf3e76425a5b2a7c0b2be020", "14 30 67 19 67 25 32 15 11 13 85 8 44 21 6 9 58 4 7 19 168 17 34 5 14 8 16 13 33 2 15 7 18 6 12 12 18 12 28 14 28 2 13 7 15 16 73 4 8 12 58 8 16 16", "376 690 1071 1313"],
  b7: ["B/m11-vibrato/prompt.wav", "be6421ab3e2997d751cad6f3cfb6406f2577a75a31714c54457a332988b77c64", "15 23 72 20 76 24 48 12 25 7 91 11 62 7 4 9 64 4 15 13 194 19 28 9 10 5 32 17 38 2 19 8 26 11 29 14 24 9 23 15 31 8 24 7 17 18 63 12 14 17 66 5 19 13", "412 752 1221 1456"],
  g1: ["A/female1_row.wav", "1f813de45396a2e8671aa3ad93248378668f14648a6a564fa4765abe07e59309", "42 6 68 14 67 17 41 18 16 9 47 37 40 14 19 9 44 3 10 23 156 14 19 4 18 7 22 12 28 2 13 9 18 12 21 11 18 9 17 8 27 4 15 9 18 11 56 4 18 12 40 6 25 13", "343 658 1035 1344"],
  g2: ["A/female2_row.wav", "9226d123d0a1d6f52fd1f406ff4da9fe0a73debb1c5363e3266f2acbe703a4c7", "20 22 74 12 70 16 50 16 22 10 75 10 39 18 26 10 52 4 16 22 166 20 27 6 18 7 22 14 26 4 17 7 22 10 24 8 17 6 19 14 30 4 16 6 18 16 52 6 22 12 52 10 20 16", "386 702 1112 1455"],
  g3: ["A/female3_row.wav", "28ee7862f84a3b4eec85fd763683f6d67f4f8d0a399fcca5b62ce5a182e7dd56", "24 20 74 13 72 14 32 16 17 8 60 27 42 11 17 7 51 4 12 21 154 18 26 5 17 4 22 12 22 3 18 5 20 11 20 11 16 5 18 8 27 2 18 6 17 15 51 4 17 13 45 8 18 12", "348 658 1027 1312"],
  g4: ["B/f2-vibrato/prompt.wav", "b01eeb74b770b4c350e0674e661b10eb1fc734ff637266e6f0e080db1712cced", "18 22 83 14 78 19 50 18 26 8 87 9 48 10 29 19 57 6 12 24 182 36 17 4 16 7 28 15 27 4 18 5 38 8 26 7 16 5 28 12 30 6 16 5 18 19 56 6 21 16 64 4 19 10", "421 785 1211 1463"],
  g5: ["B/f5-vibrato/prompt.wav", "9bbe4a141f19cc2f361837e022badcafe9cb92fb0d394857289678b56503d899", "8 16 89 19 82 18 66 13 23 10 64 64 48 13 23 16 64 2 17 24 222 7 28 9 24 5 19 14 36 3 16 10 20 12 23 12 23 6 21 13 26 7 20 10 33 23 62 6 17 16 60 5 19 18", "406 840 1298 1555"],
  g6: ["B/f9-vibrato/prompt.wav", "62b544fcdd52ef2d06f8ab452c0872fcafc1779ebfb1cb6e920b1b13cd1f5b35", "6 17 53 14 49 17 42 14 19 11 67 11 34 11 17 14 40 4 12 20 160 15 14 5 20 8 16 12 15 4 15 6 15 13 24 6 11 3 14 12 24 2 10 5 19 13 50 6 14 11 41 5 17 11", "307 594 920 1107"],
};
/** The tune, in semitones above the home note. */
const TUNE = [0, 0, 0, 2, 4, 4, 2, 4, 5, 7, 12, 12, 12, 7, 7, 7, 4, 4, 4, 0, 0, 0, 7, 5, 4, 2, 0];
const FS = 24000;
const HOP = 120;
const OUT = new URL("../public/voices/", import.meta.url);

async function get(name, path, sum) {
  let b;
  if (process.env.VOICE_SRC) b = readFileSync(`${process.env.VOICE_SRC}/${name}.wav`);
  else for (let go = 0; !b; go++) {
    try {
      const r = await fetch(FROM[path[0]] + path.slice(1));
      if (!r.ok) throw new Error(`${path}: ${r.status}`);
      b = Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (go > 3) throw e;
      await new Promise((ok) => setTimeout(ok, 2000 * (go + 1)));
    }
  }
  if (createHash("sha256").update(b).digest("hex") !== sum) throw new Error(`${path} is not the file this game was made with`);
  return b;
}
function wav(b) {
  let fs = 0;
  for (let at = 12; at + 8 <= b.length; ) {
    const [id, n] = [b.toString("latin1", at, at + 4), b.readUInt32LE(at + 4)];
    if (id === "fmt ") {
      if (b.readUInt16LE(at + 8) !== 1 || b.readUInt16LE(at + 10) !== 1 || b.readUInt16LE(at + 22) !== 16) throw new Error("not a plain 16-bit recording");
      fs = b.readUInt32LE(at + 12);
    }
    if (id === "data") {
      const x = new Float64Array(Math.min(n, b.length - at - 8) >> 1);
      for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(at + 8 + i * 2) / 32768;
      return { fs, x };
    }
    at += 8 + n + (n & 1);
  }
  throw new Error("no sound in the file");
}
/** Change the sample rate with a windowed sinc. */
function resample(x, from, to) {
  if (from === to) return x;
  const step = from / to;
  const cut = Math.min(1, to / from) * 0.96;
  const half = Math.ceil(24 / cut);
  const out = new Float64Array(Math.floor(x.length / step));
  for (let i = 0; i < out.length; i++) {
    const c = i * step;
    let s = 0;
    for (let k = Math.max(0, Math.ceil(c - half)); k <= Math.min(x.length - 1, c + half); k++) {
      const d = k - c;
      const p = Math.PI * d * cut;
      s += x[k] * (d === 0 ? 1 : Math.sin(p) / p) * (0.5 + 0.5 * Math.cos((Math.PI * d) / half));
    }
    out[i] = s * cut;
  }
  return out;
}
/** Take out rumble below the voice, then set an even level. */
function tidy(x, low) {
  const w = (2 * Math.PI * low) / FS;
  const [c, a] = [Math.cos(w), Math.sin(w) / Math.SQRT2];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  const y = x.map((v) => {
    const o = (((1 + c) / 2) * (v + x2) - (1 + c) * x1 + 2 * c * y1 - (1 - a) * y2) / (1 + a);
    [x2, x1, y2, y1] = [x1, v, y1, o];
    return o;
  });
  const e = loud(y);
  const mid = [...e].sort((p, q) => q - p)[Math.floor(e.length * 0.25)];
  // Even out the loudness a little, slowly, as a sound engineer would
  let g = 0;
  return y.map((v, i) => {
    const want = (0.13 / mid) * Math.min(2.2, Math.max(0.5, (mid / Math.max(e[Math.floor(i / HOP)] ?? mid, mid * 0.12)) ** 0.4));
    g += (want - g) * (i ? 0.0004 : 1);
    const o = v * g;
    return Math.abs(o) < 0.7 ? o : Math.sign(o) * (0.7 + 0.28 * Math.tanh((Math.abs(o) - 0.7) / 0.28));
  });
}
const loud = (x) => Float64Array.from({ length: Math.ceil(x.length / HOP) }, (_, k) => {
  let s = 0;
  let n = 0;
  for (let i = Math.max(0, k * HOP - 180); i < Math.min(x.length, k * HOP + 300); i++, n++) s += x[i] * x[i];
  return Math.sqrt(s / n);
});
/** How alike the sound is to itself one pulse later. */
function alike(x, at, lag, half) {
  let [s, a, b] = [0, 1e-9, 1e-9];
  const from = Math.max(0, Math.round(at - lag / 2 - half));
  const to = Math.min(x.length - lag, Math.round(at - lag / 2 + half));
  for (let i = from; i < to; i++) { s += x[i] * x[i + lag]; a += x[i] * x[i]; b += x[i + lag] * x[i + lag]; }
  return s / Math.sqrt(a * b);
}
/** Length of one pulse every 5 ms, or 0 where there is no tone. The score says roughly where to look. */
function pitch(x, on, vowel, ends, home) {
  const e = loud(x);
  const top = [...e].sort((p, q) => q - p)[Math.floor(e.length * 0.05)];
  const out = new Float64Array(e.length);
  let n = 0;
  let last = 0;
  for (let k = 0; k < e.length; k++) {
    const t = (k * HOP) / FS;
    while (n < 26 && on[n + 1] <= t) n++;
    if (e[k] < top * 0.02 || t > ends[3] + 0.1) { last = 0; continue; }
    const near = [TUNE[Math.max(0, n - 1)], TUNE[n], TUNE[Math.min(26, n + 1)]];
    const hz = (m) => 440 * 2 ** ((m - 69) / 12);
    const lo = Math.floor(FS / hz(home + Math.max(...near) + 2.5));
    const hi = Math.ceil(FS / hz(home + Math.min(...near) - 3));
    const s = [];
    let best = lo;
    for (let L = lo - 1; L <= hi + 1; L++) {
      s[L] = alike(x, k * HOP, L, 0.0125 * FS) - (last ? 0.25 * Math.abs(Math.log2(L / last)) : 0) - 0.02 * Math.abs(Math.log2(L / (FS / hz(home + TUNE[n]))));
      if (L >= lo && L <= hi && s[L] > s[best] ) best = L;
    }
    // Vowels are always a tone, however breathy
    if (alike(x, k * HOP, best, 0.0125 * FS) < (t > vowel[n] - 0.02 ? 0.35 : 0.68)) { last = 0; continue; }
    const [a, b, c] = [s[best - 1], s[best], s[best + 1]];
    const d = a - 2 * b + c;
    last = best;
    out[k] = best + (d < 0 ? Math.max(-0.5, Math.min(0.5, (0.5 * (a - c)) / d)) : 0);
  }
  // Bridge short gaps in a tone
  for (let k = 1; k < out.length; k++) if (!out[k] && out[k - 1]) {
    let j = k;
    while (j < out.length && !out[j]) j++;
    if (j < out.length && j - k < 7 && Math.min(...e.slice(k, j)) > top * 0.05 && Math.abs(Math.log2(out[j] / out[k - 1])) < 0.3)
      for (let q = k; q < j; q++) out[q] = out[k - 1] + ((out[j] - out[k - 1]) * (q - k + 1)) / (j - k + 1);
    k = j;
  }
  // Drop blips, then smooth over three steps
  for (let k = 0; k < out.length; ) {
    let j = k;
    while (j < out.length && !out[j] === !out[k]) j++;
    if (out[k] && j - k < 5) out.fill(0, k, j);
    k = j;
  }
  return out.map((v, k) => (v && out[k - 1] && out[k + 1] ? (out[k - 1] + 2 * v + out[k + 1]) / 4 : v));
}
/** Where every pulse falls. Breath and hiss get a mark every 5 ms. Pairs of place and "is it a tone". */
function pulses(x, f) {
  const marks = [];
  const at = (t) => { const i = Math.floor(t); const u = t - i; return (x[i] ?? 0) * (1 - u) + (x[i + 1] ?? 0) * u; };
  const bump = (t, T) => { let s = 0; for (let i = Math.round(t - T * 0.12); i <= t + T * 0.12; i++) s += (x[i] ?? 0) ** 2; return s; };
  for (let k = 0; k < f.length; ) {
    let j = k;
    while (j < f.length && !f[j] === !f[k]) j++;
    const [a, b] = [k * HOP, Math.min(j * HOP, x.length)];
    if (!f[k]) for (let t = a; t < b; t += HOP) marks.push([t, 0]);
    else {
      const T = (t) => f[Math.max(k, Math.min(j - 1, Math.round(t / HOP)))];
      let mid = a;
      for (let i = a; i < b; i++) if (Math.abs(x[i]) > Math.abs(x[mid])) mid = i;
      const walk = (dir) => {
        const list = [];
        for (let t = mid; ; ) {
          const P = T(t);
          if (t + dir * P < a || t + dir * P >= b) return list;
          let best = P;
          let top = -9;
          const score = (L) => {
            let [s, u, v] = [0, 1e-9, 1e-9];
            for (let i = -P * 0.9; i <= P * 0.9; i++) { const [p, q] = [at(t + i), at(t + dir * L + i)]; s += p * q; u += p * p; v += q * q; }
            return s / Math.sqrt(u * v) + 0.12 * Math.min(2, bump(t + dir * L, P) / (bump(t, P) + 1e-9)) - ((L / P - 1) * 3) ** 2;
          };
          for (let L = P * 0.86; L <= P * 1.14; L += Math.max(0.5, P * 0.01)) { const s = score(L); if (s > top) { top = s; best = L; } }
          for (const d of [-0.25, 0.25]) { const s = score(best + d); if (s > top) { top = s; best += d; } }
          t += dir * best;
          list.push(t);
        }
      };
      marks.push(...walk(-1).reverse().map((t) => [t, 1]), [mid, 1], ...walk(1).map((t) => [t, 1]));
    }
    k = j;
  }
  return marks.filter((m, i) => !i || m[0] - marks[i - 1][0] > 12);
}
const STEPS = Array.from({ length: 89 }, (_, i) => (i === 88 ? 32767 : Math.floor(7 * 1.1 ** i + (i ? 0.5 : 0))));
const MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];
/** Four bits a sample, in the manner of IMA ADPCM. */
function squeeze(x) {
  const out = Buffer.alloc((x.length + 1) >> 1);
  let [p, s] = [0, 0];
  x.forEach((v, i) => {
    const step = STEPS[s];
    const d = Math.round(v * 32767) - p;
    const n = Math.min(7, Math.floor((Math.abs(d) * 4) / step));
    p = Math.max(-32768, Math.min(32767, p + (d < 0 ? -1 : 1) * Math.floor(((2 * n + 1) * step) / 8)));
    s = Math.max(0, Math.min(88, s + MOVE[n]));
    out[i >> 1] |= (n | (d < 0 ? 8 : 0)) << ((i & 1) * 4);
  });
  return out;
}

mkdirSync(OUT, { recursive: true });
let total = 0;
for (const [name, [path, sum, steps, stops]] of Object.entries(TAKES)) {
  const { fs, x: raw } = wav(await get(name, path, sum));
  let t = 0;
  const all = steps.split(" ").map((s) => (t += Number(s)) / 100);
  const from = Math.max(0, all[0] - 0.06);
  const ends = stops.split(" ").map((s) => s / 100 - from);
  const on = all.filter((_, i) => i % 2 === 0).map((v) => v - from);
  const vowel = all.filter((_, i) => i % 2).map((v) => v - from);
  const home = name[0] === "g" ? 60 : 47.7;
  const x = tidy(resample(raw, fs, FS).slice(Math.round(from * FS), Math.round((from + ends[3] + 0.15) * FS)), home > 50 ? 150 : 75);
  const marks = pulses(x, pitch(x, on, vowel, ends, home));
  // Marks are stored as steps in quarter samples, times two, plus one for a tone
  const m = Buffer.alloc(marks.length * 2);
  let was = 0;
  marks.forEach(([p, v], i) => { const q = Math.round(p * 4); m.writeUInt16LE((q - was) * 2 + v, i * 2); was = q; });
  const ms = (l) => l.map((v) => Math.round(v * 1000));
  const head = Buffer.from(JSON.stringify({ n: x.length, on: ms(on), vowel: ms(vowel), ends: ms(ends), marks: marks.length }).replace(/$/, " "));
  const pad = Buffer.alloc((4 - (head.length % 4)) % 4, 32);
  const len = Buffer.alloc(8);
  len.write("SING", "latin1");
  len.writeUInt32LE(head.length + pad.length, 4);
  const all4 = Buffer.concat([len, head, pad, m, squeeze(x)]);
  writeFileSync(new URL(`${name}.dat`, OUT), all4);
  total += all4.length;
}
console.log(`${Object.keys(TAKES).length} singers, ${Math.round(total / 1024)} KB`);
