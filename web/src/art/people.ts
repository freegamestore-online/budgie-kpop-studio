// Poses the skeleton and dresses each person from their look and outfit.
import type { Fit, Look, Mood, Pose } from "./look.ts";
import { SKINS } from "./look.ts";
import { type Body, Stage3, tone, type V3 } from "./gl.ts";
import { dark, light, luma, mix } from "./kit.ts";

export type Person = { id: number; look: Look; fit: Fit };
/** Feet at x and y in picture points, s points to a metre. */
export type Figure = { d: Person; x: number; y: number; s: number; pose: Pose; mood: Mood; still?: boolean; /** The poses follow a smooth path of their own. */ sure?: boolean };

// ---------- small maths ----------
type M3 = number[];
const mul = (a: M3, b: M3): M3 => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3]! * b[c]! + a[r * 3 + 1]! * b[3 + c]! + a[r * 3 + 2]! * b[6 + c]!; return o; };
const app = (m: M3, v: readonly number[]): V3 => [m[0]! * v[0]! + m[1]! * v[1]! + m[2]! * v[2]!, m[3]! * v[0]! + m[4]! * v[1]! + m[5]! * v[2]!, m[6]! * v[0]! + m[7]! * v[1]! + m[8]! * v[2]!];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => scale(a, 1 / (Math.hypot(...a) || 1));
function spin(axis: V3, a: number): M3 {
  const [x, y, z] = axis;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
}
const X = (a: number) => spin([1, 0, 0], a);
const Y = (a: number) => spin([0, 1, 0], a);
const Z = (a: number) => spin([0, 0, 1], a);
/** The shortest turn from one direction to another. */
function arc(a: V3, b: V3): M3 {
  const c = cross(a, b);
  const l = Math.hypot(...c);
  return l < 1e-6 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : spin(scale(c, 1 / l), Math.atan2(l, dot(a, b)));
}
/** Axes from a direction and a hint of which way is forward. */
function axes(d: V3, front: V3): M3 {
  const y = unit(d);
  const z = unit(sub(front, scale(y, dot(front, y))));
  const x = cross(y, z);
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}
const flip = (m: M3): M3 => [m[0]!, m[3]!, m[6]!, m[1]!, m[4]!, m[7]!, m[2]!, m[5]!, m[8]!];
const RAD = Math.PI / 180;

