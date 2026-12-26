// Who stands where while a group performs: one singer in the light, everyone else spread out behind, moving smoothly between places.
import type { Fault } from "../game/core.ts";
import { type Count, count, idle, type Slip, slip, steps, travel, trip } from "./pose.ts";
import { MOVES, SOLOS } from "./steps.ts";
import type { Pose } from "./look.ts";

/** One line of a song: who sings it, from which beat to which, and how the others dance behind. */
export type Line = { from: number; to: number; ids: number[]; way: Way };
/** Nobody ever does the same thing at the same time. "song" shares out the moves of the dance, "face" has pairs turn to each other, "own" is everyone for themselves. */
export type Way = "song" | "face" | "own";
type Spot = [number, number];
/** Room for each dancer: about an arm's length to the next one, and clear steps between rows. */
let ACROSS = 300;
const DEEP = 250;
/** Small groups have the whole stage, big ones a little less each. */
const space = (m: number) => (m <= 6 ? 420 : m <= 9 ? 365 : 320);
const WAYS: Way[] = ["song", "face", "own"];

/** Share the lines of a song out: people who sing a part take turns, and whoever has sung least goes first. */
export function lines(parts: readonly (readonly number[])[], list: readonly { kind: string; from: number; bars: number }[], n: number): Line[] {
  const sung = new Map<number, number>();
  const out: Line[] = [];
  for (const s of list) {
    const who = s.kind === "verse" ? parts[0]! : s.kind === "chorus" ? parts[1]! : s.kind === "rap" ? parts[2]! : [];
    for (let b = s.from; b < s.from + s.bars * 4; b += 8) {
      const line: Line = { from: b, to: Math.min(b + 8, s.from + s.bars * 4), ids: [], way: s.kind === "end" ? "own" : WAYS[out.length % WAYS.length]! };
      for (let k = 0; k < (n > 7 && s.kind === "chorus" ? 2 : 1); k++) {
        const next = [...who].filter((i) => !line.ids.includes(i)).sort((a, c) => (sung.get(a) ?? 0) - (sung.get(c) ?? 0))[0];
        if (next === undefined) break;
        sung.set(next, (sung.get(next) ?? 0) + 1);
        line.ids.push(next);
      }
      out.push(line);
    }
  }
  return out;
}

/** How many stand in each row, front first. */
function rows(form: number, m: number, cap: number, open: boolean): number[] {
  const out: number[] = [];
  let left = m;
  if (form === 1) {
    for (let k = open ? 1 : 2; left > 0; k++) { const c = Math.min(left, k, cap); out.push(c); left -= c; }
    // Nobody is left alone at the very back
    if (out.length > 2 && out.at(-1) === 1 && out.at(-2)! < cap) { out.pop(); out[out.length - 1]!++; }
    return out;
  }
  if (form === 2) {
    const n = m < 4 ? 2 : m <= cap * 2 ? 3 : m <= cap * 3 ? 4 : 5;
    const want = Array.from({ length: n }, (_, i) => 1 - Math.abs(i - (n - 1) / 2) / n);
    const all = want.map(() => 1);
    if (m < n) return [m];
    for (let k = n; k < m; k++) all[want.reduce((a, _, i) => (all[i]! < cap && (all[a]! >= cap || want[i]! / all[i]! > want[a]! / all[a]!) ? i : a), 0)]!++;
    return all;
  }
  if (form === 4) { for (; left > 0; left -= 2) out.push(Math.min(2, left)); return out; }
  const n = Math.max(1, Math.ceil(m / cap));
  for (let i = 0; i < n; i++) { const c = Math.ceil(left / (n - i)); out.push(c); left -= c; }
  return out.reverse().sort((a, b) => (open ? 0 : (a % 2) - (b % 2)));
}
/** Places for m people, front row first. */
function places(form: number, m: number, cap: number, open: boolean): Spot[] {
  if (m < 1) return [];
  const out: Spot[] = [];
  if (form === 3 && m > 4) {
    const r = (ACROSS * 1.04 * m) / (Math.PI * 2);
    const rx = Math.max(r, ACROSS * 0.9);
    for (let i = 0; i < m; i++) { const a = ((i + 0.5) / m) * Math.PI * 2; out.push([Math.sin(a) * rx * (cap > 4 ? 1.25 : 0.95), (1 - Math.cos(a)) * rx * 0.62]); }
    return out.sort((a, b) => a[1] - b[1]);
  }
  const list = rows(form, m, cap, open);
  list.forEach((c, j) => {
    // Rows of the same size stand a little to either side, so everyone can be seen between the ones in front
    const same = (list[j - 1] ?? 0) % 2 === c % 2 || (list[j + 1] ?? 0) % 2 === c % 2;
    const off = same && form !== 4 ? (j % 2 ? 0.25 : -0.25) : 0;
    for (let i = 0; i < c; i++) {
      const w = form === 4 ? (c < 2 ? 0 : 1 + j * 0.42) : 1;
      out.push([(i - (c - 1) / 2 + off) * ACROSS * w, j * DEEP * (form === 4 ? 0.85 : 1) + (form === 5 && i % 2 ? 95 : 0)]);
    }
  });
  return out;
}

