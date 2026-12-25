import { GENRES } from "../game/data.ts";
import type { Song } from "../game/engine.ts";

/** All music in the game is made here from the player's own tunes and beats. Nothing is recorded. */
export type Kind = "intro" | "verse" | "chorus" | "rap" | "end";
export type Section = { kind: Kind; from: number; bars: number };
const LONG: [Kind, number][] = [["intro", 2], ["verse", 4], ["chorus", 4], ["rap", 4], ["chorus", 4], ["end", 1]];
const SHORT: [Kind, number][] = [["verse", 4], ["chorus", 4], ["end", 1]];
export function sections(full: boolean | Kind): Section[] {
  let from = 0;
  const list: [Kind, number][] = typeof full === "string" ? [[full, 4]] : full ? LONG : SHORT;
  return list.map(([kind, bars]) => {
    const s = { kind, from, bars };
    from += bars * 4;
    return s;
  });
}
export type Player = { beat: () => number; stop: () => void; length: number; at: (beat: number) => Section };
type Opt = { muted: boolean; what: boolean | Kind; low?: boolean; loop?: boolean };

const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
const DEGREE = [0, 2, 4, 5, 7, 9, 11];
let ctx: AudioContext | undefined;
export let bus: GainNode;
let hiss: AudioBuffer;
let now: Player | undefined;

export function wake(): AudioContext | undefined {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      const press = ctx.createDynamicsCompressor();
      press.threshold.value = -16;
      press.ratio.value = 5;
      bus = ctx.createGain();
      bus.gain.value = 0.55;
      bus.connect(press).connect(ctx.destination);
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    return ctx;
  } catch {
    return undefined;
  }
}
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function env(c: AudioContext, t: number, peak: number, a: number, d: number, out: AudioNode = bus): GainNode {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  g.connect(out);
  return g;
}
function osc(c: AudioContext, type: OscillatorType, f: number, t: number, len: number, to: AudioNode, bend = 0) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (bend) o.frequency.exponentialRampToValueAtTime(bend, t + len * 0.6);
  o.connect(to);
  o.start(t);
  o.stop(t + len + 0.03);
  return o;
}
function noise(c: AudioContext, t: number, len: number, type: BiquadFilterType, f: number, peak: number) {
  const n = c.createBufferSource();
  n.buffer = hiss;
  const q = c.createBiquadFilter();
  q.type = type;
  q.frequency.value = f;
  n.connect(q).connect(env(c, t, peak, 0.001, len));
  n.start(t, (t * 7.3) % 0.5);
  n.stop(t + len + 0.05);
}
function drum(c: AudioContext, row: number, t: number, g: number) {
  if (row === 0) osc(c, "sine", g === 1 || g === 4 ? 120 : 150, t, 0.28, env(c, t, 0.95, 0.002, g === 1 ? 0.42 : 0.24), 42);
  else if (row === 1) {
    noise(c, t, 0.16, "highpass", 1500, 0.42);
    osc(c, "triangle", 210, t, 0.1, env(c, t, 0.32, 0.001, 0.1), 140);
  } else if (row === 2) noise(c, t, 0.045, "highpass", 8200, 0.17);
  else for (const d of [0, 0.012, 0.024]) noise(c, t + d, 0.09, "bandpass", 1700, 0.24);
}
/** One note of the tune, on a soft bell-like lead. Raps are short plucks. */
function lead(c: AudioContext, t: number, midi: number, len: number, peak: number, pluck = false) {
  const f = c.createBiquadFilter();
  f.type = "lowpass";
  f.frequency.value = Math.min(6000, hz(midi) * 5);
  f.connect(bus);
  const long = pluck ? 0.12 : Math.max(0.16, len);
  osc(c, "triangle", hz(midi), t, long, env(c, t, peak * 0.8, 0.008, long, f));
  osc(c, "square", hz(midi + 0.05), t, long, env(c, t, peak * 0.16, 0.008, long, f));
  if (!pluck) osc(c, "sine", hz(midi + 12), t, long * 0.6, env(c, t, peak * 0.2, 0.004, long * 0.6, f));
}