export type Skeleton = { m: Float32Array; head: M3; at: V3; chest: M3; chestAt: V3 };
/** Work out where every bone goes. Knees always point the way the feet do. */
export function solve(b: Body, p: Pose, lift = 0): Skeleton {
  const id = new Map(b.bones.map((n, i) => [n, i]));
  const J = (n: string) => b.joints[id.get(n)!]!;
  const R = new Map<string, M3>();
  const T = new Map<string, V3>();
  const put = (n: string, r: M3, t: V3) => { R.set(n, r); T.set(n, t); };
  const child = (n: string, of: string, turn?: M3) => put(n, turn ? mul(R.get(of)!, turn) : R.get(of)!, add(T.get(of)!, app(R.get(of)!, sub(J(n), J(of)))));
  const face = Y(p.turn + p.yaw * RAD);
  const leg = Math.abs(J("leftUpperLeg")[1] - J("leftFoot")[1]);
  const size = leg / 320;
  const hip = add(J("hips"), [p.x * size, lift - 0.006 - Math.max(-60, p.y) * size, 0]);
  const tilt = p.hip * RAD;
  put("hips", mul(mul(face, Z(tilt)), X(p.bow * RAD * 0.35)), app(face, hip));
  const lean = -p.lean * RAD - tilt;
  child("spine", "hips", mul(Z(lean * 0.4), X(p.bow * RAD * 0.25)));
  child("chest", "spine", mul(mul(Z(lean * 0.35), X(p.bow * RAD * 0.25)), Y(p.twist * RAD * 0.5)));
  child("upperChest", "chest", mul(mul(Z(lean * 0.25), X(p.bow * RAD * 0.15)), Y(p.twist * RAD * 0.5)));
  child("neck", "upperChest", mul(mul(X(p.tip * RAD * 0.4 - p.bow * RAD * 0.1), Y((p.look - p.twist) * RAD * 0.45)), Z(-p.nod * RAD * 0.4)));
  child("head", "neck", mul(mul(X(p.tip * RAD * 0.6), Y((p.look - p.twist) * RAD * 0.55)), Z(-p.nod * RAD * 0.6)));
  child("leftEye", "head");
  child("rightEye", "head");
  for (const side of ["left", "right"] as const) {
    const s = side === "left" ? 1 : -1;
    const [ux, uy, uz] = side === "left" ? [p.rx, p.ry, p.rz] : [p.lx, p.ly, p.lz];
    // Legs reach for where the foot should be
    const foot = J(`${side}Foot`);
    const up = Math.max(0, -uy) * size;
    const goal = app(face, [foot[0] + s * 0.012 + (ux - s * 24) * size, foot[1] + lift + up, foot[2] + uz * size]);
    const h = add(T.get("hips")!, app(R.get("hips")!, sub(J(`${side}UpperLeg`), J("hips"))));
    const [a, c] = [sub(J(`${side}LowerLeg`), J(`${side}UpperLeg`)), sub(foot, J(`${side}LowerLeg`))];
    const [la, lc] = [Math.hypot(...a), Math.hypot(...c)];
    let d = sub(goal, h);
    const far = Math.min(Math.hypot(...d), la + lc - 0.0006);
    d = unit(d);
    const ahead = app(face, unit([s * 0.03 + Math.max(0, Math.abs(ux) - 40) * s * 0.006, 0, 1]));
    const pole = unit(sub(ahead, scale(d, dot(ahead, d))));
    const cos = Math.max(-1, Math.min(1, (la * la + far * far - lc * lc) / (2 * la * far)));
    const knee = add(h, add(scale(d, la * cos), scale(pole, la * Math.sqrt(1 - cos * cos))));
    const end = add(h, scale(d, far));
    put(`${side}UpperLeg`, mul(axes(scale(sub(knee, h), -1), pole), flip(axes(scale(a, -1), [0, 0, 1]))), h);
    put(`${side}LowerLeg`, mul(axes(scale(sub(end, knee), -1), pole), flip(axes(scale(c, -1), [0, 0, 1]))), knee);
    put(`${side}Foot`, mul(mul(face, Y(s * 5 * RAD)), X(Math.min(0.75, up * 3 + Math.max(0, uz) * -0.004 + Math.max(0, -uz) * 0.011))), end);
    child(`${side}Toes`, `${side}Foot`, X(-Math.min(0.5, Math.max(0, -uz) * 0.009)));
    // Arms follow their angles; bent elbows come forward the way real ones do
    const [ua, fa] = side === "left" ? [p.ra, p.rf] : [p.la, p.lf];
    const bend = Math.min(180, Math.abs(fa - ua));
    const over = Math.max(0, ua - 80) / 70;
    const flat = (g: number, z: number): V3 => unit([Math.sin(g * RAD) * s * Math.sqrt(1 - z * z), -Math.cos(g * RAD) * Math.sqrt(1 - z * z), z]);
    // Hands on hips and crossed arms blend in and out, so an arm never snaps from one to the other
    const ramp = (v: number) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
    const crossed = ramp((-57 - fa) / 14) * (1 - p.arms);
    const low = ramp(-fa / 18) * (1 - p.arms);
    const f = Math.max(0, Math.min(1, p.front));
    const mix = (v: number, w: number, k: number) => v + (w - v) * k;
    const open = 0.05 + Math.min(0.42, (bend / 180) * 0.45) * (1 - over * 0.6);
    const zu = mix(mix(mix(open, -0.22, low), open + 0.12, f), 0.3, crossed);
    const zf = mix(mix(mix(0.12 + Math.sin(Math.min(90, bend) * RAD) * 0.42 * (1 - over * 0.55), 0.3, low), 0.62 - over * 0.3, f), 0.78, crossed);
    child(`${side}Shoulder`, "upperChest", Z(s * mix(Math.min(0.42, Math.max(0, ua - 70) * 0.0055), Math.max(0, (side === "left" ? p.ru : p.lu) + 0.1) * 0.34, p.arms)));
    const torso = R.get("upperChest")!;
    child(`${side}UpperArm`, `${side}Shoulder`);
    let upper = app(torso, flat(ua, zu));
    let fore = app(torso, flat(fa, zf));
    if (p.arms > 0.001) {
      // Dancing: the hand reaches for a place and the elbow follows
      const [ho, hu, ht, he] = side === "left" ? [p.ro, p.ru, p.rt, p.re] : [p.lo, p.lu, p.lt, p.le];
      const [l1, l2] = [Math.hypot(...sub(J(`${side}LowerArm`), J(`${side}UpperArm`))), Math.hypot(...sub(J(`${side}Hand`), J(`${side}LowerArm`)))];
      const g = scale([ho * s, hu, ht], l1 + l2);
      const len = Math.max(Math.abs(l1 - l2) + 0.02, Math.min((l1 + l2) * 0.985, Math.hypot(...g)));
      const dir = unit(g);
      const lift = he * Math.PI * 0.5;
      const want: V3 = [s * (Math.sin(lift) + 0.22), -Math.cos(lift), -0.3];
      const pole = unit(sub(want, scale(dir, dot(want, dir))));
      const c = Math.max(-1, Math.min(1, (l1 * l1 + len * len - l2 * l2) / (2 * l1 * len)));
      const elbow = add(scale(dir, l1 * c), scale(pole, l1 * Math.sqrt(1 - c * c)));
      const k = p.arms;
      upper = unit(add(scale(upper, 1 - k), scale(app(torso, unit(elbow)), k)));
      fore = unit(add(scale(fore, 1 - k), scale(app(torso, unit(sub(scale(dir, len), elbow))), k)));
    }
    const r0 = mul(arc(app(torso, [s, 0, 0]), upper), torso);
    put(`${side}UpperArm`, r0, T.get(`${side}UpperArm`)!);
    child(`${side}LowerArm`, `${side}UpperArm`);
    const r1 = mul(arc(app(r0, [s, 0, 0]), fore), r0);
    put(`${side}LowerArm`, r1, T.get(`${side}LowerArm`)!);
    const [v, q] = side === "left" ? [p.rv, p.rq] : [p.lv, p.lq];
    child(`${side}Hand`, `${side}LowerArm`, mul(X(v * 0.3 - q * 1.08), Z(-s * mix(0.1, -0.5, low * (1 - crossed)) * (1 - v) * (1 - q))));
    // Fingers rest in a loose curl that deepens towards the little one, and the thumb lies along the hand.
    // For a peace sign two fingers stand apart, and for half a heart they stay together and round over.
    FINGERS.forEach((f, n) => {
      const g = mix(mix(0.16 + n * 0.075 + p.grip * 1.05, n < 2 ? 0.05 : 1.5, v), 0.5, q);
      child(`${side}${f}Proximal`, `${side}Hand`, mul(Y(s * mix(mix((n - 1.2) * 0.02 * (1 - p.grip), n ? 0.13 : -0.15, n < 2 ? v : 0), 0, q)), Z(-s * mix(g * 0.8, 0.75, q))));
      child(`${side}${f}Intermediate`, `${side}${f}Proximal`, Z(-s * mix(g * 1.25, 0.62, q)));
      child(`${side}${f}Distal`, `${side}${f}Intermediate`, Z(-s * mix(g * 0.7, 0.42, q)));
    });
    child(`${side}ThumbProximal`, `${side}Hand`, mul(Y(s * mix(0.42, 0.62, v)), Z(-s * mix(0.38, 0.9, v))));
    child(`${side}ThumbIntermediate`, `${side}ThumbProximal`, Y(s * mix(0.14, 0.75, v)));
    child(`${side}ThumbDistal`, `${side}ThumbIntermediate`, Y(s * mix(0.14 + p.grip * 0.4, 0.6, v)));
  }
  const m = new Float32Array(b.bones.length * 12);
  b.bones.forEach((n, i) => {
    const [r, t] = [R.get(n)!, T.get(n)!];
    const o = sub(t, app(r, b.joints[i]!));
    for (let k = 0; k < 3; k++) m.set([r[k * 3]!, r[k * 3 + 1]!, r[k * 3 + 2]!, o[k]!], i * 12 + k * 4);
  });
  return { m, head: R.get("head")!, at: T.get("head")!, chest: R.get("upperChest")!, chestAt: add(T.get("upperChest")!, app(R.get("upperChest")!, sub(J("head"), J("upperChest")))) };
}

