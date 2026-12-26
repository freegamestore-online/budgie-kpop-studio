/**
 * Real people singing. Each file in public/voices is one singer's own take of "Row, Row, Row Your Boat",
 * with a list of where every pulse of the voice falls. Moving the pulses closer or further apart changes
 * the note and the timing while the sound of the person, their breath and their words stay as recorded.
 */
export const RATE = 24000;
/** What the singers sang, in semitones above the home note, one per syllable. */
const SANG = [0, 0, 0, 2, 4, 4, 2, 4, 5, 7, 12, 12, 12, 7, 7, 7, 4, 4, 4, 0, 0, 0, 7, 5, 4, 2, 0];
export type Take = { x: Float32Array; at: Float32Array; tone: Uint8Array; pitch: Float32Array; on: number[]; vowel: number[]; end: number[]; off: number[]; hold: [number, number][]; /** Loudness of the last word beside the long high note */ soft: number; /** This recording stops early in the last word */ short: boolean };
/** One sung syllable: which recorded one to use, when its vowel starts and how long it lasts (seconds), and its note. */
export type Sung = { from: number; at: number; len: number; note: number };
export type Manner = {
  /** Home note of the recording and of this performance */ home: number; key: number;
  /** Size of the person: above 1 is smaller and brighter */ size: number;
  /** 0 is a finished singer, 1 is a complete beginner */ rough: number;
  breath: number; vibrato: number; /** How much to tame a wide vibrato, 0 to 1 */ calm: number; seed: number;
};

