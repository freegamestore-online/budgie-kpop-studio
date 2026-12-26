import { type Pose, REST } from "./look.ts";
import { type Feel, key, type Move, MOVES, SINGS, SOLOS, through } from "./steps.ts";

export { MOVES };
export type { Feel };

const wave = (b: number) => (1 - Math.cos(b * Math.PI * 2)) / 2;
const ease = (v: number) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
/** Knees, chest and shoulders keep the beat under every move. */
function groove(q: Pose, b: number, big = 1): Pose {
  const g = Math.cos((b - 0.08) * Math.PI);
  q.y += (9 - wave(b) * 10) * big;
  q.twist += g * 4 * big;
  q.hip += g * 1.6 * big;
  q.lean -= g * 1.2 * big;
  q.tip += (1 - wave(b - 0.12)) * 3 * big;
  return q;
}
export type Count = { q: Pose; feel: Feel };
/** Dance whatever `at` asks for on each count. */
export const steps = (at: (i: number) => Count, beat: number): Pose => { const b = Math.max(0, beat); return groove(through(at, b), b, at(Math.floor(b)).feel === "elegant" ? 0.6 : 1); };
export const count = (m: Move, i: number, flip = false): Count => ({ q: key(m, i, flip), feel: m.feel });
/** One move, over and over. */
export const dance = (move: Move, beat: number): Pose => steps((i) => count(move, i), beat);

