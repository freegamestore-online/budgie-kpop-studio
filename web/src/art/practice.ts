// The practice room, seen through your own eyes: a floor to walk on, a wall of mirrors, a barre, a bench and the people in it.
import { people } from "./cast.ts";
import { alpha, type C2, dark, light, lin, mix } from "./kit.ts";
import { type Mood, type Pose, REST } from "./look.ts";
import type { Figure, Person } from "./people.ts";
import { METRE } from "./stage.ts";

/** Half the width, the depth and the height of the room, in metres. The mirrors cover the far wall. */
export const [WIDE, DEEP, HIGH] = [4.4, 7.6, 2.9];
/** Eye level never changes, and nobody is ever looked at from nearer than this. */
const EYE = 1.5;
export const NEAR = 1.45;
export type Eye = { x: number; z: number; yaw: number };
/** Someone in the room. `face` is the way they look: 0 is towards the mirrors. */
export type Body = { d: Person; x: number; z: number; face: number; pose: Pose; mood: Mood; tag?: string; low?: boolean };
export type Hit = { id: number; x: number; y: number; w: number; h: number; far: number };
/** Ways you can look in the mirror. */
export const YOU = [1, 0, 2, 4, 6, 7, 9, 11];
type P3 = [number, number, number];

/** Where the bench is, seat by seat, along the right-hand wall. */
export const seat = (k: number): { x: number; z: number } => ({ x: WIDE - 0.5, z: 2.1 + (k % 6) * 0.62 });
/** Sitting on the bench, getting your breath back. */
export function sit(t: number, i: number): Pose {
  const s = Math.sin(t * 1.5 + i * 1.9);
  return { ...REST, y: 158, lx: -34, rx: 34, lz: 150, rz: 140 + (i % 3) * 14, bow: 7 + s * 0.8, nod: Math.sin(t * 0.6 + i) * 3, look: Math.sin(t * 0.35 + i * 2) * 12, tip: 3, la: 12, lf: -30, ra: 12, rf: -30, front: 0.9 };
}
/** What everyone changes into for practice: loose trousers and an easy top. */
export const dressed = (d: Person): Person => ({ ...d, fit: { ...d.fit, top: [0, 3, 0, 7][d.id % 4]!, bottom: d.id % 3 ? 4 : 1, coat: 0, shoes: 0, acc: 0, pat: 0, c3: ["#5a5470", "#7b7794", "#4f5f86", "#8a7f9c"][(d.id * 5) % 4]! } });
/** Keeps you inside the room, off the bench and at a talking distance from everyone. */
export function settle(e: Eye, others: { x: number; z: number }[]): Eye {
  let { x, z } = e;
  for (let n = 0; n < 3; n++) {
    for (const o of others) {
      const [dx, dz] = [x - o.x, z - o.z];
      const d = Math.hypot(dx, dz);
      if (d >= NEAR) continue;
      const [ux, uz] = d > 0.01 ? [dx / d, dz / d] : [0, -1];
      x = o.x + ux * NEAR;
      z = o.z + uz * NEAR;
    }
    x = Math.max(0.45 - WIDE, Math.min(WIDE - 1.1, x));
    z = Math.max(0.45, Math.min(DEEP - 0.5, z));
  }
  return { x, z, yaw: e.yaw };
}

/** The same pose as a mirror shows it. */
export const mirrored = (p: Pose): Pose => ({ ...p, x: -p.x, lean: -p.lean, nod: -p.nod, yaw: -p.yaw, twist: -p.twist, hip: -p.hip, look: -p.look, turn: -p.turn, la: p.ra, lf: p.rf, ra: p.la, rf: p.lf, lx: -p.rx, rx: -p.lx, ly: p.ry, ry: p.ly, lz: p.rz, rz: p.lz, lv: p.rv, rv: p.lv, lq: p.rq, rq: p.lq, lo: p.ro, lu: p.ru, lt: p.rt, le: p.re, ro: p.lo, ru: p.lu, rt: p.lt, re: p.le });
/** Turns are kept going the short way round, so nobody spins when you walk behind them. */
const turned = new Map<number, number>();
const near = (id: number, a: number) => {
  const was = turned.get(id) ?? 0;
  const v = a + Math.round((was - a) / (Math.PI * 2)) * Math.PI * 2;
  if (turned.size > 90) turned.clear();
  turned.set(id, v);
  return v;
};
/** On a slow machine the people in the mirrors are left out. */
let [cost, looks] = [0, 0];