const STEPS = Array.from({ length: 89 }, (_, i) => (i === 88 ? 32767 : Math.floor(7 * 1.1 ** i + (i ? 0.5 : 0))));
const MOVE = [-1, -1, -1, -1, 2, 4, 6, 8];
export function unpack(file: ArrayBuffer): Take {
  const v = new DataView(file);
  if (file.byteLength < 100 || v.getUint32(0) !== 0x53494e47) throw new Error("not a voice");
  const h = v.getUint32(4, true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 8, h))) as { n: number; marks: number; on: number[]; vowel: number[]; ends: number[] };
  const at = new Float32Array(j.marks);
  const tone = new Uint8Array(j.marks);
  let p = 8 + h;
  for (let i = 0, was = 0; i < j.marks; i++, p += 2) {
    const d = v.getUint16(p, true);
    was += d >> 1;
    at[i] = was / 4;
    tone[i] = d & 1;
  }
  const x = new Float32Array(j.n);
  for (let i = 0, y = 0, s = 0; i < j.n; i++) {
    const n = (v.getUint8(p + (i >> 1)) >> ((i & 1) * 4)) & 15;
    y = Math.max(-32768, Math.min(32767, y + (n & 8 ? -1 : 1) * Math.floor(((2 * (n & 7) + 1) * STEPS[s]!) / 8)));
    s = Math.max(0, Math.min(88, s + MOVE[n & 7]!));
    x[i] = y / 32768;
  }
  // The note at each pulse, over a few neighbours so it does not jitter
  const pitch = new Float32Array(j.marks);
  for (let i = 0; i < j.marks; i++) if (tone[i]) {
    let a = i;
    let b = i;
    while (a > 0 && i - a < 3 && tone[a - 1]) a--;
    while (b < j.marks - 1 && b - i < 3 && tone[b + 1]) b++;
    pitch[i] = b > a ? 69 + 12 * Math.log2((RATE * (b - a)) / (at[b]! - at[a]!) / 440) : 0;
  }
  const s = (l: number[]) => l.map((q) => q / 1000);
  const [on, vowel, ends] = [s(j.on), s(j.vowel), s(j.ends)];
  const end = on.map((_, i) => (i === 4 ? ends[0]! : i === 9 ? ends[1]! : i === 21 ? ends[2]! : i === 26 ? ends[3]! : on[i + 1]!));
  const take: Take = { x, at, tone, pitch, on, vowel, end, off: [], hold: [], soft: 1, short: end[26]! - vowel[26]! < 0.6 };
  // How far the singer was from each note
  take.off = on.map((_, i) => {
    const l: number[] = [];
    for (let k = near(at, (vowel[i]! + 0.04) * RATE); k < at.length && at[k]! < (end[i]! - 0.02) * RATE; k++) if (tone[k]) l.push(pitch[k]!);
    l.sort((a, b) => a - b);
    return l.length > 4 ? l[l.length >> 1]! - SANG[i]! : NaN;
  });
  if (take.short) take.off[26] = take.off[9]!;
  // The steady, loud middle of each vowel, which can be held longer without touching the consonants
  take.hold = on.map((_, i) => {
    const l: [number, number][] = [];
    for (let k = near(at, (vowel[i]! + 0.05) * RATE); k < at.length - 1 && at[k]! < (end[i]! - 0.05) * RATE; k++) {
      let e = 0;
      for (let q = Math.floor(at[k]!); q < at[k + 1]!; q++) e += x[q]! ** 2;
      l.push([at[k]! / RATE, tone[k] ? Math.sqrt(e / (at[k + 1]! - at[k]!)) : 0]);
    }
    if (l.length < 6) return [0, 0];
    const top = l.map((v) => v[1]).sort((a, b) => b - a)[Math.floor(l.length * 0.1)]!;
    let best = [0, 0];
    for (let a = 0; a < l.length; ) {
      let b = a;
      while (b < l.length && l[b]![1] > top * 0.62) b++;
      if (b - a > best[1]! - best[0]!) best = [a, b];
      a = b + 1;
    }
    const [p, r] = [l[best[0]!]![0], l[Math.max(best[0]!, best[1]! - 1)]![0]];
    return [p + (r - p) * 0.15, r - (r - p) * 0.1];
  });
  const loud = (a: number, b: number) => {
    let e = 0;
    for (let i = Math.floor(a * RATE); i < b * RATE; i++) e += (x[i] ?? 0) ** 2;
    return Math.sqrt(e / (b - a));
  };
  take.soft = Math.min(1, loud(vowel[26]! + 0.03, Math.min(end[26]!, vowel[26]! + 0.2)) / (loud(...take.hold[9]!) || 1));
  return take;
}
/** The mark closest to a place in the recording. */
function near(at: Float32Array, q: number): number {
  let a = 0;
  let b = at.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (at[m]! <= q) a = m;
    else b = m;
  }
  return q - at[a]! < at[b]! - q ? a : b;
}
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export function dice(seed: number): () => number {
  let r = (seed * 2654435761) >>> 0;
  return () => {
    r = (r + 0x6d2b79f5) >>> 0;
    let t = Math.imul(r ^ (r >>> 15), 1 | r);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function perform(T: Take, song: Sung[], seconds: number, o: Manner): Float32Array<ArrayBuffer> {
  const out = new Float32Array(Math.ceil(seconds * RATE));
  const roll = dice(o.seed + 11);
  const bad = o.rough;
  // Slips: a beginner lands beside the note, slides up to it, comes in late and goes flat as they go on
  let sag = 0;
  let side = roll() < 0.6 ? -1 : 1;
  const notes = song.map((n, i) => {
    if (roll() < 0.45) side = -side;
    sag -= bad * roll() * 0.045;
    const jump = Math.min(1, Math.abs(n.note - (song[i - 1]?.note ?? 0)) / 7);
    const miss = side * bad ** 1.15 * (0.4 + roll() * 1.15 + jump * 0.6) + sag + (roll() - 0.5) * 0.08;
    return { ...n, at: n.at + bad * (0.02 + roll() * 0.13), miss, scoop: bad * roll() * 1.5, lead: Math.min(0.24, (song[i - 1]?.len ?? 1) * 0.42, T.vowel[n.from]! - T.on[n.from]!) };
  });
  for (let i = 1; i < notes.length; i++) notes[i]!.at = Math.max(notes[i]!.at, notes[i - 1]!.at + notes[i]!.lead + 0.07);
  const [w1, w2, w3] = [roll() * 6, roll() * 6, roll() * 6];
  // Even a fine singer gets a nudge towards the note. Beginners get none.
  const help = 0.9 * (1 - ease(bad * 1.8));

  for (let i = 0; i < notes.length; ) {
    let j = i;
    while (j + 1 < notes.length && notes[j + 1]!.from === notes[j]!.from + 1) j++;
    // Where in the recording to be at each moment. Consonants keep their own speed, vowels stretch.
    const way: [number, number][] = [];
    for (let k = i; k <= j; k++) {
      const N = notes[k]!;
      const q = N.from;
      way.push([N.at - N.lead, T.vowel[q]! - N.lead], [N.at, T.vowel[q]!]);
      const next = notes[k + 1];
      const line = T.on[q + 1] === undefined ? 0 : T.on[q + 1]! - T.end[q]!;
      const room = next ? next.at - next.lead - N.at : N.len - 0.1;
      // Between lines there is a rest, with the singer's own breath in it
      const rest = next && k === j ? (q === 4 || q === 9 || q === 21 || q === 26 ? 0.14 : -0.015) : k < j ? Math.min(line, 0.42, room * 0.45) : 0;
      const until = N.at + room - Math.max(0, rest);
      const [a, b] = [T.vowel[q]!, T.end[q]!];
      const extra = until - N.at - (b - a);
      const [p, r] = T.hold[q]!;
      if (T.short && q === 26) {
        // This recording stops early in "dream", so the rest comes from the same singer's "stream"
        const [f, g] = T.hold[9]!;
        const e = T.end[9]!;
        const tail = Math.min(0.24, (until - N.at) * 0.4);
        const t = N.at + Math.min(0.1, b - a - 0.03);
        way.push([t, a + t - N.at], [t + 0.001, f], [until - tail, Math.min(g, f + until - tail - t)], [until - tail + 0.001, e - 0.03 - tail], [until, e - 0.03]);
      } else if (extra > (b - a) * 0.25 && r - p > 0.05) {
        // Too short to stretch: go back and forth inside the steady part
        const turns = Math.ceil(extra / 2 / (r - p));
        const g = extra / 2 / turns;
        let t = N.at + r - a;
        way.push([t, r]);
        for (let c = 0; c < turns; c++) way.push([t + g, r - g], [(t += 2 * g), r]);
      }
      if (way.at(-1)![0] < until) way.push([until, b]);
      if (rest < 0) way.push([until - rest, b + 0.012]);
    }
    const start = Math.max(0, way[0]![0]);
    const stop = Math.min(seconds - 0.05, way.at(-1)![0]);
    const last = j === notes.length - 1;
    const fade = last || (notes[j]!.from === 26 || notes[j]!.from === 4) ? 0.09 : 0.025;
    let w = 0;
    let c = i;
    for (let t = start; t < stop; ) {
      while (w < way.length - 2 && way[w + 1]![0] <= t) w++;
      while (c < j && notes[c + 1]!.at - notes[c + 1]!.lead - 0.02 <= t) c++;
      const [A, B] = [way[w]!, way[w + 1]!];
      const src = (A[1] + (B[1] - A[1]) * Math.max(0, Math.min(1, (t - A[0]) / Math.max(1e-4, B[0] - A[0])))) * RATE;
      const k = near(T.at, src);
      const here = T.at[k]!;
      const before = k > 0 ? here - T.at[k - 1]! : 120;
      const after = k < T.at.length - 1 ? T.at[k + 1]! - here : 120;
      const voiced = T.tone[k] === 1;
      const N = notes[c]!;
      const lent = N.from === 26 && here < T.on[10]! * RATE ? 9 : N.from;
      const into = t - N.at;
      let gap = after;
      let level = 1;
      if (voiced && T.pitch[k]) {
        const O = notes[Math.max(i, c - 1)]!;
        const shift = (n: typeof N) => n.note - SANG[n.from]! + n.miss - (Number.isNaN(T.off[n.from]!) ? 0 : (T.off[n.from]! - o.home) * help);
        const u = ease((into + N.lead + 0.02) / (N.lead + 0.08));
        let m = T.pitch[k]! - o.home + o.key + shift(O) * (1 - u) + shift(N) * u - (SANG[lent]! - SANG[N.from]!);
        const lean = T.pitch[k]! - T.off[lent]! - SANG[lent]!;
        if (into > 0 && !Number.isNaN(lean)) m -= lean * o.calm * ease((1.9 - Math.abs(lean)) / 0.7) * ease(into / 0.12);
        m -= N.scoop * Math.exp(-Math.max(0, into + 0.02) * 8);
        m += bad * (0.22 * Math.sin(t * 17 + w1) + 0.16 * Math.sin(t * 29.3 + w2) + 0.2 * Math.sin(t * 4.1 + w3));
        m += o.vibrato * ease((into - 0.28) / 0.45) * Math.sin(2 * Math.PI * 5.5 * into);
        gap = RATE / (440 * 2 ** ((m - 69) / 12));
        level = (lent === N.from ? 1 : T.soft) * Math.sqrt(gap / after) * (1 - bad * 0.3 * (0.5 + 0.5 * Math.sin(t * 7.7 + w2)));
      }
      level *= Math.min(1, (t - start) / 0.008 + 0.05, (stop - t) / fade);
      // Lay one pulse of the voice down
      const L = voiced ? Math.min(before, after * 1.4) : before;
      const R = voiced ? Math.min(after, before * 1.4) : after;
      const mid = t * RATE;
      const size = voiced ? o.size : 1;
      for (let z = Math.max(0, Math.ceil(mid - L)), e = Math.min(out.length - 1, Math.floor(mid + R)); z <= e; z++) {
        const d = z - mid;
        const f = here + d * size;
        const n = Math.floor(f);
        if (n < 1 || n > T.x.length - 3) continue;
        const r = f - n;
        const [y0, y1, y2, y3] = [T.x[n - 1]!, T.x[n]!, T.x[n + 1]!, T.x[n + 2]!];
        const y = y1 + 0.5 * r * (y2 - y0 + r * (2 * y0 - 5 * y1 + 4 * y2 - y3 + r * (3 * (y1 - y2) + y3 - y0)));
        out[z]! += y * level * (0.5 + 0.5 * Math.cos((Math.PI * d) / (d < 0 ? L : R)));
      }
      t += gap / RATE;
    }
    i = j + 1;
  }
  // Air in the voice, following its loudness
  let [env, was, top] = [0, 0, 1e-6];
  for (let i = 0; i < out.length; i++) {
    env += (Math.abs(out[i]!) - env) * 0.004;
    const n = roll() * 2 - 1;
    out[i]! += (n - was) * env * o.breath;
    was = n;
    top = Math.max(top, Math.abs(out[i]!));
  }
  for (let i = 0; i < out.length; i++) out[i]! *= 0.92 / top;
  return out;
}