/** What goes wrong in a stretch of eight counts: nothing, a late start, the wrong way, a forgotten move or a stumble. */
export type Slip = 0 | 1 | 2 | 3 | 4;
const luck = (a: number, b: number) => (Math.imul(a * 7919 + b * 104729 + 31, 2654435761) >>> 12) % 1000 / 1000;
/** Weak dancers slip up again and again, good ones hardly ever. `skill` runs from 0 to 1. */
export function slip(id: number, block: number, skill: number): Slip {
  const odds = skill < 0.36 ? 0.8 : skill < 0.5 ? 0.45 : skill < 0.6 ? 0.18 : skill < 0.72 ? 0.05 : 0;
  return luck(id, block) < odds ? ((1 + ((id * 3 + block) % 4)) as Slip) : 0;
}
/** From 0 to 1 and back, up between `a` and `b`, down between `c` and `d`. */
const hump = (v: number, a: number, b: number, c: number, d: number) => ease((v - a) / (b - a)) * (1 - ease((v - c) / (d - c)));
const blend = (p: Pose, q: Pose, k: number): Pose => { if (k < 0.001) return p; const o = { ...p }; for (const n of Object.keys(p) as (keyof Pose)[]) o[n] = p[n] + (q[n] - p[n]) * k; return o; };
/** A slip as it looks from the seats. `f` is where we are in the eight counts, `step` how far the dancer strays to the side. */
export function trip(kind: Slip, dance: (beat: number) => Pose, b: number, f: number, t: number, id: number): { pose: Pose; step: number; oops: boolean } {
  const way = id % 2 ? 1 : -1;
  if (kind === 1) {
    // Still standing there while the others are off, then two counts behind
    const k = hump(f, -0.4, 0.2, 1.8, 2.5);
    const late = 2 * hump(f, 0, 0.3, 6.2, 8);
    return { pose: blend(dance(b - late), { ...idle(t, 0), look: way * 34, twist: way * 8 }, k), step: 0, oops: f > 0.6 && f < 3.4 };
  }
  if (kind === 2) {
    // Turns round and sets off the wrong way, sees it, and hurries back
    const k = hump(f, 0.8, 2, 3.8, 5);
    const pose = dance(b);
    return { pose: { ...pose, yaw: pose.yaw + way * 165 * k, look: pose.look + way * 30 * hump(f, 2.4, 3, 3.8, 4.6) }, step: way * 125 * hump(f, 1, 2.6, 3.9, 5.4), oops: f > 2.6 && f < 5.4 };
  }
  if (kind === 3) {
    // The next move is gone: stops, looks left and right for help
    const k = hump(f, 0.8, 1.4, 5.4, 6.4);
    const lost: Pose = { ...idle(t, 0), look: Math.sin((f - 1.2) * 1.9) * 40, twist: Math.sin((f - 1.2) * 1.9) * 12, yaw: Math.sin((f - 1.2) * 1.9) * 42, arms: 1, lo: -0.14, lu: 0.46, lt: 0.2, le: 1, ro: 0.2, ru: -0.94, rt: 0.1, re: 0.2, tip: 4 };
    return { pose: blend(dance(b), lost, k), step: 0, oops: k > 0.5 };
  }
  if (kind === 4) {
    // One foot catches the other: arms out for balance, two quick steps, and back in
    const k = hump(f, 1.2, 1.6, 3.4, 4.8);
    // Tips one way, catches it, tips a little the other way
    const sway = Math.cos((f - 1.7) * 2.1);
    const wob = Math.sin(f * 9) * 0.34;
    const off: Pose = { ...REST, arms: 1, x: way * 48 * sway, y: 42, lean: way * 30 * sway, bow: 24, nod: -way * 14 * sway, look: way * 6, tip: 12, lx: way < 0 ? -78 : -4, rx: way < 0 ? 4 : 78, ly: way < 0 ? 0 : -52, ry: way < 0 ? -52 : 0, lo: 0.92, lu: 0.34 + wob, lt: 0.2, le: 1, ro: 0.92, ru: 0.34 - wob, rt: 0.2, re: 1, grip: 0 };
    return { pose: blend(dance(b), off, k), step: way * 95 * hump(f, 1.2, 2, 3.6, 5.2), oops: f > 1.4 && f < 5 };
  }
  return { pose: dance(b), step: 0, oops: false };
}
/** Feet for crossing the floor. `v` is speed across and towards the back, in points a second. */
export function travel(q: Pose, vx: number, vz: number, t: number, id: number): Pose {
  const v = Math.hypot(vx, vz * 1.2);
  const k = ease(v / 260);
  if (k < 0.01) return q;
  const g = t * 9.5 + id;
  const [a, b] = [Math.sin(g), Math.cos(g)];
  const [ax, az] = [vx / v, -vz / v];
  const n = 40 * k;
  const to = (v0: number, v1: number) => v0 + (v1 - v0) * k;
  return { ...q, lx: to(q.lx, -17 + a * n * ax), rx: to(q.rx, 17 - a * n * ax), lz: to(q.lz, a * n * az), rz: to(q.rz, -a * n * az), ly: to(q.ly, -Math.max(0, b) * 24), ry: to(q.ry, -Math.max(0, -b) * 24), y: to(q.y, 4 + Math.abs(a) * 6), yaw: q.yaw + ax * 16 * k, x: to(q.x, 0) };
}
/** Ways to stand: weight on one leg, a hand on the hip, hands together, or holding an arm. */
const STANCES: Partial<Pose>[] = [
  { hip: 3, x: 7, lx: -20, rx: 34, rz: 16, la: 15, lf: 9, ra: 13, rf: 12, look: -5, twist: 4, yaw: -8 },
  { hip: -3.5, x: -7, lx: -36, lz: 14, rx: 20, ra: 50, rf: -46, la: 13, lf: 8, look: 6, twist: -5, yaw: 8 },
  { hip: 1.5, x: 3, lx: -17, rx: 19, rz: 8, la: 20, lf: -34, ra: 20, rf: -34, front: 1, tip: 3 },
  { hip: 3, x: 6, lx: -18, rx: 32, rz: 14, la: 16, lf: 10, ra: 24, rf: -56, front: 1, look: -7, yaw: -10 },
  { hip: -3, x: -6, lx: -33, lz: 15, rx: 18, la: 17, lf: 13, ra: 14, rf: 8, look: 8, twist: -3, yaw: 10 },
];
/** Standing still, but alive. */
export function idle(t: number, i = 0): Pose {
  const s = Math.sin(t * 1.4 + i * 1.7);
  const q = { ...REST, ...STANCES[i % STANCES.length]! };
  return { ...q, x: q.x + Math.sin(t * 0.7 + i) * 2, y: s * 0.9, nod: Math.sin(t * 0.8 + i * 2) * 2.2, look: q.look + Math.sin(t * 0.43 + i) * 4, la: q.la + s * 0.7, ra: q.ra + s * 0.7 };
}
/** How people pose for a photo: hands relaxed, a peace sign, or half a heart held to the cheek. */
const PHOTO: Partial<Pose>[] = [
  { ra: 66, rf: 210, rq: 1, front: 0.8, nod: 6, la: 14, lf: 10 },
  {},
  { ra: 28, rf: 168, rv: 1, front: 1, nod: -4, la: 14, lf: 9 },
  { la: 66, lf: 210, lq: 1, front: 0.8, nod: -6, ra: 14, rf: 10 },
  {},
  { la: 30, lf: 172, lv: 1, front: 1, nod: 4, ra: 14, rf: 9 },
  { la: 66, lf: 210, lq: 1, ra: 66, rf: 210, rq: 1, front: 0.8 },
  {},
];
/** A posed picture. `n` counts along the group, so neighbours never match. */
export function posed(id: number, n = id, t = 0): Pose {
  const k = ((n % PHOTO.length) + PHOTO.length) % PHOTO.length;
  return { ...idle(t, id % 5), ...PHOTO[k]! };
}
/** Walking on the spot, for someone coming into the room. */
export function walk(t: number, yaw = 0): Pose {
  const g = t * 7.4;
  const [a, b] = [Math.sin(g), Math.cos(g)];
  return { ...REST, yaw, lx: -13, rx: 13, lz: a * 46, rz: -a * 46, ly: -Math.max(0, b) * 26, ry: -Math.max(0, -b) * 26, y: Math.abs(a) * 7, twist: a * 7, look: 0, hip: b * 2, la: 11, ra: 11, lf: 11 - a * 5, rf: 11 + a * 5 };
}
/** A polite bow. `u` runs from 0 to 1. */
export function bow(u: number, i = 0): Pose {
  const k = Math.sin(Math.min(1, u) * Math.PI) ** 0.7;
  const p = idle(0, 2);
  return { ...p, bow: 48 * k, tip: 6 * k, nod: 0, look: 0, x: 0, hip: 0, lx: -16, rx: 16, rz: 0, y: i * 0 };
}
/** Hello, with a wave. */
export function hello(t: number, i = 0): Pose {
  const p = idle(t, 0);
  return { ...p, ra: 62, rf: 166 + Math.sin(t * 9) * 14, nod: 4, grip: 0, la: 14 + (i % 3) };
}
export const FORMS = ["Rows", "Arrowhead", "Diamond", "Circle", "Two lines", "Zigzag"];
/** Slots for a formation, front and centre first. x is across, z is how far back. */
export function slots(form: number, n: number, t = 0): [number, number][] {
  const out: [number, number][] = [];
  const side = (i: number) => (i % 2 ? -1 : 1) * Math.ceil(i / 2);
  if (form === 1) for (let i = 0; i < n; i++) out.push([side(i) * (n > 7 ? 92 : 118), Math.ceil(i / 2) * (n > 7 ? 46 : 62)]);
  else if (form === 2 || form === 3) {
    const r = n < 3 ? 80 : 74 + n * 21;
    const turn = form === 3 ? t * 0.35 : 0;
    for (let i = 0; i < n; i++) {
      const a = (side(i) / n) * Math.PI * 2 + turn;
      const pull = form === 2 ? 1 / (Math.abs(Math.sin(a)) + Math.abs(Math.cos(a))) : 0.86;
      out.push([Math.sin(a) * r * pull * 1.1, (1 - Math.cos(a)) * r * pull * 0.42]);
    }
  } else if (form === 4) for (let i = 0; i < n; i++) out.push([(i % 2 ? -1 : 1) * (72 + (i >> 1) * 62), (i >> 1) * 58]);
  else if (form === 5) for (let i = 0; i < n; i++) out.push([side(i) * (n > 7 ? 80 : 112), i % 2 ? 78 : i % 4 ? 30 : 0]);
  else {
    const rows = n <= 4 ? 1 : n <= 8 ? 2 : 3;
    const front = Math.ceil(n / rows);
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / front);
      const len = Math.min(front, n - row * front);
      const k = i - row * front;
      const s = len % 2 ? side(k) : (k % 2 ? -1 : 1) * (Math.floor(k / 2) + 0.5);
      out.push([(s + (row % 2 && len % 2 === front % 2 ? 0.5 : 0)) * 136, row * 92]);
    }
  }
  const mid = form === 3 ? 0 : (Math.max(...out.map((p) => p[0])) + Math.min(...out.map((p) => p[0]))) / 2;
  const deep = n > 4 ? 1.6 : 1.1;
  return out.map(([x, z]) => [(x - mid) * 1.22, z * deep]);
}

