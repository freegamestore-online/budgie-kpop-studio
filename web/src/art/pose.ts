import { type Pose, REST } from "./body.ts";

type Key = Partial<Pose>;
export type Feel = "cute" | "power" | "cool" | "elegant";
/** A move is four key poses, one to a beat. Every second time round it is danced in mirror image. */
export type Move = { name: string; feel: Feel; keys: [Key, Key, Key, Key]; spin?: boolean };

const wide = { lx: -46, rx: 46 };
export const MOVES: Move[] = [
  { name: "Heart arms", feel: "cute", keys: [{ la: 138, lf: 214, ra: 138, rf: 214, front: 0, nod: 5, x: 8 }, { la: 138, lf: 214, ra: 138, rf: 214, nod: -5, x: -8 }, { la: 60, lf: 128, ra: 60, rf: 128, y: 10, ...wide }, { la: 138, lf: 214, ra: 138, rf: 214, nod: 4 }] },
  { name: "Point up", feel: "power", keys: [{ la: 24, lf: 88, ra: 152, rf: 160, x: 10, lean: 4, ...wide }, { la: 20, lf: 70, ra: 60, rf: 84, y: 12, ...wide }, { la: 24, lf: 88, ra: 150, rf: 166, x: 12, lean: 5, nod: 6, ...wide }, { la: 10, lf: 30, ra: 20, rf: 10 }] },
  { name: "Wave through", feel: "elegant", keys: [{ la: 92, lf: 108, ra: 70, rf: 52, x: -14, lean: -5 }, { la: 78, lf: 60, ra: 100, rf: 118, x: 14, lean: 5 }, { la: 96, lf: 116, ra: 66, rf: 44, x: -14, lean: -6, nod: -5 }, { la: 40, lf: 20, ra: 40, rf: 20 }] },
  { name: "Cheek pop", feel: "cute", keys: [{ la: 40, lf: 176, ra: 14, rf: 10, nod: 8, x: 10, front: 1 }, { la: 14, lf: 10, ra: 40, rf: 176, nod: -8, x: -10, front: 1 }, { la: 40, lf: 174, ra: 40, rf: 174, y: 10, front: 1 }, { la: 40, lf: 174, ra: 40, rf: 174, nod: 6, front: 1 }] },
  { name: "Full turn", feel: "elegant", spin: true, keys: [{ la: 70, lf: 80, ra: 70, rf: 80 }, { la: 30, lf: 118, ra: 30, rf: 118 }, { la: 30, lf: 118, ra: 30, rf: 118 }, { la: 128, lf: 140, ra: 30, rf: 12, ...wide }] },
  { name: "Power stomp", feel: "power", keys: [{ la: 44, lf: 150, ra: 44, rf: 150, y: 26, lx: -58, rx: 58 }, { la: 80, lf: 60, ra: 80, rf: 60, lx: -40, rx: 40, ly: -34 }, { la: 44, lf: 150, ra: 44, rf: 150, y: 28, lx: -58, rx: 58, nod: 5 }, { la: 80, lf: 60, ra: 80, rf: 60, lx: -40, rx: 40, ry: -34 }] },
  { name: "Shoulder groove", feel: "cool", keys: [{ la: 16, lf: 40, ra: 26, rf: 60, lean: -5, x: -10, y: 6, ...wide }, { la: 26, lf: 60, ra: 16, rf: 40, lean: 5, x: 10, y: 6, ...wide }, { la: 16, lf: 40, ra: 26, rf: 60, lean: -5, x: -10, y: 9, ...wide }, { la: 26, lf: 60, ra: 16, rf: 40, lean: 6, x: 12, nod: 6, ...wide }] },
  { name: "Side slide", feel: "cool", keys: [{ la: 60, lf: 96, ra: 22, rf: -20, x: -24, lx: -70, rx: 24, lean: 5 }, { la: 22, lf: 10, ra: 22, rf: 10, x: 0 }, { ra: 60, rf: 96, la: 22, lf: -20, x: 24, rx: 70, lx: -24, lean: -5 }, { la: 22, lf: 10, ra: 22, rf: 10 }] },
  { name: "Crossed arms", feel: "power", keys: [{ la: 26, lf: -78, ra: 26, rf: -78, lean: -2, ...wide }, { la: 26, lf: -78, ra: 26, rf: -78, nod: 8, ...wide }, { la: 96, lf: 96, ra: 96, rf: 96, y: 14, ...wide }, { la: 26, lf: -78, ra: 26, rf: -78, ...wide }] },
  { name: "Peace and wink", feel: "cute", keys: [{ la: 34, lf: 168, ra: 48, rf: -42, nod: 7, x: 6, front: 1 }, { la: 34, lf: 160, ra: 48, rf: -42, nod: -5, y: 8, front: 1 }, { ra: 34, rf: 168, la: 48, lf: -42, nod: -7, x: -6, front: 1 }, { ra: 34, rf: 160, la: 48, lf: -42, nod: 5, y: 8, front: 1 }] },
  { name: "Star jump", feel: "power", keys: [{ y: 24, la: 20, lf: 30, ra: 20, rf: 30, ...wide }, { y: -54, la: 124, lf: 130, ra: 124, rf: 130, lx: -74, rx: 74, ly: -54, ry: -54 }, { y: 22, la: 60, lf: 100, ra: 60, rf: 100, ...wide }, { la: 124, lf: 130, ra: 124, rf: 130, ...wide }] },
  { name: "Hand sweep", feel: "elegant", keys: [{ la: 118, lf: 134, ra: 14, rf: 40, lean: 6, x: -12 }, { la: 70, lf: 40, ra: 30, rf: 80, lean: 0 }, { la: 14, lf: 40, ra: 118, rf: 134, lean: -6, x: 12 }, { la: 30, lf: 80, ra: 70, rf: 40, y: 8 }] },
  { name: "Body wave", feel: "cool", keys: [{ y: 16, lean: -4, la: 20, lf: 44, ra: 20, rf: 44, nod: -6, ...wide }, { y: 2, lean: 4, la: 26, lf: 34, ra: 26, rf: 34, nod: 5, ...wide }, { y: 18, lean: 4, la: 30, lf: 60, ra: 30, rf: 60, nod: 7, ...wide }, { y: 0, lean: -3, la: 18, lf: 24, ra: 18, rf: 24, nod: -4, ...wide }] },
  { name: "High kick step", feel: "power", keys: [{ la: 70, lf: 110, ra: 70, rf: 110, x: -8 }, { la: 100, lf: 100, ra: 40, rf: 20, x: -12, rx: 84, ry: -64, lean: -7 }, { la: 70, lf: 110, ra: 70, rf: 110, x: 8 }, { ra: 100, rf: 100, la: 40, lf: 20, x: 12, lx: -84, ly: -64, lean: 7 }] },
];