/** Places for the first half of a line and, after some have changed front for back, for the second. `pals` are the pairs who face each other. */
type Set2 = { at: Map<number, Spot>; then: Map<number, Spot>; lead: number[]; pals: Map<number, number> };
/** A whole song's places, worked out once, with everyone walking as short a way as possible between them. */
export type Plan = { key: string; sets: Set2[]; lines: Line[]; half: number; near: number; deep: number };
let made: Plan | undefined;
export function plan(ids: number[], form: number, list: Line[], wide: boolean): Plan {
  const key = JSON.stringify([ids, form, list, wide]);
  if (made?.key === key) return made;
  ACROSS = space(ids.length);
  const cap = wide ? 5 : ids.length > 9 ? 4 : 3;
  const sets: Set2[] = [];
  let was: Map<number, Spot> | undefined;
  const all = list.length ? list : Array.from({ length: 24 }, (_, i): Line => ({ from: i * 8, to: i * 8 + 8, ids: [], way: WAYS[i % 3]! }));
  all.forEach((l, k) => {
    const lead = l.ids.filter((i) => ids.includes(i));
    const rest = ids.filter((i) => !lead.includes(i));
    const spots = places(form, rest.length, cap, !lead.length);
    const reach = Math.max(0, ...spots.map((p) => Math.abs(p[0])));
    const at = new Map<number, Spot>();
    rest.forEach((i, j) => at.set(i, spots[j]!));
    if (was) {
      // Swap places while that shortens the walk
      const far = (i: number, p: Spot) => { const o = was!.get(i)!; return (o[0] - p[0]) ** 2 + (o[1] - p[1]) ** 2; };
      for (let pass = 0; pass < 6; pass++) for (const a of rest) for (const b of rest) {
        const [p, q] = [at.get(a)!, at.get(b)!];
        if (far(a, q) + far(b, p) < far(a, p) + far(b, q) - 1) { at.set(a, q); at.set(b, p); }
      }
    }
    // The singer takes the middle, and now and then a side, but always in a gap where nobody is hidden behind
    const front = spots.filter((p) => p[1] < DEEP * 1.6).map((p) => p[0] * (1 - p[1] / 4000));
    const want = k % 3 === 2 && reach > 150 ? (k % 2 ? 1 : -1) * Math.min(reach * 0.72, 330) : 0;
    const clear = (v: number) => Math.min(999, ...front.map((f) => Math.abs(f - v)));
    const best = (from: number, to: number, aim: number) => { let o = aim, top = -1e9; for (let v = from; v <= to; v += 15) { const c = Math.min(clear(v), ACROSS / 2) * 3 - Math.abs(v - aim); if (c > top) { top = c; o = v; } } return o; };
    if (lead.length > 1) { at.set(lead[0]!, [best(-360, -135, -190), -DEEP * 1.15]); at.set(lead[1]!, [best(135, 360, 190), -DEEP * 1.15]); }
    else if (lead.length) at.set(lead[0]!, [best(-360, 360, want + (k % 2 ? 4 : -4)), -DEEP * 1.15]);
    // Pairs of neighbours, nearest first
    const pals = new Map<number, number>();
    const gap = (a: number, b: number) => Math.hypot(at.get(a)![0] - at.get(b)![0], (at.get(a)![1] - at.get(b)![1]) * 1.7);
    const near = rest.flatMap((a, i) => rest.slice(i + 1).map((b) => [a, b, gap(a, b)] as const)).sort((a, b) => a[2] - b[2]);
    for (const [a, b, d] of near) if (d < ACROSS * 2.3 && !pals.has(a) && !pals.has(b)) { pals.set(a, b); pals.set(b, a); }
    // Halfway through, the back comes forward and the front goes back
    const then = new Map(at);
    const byRow = [...rest].sort((a, b) => at.get(a)![1] - at.get(b)![1]);
    const flips = l.way === "face" ? 0 : Math.max(1, Math.round(rest.length / 3));
    const used = new Set<number>();
    for (let n = 0, i = k % 2; n < flips && i < byRow.length; i++) {
      const a = byRow[i]!;
      const b = byRow.filter((c) => !used.has(c) && c !== a && at.get(c)![1] > at.get(a)![1] + 120).sort((c, d) => Math.abs(at.get(c)![0] - at.get(a)![0]) - Math.abs(at.get(d)![0] - at.get(a)![0]))[0];
      if (used.has(a) || b === undefined) continue;
      then.set(a, at.get(b)!); then.set(b, at.get(a)!); used.add(a); used.add(b); n++;
    }
    // A single row steps out of line instead: one forward, the next one back
    if (!used.size && rest.length > 1 && flips) rest.forEach((i, j) => { const p = at.get(i)!; then.set(i, [p[0], p[1] + (j % 2 ? 130 : -90)]); });
    sets.push({ at, then, lead, pals });
    was = then;
  });
  const flat = sets.flatMap((s) => [...s.at.values(), ...s.then.values()]);
  made = { key, sets, lines: all, half: Math.max(...flat.map((p) => Math.abs(p[0]))), near: Math.min(...flat.map((p) => p[1])), deep: Math.max(...flat.map((p) => p[1])) };
  return made;
}