/** Someone's own try at a routine: two moves and a part nobody else has, danced as well as they can. */
export function attempt(moves: number[], b: number, skill: number, id: number, t: number): { pose: Pose; step: number; oops: boolean } {
  const list = [MOVES[moves[0]!]!, SOLOS[id % SOLOS.length]!, MOVES[moves[1 % moves.length]!]!, MOVES[moves[2] ?? (moves[0]! + 5) % MOVES.length]!];
  const go = (v: number) => {
    const p = steps((i) => count(list[Math.floor(Math.max(0, i) / 8) % list.length]!, Math.max(0, i) % 8, id % 2 > 0), v);
    // Beginners dance smaller and less sure of themselves
    return blend({ ...idle(t, 0), arms: p.arms }, p, Math.min(1, 0.62 + skill * 0.55));
  };
  const block = Math.floor(Math.max(0, b) / 8);
  const kind = b < 0 ? 0 : slip(id, block, skill);
  return trip(kind, go, b, b - block * 8, t, id);
}
const mixed = (id: number, k: number) => (Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(k + 7, 0x5bd1e995)) >>> 5;
/** The dance someone prepared at home: three moves with a part of their own in between. Always the same for the same person. */
export function routine(id: number): number[] {
  const list = MOVES.map((_, i) => i);
  return [0, 1, 2].map((k) => list.splice(mixed(id, k) % list.length, 1)[0]!);
}
/** What they are dancing right now, to show while you watch. */
export const naming = (id: number, b: number): string => {
  const r = routine(id);
  return [MOVES[r[0]!]!.name, "a part they made up", MOVES[r[1]!]!.name, MOVES[r[2]!]!.name][Math.floor(Math.max(0, b) / 8) % 4]!;
};
/** Someone singing on their own: a slow sway, with hands that follow the words. Shy people move less. */
export function singing(id: number, b: number, charm: number, t: number): Pose {
  const g = Math.sin((b * Math.PI) / 2);
  const base: Pose = { ...idle(t, 0), x: g * 7, hip: g * 3, lean: g * 2, look: g * 6, nod: g * 3, yaw: 0 };
  const own = steps((i) => count(SINGS[id % SINGS.length]!, i, id % 4 > 1), Math.max(0, b) / 2);
  return blend({ ...base, arms: own.arms }, own, Math.min(0.95, 0.35 + charm * 0.8));
}
