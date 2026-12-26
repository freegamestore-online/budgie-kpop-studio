// The choreography: eight counts to a move, written down the way dancers call them out, and the timing that brings it to life.
import { type Pose, REST } from "./look.ts";

export type Feel = "cute" | "power" | "cool" | "elegant";
/** Where hands go: out to the side, up, forward (in arm lengths from the shoulder), and how high the elbow is held. */
const HANDS: Record<string, [number, number, number, number]> = {
  dn: [0.2, -0.94, 0.1, 0.25], rl: [0.24, -0.7, 0.42, 0.3], hip: [0.06, -0.7, 0.12, 1], hrt: [-0.4, -0.1, 0.46, 0.55], chin: [-0.13, 0.02, 0.4, 0], chk: [0.0, 0.14, 0.24, 0.12],
  brow: [0.16, 0.52, 0.3, 1.1], ear: [0.14, 0.4, 0.04, 1.1], halo: [-0.16, 0.9, 0.14, 1.2], up: [0.06, 0.99, 0.08, 0.9], vup: [0.58, 0.8, 0.1, 0.9], out: [0.98, 0.06, 0.12, 0.8], lo: [0.74, -0.62, 0.14, 0.5],
  fw: [0.04, 0.02, 0.97, 0.4], fwu: [-0.02, 0.36, 0.9, 0.4], fwl: [0.12, -0.42, 0.86, 0.4], x: [-0.66, 0.02, 0.6, 0.75], xlo: [-0.45, -0.68, 0.48, 0.5], xhi: [-0.55, 0.62, 0.45, 0.95], flex: [0.46, 0.42, 0.16, 1.05],
  box: [0.14, -0.04, 0.56, 0.3], fist: [0.04, -0.14, 0.48, 0.65], wst: [-0.2, -0.56, 0.44, 0.9], bk: [0.24, -0.72, -0.4, 0.6], shl: [-0.6, 0, 0.4, 1], sd: [0.6, -0.06, 0.4, 1], win: [0.5, -0.5, -0.1, 1.3],
};
/** Where feet go. l and r are the viewer's left and right. */
const FEET: Record<string, Partial<Pose>> = {
  o: { lx: -20, rx: 20 }, w: { lx: -52, rx: 52, y: 8 }, W: { lx: -88, rx: 88, y: 42 }, d: { lx: -58, rx: 58, y: 62 },
  sl: { lx: -72, rx: 56, x: -40, y: 28, rz: 6 }, sr: { lx: -56, rx: 72, x: 40, y: 28, lz: 6 },
  tl: { lx: -2, rx: 22, x: 12, ly: -9, lz: 14 }, tr: { lx: -22, rx: 2, x: -12, ry: -9, rz: 14 },
  kl: { lx: -56, rx: 18, x: 16, ly: -62, lz: 78, y: 10 }, kr: { lx: -18, rx: 56, x: -16, ry: -62, rz: 78, y: 10 },
  ul: { lx: -26, rx: 16, x: 12, ly: -78, lz: 26 }, ur: { lx: -16, rx: 26, x: -12, ry: -78, rz: 26 },
  cl: { lx: 40, rx: 10, x: 16, lz: 36, y: 16 }, cr: { lx: -10, rx: -40, x: -16, rz: 36, y: 16 },
  bl: { lx: -24, rx: 24, lz: -74, rz: 26, y: 26, x: 8 }, br: { lx: -24, rx: 24, rz: -74, lz: 26, y: 26, x: -8 },
  fl: { lx: -24, rx: 24, lz: 74, rz: -26, y: 28, x: -8 }, fr: { lx: -24, rx: 24, rz: 74, lz: -26, y: 28, x: 8 },
  j: { lx: -40, rx: 40, y: -48, ly: -48, ry: -48 },
};
/** One letter for each way of leaning, turning and looking. */
const BODY: Record<string, keyof Pose> = { n: "nod", l: "lean", t: "twist", b: "bow", a: "yaw", k: "look", i: "tip", h: "hip", y: "y", g: "grip" };
/** "left hand, right hand, feet, then anything else": `n8` nods, `t-20` turns the chest, `v` makes a peace sign. */
function count(text: string): Pose {
  const [l, r, f, ...rest] = text.trim().split(/\s+/);
  const q: Pose = { ...REST, ...FEET[f!], arms: 1 };
  [q.lo, q.lu, q.lt, q.le] = HANDS[l!.replace(/[*+]/, "")]!;
  [q.ro, q.ru, q.rt, q.re] = HANDS[r!.replace(/[*+]/, "")]!;
  if (l!.endsWith("*")) q.lv = 1;
  if (r!.endsWith("*")) q.rv = 1;
  if (l!.endsWith("+")) q.lq = 1;
  if (r!.endsWith("+")) q.rq = 1;
  for (const v of rest) q[BODY[v[0]!]!] += Number(v.slice(1)) * ("ltk".includes(v[0]!) ? 1.4 : 1);
  return q;
}
const phrase = (text: string) => text.split("/").map(count);
export type Move = { name: string; feel: Feel; keys: Pose[] };
const M = (name: string, feel: Feel, text: string): Move => ({ name, feel, keys: phrase(text) });
/** Each move is eight counts. Every second time round it is danced in mirror image. */
export const MOVES: Move[] = [
  M("Halo", "cute", "halo halo sl n7 l-6 / halo halo sr n-7 l6 / chin chin d i-5 b6 / chin chin o n8 i-6 / out up tl t-16 k-10 / up out tr t16 k10 / shl shl w b8 i5 / hip vup* sr n8 l6"),
  M("Northstar", "power", "hip vup sr l9 k14 g.5 / fist xlo d t-20 b10 g.7 / hip vup sr l9 k14 g.5 / fist fist o i6 g.7 / vup xlo sl t18 l-9 g.5 / win win W b8 g.7 / up up j i-10 g.7 / lo lo W i4 g.7"),
  M("Undertow", "elegant", "out hrt sl l-8 k-14 / lo xhi cl t16 / hrt out sr l8 k14 / xhi lo cr t-16 / vup vup o i-14 b-8 / out out bl b4 / x x fl b16 i10 / rl fwu o n5"),
  M("Dimple", "cute", "chk dn tl n10 k-8 / dn chk tr n-10 k8 / chk chk d i-4 / chk+ chk+ o n9 / hip fw sr t-14 / fw hip sl t14 / chin chin ul n-7 / vup vup w i-8"),
  M("Orbit", "elegant", "out out w i-6 / shl shl cr a40 / shl shl o a180 / hrt hrt o a320 / up lo sr l10 a360 i-8 / x lo fr b14 a360 t-14 / lo out bl a360 t18 / hrt rl o a360 n6"),
  M("Quake", "power", "flex flex d g.8 / fist fist ul b8 g.8 / flex flex d g.8 / fist fist ur b8 g.8 / fw win W t26 g.8 / win fw W t-26 g.8 / x x d b18 i12 g.8 / vup vup j i-8 g.8"),
  M("Ricochet", "cool", "sd win sl t16 l-7 g.5 / win sd sr t-16 l7 g.5 / sd win kl t16 g.5 / dn hip cr n7 / x out sr t-22 k16 / out x sl t22 k-16 / fist fist d b12 i8 g.6 / hip brow sr n-6 l5"),
  M("Glide", "cool", "rl bk bl a24 l5 / bk rl br a-24 l-5 / rl bk bl a24 l5 / dn dn d b14 i8 / brow hip sl k-18 l-6 / out hip sl k-18 t12 / x hip cr t-18 / hip dn sr l6 n5"),
  M("Lockstep", "power", "shl shl w i4 g.6 / shl shl w n10 g.6 / out out W g.8 / flex flex w g.8 / up fist kr g.8 / fist up kl g.8 / box box d b6 g.8 / shl shl o i-5 g.6"),
  M("Snapshot", "cute", "chk* hip sl n9 / brow* hip o n-6 k10 / hip chk* sr n-9 / hip brow* o n6 k-10 / box box d n7 / box box w n-7 k12 / fw hrt fl b8 / chk* chk* ur n8 i-4"),
  M("Liftoff", "power", "wst wst d b18 i8 g.6 / up up j i-10 g.6 / fist fist d g.7 / vup hip sl k-14 g.5 / bk bk fl b16 i-6 g.6 / bk bk fr b10 i-6 g.6 / x x d b14 g.7 / up lo sr l10 i-6 g.6"),
  M("Brushstroke", "elegant", "xhi lo sl l-9 k-16 / up lo o l-4 i-8 / out rl sr l6 / xlo hrt cl b12 / lo xhi sr l9 k16 / lo up o l4 i-8 / hrt hrt d b10 i8 / fwu rl fl i-4"),
  M("Ripple", "cool", "out sd sl l-6 k-12 / flex out w / sd out sr l6 k12 / dn dn o b10 i8 / wst up cl k12 i-6 / x up sr l8 / fist win d t18 g.5 / rl hip tl a-14 n6"),
  M("Kickback", "power", "fist fist w y10 g.8 / out win kl l7 g.8 / fist fist w y10 g.8 / win out kr l-7 g.8 / xhi hip sl t18 g.6 / lo hip W t-16 g.6 / fist fist ur b6 g.8 / vup lo W l-10 k-14 g.6"),
];
/** What the singer does alone in the light: eight counts that speak to the crowd. */
export const SOLOS: Move[] = [
  M("", "elegant", "hrt rl tl n6 b4 / hrt fwu fr i-4 / hrt out sr k14 l5 / dn hrt o n-6 b6 / dn up sr i-12 l6 / hip chk o n-5 / fwu fwu fl b6 / hrt hrt o n6 i4"),
  M("", "cool", "fw hip sl k-14 t10 / fw hip o t0 / hip fw o t0 / hip fw sr k14 t-10 / rl rl d b10 / shl shl o a180 / shl shl o a360 / hip vup sr a360 n-6 l6"),
  M("", "power", "fist fist fl b10 g.7 / win fw W t-22 g.6 / fw win W t22 g.6 / up hip o i-10 g.8 / flex flex d g.8 / x x w b14 g.7 / vup vup W i-8 g.4 / hip chk* sr n6"),
  M("", "elegant", "xhi lo sl l-7 k-10 / out out o i-8 / hrt hrt cr a60 / hrt hrt o a240 / up lo sr a360 l8 i-10 / rl fwu fr a360 b8 / rl fw fr a360 b12 / dn hrt o a360 n5"),
  M("", "cute", "hip ear sr n10 a14 / ear hip sl n-10 a-14 / hip vup o n5 / hip up o n-5 / chk+ chk+ d n8 / chk+ chk+ o n-8 / fw fw fl b8 i-4 / hip chk* ul n9"),
  M("", "cool", "hip dn sr a22 k-14 l5 / hip xhi o a10 / dn out sl k14 t-16 / brow hip sl k-14 / rl rl d b12 i8 / hip flex sr l6 g.5 / fw hip fl a-16 k8 / hip hrt o n7"),
];
/** What someone does with their hands while they sing a song of their own: eight slow counts, a different habit for everyone. */
export const SINGS: Move[] = [
  M("", "elegant", "dn hrt o n-4 k6 / rl hrt o l3 n4 / rl fwl o k10 n5 / dn hrt o l-3 n-5 / dn rl o k-8 / hrt hrt o n-6 b4 / fwl fwl o n6 i-4 / dn rl o"),
  M("", "elegant", "dn rl sl k-10 / rl fwl o n5 / dn hrt sr k10 n-4 / hrt rl o l-3 / lo dn o n6 i-4 / rl hrt sl n-5 / dn dn o k8 / fwl rl o n4"),
  M("", "elegant", "hrt hrt o n-6 b3 / rl rl o n3 / lo lo o n7 i-5 / rl hrt o k-8 / hrt rl o k8 / fwl fwl o n4 / hrt hrt o n-7 b5 / dn dn o n3"),
  M("", "cute", "dn chin o k8 n5 / rl hrt sl n-5 / fwl rl o k-8 / dn hrt sr n5 / hrt dn sl n-5 / rl fwl o k10 / hrt hrt o n6 / dn dn o n-3"),
  M("", "cool", "dn rl o t8 / hip fwl o k10 n5 / dn hrt sl n-6 / rl dn sr t-8 / hip rl o n6 / fwl dn o k-10 / dn hrt o n-6 b4 / dn rl o i-4"),
  M("", "elegant", "dn dn o n-6 b3 / dn hrt o n-3 / dn fwl o k8 / hrt fwl o n5 / rl rl o n7 i-4 / hrt hrt o n-6 b4 / fwl rl o k-8 / dn hrt o"),
];
export function swap(q: Pose): Pose {
  return { ...q, x: -q.x, lean: -q.lean, nod: -q.nod, twist: -q.twist, yaw: -q.yaw, look: -q.look, hip: -q.hip, la: q.ra, lf: q.rf, ra: q.la, rf: q.lf, lx: -q.rx, ly: q.ry, lz: q.rz, rx: -q.lx, ry: q.ly, rz: q.lz, lv: q.rv, rv: q.lv, lq: q.rq, rq: q.lq, lo: q.ro, lu: q.ru, lt: q.rt, le: q.re, ro: q.lo, ru: q.lu, rt: q.lt, re: q.le };
}
/** The pose a move asks for on count i, mirrored every second time round. */
export function key(m: Move, i: number, flip = false): Pose {
  const n = m.keys.length;
  const k = ((i % n) + n) % n;
  return (Math.floor(i / n) % 2 !== 0) !== flip ? swap(m.keys[k]!) : m.keys[k]!;
}
const NUM = Object.keys(REST) as (keyof Pose)[];
/** A body moves from the middle outwards: hips and feet lead, then the chest, then the hands, and the head last. In counts. */
const LAG: Partial<Record<keyof Pose, number>> = { x: -0.05, y: -0.05, lean: 0.02, twist: 0.02, lu: 0.07, ru: 0.07, lo: 0.07, ro: 0.07, lt: 0.07, rt: 0.07, le: 0.03, re: 0.03, nod: 0.12, look: 0.05, tip: 0.1, lv: 0.05, rv: 0.05, grip: 0.1 };
/** How long each kind of move takes to get from one shape to the next, in counts. Short is sharp, long is flowing. */
export const SNAP: Record<Feel, number> = { power: 0.5, cute: 0.62, cool: 0.7, elegant: 1 };
const smooth = (u: number) => u * u * u * (u * (u * 6 - 15) + 10);
/** Move through a list of shapes, landing each one on its count and holding it for a moment. */
export function through(at: (i: number) => { q: Pose; feel: Feel }, b: number): Pose {
  const out = { ...REST };
  const seen = new Map<number, { q: Pose; feel: Feel }>();
  const get = (i: number) => { let v = seen.get(i); if (!v) seen.set(i, v = at(i)); return v; };
  for (const k of NUM) {
    const bk = b - (LAG[k] ?? 0);
    const i = Math.floor(bk);
    const f = bk - i;
    const [p, c, n, nn] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
    const snap = SNAP[n.feel];
    let [v0, v, v1, v2] = [p.q[k], c.q[k], n.q[k], nn.q[k]];
    if (k === "yaw") {
      // The short way round between two moves, and full turns inside one
      const near = (a: number, to: number) => (Math.abs(a - to) > 200 ? a + Math.round((to - a) / 360) * 360 : a);
      v1 = near(v1, v); v0 = near(v0, v); v2 = near(v2, v1);
    }
    // Sharp: hold, then go. Flowing: never quite stop.
    const hold = 1 - snap;
    const u = f <= hold ? 0 : (f - hold) / snap;
    const hit = v + (v1 - v) * (0.07 * smooth(Math.min(1, f / Math.max(0.2, hold))) * (1 - smooth(u)) + smooth(u)) + (f < 0.34 ? (v - v0) * 0.07 * Math.sin((f / 0.34) * Math.PI) : 0);
    const [m1, m2, u2, u3] = [(v1 - v0) * 0.4, (v2 - v) * 0.4, f * f, f * f * f];
    const flow = v * (2 * u3 - 3 * u2 + 1) + m1 * (u3 - 2 * u2 + f) + v1 * (3 * u2 - 2 * u3) + m2 * (u3 - u2);
    const w = Math.max(0, Math.min(1, (snap - 0.5) / 0.5)) * 0.85;
    out[k] = k === "yaw" ? hit : hit + (flow - hit) * w;
  }
  // Feet come off the floor when they step
  const i = Math.floor(b + 0.02), f = b + 0.02 - i;
  const [c, n] = [get(i), get(i + 1)];
  const snap = Math.min(0.8, SNAP[n.feel]);
  const lift = Math.sin(Math.max(0, Math.min(1, (f - 1 + snap) / snap)) * Math.PI);
  const turning = Math.min(1, Math.abs(n.q.yaw - c.q.yaw) / 90);
  out.ly -= lift * Math.min(24, Math.hypot(c.q.lx - n.q.lx, c.q.lz - n.q.lz) * 0.42 + turning * 14);
  out.ry -= Math.sin(Math.max(0, Math.min(1, (f - 1 + snap * 0.8) / (snap * 0.8))) * Math.PI) * Math.min(24, Math.hypot(c.q.rx - n.q.rx, c.q.rz - n.q.rz) * 0.42 + turning * 14);
  return out;
}
