import { type Pose, REST } from "./look.ts";

type Key = Partial<Pose>;
export type Feel = "cute" | "power" | "cool" | "elegant";
/** A move is four key poses, one to a beat. Every second time round it is danced in mirror image. */
export type Move = { name: string; feel: Feel; keys: [Key, Key, Key, Key]; spin?: boolean };

const wide = { lx: -36, rx: 36 };
export const MOVES: Move[] = [
  { name: "Halo", feel: "cute", keys: [{ la: 150, lf: 212, ra: 150, rf: 212, front: 0, nod: 5, x: 8 }, { la: 150, lf: 212, ra: 150, rf: 212, nod: -5, x: -8 }, { la: 60, lf: 128, ra: 60, rf: 128, y: 10, ...wide }, { la: 150, lf: 212, ra: 150, rf: 212, nod: 4 }] },
  { name: "Northstar", feel: "power", keys: [{ la: 24, lf: 88, ra: 152, rf: 160, x: 10, lean: 4, ...wide }, { la: 20, lf: 70, ra: 60, rf: 84, y: 12, ...wide }, { la: 24, lf: 88, ra: 150, rf: 166, x: 12, lean: 5, nod: 6, ...wide }, { la: 10, lf: 30, ra: 20, rf: 10 }] },
  { name: "Undertow", feel: "elegant", keys: [{ la: 92, lf: 108, ra: 70, rf: 52, x: -14, lean: -5 }, { la: 78, lf: 60, ra: 100, rf: 118, x: 14, lean: 5 }, { la: 96, lf: 116, ra: 66, rf: 44, x: -14, lean: -6, nod: -5 }, { la: 40, lf: 20, ra: 40, rf: 20 }] },
  { name: "Dimple", feel: "cute", keys: [{ la: 40, lf: 176, ra: 14, rf: 10, nod: 8, x: 10, front: 1 }, { la: 14, lf: 10, ra: 40, rf: 176, nod: -8, x: -10, front: 1 }, { la: 40, lf: 174, ra: 40, rf: 174, y: 10, front: 1 }, { la: 40, lf: 174, ra: 40, rf: 174, nod: 6, front: 1 }] },
  { name: "Orbit", feel: "elegant", spin: true, keys: [{ la: 70, lf: 80, ra: 70, rf: 80 }, { la: 30, lf: 118, ra: 30, rf: 118 }, { la: 30, lf: 118, ra: 30, rf: 118 }, { la: 128, lf: 140, ra: 30, rf: 12, ...wide }] },
  { name: "Quake", feel: "power", keys: [{ la: 44, lf: 150, ra: 44, rf: 150, y: 26, lx: -40, rx: 40 }, { la: 80, lf: 60, ra: 80, rf: 60, lx: -30, rx: 30, ly: -34 }, { la: 44, lf: 150, ra: 44, rf: 150, y: 28, lx: -40, rx: 40, nod: 5 }, { la: 80, lf: 60, ra: 80, rf: 60, lx: -30, rx: 30, ry: -34 }] },
  { name: "Ricochet", feel: "cool", keys: [{ la: 16, lf: 40, ra: 26, rf: 60, lean: -5, x: -10, y: 6, ...wide }, { la: 26, lf: 60, ra: 16, rf: 40, lean: 5, x: 10, y: 6, ...wide }, { la: 16, lf: 40, ra: 26, rf: 60, lean: -5, x: -10, y: 9, ...wide }, { la: 26, lf: 60, ra: 16, rf: 40, lean: 6, x: 12, nod: 6, ...wide }] },
  { name: "Glide", feel: "cool", keys: [{ la: 60, lf: 96, ra: 22, rf: -20, x: -24, lx: -52, rx: 24, lean: 5 }, { la: 22, lf: 10, ra: 22, rf: 10, x: 0 }, { ra: 60, rf: 96, la: 22, lf: -20, x: 24, rx: 52, lx: -24, lean: -5 }, { la: 22, lf: 10, ra: 22, rf: 10 }] },
  { name: "Lockstep", feel: "power", keys: [{ la: 26, lf: -78, ra: 26, rf: -78, lean: -2, ...wide }, { la: 26, lf: -78, ra: 26, rf: -78, nod: 8, ...wide }, { la: 96, lf: 96, ra: 96, rf: 96, y: 14, ...wide }, { la: 26, lf: -78, ra: 26, rf: -78, ...wide }] },
  { name: "Snapshot", feel: "cute", keys: [{ la: 34, lf: 168, lv: 1, ra: 48, rf: -42, nod: 7, x: 6, front: 1 }, { la: 34, lf: 160, lv: 1, ra: 48, rf: -42, nod: -5, y: 8, front: 1 }, { ra: 34, rf: 168, rv: 1, la: 48, lf: -42, nod: -7, x: -6, front: 1 }, { ra: 34, rf: 160, rv: 1, la: 48, lf: -42, nod: 5, y: 8, front: 1 }] },
  { name: "Liftoff", feel: "power", keys: [{ y: 24, la: 20, lf: 30, ra: 20, rf: 30, ...wide }, { y: -54, la: 124, lf: 130, ra: 124, rf: 130, lx: -48, rx: 48, ly: -54, ry: -54 }, { y: 22, la: 60, lf: 100, ra: 60, rf: 100, ...wide }, { la: 124, lf: 130, ra: 124, rf: 130, ...wide }] },
  { name: "Brushstroke", feel: "elegant", keys: [{ la: 118, lf: 134, ra: 14, rf: 40, lean: 6, x: -12 }, { la: 70, lf: 40, ra: 30, rf: 80, lean: 0 }, { la: 14, lf: 40, ra: 118, rf: 134, lean: -6, x: 12 }, { la: 30, lf: 80, ra: 70, rf: 40, y: 8 }] },
  { name: "Ripple", feel: "cool", keys: [{ la: 92, lf: 70, ra: 30, rf: 60, x: -10, nod: -5, ...wide }, { la: 78, lf: 104, ra: 60, rf: 84, y: 6, ...wide }, { la: 60, lf: 84, ra: 78, rf: 104, y: 6, nod: 5, ...wide }, { la: 30, lf: 60, ra: 92, rf: 70, x: 10, nod: 5, ...wide }] },
  { name: "Kickback", feel: "power", keys: [{ la: 70, lf: 110, ra: 70, rf: 110, x: -8 }, { la: 100, lf: 100, ra: 40, rf: 20, x: -12, rx: 66, ry: -56, lean: -7 }, { la: 70, lf: 110, ra: 70, rf: 110, x: 8 }, { ra: 100, rf: 100, la: 40, lf: 20, x: 12, lx: -66, ly: -56, lean: 7 }] },
];

