import { boyVoice } from "./boyVoice.ts";
import { girlVoice } from "./girlVoice.ts";
import { bus, stop, wake } from "./synth.ts";

/**
 * Real singing: a small model of a throat and mouth says the words while the notes come from the tune.
 * Each person gets their own size of voice, breath and vibrato, and better singers stay on the note.
 */
type Tune = { t: string; by: string; bpm: number; chords: number[][]; lines: { w: string[]; n: [number, number][] }[] };
const even = (s: string): [number, number][] => s.split(" ").map((x, i, a) => [Number(x), i === a.length - 1 ? 2 : 1]);
const line = (w: string, n: string) => ({ w: w.split(" "), n: even(n) });
export const TUNES: Tune[] = [
  {
    t: "Twinkle, Twinkle", by: "Old nursery song, 1806", bpm: 130, chords: [[0, 0, 5, 0], [5, 0, 7, 0], [0, 5, 0, 7], [0, 5, 0, 7]],
    lines: [line("Twin- kle, twin- kle, lit- tle star", "0 0 7 7 9 9 7"), line("How I won- der what you are", "5 5 4 4 2 2 0"), line("Up a- bove the world so high", "7 7 5 5 4 4 2"), line("Like a dia- mond in the sky", "7 7 5 5 4 4 2")],
  },
  {
    t: "Light the Stage", by: "Your company's own song", bpm: 135, chords: [[0, 0, 0, 7], [0, 0, 5, 0], [5, 0, 0, 7], [0, 0, 7, 0]],
    lines: [line("Light the stage, I'm rea- dy now", "0 2 4 4 7 4 2"), line("Hear my heart, it's bea- ting loud", "0 2 4 4 9 7 4"), line("One small voice can fill the sky", "9 9 7 4 7 4 2"), line("Give me time and I will fly", "0 2 4 2 4 2 0")],
  },
];

const FS = 16000;
const P = 18;
const HOP = 80;
const AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const val = (s: string, i: number) => AB.indexOf(s[i]!);
type Key = { s: number; f: number[] };
type Line = { keys: Key[]; v: [number, number][] };
/** Lines of voice data that did not arrive intact. Empty when all is well. */
export const damaged: string[] = [];
function clean(text: string, name: string): string {
  return text.trim().split("\n").map((l, k) => {
    const body = l.slice(0, -2);
    let h = 7;
    for (let i = 0; i < body.length; i++) h = (h * 31 + val(body, i)) % 4093;
    if (l.slice(-2) !== AB[h >> 6]! + AB[h & 63]!) damaged.push(`${name}.${k + 1}`);
    return body;
  }).join("");
}
function unpack(d: typeof girlVoice, name: string): Line[][] {
  const book = clean(d.book, `${name}.book`);
  return (["star", "light"] as const).map((song) => d[song].map((l, k) => {
    const f = clean(l.f, `${name}.${song}${k}`);
    const keys: Key[] = [];
    let t = 0;
    for (let i = 0; i + 8 <= f.length; i += 8) {
      const last = val(f, i + 7);
      if (i) t += Math.floor(last / 4) + 1;
      const frame: number[] = [];
      for (let q = 0; q < 6; q++) for (let j = 0; j < 3; j++) {
        const at = ((q * 64 + val(f, i + q)) * 3 + j) * 2;
        frame.push(((val(book, at) * 64 + val(book, at + 1)) / 4095) * Math.PI);
      }
      frame.push(val(f, i + 6) - 63, (last % 4) / 3);
      keys.push({ s: t * 0.005, f: frame });
    }
    const v: [number, number][] = [];
    for (let i = 0; i < l.v.length; i += 2) v.push([l.v[i]! * 0.005, l.v[i + 1]! * 0.005]);
    return { keys, v };
  }));
}
let girls: Line[][] | undefined;
let boys: Line[][] | undefined;
const linesOf = (boy: boolean, song: number) => (boy ? (boys ??= unpack(boyVoice, "boy")) : (girls ??= unpack(girlVoice, "girl")))[song]!;
/** Check the voices once. True when every line of data is right. */
export const voicesOk = () => {
  linesOf(false, 0);
  linesOf(true, 0);
  return !damaged.length;
};