/** Where a hand is in the picture, to put something in it. */
export function grasp(s: Stage3, f: Figure, side: "l" | "r"): [number, number] {
  const b = s.body.get(f.d.look.man ? "boy" : "girl");
  if (!b) return [f.x, f.y];
  const n = b.bones.indexOf(side === "l" ? "rightMiddleProximal" : "leftMiddleProximal");
  const m = solve(b, f.pose).m;
  const j = b.joints[n]!;
  const at = (k: number) => m[n * 12 + k * 4]! * j[0] + m[n * 12 + k * 4 + 1]! * j[1] + m[n * 12 + k * 4 + 2]! * j[2] + m[n * 12 + k * 4 + 3]!;
  const px = f.s * f.d.look.tall * (f.d.look.man ? 0.985 : 1);
  return [f.x + at(0) * px, f.y - at(1) * px];
}

const FINGERS = ["Index", "Middle", "Ring", "Little"];

// ---------- hair ----------
type Lock = [source: string, runs: string[], wave?: [size: number, tight: number], from?: number, stretch?: number];
const ALL = ["fringe", "side", "cap", "long"];
const TIED = [...ALL, "tails"];
/** Each style puts a fringe, sides and back together, some with tails, braids or waves. */
const STYLES: Record<number, { scalp?: boolean; locks: Lock[]; tip: number }> = {
  0: { locks: [["shino", ALL]], tip: -0.3 },
  1: { locks: [["vic", ["fringe"]], ["shino", ["side", "cap", "long"]]], tip: -0.3 },
  2: { locks: [["shino", ALL, [0.012, 34], 0.02]], tip: -0.28 },
  3: { scalp: true, locks: [["twin", ALL], ["shino", ["long"]], ["tail", ["all"]]], tip: -0.3 },
  4: { scalp: true, locks: [["twin", TIED]], tip: -0.2 },
  5: { locks: [["twin", ["fringe"]], ["shino", ["side", "cap", "long"], [0.006, 24], -0.03]], tip: -0.3 },
  6: { locks: [["vic", ALL], ["shino", ["long"]]], tip: -0.3 },
  7: { scalp: true, locks: [["vivi", [...ALL, "buns"]], ["shino", ["long"]]], tip: -0.3 },
  15: { scalp: true, locks: [["twin", ALL], ["braid", ["all"]]], tip: -0.25 },
  8: { scalp: true, locks: [["fumi", ALL]], tip: 0.02 },
  9: { scalp: true, locks: [["hm", ALL]], tip: 0.02 },
  10: { scalp: true, locks: [["vita", ["fringe"], undefined, 0.07, 0.8], ["hm", ["side", "cap", "long"]]], tip: 0.02 },
  11: { scalp: true, locks: [["fumi", ALL, undefined, 0.05, 1.2]], tip: 0 },
  12: { scalp: true, locks: [["hm", ["side", "cap", "long"]], ["fumi", ["cap"]]], tip: 0.02 },
  13: { scalp: true, locks: [["fumi", ALL, [0.006, 80], 0.17]], tip: 0.02 },
  14: { scalp: true, locks: [["hm", ALL, undefined, 0.07, 0.62]], tip: 0.03 },
};