function swap(q: Pose): Pose {
  return { ...q, x: -q.x, lean: -q.lean, nod: -q.nod, la: q.ra, lf: q.rf, ra: q.la, rf: q.lf, lx: -q.rx, ly: q.ry, rx: -q.lx, ry: q.ly };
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
  const u = Math.min(1, (b - i) / 0.42);
  const e = 1 - (1 - u) ** 3;
  const from = at(i - 1);
  const to = at(i);
  const out = { ...REST };
  for (const k of KEYS) out[k] = from[k] + (to[k] - from[k]) * e;
  out.front = to.front;
  out.y += Math.sin((b - i) * Math.PI) * 3.5;
  if (move.spin) {
    const s = b % 4;
    out.turn = s < 1 ? 0 : s < 3 ? ((s - 1) / 2) * Math.PI * 2 : 0;
  }
  return out;
}
/** Standing still, but alive. */
export function idle(t: number, i = 0): Pose {
  const s = Math.sin(t * 1.4 + i * 1.7);
  const stance = [{}, { ra: 46, rf: -44 }, { la: 26, lf: 14, ra: 16, rf: 26 }, { la: 46, lf: -44 }][i % 4]!;
  const q = { ...REST, ...stance, x: Math.sin(t * 0.7 + i) * 2.5, y: s * 1.2, nod: Math.sin(t * 0.9 + i * 2) * 2 };
  return { ...q, la: q.la + s, ra: q.ra - s };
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
  return out.map(([x, z]) => [x - mid, z * deep]);
}