function swap(q: Pose): Pose {
  return { ...q, x: -q.x, lean: -q.lean, nod: -q.nod, la: q.ra, lf: q.rf, ra: q.la, rf: q.lf, lx: -q.rx, ly: q.ry, rx: -q.lx, ry: q.ly, lv: q.rv, rv: q.lv, lq: q.rq, rq: q.lq };
}
const KEYS = Object.keys(REST) as (keyof Pose)[];
/** Where a dancer is on a given beat. They hit each pose sharply, then breathe until the next. */
export function dance(move: Move, beat: number): Pose {
  const b = Math.max(0, beat);
  const at = (i: number) => {
    const q = { ...REST, ...move.keys[((i % 4) + 4) % 4]! };
    return Math.floor(i / 4) % 2 ? swap(q) : q;
  };
  const i = Math.floor(b);
  // Each move is held for a moment, then flows on and lands on the next beat
  const u = Math.max(0, Math.min(1, (b - i - 0.3) / 0.7));
  const e = u * u * (3 - 2 * u);
  const from = at(i);
  const to = at(i + 1);
  const out = { ...REST };
  for (const k of KEYS) out[k] = from[k] + (to[k] - from[k]) * e;
  out.front = from.front + (to.front - from.front) * e;
  // Hips, chest and feet keep the beat under every move
  const g = Math.cos(b * Math.PI);
  out.y += 5 + Math.sin((b - i) * Math.PI) * 9;
  out.hip += g * 4.5;
  out.x += g * 5;
  out.twist += g * 7;
  out.look += g * 4;
  out.lz += 6 + g * 11;
  out.rz += 6 - g * 11;
  if (!to.ly && !to.ry && !from.ly && !from.ry) out[i % 2 ? "ly" : "ry"] -= Math.max(0, Math.sin((b - i) * Math.PI)) * 9;
  if (move.spin) {
    const s = b % 4;
    out.turn = s < 1 ? 0 : s < 3 ? ((s - 1) / 2) * Math.PI * 2 : 0;
  }
  return out;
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

/** Someone's own try at a move. Beginners come in late, move small and now and then lose their place. */
export function attempt(moves: number[], b: number, skill: number, id: number, t: number): Pose {
  const rest = idle(t, 0);
  const miss = Math.max(0, 1 - skill / 0.5);
  const luck = (Math.imul(id * 31 + Math.floor(b / 2) * 17 + 5, 2654435761) >>> 24) / 256;
  const lost = luck < miss * 0.55;
  const at = Math.max(0, b - miss * 0.7 - (1 - skill) * 0.12 - (lost ? 1.5 : 0));
  const p = dance(MOVES[moves[Math.floor(at / 8) % moves.length]!]!, at);
  const k = Math.min(1, 0.5 + skill * 0.65) * (lost ? 0.55 : 1);
  const q = { ...p };
  for (const n of ["la", "lf", "ra", "rf", "lx", "ly", "rx", "ry", "x", "y", "lean", "nod", "lz", "rz", "hip", "twist", "look"] as const) q[n] = rest[n] + (p[n] - rest[n]) * k;
  q.lean += Math.sin(b * 2.3 + id) * miss * 3.5;
  return q;
}