// ---------- pieces made in code ----------
type Raw = { pos: number[]; nor: number[]; idx: number[] };
const raw = (): Raw => ({ pos: [], nor: [], idx: [] });
/** A tube along a path. `r` gives its width and depth on the way. */
function tube(o: Raw, path: (u: number) => V3, r: (u: number) => [number, number], n = 24, k = 8, side: V3 = [1, 0, 0]) {
  const start = o.pos.length / 3;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const c = path(u);
    const d = unit(sub(path(Math.min(1, u + 0.01)), path(Math.max(0, u - 0.01))));
    const a = unit(sub(side, scale(d, dot(side, d))));
    const b = cross(d, a);
    const [w, h] = r(u);
    for (let j = 0; j < k; j++) {
      const g = (j / k) * Math.PI * 2;
      const [x, y] = [Math.cos(g), Math.sin(g)];
      o.pos.push(...add(c, add(scale(a, x * w), scale(b, y * h))));
      o.nor.push(...unit(add(scale(a, x / (w + 1e-4)), scale(b, y / (h + 1e-4)))));
    }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
    const [a, b, c, d] = [start + i * k + j, start + i * k + ((j + 1) % k), start + (i + 1) * k + j, start + (i + 1) * k + ((j + 1) % k)];
    o.idx.push(a, b, c, b, d, c);
  }
}
/** Spin a profile of [radius, height] round an upright axis, squashed front to back. */
function lathe(o: Raw, prof: [number, number][], at: V3, depth = 1, k = 32, turn?: M3) {
  const start = o.pos.length / 3;
  prof.forEach(([r, y], i) => {
    const [a, b] = [prof[Math.max(0, i - 1)]!, prof[Math.min(prof.length - 1, i + 1)]!];
    const [nr, ny] = [b[1] - a[1], -(b[0] - a[0])];
    for (let j = 0; j < k; j++) {
      const g = (j / k) * Math.PI * 2;
      const p: V3 = [Math.cos(g) * r, y, Math.sin(g) * r * depth];
      const n = unit([Math.cos(g) * -nr, -ny, Math.sin(g) * -nr]);
      o.pos.push(...add(at, turn ? app(turn, p) : p));
      o.nor.push(...(turn ? app(turn, n) : n));
    }
  });
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < k; j++) {
    const [a, b, c, d] = [start + i * k + j, start + i * k + ((j + 1) % k), start + (i + 1) * k + j, start + (i + 1) * k + ((j + 1) % k)];
    o.idx.push(a, b, c, b, d, c);
  }
}
function pieces(s: Stage3, sex: string) {
  const make = (name: string, fn: (o: Raw) => void) => { const o = raw(); fn(o); s.make(sex, name, o.pos, o.nor, o.idx); };
  const wide = sex === "boy" ? 1.04 : 1;
  make("tail", (o) => {
    for (let i = 0; i < 26; i++) {
      const [a, q] = [(i * 2.399) % 6.283, Math.sqrt((i + 0.5) / 26)];
      const [sx, sz] = [Math.cos(a) * q, Math.sin(a) * q];
      const long = 0.4 + ((i * 37) % 11) * 0.006;
      tube(o, (u) => [0.15 * Math.sin(Math.min(1, u * 2.3) * 1.57) ** 2 + sx * (0.014 + 0.034 * Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.8)) + Math.sin(u * 5 + i) * 0.004, 0.165 + Math.sin(Math.min(1, u * 3.2) * Math.PI) * 0.035 - Math.max(0, u - 0.12) * long, -0.105 - Math.min(1, u * 4) * 0.05 + sz * (0.012 + 0.026 * Math.min(1, u * 2)) + u * u * 0.05], (u) => { const w = 0.0125 * Math.min(1, u * 6 + 0.35) * (1 - Math.max(0, u - 0.55) / 0.45) + 0.0006; return [w, w * 0.62]; }, 18, 6);
    }
  });
  make("tie", (o) => tube(o, (u) => [Math.cos(u * 6.283) * 0.019, 0.172 + Math.sin(u * 6.283) * 0.017, -0.118 + Math.sin(u * 6.283) * 0.012], () => [0.0065, 0.0065], 20, 8, [0, 0, 1]));
  make("braid", (o) => {
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const ph = (i / 3) * Math.PI * 2;
      tube(o, (u) => { const g = u * 30 + ph; const w = 0.011 * (1 - u * 0.35); return [side * (0.078 + Math.min(1, u * 3) * 0.018 - u * 0.012) + Math.sin(g) * w, 0.01 - u * 0.33, -0.045 + Math.min(1, u * 2.4) * 0.115 + Math.sin(g * 2) * 0.006]; }, (u) => { const w = 0.0135 * (1 - u * 0.4); return u > 0.93 ? [w * 0.6, w * 0.5] : [w, w * 0.85]; }, 90, 7);
      for (let k = 0; k < 3; k++) tube(o, (u) => [side * (0.0845 + Math.sin(k * 2 + i) * 0.006 * u), -0.32 - u * 0.05, 0.07 + Math.cos(k * 2 + i) * 0.006 * u], (u) => [0.006 * (1 - u) + 0.0004, 0.005 * (1 - u) + 0.0004], 6, 5);
    }
  });
  make("beret", (o) => lathe(o, [[0.1, 0.0], [0.108, 0.012], [0.128, 0.026], [0.132, 0.042], [0.112, 0.062], [0.07, 0.074], [0.02, 0.077], [0.006, 0.078], [0.005, 0.092], [0.0005, 0.093]], [0.012 * wide, 0.148, -0.006], 1, 36, mul(Z(-0.24), X(-0.2))));
  make("bucket", (o) => lathe(o, [[0.176, -0.052], [0.172, -0.054], [0.121, 0.0], [0.119, 0.01], [0.11, 0.072], [0.1, 0.08], [0.02, 0.084], [0.0005, 0.084]], [0, 0.142, -0.004], 1.02, 40, X(-0.1)));
  make("cap", (o) => {
    lathe(o, [[0.121, 0.0], [0.121, 0.022], [0.112, 0.056], [0.088, 0.082], [0.05, 0.096], [0.008, 0.1], [0.007, 0.105], [0.0005, 0.106]], [0, 0.128, -0.004], 1.03, 40, X(-0.08));
    const start = o.pos.length / 3;
    for (let i = 0; i <= 16; i++) for (let j = 0; j <= 6; j++) for (const up of [0, 1]) {
      const g = -0.95 + (i / 16) * 1.9;
      const out = 0.119 + (j / 6) * 0.074 * Math.cos(g) ** 0.6;
      o.pos.push(Math.sin(g) * out * 0.98, 0.143 + up * 0.003 - (j / 6) * 0.016 - Math.sin(g) ** 2 * 0.024 * (j / 6 + 0.25), Math.cos(g) * out * 1.02);
      o.nor.push(0, up ? 1 : -1, 0.2);
    }
    for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) for (const up of [0, 1]) {
      const a = start + (i * 7 + j) * 2 + up;
      const [b, c, d] = [a + 2, a + 14, a + 16];
      o.idx.push(...(up ? [a, b, c, b, d, c] : [a, c, b, b, c, d]));
    }
  });
  make("phones", (o) => {
    tube(o, (u) => [Math.cos(u * Math.PI) * 0.122 * wide, 0.075 + Math.sin(u * Math.PI) * 0.148, -0.012], () => [0.011, 0.006], 30, 8, [0, 0, 1]);
    for (const k of [-1, 1]) lathe(o, [[0.0005, 0.026], [0.03, 0.024], [0.037, 0.014], [0.036, 0.0], [0.026, -0.006], [0.0005, -0.006]], [k * 0.112 * wide, 0.058, -0.008], 1.12, 24, Z(-k * Math.PI / 2));
  });
  make("glasses", (o) => {
    for (const k of [-1, 1]) {
      tube(o, (u) => { const g = u * 6.283; return [k * 0.0395 + Math.cos(g) * 0.0285, 0.057 + Math.sin(g) * 0.0245, 0.107 - (0.0395 + k * Math.cos(g) * 0.0285) ** 2 * 5.2]; }, () => [0.0014, 0.0014], 30, 6, [0, 0, 1]);
      tube(o, (u) => [k * (0.066 + u * 0.04), 0.062 - u * 0.004, 0.084 - u * 0.09], () => [0.0014, 0.0018], 8, 6, [0, 1, 0]);
    }
    tube(o, (u) => [-0.011 + u * 0.022, 0.06 + Math.sin(u * Math.PI) * 0.003, 0.1066], () => [0.0014, 0.0014], 6, 6, [0, 1, 0]);
  });
  make("ribbon", (o) => {
    for (const k of [-1, 1]) {
      lathe(o, [[0.0005, 0.0], [0.012, 0.012], [0.025, 0.04], [0.027, 0.055], [0.02, 0.064], [0.0005, 0.066]], [0.0, 0.176, -0.098], 0.42, 18, mul(X(-0.35), Z(-k * 1.25)));
      tube(o, (u) => [k * (0.006 + u * 0.026), 0.172 - u * 0.085, -0.112 - Math.sin(u * 2) * 0.022], (u) => [0.004 + u * 0.011, 0.0016], 10, 6);
    }
    lathe(o, [[0.0005, -0.011], [0.01, -0.008], [0.012, 0], [0.01, 0.008], [0.0005, 0.011]], [0, 0.176, -0.1], 0.9, 14);
  });
  make("mic", (o) => {
    tube(o, (u) => [0.104 * wide - Math.sin(u * 1.57) * 0.052, 0.045 - u * 0.048, 0.02 + Math.sin(u * 1.57) * 0.078], () => [0.0016, 0.0016], 16, 6, [0, 1, 0]);
    lathe(o, [[0.0005, -0.0075], [0.0062, -0.005], [0.0072, 0], [0.0062, 0.005], [0.0005, 0.0075]], [0.05 * wide, -0.004, 0.1], 1, 12);
    lathe(o, [[0.0005, -0.004], [0.012, -0.003], [0.012, 0.003], [0.0005, 0.004]], [0.108 * wide, 0.05, 0.006], 1, 12, Z(-Math.PI / 2));
  });
  make("drops", (o) => { for (const k of [-1, 1]) lathe(o, [[0.0005, -0.021], [0.0055, -0.016], [0.0062, -0.011], [0.003, -0.004], [0.0012, 0.002], [0.0005, 0.004]], [k * 0.108 * wide, 0.018, 0.0], 1, 12); });
  make("tiara", (o) => {
    tube(o, (u) => { const g = -1.25 + u * 2.5; return [Math.sin(g) * 0.112, 0.168 - Math.abs(Math.sin(g)) * 0.03, Math.cos(g) * 0.098 - 0.01]; }, () => [0.0026, 0.0026], 30, 6, [0, 1, 0]);
    for (let i = -3; i <= 3; i++) { const g = i * 0.24; const h = 0.034 - Math.abs(i) * 0.0066; lathe(o, [[0.0055, 0], [0.004, h * 0.5], [0.006, h * 0.72], [0.0045, h * 0.9], [0.0005, h]], [Math.sin(g) * 0.112, 0.168 - Math.abs(Math.sin(g)) * 0.03, Math.cos(g) * 0.098 - 0.01], 1, 8); }
  });
}