export function stop() {
  now?.stop();
  now = undefined;
}
/** Play a song. The clock runs even with sound off, so dancing never depends on it. */
export function play(song: Song, o: Opt): Player {
  stop();
  const g = GENRES[song.genre]!;
  const list = sections(o.what);
  const last = list.at(-1)!;
  const length = last.from + last.bars * 4;
  const spb = 60 / g.bpm;
  const step = spb / 4;
  const c = o.muted ? undefined : wake();
  const t0 = (c?.currentTime ?? 0) + 0.12;
  const p0 = performance.now() / 1000 + 0.12;
  const key = 57 + ([...song.title].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 6);
  const at = (b: number) => list.filter((s) => b >= s.from).at(-1) ?? list[0]!;
  let n = 0;
  let timer = 0;
  const one = (k: number) => {
    const c2 = c!;
    const b = o.loop ? (k / 4) % length : k / 4;
    if (b >= length) return;
    const t = t0 + k * step;
    const s = at(b);
    const local = Math.round((b - s.from) * 4);
    const st = local % 16;
    const bar = Math.floor(local / 16);
    const chord = g.chords[bar % 4]!;
    const full = s.kind === "chorus";
    if (s.kind === "end") {
      if (local === 0) {
        drum(c2, 0, t, song.genre);
        drum(c2, 3, t, song.genre);
      }
    } else song.beat.forEach((row, r) => {
      if (!row[st] || (s.kind === "intro" && r !== 2) || (s.kind === "verse" && r === 3)) return;
      drum(c2, r, t, song.genre);
    });
    const root = key + DEGREE[chord]!;
    const third = key + DEGREE[(chord + 2) % 7]! + (chord + 2 > 6 ? 12 : 0);
    const fifth = key + DEGREE[(chord + 4) % 7]! + (chord + 4 > 6 ? 12 : 0);
    if (st === 0 || (song.genre === 3 && st % 4 === 2)) {
      const len = s.kind === "end" ? spb * 4 : st ? step * 1.6 : song.genre === 3 ? step : spb * 3.7;
      const f = c2.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = full ? 2300 : 1250;
      f.connect(bus);
      for (const m of [root, third, fifth]) for (const d of [-0.06, 0.06]) osc(c2, song.genre === 5 ? "triangle" : "sawtooth", hz(m + d), t, len, env(c2, t, song.genre === 5 ? 0.09 : 0.034, 0.02, len, f));
    }
    const bass = [[0, 6, 8, 14], [0, 7, 10], [0, 2, 4, 6, 8, 10, 12, 14], [2, 6, 10, 14], [0, 5, 10], [0, 8]][song.genre]!;
    if (s.kind !== "intro" && s.kind !== "end" && bass.includes(st)) osc(c2, song.genre === 2 ? "square" : "triangle", hz(root - 24 + (song.genre === 2 && st % 4 === 2 ? 12 : 0)), t, step * 2.6, env(c2, t, song.genre === 2 ? 0.13 : 0.42, 0.006, step * (song.genre === 1 ? 7 : 2.8)));
    if (full && song.genre !== 5 && st % 4 === 2) osc(c2, "square", hz(fifth + 12), t, 0.09, env(c2, t, 0.022, 0.003, 0.09));
    if (local % 2 === 0 && (s.kind === "verse" || full)) {
      const line = full ? song.chorus : song.verse;
      const i = (local / 2) % 16;
      const note = line[i]!;
      if (note >= 0) {
        let hold = 1;
        while (hold < 4 && i + hold < 16 && line[i + hold]! < 0) hold++;
        const m = key + 12 + SCALE[note]! - (o.low ? 12 : 0);
        lead(c2, t, m, step * 2 * hold * 0.94, full ? 0.3 : 0.26);
        if (full) {
          lead(c2, t + 0.012, m + 0.09, step * 2 * hold * 0.9, 0.12);
          lead(c2, t + 0.02, m - 12, step * 2 * hold * 0.9, 0.1);
        }
      }
    }
    if (s.kind === "rap" && [1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0, 1, 1, 0][(st + bar * 3) % 16]) lead(c2, t, key - (o.low ? 7 : -3) + (st % 4 === 0 ? 3 : (st * 5) % 3), step * 0.9, 0.26, true);
  };
  const ahead = () => {
    const ct = c!.currentTime + 0.35;
    while (t0 + n * step < ct) {
      if (!o.loop && n / 4 >= length) return window.clearInterval(timer);
      one(n++);
    }
  };
  if (c) {
    bus.gain.cancelScheduledValues(c.currentTime);
    bus.gain.setValueAtTime(0.55, c.currentTime);
    ahead();
    timer = window.setInterval(ahead, 90);
  }
  const me: Player = {
    length, at,
    beat: () => {
      const b = (c && c.state === "running" ? c.currentTime - t0 : performance.now() / 1000 - p0) / spb;
      return o.loop && b > 0 ? b % length : b;
    },
    stop: () => {
      window.clearInterval(timer);
      if (c) {
        bus.gain.cancelScheduledValues(c.currentTime);
        bus.gain.setTargetAtTime(0, c.currentTime, 0.04);
      }
    },
  };
  now = me;
  return me;
}
/** One note or drum, for hearing what you just drew. */
export function tap(row: number, kind: "note" | "drum", genre: number, muted: boolean) {
  const c = muted ? undefined : wake();
  if (!c) return;
  bus.gain.cancelScheduledValues(c.currentTime);
  bus.gain.setValueAtTime(0.55, c.currentTime);
  if (kind === "drum") drum(c, row, c.currentTime + 0.01, genre);
  else lead(c, c.currentTime + 0.01, 69 + SCALE[row]!, 0.3, 0.3);
}
