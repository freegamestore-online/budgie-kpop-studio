import { bus, stop, wake } from "./synth.ts";
import { dice, perform, RATE, unpack, type Manner, type Sung, type Take } from "./voice.ts";

/**
 * Real singing: thirteen recordings of professional singers (see SINGERS.md), reshaped for each trainee.
 * Everyone gets their own voice, home note, speed and size, and their singing skill decides how much goes wrong.
 */
type Tune = { t: string; by: string; pace: number; chords: string; lines: { w: string[]; n: [number, number][]; from: number[] }[] };
/** Words, then "note:length" for each, then which recorded syllable each one uses. */
const line = (w: string, n: string, from: string) => ({
  w: w.split(" "),
  n: n.split(" ").map((s) => { const [a, b] = s.split(":"); return [Number(a), Number(b)] as [number, number]; }),
  from: from.split(" ").flatMap((s) => { const [a, b] = s.split("-").map(Number); return Array.from({ length: (b ?? a!) - a! + 1 }, (_, i) => a! + i); }),
});
const [ONE, TWO] = [2 / 3, 4 / 3];
const time = (s: string) => s.replace(/:a/g, `:${ONE}`).replace(/:b/g, `:${TWO}`);
export const TUNES: Tune[] = [
  {
    t: "Row, Row, Row Your Boat", by: "Old round, 1852", pace: 0, chords: "C C C C C C C G C C C C G G C C",
    lines: [
      line("Row, row, row your boat,", time("0:2 0:2 0:b 2:a 4:2"), "0-4"),
      line("Gent- ly down the stream,", time("4:b 2:a 4:b 5:a 7:4"), "5-9"),
      line("Mer- ri- ly, mer- ri- ly, mer- ri- ly, mer- ri- ly,", time("12:a 12:a 12:a 7:a 7:a 7:a 4:a 4:a 4:a 0:a 0:a 0:a"), "10-21"),
      line("Life is but a dream", time("7:b 5:a 4:b 2:a 0:4"), "22-26"),
    ],
  },
  {
    // Written for this game out of the same sung words, so the same people can sing it
    t: "Life Is a Dream", by: "Your company's own song", pace: 0.48, chords: "C C G G Am F C G F C Am G F C G C",
    lines: [
      line("Life is a dream, life is a dream,", "7:1 7:.5 5:.5 4:2 7:1 7:.5 5:.5 2:2", "22-23 25-26 22-23 25-26"),
      line("Gent- ly, gent- ly, down the stream,", "4:1 4:1 5:1 4:1 4:1 5:.5 7:2.5", "5-6 5-6 7-9"),
      line("Mer- ri- ly, mer- ri- ly, row your boat,", "9:1 9:.5 9:.5 7:1 7:.5 4:.5 4:1 5:.5 7:2.5", "13-15 13-15 2-4"),
      line("Life is a dream, a dream, a dream", "9:1 7:.5 5:.5 4:1.5 4:.5 2:1.5 2:.5 0:2", "22-23 25-26 25-26 25-26"),
    ],
  },
  {
    t: "Down the Stream", by: "Your company's own song", pace: 0.5, chords: "Am F C G Am F C G F G Am G F G C C",
    lines: [
      line("Down the stream, down the stream,", "4:.5 4:.5 4:3 5:.5 5:.5 7:3", "7-9 7-9"),
      line("Gent- ly, gent- ly, row your boat,", "7:1 4:1 5:1 4:1 2:1 4:1 2:2", "5-6 5-6 2-4"),
      line("Life is a dream, life is a stream,", "5:1 5:.5 4:.5 2:2 9:1 7:.5 5:.5 7:2", "22-23 25-26 22-23 25 9"),
      line("Mer- ri- ly, mer- ri- ly, down the stream", "5:1 5:.5 4:.5 7:1 7:.5 5:.5 5:.5 5:.5 4:3", "16-18 16-18 7-9"),
    ],
  },
  {
    t: "Gently Down", by: "Your company's own song", pace: 0.56, chords: "C Em F G C Em F G Am Em F G F G C C",
    lines: [
      line("Gent- ly, gent- ly, gent- ly down,", "4:1.5 4:.5 7:1.5 4:.5 5:1.5 4:.5 2:2", "5-6 5-6 5-7"),
      line("Row your boat down the stream,", "0:1 2:1 4:2 5:1 4:1 7:2", "2-4 7-9"),
      line("Mer- ri- ly, mer- ri- ly, life is a dream,", "9:1 9:.5 7:.5 7:1 7:.5 4:.5 5:1 5:.5 4:.5 2:2", "13-15 13-15 22-23 25-26"),
      line("But a dream, a dream", "5:.5 4:.5 2:3 2:1 0:3", "24-26 25-26"),
    ],
  },
  {
    t: "Merrily", by: "Your company's own song", pace: 0.44, chords: "Am Am F G Am Am F G C G Am F F G Am Am",
    lines: [
      line("Mer- ri- ly, mer- ri- ly, down, down, down,", "4:.5 4:.5 4:1 4:.5 5:.5 4:1 5:1 5:1 2:2", "16-18 16-18 7 7 7"),
      line("Mer- ri- ly, mer- ri- ly, down the stream,", "4:.5 4:.5 4:1 7:.5 7:.5 4:1 5:.5 5:.5 7:3", "16-18 13-15 7-9"),
      line("Row, row, row, row, life is a dream,", "4:1 4:1 2:1 2:1 4:1 4:.5 5:.5 0:2", "0-2 1 22-23 25-26"),
      line("Life is a, life is a dream", "5:1 5:.5 4:.5 7:1 5:.5 2:.5 0:4", "22-23 25 22-23 25-26"),
    ],
  },
  {
    t: "Row Your Dream", by: "Your company's own song", pace: 0.52, chords: "C Am F G C Am F G F G Em Am F G C C",
    lines: [
      line("Row your dream, row your dream,", "0:1 2:1 4:2 4:1 5:1 2:2", "2-3 26 2-3 26"),
      line("Down the stream, your dream is life,", "4:.5 5:.5 7:2 4:1 4:1 5:1 7:2", "7-9 3 26 23 22"),
      line("Gent- ly, mer- ri- ly, row, row, row,", "5:1 4:1 7:1 7:.5 7:.5 4:1 4:1 0:2", "5-6 13-15 0-2"),
      line("Row your dream down the stream", "0:1 0:1 2:2 4:.5 2:.5 4:3", "2-3 26 7-9"),
    ],
  },
  {
    t: "But a Dream", by: "Your company's own song", pace: 0.58, chords: "Am Em F C Am Em F G F C G Am F G C C",
    lines: [
      line("Life is but a dream, a dream,", "9:1 7:.5 5:.5 5:.5 4:1.5 2:.5 0:3.5", "22-26 25-26"),
      line("Down the stream, gent- ly, gent- ly,", "4:.5 5:.5 7:3 5:1 4:1 2:1 2:1", "7-9 5-6 5-6"),
      line("Mer- ri- ly, mer- ri- ly, row your boat,", "5:1 5:.5 4:.5 4:1 4:.5 0:.5 2:1 2:1 4:2", "16-18 16-18 2-4"),
      line("But a dream, but a dream", "4:.5 5:.5 2:3 4:.5 2:.5 0:3", "24-26 24-26"),
    ],
  },
];
/** The recordings, with seconds per beat as sung. The first three of each are plain, the rest have vibrato. */
const GIRLS: [string, number][] = [["g1", 0.419], ["g2", 0.456], ["g3", 0.416], ["g4", 0.495], ["g5", 0.525], ["g6", 0.39]];
const BOYS: [string, number][] = [["b1", 0.46], ["b2", 0.53], ["b3", 0.415], ["b4", 0.448], ["b5", 0.429], ["b6", 0.442], ["b7", 0.504]];