type Walker = { x: number; z: number; vx: number; vz: number; s: number; glow: number; at: number; key: string };
const walkers = new Map<number, Walker>();
export type Placed = { id: number; x: number; z: number; pose: Pose; sings: boolean; glow: number; oops: boolean };
/** What someone dances on count i. The song and the beat are shared; the moves and their order are their own. */
function part(p: Plan, moves: number[], id: number, n: number, i: number): Count {
  const k = Math.max(0, p.lines.reduce((a, l, j) => (i >= l.from ? j : a), 0));
  const [line, set] = [p.lines[k]!, p.sets[k]!];
  const c = Math.max(0, i - line.from);
  const song = (o: number) => MOVES[moves[(k + n + o) % Math.max(1, moves.length)] ?? (id + o) % MOVES.length]!;
  if (set.lead.includes(id)) return count(SOLOS[(id + k) % SOLOS.length]!, c % 8, k % 2 > 0);
  const pal = set.pals.get(id);
  if (line.way === "face" && pal !== undefined && c < 7) {
    // One asks with a move, the other answers, then both together as if in a mirror
    const left = set.at.get(id)![0] < set.at.get(pal)![0] || (set.at.get(id)![0] === set.at.get(pal)![0] && id < pal);
    const m = MOVES[(Math.min(id, pal) * 3 + k * 5) % MOVES.length]!;
    const mine = c > 3 || (c < 2) === left;
    const v = mine ? count(m, c > 3 ? c : c % 2, !left) : count(REPLY, c, !left);
    return { feel: v.feel, q: { ...v.q, yaw: (left ? 1 : -1) * (c > 5 ? 30 : 58) + v.q.yaw * 0.2, look: v.q.look * 0.4, lean: v.q.lean * 0.6 } };
  }
  if (line.way === "own" || line.way === "face") return count(MOVES[(id * 5 + k * 3) % MOVES.length]!, (c + (n % 3) * 2) % 8, (id + k) % 2 > 0);
  // Everyone knows the same dance, but each comes in with a different part of it
  return count(song(0), (c + (n >= moves.length ? 4 : 0)) % 8, (n + k) % 2 > 0);
}
/** Listening to the other one: hands easy, weight from foot to foot. */
const REPLY = SOLOS[SOLOS.length - 1]!;
/** Nobody comes closer to anyone than about this. */
const ROOM = 230;
/** Everyone's place and pose right now. `now` is in seconds. `skill` lets weak dancers slip up where everyone can see it. */
/** The mistakes of a song they have practised, in place of ones left to chance. */
const known = (v?: number[] | Fault[]): v is Fault[] => !!v && typeof v[0] !== "number";
const wrong = (v: Fault[], id: number, block: number) => (v.find((f) => f.id === id && f.block === block && f.kind < 5)?.kind ?? 0) as Slip;
export function troupe(p: Plan, ids: number[], moves: number[], beat: number, t: number, now: number, skill?: number[] | Fault[], take = 0): Placed[] {
  const find = (b: number) => Math.max(0, p.lines.reduce((a, l, j) => (b >= l.from ? j : a), 0));
  const [k, ahead] = [find(beat), find(beat + 1.4)];
  const [line, set, next] = [p.lines[k]!, p.sets[k]!, p.sets[ahead]!];
  const second = beat + 1.4 - p.lines[ahead]!.from >= 4;
  const goals = ids.map((id) => (second ? next.then : next.at).get(id)!);
  const all = ids.map((id, n) => {
    let w = walkers.get(id);
    if (!w || w.key !== p.key || now - w.at > 0.6 || now < w.at) {
      if (walkers.size > 40) walkers.clear();
      w = { x: goals[n]![0], z: goals[n]![1], vx: 0, vz: 0, s: 0, glow: 0, at: now, key: p.key };
      walkers.set(id, w);
    }
    return w;
  });
  // Pulled gently to the new place, and stepping round each other on the way
  const past = Math.max(0, now - Math.min(...all.map((w) => w.at)));
  const n = Math.ceil(past / 0.02);
  const dt = n ? past / n : 0;
  for (let i = 0; i < n; i++) {
    all.forEach((w, a) => {
      let [fx, fz] = [(goals[a]![0] - w.x) * 13, (goals[a]![1] - w.z) * 13];
      all.forEach((o, b) => {
        if (a === b) return;
        const [dx, dz] = [w.x + w.s - o.x - o.s, w.z - o.z];
        const d = Math.hypot(dx, dz);
        if (d > ROOM) return;
        // Passing someone means stepping round them, always by the same hand
        const push = (1 - d / ROOM) * 40000;
        const [ux, uz] = d > 6 ? [dx / d, dz / d] : [a < b ? 1 : -1, 0];
        fx += (ux - uz * 0.55) * push;
        fz += (uz + ux * 0.55) * push * 0.7;
      });
      w.vx += (fx - w.vx * 7.2) * dt;
      w.vz += (fz - w.vz * 7.2) * dt;
      w.glow += (Number(next.lead.includes(ids[a]!)) - w.glow) * Math.min(1, dt * 3.5);
    });
    for (const w of all) { w.x += w.vx * dt; w.z += w.vz * dt; }
  }
  for (const w of all) w.at = now;
  const block = Math.floor(Math.max(0, beat) / 8);
  return ids.map((id, i) => {
    const w = all[i]!;
    const sings = set.lead.includes(id) && beat >= 0 && line.from <= beat;
    if (beat < 0) return { id, x: w.x, z: w.z, pose: idle(t, i), sings: false, glow: w.glow, oops: false };
    // Real people are never exactly together: always a hair early or late
    const late = (((id * 37) % 11) / 11 - 0.5) * 0.16;
    const kind = known(skill) ? wrong(skill, id, block) : skill && !sings ? slip(id, block + take * 11, skill[i]!) : 0;
    const { pose, step, oops } = trip(kind, (b) => steps((j) => part(p, moves, id, i, j), b + late), beat, beat - block * 8, t, id);
    w.s = step;
    return { id, x: w.x + step, z: w.z, pose: travel(pose, w.vx, w.vz, t, id), sings, glow: w.glow, oops };
  });
}

export const SLIPS = ["", "came in late", "went the wrong way", "forgot the next move", "stumbled, but got right back in"];
/** Every slip on stage up to a beat, for those who aren't singing at that moment. */
export function slips(list: Line[], ids: number[], skill: number[] | Fault[], beat: number, take = 0): { id: number; kind: Slip; block: number }[] {
  const out: { id: number; kind: Slip; block: number }[] = [];
  for (let block = 0; block * 8 + 1.5 < beat; block++) ids.forEach((id, i) => {
    if (known(skill)) {
      const kind = wrong(skill, id, block);
      if (kind) out.push({ id, kind, block });
      return;
    }
    const kind = slip(id, block + take * 11, skill[i]!);
    if (kind && !list.some((l) => l.ids.includes(id) && l.from <= block * 8 + 3 && l.to > block * 8 + 3)) out.push({ id, kind, block });
  });
  return out;
}