/** Line spectral pairs to filter taps. */
function taps(w: Float64Array): Float64Array {
  const times = (b: number[], c: number) => {
    const o = new Array<number>(b.length + 2).fill(0);
    b.forEach((v, i) => {
      o[i]! += v;
      o[i + 1]! += v * c;
      o[i + 2]! += v;
    });
    return o;
  };
  let a = [1];
  let b = [1];
  w.forEach((v, i) => {
    const c = -2 * Math.cos(v);
    if (i % 2) b = times(b, c);
    else a = times(a, c);
  });
  return Float64Array.from({ length: P + 1 }, (_, i) => ((a[i] ?? 0) + (i ? a[i - 1]! : 0) + (b[i] ?? 0) - (i ? b[i - 1]! : 0)) / 2);
}
export type Singer = { boy: boolean; warp: number; breath: number; vib: number; seed: number; /** 0 to 100 */ skill: number };
type Point = { t: number; f: number[] };
function throat(points: Point[], total: number, pitch: (t: number) => number, o: Singer): Float32Array<ArrayBuffer> {
  const n = Math.ceil(total * FS);
  const out = new Float32Array(n);
  const past = new Float64Array(P);
  let k = 0;
  let phase = 0;
  let r = o.seed * 7919 + 7;
  let before = 0;
  let held = 0;
  let ax = 0;
  let ay = 0;
  const at = (t: number) => {
    while (k < points.length - 2 && points[k + 1]!.t <= t) k++;
    const A = points[k]!;
    const B = points[Math.min(k + 1, points.length - 1)]!;
    const u = B.t > A.t ? Math.max(0, Math.min(1, (t - A.t) / (B.t - A.t))) : 0;
    const w = new Float64Array(P);
    let prev = 0.02;
    for (let i = 0; i < P; i++) {
      let x = (A.f[i]! + (B.f[i]! - A.f[i]!) * u) * o.warp;
      if (x > 2.6) x = 2.6 + ((x - 2.6) * (Math.PI - 2.62)) / (Math.PI * o.warp - 2.6);
      prev = w[i] = Math.max(prev + 0.012, Math.min(3.12, x));
    }
    // Clearer vowels: pull each close pair a little closer
    for (let i = 0; i < P - 1; i++) {
      const gap = w[i + 1]! - w[i]!;
      if (gap < 0.2 && (i === 0 || gap < w[i]! - w[i - 1]!) && (i === P - 2 || gap < w[i + 2]! - w[i + 1]!)) {
        w[i]! += gap * 0.15;
        w[i + 1]! -= gap * 0.15;
      }
    }
    return { a: taps(w), g: 10 ** ((A.f[P]! + (B.f[P]! - A.f[P]!) * u) / 20), v: A.f[P + 1]! + (B.f[P + 1]! - A.f[P + 1]!) * u };
  };
  let c = at(0);
  let d = at(HOP / FS);
  for (let i = 0; i < n; i++) {
    const j = i % HOP;
    if (j === 0 && i) {
      c = d;
      d = at((i + HOP) / FS);
    }
    const u = j / HOP;
    const f = pitch(i / FS);
    phase += f / FS;
    let e = held;
    held = 0;
    if (phase >= 1) {
      phase -= 1;
      const part = phase / (f / FS);
      const amp = Math.sqrt(FS / f);
      e += amp * (1 - part);
      held = amp * part;
    }
    r = (Math.imul(r, 1664525) + 1013904223) >>> 0;
    const w = (r / 2147483648 - 1) * 1.73;
    const v = c.v + (d.v - c.v) * u;
    const x = e * Math.sqrt(v) + (1 - v) * w + v * o.breath * (phase < 0.5 ? 1.4 : 0.6) * (w - before) * 0.7;
    before = w;
    ay = -0.45 * x + ax + 0.45 * ay;
    ax = x;
    let y = ay * (c.g + (d.g - c.g) * u);
    for (let q = 0; q < P; q++) y -= (c.a[q + 1]! + (d.a[q + 1]! - c.a[q + 1]!) * u) * past[q]!;
    past.copyWithin(1, 0, P - 1);
    past[0] = y;
    out[i] = y;
  }
  return out;
}
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const keyOf = (o: Singer) => (o.boy ? 45 : 57);
const LEAD = 1;
export const beats = (song: number) => LEAD + TUNES[song]!.lines.length * 8 + 1;
/** The whole song as sound. Each line is sung on its own breath, then laid on the beat. */
export function voice(song: number, o: Singer): Float32Array<ArrayBuffer> {
  const S = TUNES[song]!;
  const spb = 60 / S.bpm;
  const out = new Float32Array(Math.ceil(beats(song) * spb * FS));
  let r = o.seed * 104729 + song * 31;
  const dice = () => {
    r = (Math.imul(r ^ (r >>> 15), 2246822519) + 3266489917) >>> 0;
    return r / 4294967296;
  };
  const miss = Math.max(0, 1 - o.skill / 62);
  linesOf(o.boy, song).forEach((L, li) => {
    const ns = S.lines[li]!.n;
    const from = (LEAD + li * 8) * spb - LEAD * spb;
    let b = LEAD;
    const on = ns.map(([, l]) => {
      const t = b * spb;
      b += l;
      return t;
    });
    const end = (b - 0.3) * spb;
    const len = L.keys.at(-1)!.s;
    const src = [0];
    const dst = [on[0]! - L.v[0]![0]];
    const notes = L.v.map(([a, e], n) => {
      const last = n === L.v.length - 1;
      const until = last ? end : on[n + 1]!;
      const tail = Math.min((last ? len : L.v[n + 1]![0]) - e, (until - on[n]!) * 0.55);
      const ve = until - tail;
      const edge = Math.min((e - a) * 0.3, (ve - on[n]!) * 0.3);
      src.push(a, a + (e - a) * 0.3, e - (e - a) * 0.3, e);
      dst.push(on[n]!, on[n]! + edge, ve - edge, ve);
      const wrong = dice() < miss * 0.75 ? (dice() < 0.5 ? -1 : 1) * (0.35 + dice() * 1.1 * miss) : (dice() - 0.5) * 0.5 * miss;
      return { t: on[n]!, m: ns[n]![0], off: wrong, scoop: miss * dice() * 1.2 };
    });
    src.push(len + 1e-6);
    dst.push(end);
    let i = 0;
    const quiet = (f: number[]) => f.map((x, q) => (q === P ? x - 45 : x));
    const pts: Point[] = [{ t: dst[0]! - 0.03, f: quiet(L.keys[0]!.f) }];
    for (const key of L.keys) {
      while (i < src.length - 2 && src[i + 1]! < key.s) i++;
      const w = src[i + 1]! - src[i]!;
      pts.push({ t: dst[i]! + (w > 1e-9 ? (key.s - src[i]!) / w : 0) * (dst[i + 1]! - dst[i]!), f: key.f });
    }
    pts.push({ t: end + 0.05, f: quiet(L.keys.at(-1)!.f) });
    let ni = 0;
    const pitch = (t: number) => {
      while (ni < notes.length - 1 && notes[ni + 1]!.t - 0.05 <= t) ni++;
      const N = notes[ni]!;
      const B = notes[Math.max(0, ni - 1)]!;
      const u = Math.max(0, Math.min(1, (t - N.t + 0.05) / 0.08));
      const into = t - N.t;
      const was = B.m + B.off;
      const wob = Math.max(0, Math.min(1, (into - 0.25) / 0.25)) * o.vib;
      return hz(keyOf(o) + was + (N.m + N.off - was) * u * u * (3 - 2 * u) - N.scoop * Math.exp(-Math.max(0, into) * 9) + wob * Math.sin(t * 34.6) + (0.06 + miss * 0.22) * Math.sin(t * 11.3 + o.seed));
    };
    const x = throat(pts, end + 0.3, pitch, o);
    const at = Math.round(from * FS);
    for (let q = 0; q < x.length && at + q < out.length; q++) out[at + q]! += x[q]!;
  });
  let top = 0;
  for (const v of out) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < out.length; i++) out[i]! /= top || 1;
  return out;
}
export const singer = (i: { id: number; man: boolean; s: number[]; look: { tall: number } }): Singer => {
  const k = (n: number) => ((i.id * 2654435761 + n * 40503) >>> 0) % 1000 / 1000;
  return { boy: i.man, warp: i.man ? 0.97 + k(1) * 0.09 : 0.94 + k(1) * 0.07, breath: 0.04 + k(2) * 0.05, vib: 0.1 + (i.s[0]! / 100) * 0.3, seed: i.id, skill: i.s[0]! };
};
export type Solo = { beat: () => number; stop: () => void };
/** Someone sings on their own, with soft chords behind them. The clock runs with sound off too. */
export function solo(song: number, o: Singer, muted: boolean): Solo {
  stop();
  const S = TUNES[song]!;
  const spb = 60 / S.bpm;
  const c = muted ? undefined : wake();
  let t0 = c ? c.currentTime + 0.15 : 0;
  let p0 = performance.now() / 1000 + 0.15;
  let nodes: AudioScheduledSourceNode[] = [];
  let gain: GainNode | undefined;
  if (c) {
    const x = voice(song, o);
    t0 = c.currentTime + 0.1;
    p0 = performance.now() / 1000 + 0.1;
    bus.gain.cancelScheduledValues(c.currentTime);
    bus.gain.setValueAtTime(0.55, c.currentTime);
    gain = c.createGain();
    gain.connect(bus);
    const buf = c.createBuffer(1, x.length, FS);
    buf.copyToChannel(x, 0);
    const v = c.createBufferSource();
    v.buffer = buf;
    const loud = c.createGain();
    loud.gain.value = 1.25;
    v.connect(loud).connect(gain);
    v.start(t0);
    nodes.push(v);
    const pad = (m: number, at: number, len: number, peak: number) => {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(peak, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + len);
      g.connect(gain!);
      const n = c.createOscillator();
      n.type = "triangle";
      n.frequency.value = hz(m);
      n.connect(g);
      n.start(at);
      n.stop(at + len + 0.02);
      nodes.push(n);
    };
    // One note to find the key, then a chord every two beats
    pad(keyOf(o) + 12, t0, spb * 0.9, 0.07);
    S.chords.forEach((bar, li) => bar.forEach((root, h) => {
      const at = t0 + (LEAD + li * 8 + h * 2) * spb;
      for (const m of [root, root + 4, root + 7]) pad(48 + m, at, spb * 1.9, 0.035);
      pad(36 + root, at, spb * 1.9, 0.08);
    }));
  }
  return {
    beat: () => (c && c.state === "running" ? c.currentTime - t0 : performance.now() / 1000 - p0) / spb,
    stop: () => {
      if (gain && c) gain.gain.setTargetAtTime(0, c.currentTime, 0.03);
      for (const n of nodes) n.stop((c?.currentTime ?? 0) + 0.2);
      nodes = [];
    },
  };
}
/** Which line and syllable is being sung. */
export function place(song: number, beat: number): { line: number; at: number } {
  const b = beat - LEAD + 0.1;
  const l = Math.max(0, Math.min(TUNES[song]!.lines.length - 1, Math.floor(b / 8)));
  return { line: l, at: b < 0 ? -1 : Math.min(6, Math.floor(b - l * 8)) };
}