/** Voices that could not be loaded. Empty when all is well. */
export const damaged: string[] = [];
const kept = new Map<string, Promise<Take>>();
function load(name: string): Promise<Take> {
  let p = kept.get(name);
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}voices/${name}.dat`).then(async (r) => {
      if (!r.ok) throw new Error(String(r.status));
      const take = unpack(await r.arrayBuffer());
      if (damaged.includes(name)) damaged.splice(damaged.indexOf(name), 1);
      return take;
    });
    p.catch(() => {
      kept.delete(name);
      if (!damaged.includes(name)) damaged.push(name);
    });
    kept.set(name, p);
    // A few at a time is plenty for a phone
    if (kept.size > 4) kept.delete(kept.keys().next().value!);
  }
  return p;
}
/** True when every word of every song has a note and a recorded syllable. */
export const voicesOk = () => !damaged.length && TUNES.every((s) => s.lines.every((l) => l.w.length === l.n.length && l.n.length === l.from.length && l.from.every((f) => f >= 0 && f < 27)
  && Math.abs(l.n.reduce((a, [, b]) => a + b, 0) - 8) < 0.001));

export type Singer = Manner & { boy: boolean; take: string; /** seconds per beat of "Row" */ pace: number; /** 0 to 100 */ skill: number };
export const singer = (i: { id: number; man: boolean; s: number[]; look: { tall: number } }): Singer => {
  const roll = dice(i.id * 7 + 3);
  const skill = i.s[0]!;
  // Set against real rounds, where a handful pass 60 and about half are under 35
  const rough = Math.max(0, Math.min(1, (62 - skill) / 46)) ** 1.15;
  const all = i.man ? BOYS : GIRLS;
  const [take, pace] = all[(i.id + Math.floor(i.id / 24)) % all.length]!;
  const plain = all.findIndex((v) => v[0] === take) < 3;
  return {
    boy: i.man, take, skill, rough, seed: i.id, home: i.man ? 47.7 : 60.1,
    key: (i.man ? 49 : 60) + Math.floor(roll() * (i.man ? 5 : 4)), size: (i.man ? 1 : 0.98) + roll() * 0.11,
    pace: Math.max(0.4, Math.min(0.52, pace * (0.95 + roll() * 0.1))),
    breath: 0.01 + roll() * 0.03 + rough * 0.12, vibrato: plain ? (0.12 + skill * 0.003) * Math.max(0, 1 - rough * 2.2) : 0,
    // A trained vibrato would give a beginner away
    calm: plain ? 0 : 0.5 + rough * 0.4,
  };
};
/** Fetch someone's voice ahead of their turn, so they start without a wait. */
export const ready = (o: Singer) => void load(o.take).catch(() => undefined);
const LEAD = 1;
export const beats = (song: number) => LEAD + TUNES[song]!.lines.length * 8 + 1;
const beatOf = (song: number, o: Singer) => (TUNES[song]!.pace ? TUNES[song]!.pace * (0.6 + (0.4 * o.pace) / 0.45) : o.pace);
/** When each syllable is due, in beats. */
const DUE = TUNES.map((s) => s.lines.map((l, li) => {
  let b = LEAD + li * 8;
  return l.n.map(([, len]) => (b += len) - len);
}));
/** The whole song as sound. */
export function voice(song: number, o: Singer, take: Take): Float32Array<ArrayBuffer> {
  const spb = beatOf(song, o);
  const sung: Sung[] = TUNES[song]!.lines.flatMap((l, li) => l.n.map(([note, len], k) => ({ from: l.from[k]!, at: DUE[song]![li]![k]! * spb, len: len * spb, note })));
  return perform(take, sung, beats(song) * spb, o);
}
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
let room: AudioBuffer | undefined;
/** The sound of a small room, so the voice does not seem to sit inside the phone. */
function air(c: AudioContext): AudioBuffer {
  if (room?.sampleRate === c.sampleRate) return room;
  room = c.createBuffer(2, Math.floor(c.sampleRate * 0.9), c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = room.getChannelData(ch);
    let low = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / c.sampleRate;
      low += (Math.random() * 2 - 1 - low) * (0.65 - t * 0.5);
      d[i] = t < 0.012 ? 0 : low * Math.exp(-t * 6.5);
    }
  }
  return room;
}
export type Solo = { beat: () => number; stop: () => void };
/** Someone sings on their own, with soft chords behind them. The clock starts with the voice, and runs with sound off too. */
export function solo(song: number, o: Singer, muted: boolean): Solo {
  stop();
  const S = TUNES[song]!;
  const spb = beatOf(song, o);
  const c = muted ? undefined : wake();
  const clock = () => performance.now() / 1000;
  let t0 = 0;
  let p0 = clock() + 0.15;
  let going = !c;
  let ended = false;
  let nodes: AudioScheduledSourceNode[] = [];
  let gain: GainNode | undefined;
  const begin = (c: AudioContext, x?: Float32Array<ArrayBuffer>) => {
    if (ended || going) return;
    going = true;
    t0 = c.currentTime + 0.1;
    p0 = clock() + 0.1;
    bus.gain.cancelScheduledValues(c.currentTime);
    bus.gain.setValueAtTime(0.55, c.currentTime);
    gain = c.createGain();
    gain.connect(bus);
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
    if (x) {
      const buf = c.createBuffer(1, x.length, RATE);
      buf.copyToChannel(x, 0);
      const v = c.createBufferSource();
      v.buffer = buf;
      const loud = c.createGain();
      loud.gain.value = 1.2;
      v.connect(loud).connect(gain);
      const wet = c.createGain();
      wet.gain.value = 0.3;
      const hall = c.createConvolver();
      hall.buffer = air(c);
      loud.connect(hall).connect(wet).connect(gain);
      v.start(t0);
      nodes.push(v);
    } else S.lines.forEach((l, li) => l.n.forEach(([m, len], k) => pad(o.key + 12 + m, t0 + DUE[song]![li]![k]! * spb, len * spb, 0.1)));
    // One note to find the key, then a chord every two beats
    pad(o.key + (o.boy ? 12 : 0), t0, spb * 0.9, 0.07);
    const up = o.key - (o.boy ? 48 : 60);
    S.chords.split(" ").forEach((name, h) => {
      const root = "C D EF G A B".indexOf(name[0]!) + (up > 6 ? -12 : 0) + up;
      const at = t0 + (LEAD + h * 2) * spb;
      for (const m of [root, root + (name[1] ? 3 : 4), root + 7]) pad(48 + m, at, spb * 1.95, 0.03);
      pad(36 + root, at, spb * 1.95, 0.07);
    });
  };
  if (c) {
    // With no voice after a few seconds, the tune plays on its own rather than leaving silence
    const wait = setTimeout(() => begin(c), 6000);
    load(o.take).then((take) => { if (!ended && !going) begin(c, voice(song, o, take)); }).catch(() => begin(c)).finally(() => clearTimeout(wait));
  }
  return {
    beat: () => (!going ? 0 : (c && c.state === "running" ? c.currentTime - t0 : clock() - p0) / spb),
    stop: () => {
      ended = true;
      if (gain && c) gain.gain.setTargetAtTime(0, c.currentTime, 0.03);
      for (const n of nodes) n.stop((c?.currentTime ?? 0) + 0.2);
      nodes = [];
    },
  };
}
/** Which line and syllable is being sung. */
export function place(song: number, beat: number): { line: number; at: number } {
  const b = beat + 0.1;
  const l = Math.max(0, Math.min(TUNES[song]!.lines.length - 1, Math.floor((b - LEAD) / 8)));
  return { line: l, at: DUE[song]![l]!.filter((d) => d <= b).length - 1 };
}