// ---------- dressing and drawing ----------
const none = 9;
const sways = new Map<number, { x: number; t: number; v: number; s: number }>();
const hash = (n: number, k: number) => ((Math.imul(n * 7919 + k * 104729 + 13, 2654435761) >>> 8) % 1000) / 1000;
export function ready(s: Stage3, sex: string) { pieces(s, sex); }

/** Draw people into the current picture, which is w by h points. Later ones stand in front. */
export function draw(s: Stage3, w: number, h: number, list: Figure[], t: number) {
  const { gl } = s;
  const ink = list.length < 8;
  list.forEach((f, i) => one(s, w, h, f, t, 0.7 - (i / Math.max(1, list.length)) * 1.5, 0.6 / Math.max(1, list.length), ink));
  gl.disable(gl.BLEND);
}
/** Boys stand square on both feet with their arms down, instead of tipping a hip or folding their hands. */
function plain(q: Pose): Pose {
  if (q.arms > 0.5) return q;
  const w = 1 - q.arms * 2;
  const to = (a: number, b: number, k: number) => a + (b - a) * k * w;
  const [l, r] = [Math.min(1, Math.max(0, -q.lf / 30)), Math.min(1, Math.max(0, -q.rf / 30))];
  return { ...q, hip: to(q.hip, 0, 0.8), x: to(q.x, 0, 0.5), lx: Math.min(q.lx, to(q.lx, -31, 1)), rx: Math.max(q.rx, to(q.rx, 31, 1)), la: to(q.la, 13, l), lf: to(q.lf, 9, l), ra: to(q.ra, 13, r), rf: to(q.rf, 9, r) };
}
function one(s: Stage3, w: number, h: number, f: Figure, t: number, z: number, room: number, ink: boolean) {
  const { gl } = s;
  const { look, fit, id } = f.d;
  const girl = !look.man;
  const b = s.body.get(girl ? "girl" : "boy");
  if (!b) return;
  const J = (n: string) => b.joints[b.bones.indexOf(n)]!;
  const high = fit.shoes === 4 || fit.shoes === 1;
  const lift = girl && high ? b.lift : 0;
  const k = solve(b, girl ? f.pose : plain(f.pose), lift);
  const px = f.s * look.tall * (girl ? 1 : 0.985);
  // Long hair trails behind quick turns and steps
  let sway = 0;
  if (!f.still) {
    const was = sways.get(id) ?? { x: k.at[0], t, v: 0, s: 0 };
    const dt = Math.max(0.001, Math.min(0.1, t - was.t));
    if (t > was.t) {
      const v = (k.at[0] - was.x) / dt;
      was.v += (-was.s * 90 - was.v * 9 - Math.max(-2.5, Math.min(2.5, v)) * 9) * dt;
      was.s = Math.max(-0.09, Math.min(0.09, was.s + was.v * dt));
      was.x = k.at[0];
      was.t = t;
    }
    sways.set(id, was);
    sway = was.s + Math.sin(t * 1.1 + id) * 0.003;
  }
  const view = () => { s.set("V", (2 * px) / w, (2 * px) / h, girl ? 1.05 : 1.12, 0.16); s.set("D", (f.x / w) * 2 - 1, 1 - (f.y / h) * 2, z, room * 0.8); s.set("A", 1); s.set("P", 0, 0, 0, 0); s.set("L", 0, 0, 0, t); s.set("ink", 0); s.set("fat", 0); };

  // Clothes
  const top = fit.top;
  const [c1, c2, c3] = [fit.c1, fit.c2, fit.c3];
  const baggy = top === 3 || top === 7;
  const waist = J("spine")[1] - (girl ? 0.02 : 0.045);
  const [elbow, wrist] = [J("leftLowerArm")[0], J("leftHand")[0]];
  const kneeY = J("leftLowerLeg")[1];
  const footY = J("leftFoot")[1];
  const skirt = girl && (fit.bottom === 2 || fit.bottom === 3);
  type Cloth = { m: string; runs?: string[]; tex: string; c: string; c2: string; mask?: number; sleeve?: number; hem?: number; topY?: number; open?: number; flare?: number; fat?: number; bulk?: [number, number]; len?: [number, number]; pat?: number; badge?: number; stripe?: number; cuff?: number; trim?: number; sole?: number; shine?: number; c3?: string; under?: boolean };
  const wear: Cloth[] = [];
  const long = fit.coat > 0;
  const belt = skirt ? waist + 0.03 : waist;
  let sleeve = wrist;
  const chest = girl ? 1.2 : 1.31;
  // A close collar under loose tops, so the neckline sits well
  const crew: Cloth = { m: "dress", tex: "dress", c: c1, c2, sleeve: girl ? 0.15 : 0.18, hem: J("neck")[1] - 0.075, topY: J("neck")[1] - 0.012, fat: 0.004 };
  if (top === 0) { sleeve = elbow - 0.02; wear.push({ m: "hoodie", runs: ["cloth"], topY: J("neck")[1] - 0.018, tex: "tee", c: c1, c2, sleeve, badge: fit.pat ? 0 : girl ? 1 + (id % 2) : 1, pat: fit.pat, fat: -0.004 }, crew); }
  else if (top === 1 || top === 5) {
    sleeve = elbow - 0.02;
    wear.push({ m: "shirt", tex: "shirt", c: c1, c2: top === 1 ? "#ffffff" : light(c2, 0.75), mask: 1, pat: top === 5 && !fit.pat ? 1 : fit.pat, hem: skirt ? belt - 0.1 : 0 });
    if (top === 1) wear.push({ m: "bow", tex: "bow", c: c3, c2: c3 });
  } else if (!girl && (top === 2 || top === 6)) {
    if (top === 6) sleeve = elbow - 0.02;
    wear.push({ m: "hoodie", runs: ["cloth"], topY: J("neck")[1] - 0.018, tex: "tee", c: c1, c2, sleeve, fat: -0.004, pat: top === 6 ? 6 : fit.pat, c3: top === 6 ? light(c1, 0.8) : undefined, shine: top === 6 ? 0.25 : 0 }, crew);
  } else if (top === 2) wear.push({ m: "dress", tex: "dress", c: c1, c2, hem: belt, fat: 0.002, pat: fit.pat });
  else if (top === 3) wear.push({ m: "hoodie", runs: long ? ["cloth", "hood"] : undefined, tex: "hoodie", c: c1, c2, pat: fit.pat, badge: fit.pat ? 0 : girl ? 1 + (id % 2) : 1, trim: 0.0 });
  else if (top === 4) { sleeve = wrist - 0.03; wear.push({ m: "dress", tex: "frill", c: c1, c2, mask: 1, sleeve, hem: belt + 0.015, fat: 0.003, pat: fit.pat }); }
  else if (top === 6) { sleeve = elbow - 0.09; wear.push({ m: "dress", tex: "dress", c: c1, c2, sleeve, hem: belt, topY: J("neck")[1] - 0.012, fat: 0.004, pat: 6, c3: light(c1, 0.8), shine: 0.25 }); }
  else { sleeve = elbow - 0.01; wear.push({ m: "hoodie", runs: ["cloth"], topY: J("neck")[1] - 0.018, tex: "hoodie", c: c1, c2, sleeve, badge: 4, pat: fit.pat, cuff: J("leftUpperArm")[0] + 0.05, trim: 0.018 }, { ...crew, c: c2 }); }
  const denim = "#6f8fc4";
  const inner = wear.length;
  const throat = J("neck")[1];
  const boxy = { m: "hoodie", runs: ["cloth"], fat: 0.012, topY: throat - (girl ? 0.004 : 0.012) };
  if (fit.coat === 2) wear.push({ ...boxy, tex: "hoodie", c: c2, c2: light(c1, 0.85), open: 0.055, cuff: J("leftUpperArm")[0] + 0.03, trim: 0.03 });
  else if (fit.coat === 5) wear.push({ ...boxy, tex: "tee", c: denim, c2: "#f3dfb4", hem: waist - 0.02, open: 0.06, trim: 0.004 });
  else if (fit.coat && !girl) {
    if (fit.coat === 1) wear.push({ ...boxy, tex: "tee", c: c2, c2: dark(c2, 0.25), open: 0.05, flare: 0.1 });
    else if (fit.coat === 3) wear.push({ ...boxy, tex: "tee", c: dark(c2, 0.72), c2: "#d9d4e6", hem: waist - 0.03, open: 0.065, shine: 0.42, trim: 0.004 });
    else if (fit.coat === 4) wear.push({ ...boxy, tex: "tee", c: c2, c2: dark(c2, 0.2), open: 0.06, flare: 0.05, len: [waist + 0.05, 2.6] });
    else wear.push({ ...boxy, tex: "tee", c: c2, c2: "#f0cf72", c3: "#f0cf72", badge: 3, trim: 0.012 });
  } else if (fit.coat === 1) wear.push({ m: "dress", tex: "dress", c: c2, c2: c3, hem: waist - 0.09, fat: 0.016, open: 0.062, flare: 0.3, topY: throat - 0.03 });
  else if (fit.coat === 3) wear.push({ m: "dress", tex: "dress", c: dark(c2, 0.72), c2: "#d9d4e6", hem: waist - 0.015, fat: 0.016, open: 0.07, flare: 0.05, shine: 0.42, topY: throat - 0.02 });
  else if (fit.coat === 4) wear.push({ m: "dress", tex: "dress", c: c2, c2: c3, hem: kneeY + 0.06, fat: 0.02, open: 0.075, flare: 0.25, topY: throat - 0.02 });
  else if (fit.coat === 6) wear.push({ m: "dress", tex: "dress", c: c2, c2: "#f0cf72", c3: "#f0cf72", hem: waist - 0.05, fat: 0.013, badge: 3, trim: 0.012, topY: throat + 0.02 });
  // With a skirt, loose tops stop at the waistband
  if (skirt && (baggy || top === 0 || top === 1 || top === 5)) wear[0]!.hem = waist - 0.026;
  if (skirt && (baggy || top === 0 || top === 1 || top === 5)) wear[0]!.fat = 0.012;
  const over = wear[inner];
  for (let i = 0; i < inner; i++) wear[i]!.under = !!over;
  // Bottoms
  const legs = { m: "trousers", tex: "trousers", topY: waist + (baggy ? 0.02 : 0.12) } as const;
  if (skirt) {
    const loose = top !== 2 && top !== 4 && top !== 6;
    if (fit.bottom === 2) wear.push({ m: "pleats", tex: "pleats", c: c3, c2: c1, topY: loose ? waist - 0.012 : none, len: [waist + 0.02, 1.72], fat: 0.006, pat: fit.pat === 2 ? 2 : 0, trim: 0.012 });
    else wear.push({ m: "dress", tex: "dress", c: c3, c2: c1, topY: loose ? waist - 0.012 : waist + 0.045, len: [waist, 1.36] });
  } else if (fit.bottom === 1) wear.push({ ...legs, c: denim, c2, bulk: [0.034, 0.78], fat: 0.003 });
  else if (fit.bottom === 4) wear.push({ ...legs, c: c3, c2, bulk: [0.026, 0.84], fat: 0.004 });
  else if (fit.bottom === 5) wear.push({ ...legs, c: c3, c2, bulk: [0.014, 0.8] });
  else if (fit.bottom === 6) wear.push({ ...legs, c: c3, c2, topY: waist - (top === 0 || top === 3 || top === 7 ? 0.05 : 0.01), hem: kneeY + 0.045, bulk: [0.03, 0.9], fat: 0.005, trim: 0.012 });
  else wear.push({ ...legs, c: fit.bottom === 0 ? c3 : dark(c3, 0.1), c2, bulk: [0.004, 0.8], fat: 0.001 });
  // Shoes
  const sneaker = fit.shoes === 0;
  const boot = fit.shoes === 1 || fit.shoes === 3;
  const shoeC = sneaker ? "#ffffff" : fit.shoes === 2 ? "#4a2f2a" : fit.shoes === 4 ? light(c2, 0.25) : "#2e2833";
  wear.push({ m: girl && high ? "platforms" : "loafers", tex: "shoes", c: shoeC, c2: shoeC, sole: sneaker || high ? 1 : 0, shine: sneaker ? 0.05 : 0.22, fat: 0.002 });

  const cloth = (q: Cloth, line: number) => {
    s.set("K", 1);
    s.set("C1", ...tone(q.c));
    s.set("C2", ...tone(q.c2));
    s.set("C3", ...tone(q.c3 ?? (luma(q.c) > 0.62 ? c2 : "#ffffff")));
    s.set("X", q.sleeve ?? none, q.hem ?? -1, q.topY ?? none, q.open ?? 0);
    s.set("Y", q.cuff ?? 0, q.trim ?? 0, q.mask ?? 0, q.flare ?? 0);
    s.set("P", q.pat ?? 0, q.badge ?? 0, chest, q.stripe ?? 0);
    s.set("L", q.sole ?? 0, girl && high ? 0.034 : 0.016, q.shine ?? 0, t);
    if (q.under && over) s.set("O", over.open ?? 0, Math.max(over.hem ?? -1, girl ? waist - 0.12 : waist - 0.16), over.m === "dress" ? over.topY! : throat - 0.02, 1);
    else s.set("O", 0, 0, 0, 0);
    s.set("fat", q.fat ?? 0);
    s.set("bulk", ...(q.bulk ?? [0, 0]));
    s.set("len", ...(q.len ?? [9, 1]));
    s.set("ink", line);
    s.draw(b, q.m, q.runs ?? null, q.tex);
  };
  s.use(true);
  view();
  s.bones(k.m);
  const skin = (line: number, sock: number, c: string, fat: number, only: [number, number], sleeveAt: number, out = none) => {
    s.set("K", 0);
    s.set("C1", ...tone(SKINS[look.skin] ?? SKINS[1]!));
    s.set("C2", ...tone(c));
    s.set("X", out, only[0], only[1], J("neck")[1] - 0.075);
    s.set("Y", sleeveAt, sock, 0, 0);
    s.set("fat", fat);
    s.set("ink", line);
    s.draw(b, "skin", null, "skin");
  };
  const line = ink ? Math.min(0.0032, 1.05 / px) : 0;
  const shorts = fit.bottom === 6;
  const bare = skirt || shorts ? (fit.bottom === 3 ? kneeY + 0.02 : kneeY + (shorts ? 0.14 : 0.08)) : footY + 0.05;
  const sockY = skirt || shorts ? (boot ? footY + 0.1 : [footY + 0.08, kneeY - 0.06, footY + 0.2][id % 3]!) : footY + 0.06;
  const sockC = luma(shoeC) > 0.5 || id % 2 ? "#ffffff" : "#4b4358";
  const cover = Math.min(sleeve, long && fit.coat ? wrist - 0.01 : 9) - 0.03;
  s.set("bulk", 0, 0);
  s.set("len", 9, 1);
  const layers = (l: number) => {
    skin(l, sockY, sockC, 0, [-1, bare], cover);
    if (boot && (skirt || shorts)) skin(l, 2, shoeC, 0.011, [footY - 0.05, fit.shoes === 3 ? kneeY - 0.05 : footY + 0.13], none);
    if (!girl && (top === 0 || top === 2 || top === 6 || top === 7)) skin(l, throat - (top === 2 ? -0.03 : 0.004), top === 7 ? c2 : c1, 0.0045, [throat - 0.052, 9], 0, 0.128);
    for (const q of wear) cloth(q, l);
  };
  layers(0);
  if (line) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); layers(line); gl.disable(gl.CULL_FACE); }

  // Head
  s.use(false);
  view();
  const mat = new Float32Array(24);
  for (let i = 0; i < 3; i++) {
    mat.set([...k.head.slice(i * 3, i * 3 + 3), k.at[i]!], i * 4);
    mat.set([...k.chest.slice(i * 3, i * 3 + 3), k.chestAt[i]!], 12 + i * 4);
  }
  s.bones(mat);
  const calm = () => { s.set("S", 0, 0, 0, 0); s.set("G", 0, 0, -9, 1); };
  calm();
  const m = f.mood;
  const who = (look.face + look.eye * 4) % 7;
  const mixes: Record<string, number>[] = girl ? [{}, { face0: 0.75 }, { face1: 0.8 }, { face2: 0.8 }, { face0: 0.4, face1: 0.4 }, { face1: 0.4, face2: 0.4 }, { face0: 0.35, face2: 0.35 }] : [{}, { face0: 1 }, { face0: 0.5 }, { face0: -0.4 }, { face0: 0.8 }, { face0: 0.25 }, { face0: -0.2 }];
  const want: Record<string, number> = { ...mixes[who], _wide: (hash(id, 1) - 0.55) * 0.13, _eye: (hash(id, 2) - 0.85) * 0.24, _long: (hash(id, 3) - 0.5) * 0.24, _tilt: (hash(id, 4) - 0.45) * 0.34, _gap: (hash(id, 5) - 0.5) * 0.005, _tall: (hash(id, 6) - 0.7) * 0.22 };
  // Boys: narrower eyes, a firmer jaw and stronger, straighter brows
  if (!girl) Object.assign(want, { _wide: hash(id, 1) * 0.07 - 0.02, _eye: -0.1 - hash(id, 2) * 0.1, _tall: -0.1 - hash(id, 6) * 0.14, _long: 0.06 + hash(id, 3) * 0.18, _brow: 0.65 + hash(id, 7) * 0.55 });
  const beat = Math.abs(Math.sin(t * 9 + id));
  if (m === "smile") Object.assign(want, { smile: 0.75, up: 0.35 });
  else if (m === "sing") Object.assign(want, beat > 0.6 ? { a: 0.55 + beat * 0.25, up: 0.5 } : { o: 0.55, up: 0.3 });
  else if (m === "talk") Object.assign(want, { a: 0.12 + beat * 0.4, i: 0.25 * (1 - beat), smile: 0.3, up: 0.3 });
  else if (m === "wink") Object.assign(want, { wink: 1, grin: 0.7, up: 0.4 });
  else if (m === "blink") Object.assign(want, { close: 1, smile: 0.6 });
  else if (m === "joy") Object.assign(want, { joy: 1, grin: 0.8, up: 0.5 });
  else if (m === "sad") Object.assign(want, { sad: 0.8 });
  else Object.assign(want, { smile: 0.25 });
  s.shape(b, want);
  const hairC = fit.hairC || look.hairC;
  const tip = fit.tipC || hairC;
  const st = STYLES[fit.hair] ?? STYLES[girl ? 0 : 9]!;
  const hat = [1, 2, 8].includes(fit.acc);
  const crown = (l: number) => {
    // Face skin first, then hair, then the see-through lines on top
    s.set("K", 4);
    s.set("C1", ...tone(SKINS[look.skin] ?? SKINS[1]!));
    s.set("C2", ...tone(fit.lip || look.lip));
    s.set("C3", ...tone(fit.shadow || "#c98a78"));
    const lips = girl ? 0.55 : fit.lip && fit.lip !== look.lip ? 0.4 : 0;
    s.set("X", girl ? 0.2 : -0.85, girl ? 0.0045 : -0.003, lips, fit.shadow ? 0.42 : girl ? 0.12 : 0);
    s.set("Y", 0, 0, 0, look.mark);
    s.set("L", 0, fit.gem, girl ? 0.004 : 0.04, t);
    s.set("ink", l);
    s.draw(b, "face", ["skin"], girl ? "face-girl" : "face-boy");
    s.set("K", 3);
    s.set("C1", ...tone(hairC));
    s.set("C2", ...tone(tip));
    s.set("Y", st.tip + 0.16, fit.tipC ? 0.22 : 0, 0, 0);
    s.set("S", sway, 0, Math.abs(sway) * 0.3, 0.92);
    if (st.scalp) { s.set("fat", -0.001); s.draw(b, "scalp", null, "hair"); s.set("fat", 0); }
    for (const [src, runs, wave, from, stretch] of st.locks) {
      s.set("G", wave?.[0] ?? 0, wave?.[1] ?? 0, from ?? -9, stretch ?? 1);
      if (src === "tail" && hat) s.set("fat", 0);
      s.draw(b, src, src === "tail" || src === "braid" ? null : runs, "hair");
    }
    calm();
    const extra = (name: string, c: string, shine = 0.1) => { s.set("K", 2); s.set("C1", ...tone(c)); s.set("C2", ...tone(c)); s.set("X", none, -1, none, 0); s.set("Y", 0, 0, 0, 0); s.set("L", 0, 0, shine, t); s.set("O", 0, 0, 0, 0); s.set("ink", l); s.draw(b, name, null, "plain"); };
    if (fit.hair === 3) extra("tie", c2);
    const a = ["", "beret", "cap", "phones", "glasses", "ribbon", "mic", "drops", "bucket", "tiara"][fit.acc];
    if (a) extra(a, ["", c2, c2, mix(c1, "#ffffff", 0.2), "#3a2a35", c2, "#2f2a38", "#f3d27a", c2, "#f6d88a"][fit.acc]!, [0, 0.03, 0.05, 0.35, 0.5, 0.15, 0.4, 0.9, 0.03, 0.9][fit.acc]);
  };
  crown(0);
  if (line) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); crown(line * 0.85); gl.disable(gl.CULL_FACE); }
  s.set("ink", 0);
  const eye = look.eye % 3;
  s.set("K", 8);
  s.draw(b, "face", ["white"], "plain");
  s.set("K", 7);
  s.draw(b, "face", ["mouth"], "mouth");
  s.set("K", 6);
  s.set("C1", ...tone(look.iris));
  s.draw(b, "face", ["iris"], `iris${eye}`);
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  s.set("K", 5);
  s.set("X", 0, 0, 0, 0);
  s.set("C1", 1, 1, 1);
  s.draw(b, "face", ["shine"], "shine");
  s.set("C1", ...tone(mix("#2a1720", hairC, 0.18)));
  s.draw(b, "face", ["line"], girl ? `line${eye === 1 ? 1 : 0}` : "line2");
  if (girl) s.draw(b, "face", ["lash"], "lash");
  s.set("C1", ...tone(mix(dark(hairC, 0.35), "#5b4038", 0.35)));
  s.set("A", 0.88);
  s.draw(b, "face", ["brow"], `brow${look.brow % 2}`);
  gl.depthMask(true);
  gl.disable(gl.BLEND);
}