export function practice(x: C2, w: number, h: number, dpr: number, t: number, e: Eye, bodies: Body[], o: { c1: string; c2: string; name: string; me?: Body; pick?: number }): Hit[] {
  const f = Math.max(w * 0.78, h * 0.72);
  const line = h * 0.4;
  const [sin, cos] = [Math.sin(e.yaw), Math.cos(e.yaw)];
  let glass = false;
  const cam = ([px, py, pz]: P3): P3 => {
    const [dx, dz] = [px - e.x, (glass ? DEEP * 2 - pz : pz) - e.z];
    return [dx * cos - dz * sin, py - EYE, dx * sin + dz * cos];
  };
  const put = (c: P3): [number, number] => [w / 2 + (f * c[0]) / c[2], line - (f * c[1]) / c[2]];
  const Z0 = 0.12;
  /** A flat shape in the room, cut off where it passes behind you. */
  const trace = (list: P3[]) => {
    const c = list.map(cam);
    const out: [number, number][] = [];
    c.forEach((a, i) => {
      const b = c[(i + 1) % c.length]!;
      if (a[2] >= Z0) out.push(put(a));
      if (a[2] >= Z0 !== b[2] >= Z0) {
        const k = (Z0 - a[2]) / (b[2] - a[2]);
        out.push(put([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Z0]));
      }
    });
    if (out.length < 3) return false;
    x.beginPath();
    out.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
    x.closePath();
    return true;
  };
  const flat = (list: P3[], c: string | CanvasGradient) => { if (trace(list)) { x.fillStyle = c; x.fill(); } };
  const rod = (a: P3, b: P3, r: number, c: string) => {
    let [p, q] = [cam(a), cam(b)];
    if (p[2] < Z0 && q[2] < Z0) return;
    if (p[2] < Z0 || q[2] < Z0) {
      const k = (Z0 - p[2]) / (q[2] - p[2]);
      const m: P3 = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, Z0];
      if (p[2] < Z0) p = m; else q = m;
    }
    const [u, v] = [put(p), put(q)];
    const [ra, rb] = [(r * f) / p[2], (r * f) / q[2]];
    const n = Math.atan2(v[1] - u[1], v[0] - u[0]) + Math.PI / 2;
    x.fillStyle = c;
    x.beginPath();
    x.moveTo(u[0] + Math.cos(n) * ra, u[1] + Math.sin(n) * ra);
    x.lineTo(v[0] + Math.cos(n) * rb, v[1] + Math.sin(n) * rb);
    x.lineTo(v[0] - Math.cos(n) * rb, v[1] - Math.sin(n) * rb);
    x.lineTo(u[0] - Math.cos(n) * ra, u[1] - Math.sin(n) * ra);
    x.fill();
  };
  /** A box: only the sides you can see. */
  const box = (a: P3, b: P3, c: string) => {
    const [ez, az, bz] = [e.z, glass ? DEEP * 2 - b[2] : a[2], glass ? DEEP * 2 - a[2] : b[2]];
    const back = (z: number): number => (glass ? DEEP * 2 - z : z);
    if (e.x < a[0]) flat([[a[0], a[1], a[2]], [a[0], b[1], a[2]], [a[0], b[1], b[2]], [a[0], a[1], b[2]]], dark(c, 0.14));
    if (e.x > b[0]) flat([[b[0], a[1], a[2]], [b[0], b[1], a[2]], [b[0], b[1], b[2]], [b[0], a[1], b[2]]], dark(c, 0.14));
    if (ez < az) flat([[a[0], a[1], back(az)], [a[0], b[1], back(az)], [b[0], b[1], back(az)], [b[0], a[1], back(az)]], dark(c, 0.06));
    if (ez > bz) flat([[a[0], a[1], back(bz)], [a[0], b[1], back(bz)], [b[0], b[1], back(bz)], [b[0], a[1], back(bz)]], dark(c, 0.06));
    if (b[1] < EYE) flat([[a[0], b[1], a[2]], [b[0], b[1], a[2]], [b[0], b[1], b[2]], [a[0], b[1], b[2]]], light(c, 0.25));
  };
  const [W, D, H] = [WIDE, DEEP, HIGH];
  const wall = mix("#fff4fa", o.c1, 0.1);
  const wood = mix("#eecfae", o.c1, 0.05);
  const room = () => {
    flat([[-W, 0, 0], [W, 0, 0], [W, 0, D], [-W, 0, D]], lin(x, 0, line, 0, h, [[0, light(wood, 0.3)], [1, wood]]));
    // Boards, running towards the mirrors
    x.lineWidth = 1;
    for (let i = -17; i <= 17; i++) {
      const [a, b] = [cam([i * 0.25, 0, 0]), cam([i * 0.25, 0, D])];
      if (a[2] < Z0 && b[2] < Z0) continue;
      const cut = (p: P3, q: P3): P3 => { if (p[2] >= Z0) return p; const k = (Z0 - p[2]) / (q[2] - p[2]); return [p[0] + (q[0] - p[0]) * k, p[1], Z0]; };
      const [u, v] = [put(cut(a, b)), put(cut(b, a))];
      x.strokeStyle = alpha("#a9764c", i % 4 ? 0.17 : 0.3);
      x.beginPath();
      x.moveTo(u[0], u[1]);
      x.lineTo(v[0], v[1]);
      x.stroke();
    }
    flat([[-W, H, 0], [W, H, 0], [W, H, D], [-W, H, D]], "#fffafd");
    // Long lamps
    for (const lx of [-2.2, 0, 2.2]) flat([[lx - 0.09, H - 0.01, 0.8], [lx + 0.09, H - 0.01, 0.8], [lx + 0.09, H - 0.01, D - 0.8], [lx - 0.09, H - 0.01, D - 0.8]], "#fff0b8");
    const shade = (k: number) => lin(x, 0, 0, 0, h, [[0, light(wall, 0.35)], [1, dark(wall, k)]]);
    flat([[-W, 0, 0], [-W, H, 0], [-W, H, D], [-W, 0, D]], shade(0.1));
    flat([[W, 0, 0], [W, H, 0], [W, H, D], [W, 0, D]], shade(0.13));
    flat([[-W, 0, 0], [-W, H, 0], [W, H, 0], [W, 0, 0]], shade(0.07));
    flat([[-W, 0, D], [-W, H, D], [W, H, D], [W, 0, D]], shade(0.05));
    const skirt = mix("#ffffff", o.c2, 0.25);
    flat([[-W, 0, 0], [-W, 0.1, 0], [-W, 0.1, D], [-W, 0, D]], skirt);
    flat([[W, 0, 0], [W, 0.1, 0], [W, 0.1, D], [W, 0, D]], skirt);
    flat([[-W, 0, 0], [-W, 0.1, 0], [W, 0.1, 0], [W, 0, 0]], skirt);
    // Windows over the barre
    for (const z of [1.0, 3.05, 5.1]) {
      flat([[-W, 1.32, z - 0.06], [-W, 2.56, z - 0.06], [-W, 2.56, z + 1.56], [-W, 1.32, z + 1.56]], "#ffffff");
      flat([[-W, 1.38, z], [-W, 2.5, z], [-W, 2.5, z + 1.5], [-W, 1.38, z + 1.5]], lin(x, 0, 0, 0, line, [[0, "#a9d7ff"], [1, "#fde3f0"]]));
      for (let k = 0; k < 5; k++) { const y = 1.38 + 0.2 + ((k * 7 + Math.round(z)) % 4) * 0.13; flat([[-W, 1.38, z + k * 0.3], [-W, y, z + k * 0.3], [-W, y, z + k * 0.3 + 0.27], [-W, 1.38, z + k * 0.3 + 0.27]], k % 2 ? "#c9bdea" : "#dccdf2"); }
      flat([[-W, 1.38, z + 0.73], [-W, 2.5, z + 0.73], [-W, 2.5, z + 0.77], [-W, 1.38, z + 0.77]], "#ffffff");
    }
    // The door, and the group's name
    flat([[-3.2, 0, 0], [-3.2, 2.16, 0], [-2.2, 2.16, 0], [-2.2, 0, 0]], "#ffffff");
    flat([[-3.12, 0, 0], [-3.12, 2.08, 0], [-2.28, 2.08, 0], [-2.28, 0, 0]], light(o.c1, 0.35));
    flat([[-3.0, 1.2, 0], [-3.0, 1.95, 0], [-2.4, 1.95, 0], [-2.4, 1.2, 0]], "#e6f3ff");
    flat([[-2.42, 0.98, 0], [-2.42, 1.05, 0], [-2.32, 1.05, 0], [-2.32, 0.98, 0]], "#f5c95a");
    flat([[-1.5, 1.3, 0], [-1.5, 2.3, 0], [1.7, 2.3, 0], [1.7, 1.3, 0]], light(o.c2, 0.55));
    const [a, b] = [cam([-1.5, 1.8, 0]), cam([1.7, 1.8, 0])];
    if (a[2] > 0.5 && b[2] > 0.5) {
      const [u, v] = [put(a), put(b)];
      const flip = u[0] < v[0];
      x.save();
      x.translate((u[0] + v[0]) / 2, (u[1] + v[1]) / 2);
      x.rotate(Math.atan2(v[1] - u[1], v[0] - u[0]) + (flip ? 0 : Math.PI));
      if (flip) x.scale(-1, 1);
      x.fillStyle = dark(o.c1, 0.3);
      x.textAlign = "center";
      x.textBaseline = "middle";
      const room = Math.hypot(v[0] - u[0], v[1] - u[1]) * 0.84;
      x.font = "800 40px system-ui";
      const size = Math.min((0.52 * f * 2) / (a[2] + b[2]), (40 * room) / Math.max(1, x.measureText(o.name).width));
      x.font = `800 ${size}px system-ui`;
      x.fillText(o.name, 0, 0);
      x.restore();
    }
    // The barre: two rails on brackets
    for (const y of [0.78, 1.04]) rod([-W + 0.2, y, 0.7], [-W + 0.2, y, D - 0.5], 0.024, "#c98f5e");
    for (const z of [0.9, 2.8, 4.7, 6.6]) { rod([-W, 0.78, z], [-W + 0.2, 0.78, z], 0.016, "#a9a3b8"); rod([-W, 1.04, z], [-W + 0.2, 1.04, z], 0.016, "#a9a3b8"); rod([-W + 0.2, 0.76, z], [-W + 0.2, 1.06, z], 0.016, "#a9a3b8"); }
    // Speakers in the far corners, a bench with towels and bottles
    box([-W + 0.35, 0, D - 0.5], [-W + 0.75, 0.95, D - 0.1], "#5b5470");
    box([W - 0.75, 0, D - 0.5], [W - 0.35, 0.95, D - 0.1], "#5b5470");
    for (const z of [2.0, 5.4]) box([W - 0.52, 0, z], [W - 0.14, 0.4, z + 0.1], "#b9b2c9");
    box([W - 0.6, 0.4, 1.8], [W - 0.08, 0.47, 5.7], "#e3b185");
    [5.92, 6.12, 6.3].forEach((z, i) => rod([W - 0.3, 0, z], [W - 0.3, 0.24, z], 0.045, [o.c1, "#8fd3f2", o.c2][i]!));
    box([W - 0.62, 0, 0.9], [W - 0.2, 0.36, 1.45], light(o.c2, 0.1));
  };
  /** Turns the people into figures, nearest last. */
  const place = (list: Body[]) => list.map((b) => {
    const z = glass ? DEEP * 2 - b.z : b.z;
    const c = cam([b.x, 0, b.z]);
    if (c[2] < 0.7) return undefined;
    const [px, py] = put(c);
    const s = f / c[2];
    if (px < -s * 0.7 || px > w + s * 0.7) return undefined;
    const face = glass ? Math.PI - b.face : b.face;
    const id = glass ? b.d.id + 5e5 : b.d.id;
    const pose = glass ? mirrored(b.pose) : b.pose;
    const turn = near(id, pose.turn - (face - Math.atan2(e.x - b.x, e.z - z)));
    return { b, px, py, far: c[2], fig: { d: { ...b.d, id }, x: px, y: py, s: s * (METRE / 400), pose: { ...pose, turn }, mood: b.mood } as Figure };
  }).filter((v) => !!v).sort((a, b) => b!.far - a!.far) as { b: Body; px: number; py: number; far: number; fig: Figure }[];
  const shadows = (list: ReturnType<typeof place>) => {
    for (const v of list) {
      if (v.b.low) continue;
      const r = v.fig.s * 0.27;
      x.fillStyle = alpha("#7a4c3a", 0.2);
      x.beginPath();
      x.ellipse(v.px, v.py, r, Math.max(1, r * Math.min(0.6, EYE / v.far)), 0, 0, 7);
      x.fill();
    }
  };
  room();
  // The mirrors: the whole room again, the other way round, seen only through the glass
  const pane: P3[] = [[-W + 0.15, 0.12, D], [-W + 0.15, 2.5, D], [W - 0.15, 2.5, D], [W - 0.15, 0.12, D]];
  if (trace(pane)) {
    x.save();
    x.clip();
    glass = true;
    room();
    if (looks < 20 || cost / looks < 45) {
      const list = place(o.me ? [...bodies, o.me] : bodies);
      shadows(list);
      const from = performance.now();
      if (list.length) { people(x, w, h, dpr, list.map((v) => v.fig), t); cost += performance.now() - from; looks++; }
      if (looks > 200) [cost, looks] = [cost / 2, looks / 2];
    }
    glass = false;
    flat(pane, alpha("#dcecff", 0.2));
    x.restore();
    // Light running across the glass, and the joins between the panels
    for (const gx of [-3.1, 0.3, 2.6]) flat([[gx, 0.12, D], [gx + 0.9, 2.5, D], [gx + 1.25, 2.5, D], [gx + 0.35, 0.12, D]], alpha("#ffffff", 0.13));
    for (let gx = -3; gx <= 3; gx += 1.5) flat([[gx - 0.008, 0.12, D], [gx - 0.008, 2.5, D], [gx + 0.008, 2.5, D], [gx + 0.008, 0.12, D]], alpha("#b9b2d2", 0.75));
    for (const [a, b] of [[0.07, 0.13], [2.49, 2.55]] as const) flat([[-W + 0.1, a, D], [-W + 0.1, b, D], [W - 0.1, b, D], [W - 0.1, a, D]], "#ffffff");
  }
  const list = place(bodies);
  shadows(list);
  if (list.length) people(x, w, h, dpr, list.map((v) => v.fig), t);
  const hits: Hit[] = list.map((v) => {
    const tall = v.fig.s * 1.72 * (v.b.low ? 0.78 : 1);
    return { id: v.b.d.id, x: v.px, y: v.py - tall / 2, w: v.fig.s * 0.6, h: tall, far: v.far };
  });
  // Names over their heads, moved up where someone nearer has theirs in the way
  const names: { v: (typeof list)[number]; y: number; r: number; size: number }[] = [];
  list.map((v, i) => ({ v, hit: hits[i]! })).reverse().forEach(({ v, hit }) => {
    if (!v.b.tag) return;
    const size = Math.max(11, Math.min(15, v.fig.s * 0.1));
    x.font = `700 ${size}px system-ui`;
    const r = x.measureText(v.b.tag).width / 2 + size * 0.6;
    let y = Math.max(size, hit.y - hit.h / 2 - size * 0.9);
    for (let n = 0; n < 6; n++) {
      const other = names.find((q) => Math.abs(q.v.px - v.px) < q.r + r && Math.abs(q.y - y) < (q.size + size) * 0.82);
      if (!other) break;
      y = other.y - (other.size + size) * 0.86;
    }
    if (y > size * 0.8) names.push({ v, y, r, size });
  });
  x.textAlign = "center";
  x.textBaseline = "middle";
  for (const { v, y, r, size } of names) {
    const on = v.b.d.id === o.pick;
    x.fillStyle = on ? "#e0568f" : alpha("#ffffff", 0.88);
    x.beginPath();
    x.roundRect(v.px - r, y - size * 0.8, r * 2, size * 1.6, size * 0.8);
    x.fill();
    x.fillStyle = on ? "#ffffff" : "#5a3d6a";
    x.font = `700 ${size}px system-ui`;
    x.fillText(v.b.tag!, v.px, y + 0.5);
  }
  return hits;
}
