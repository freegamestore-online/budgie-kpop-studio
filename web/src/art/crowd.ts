// The fans at the front of the stage: ordinary people of every kind, cheering with light sticks.
import { castReady, handOf, people } from "./cast.ts";
import { type Logo, type Stick, stick } from "./goods.ts";
import { type C2, sheet } from "./kit.ts";
import { type Fit, type Look, type Pose, REST } from "./look.ts";
import type { Figure, Person } from "./people.ts";

/** [man, height, hairstyle, hair, ends, skin, top, jacket, colour, second colour, hat or glasses, pattern] */
const FANS: [number, number, number, string, string, number, number, number, string, string, number, number][] = [
  [0, 0.99, 0, "#1f1a1e", "", 1, 0, 0, "#f3c4d6", "#e88bb0", 0, 0],
  [0, 0.95, 3, "#35231d", "", 0, 3, 0, "#cdbdf0", "#8a6fc4", 0, 0],
  [1, 1.05, 9, "#231e28", "", 2, 3, 0, "#8fa9c9", "#5b6fae", 0, 0],
  [0, 1.02, 2, "#65402d", "#8f5f42", 1, 0, 5, "#fff1f7", "#7d97b8", 0, 0],
  [0, 0.93, 5, "#1b1618", "", 3, 7, 0, "#ffd98c", "#f2f2f2", 0, 0],
  [1, 1.0, 13, "#38241e", "", 0, 0, 2, "#f2efe9", "#59708f", 2, 0],
  [0, 1.0, 6, "#4b3026", "", 2, 4, 0, "#eef3ff", "#a5b8e8", 1, 0],
  [0, 0.96, 15, "#231e28", "", 0, 5, 0, "#b2dfcf", "#5fae90", 0, 0],
  [1, 1.03, 10, "#1b1618", "", 1, 7, 0, "#e9a9a0", "#ffffff", 0, 0],
  [0, 0.98, 1, "#2a1c1a", "#a06c48", 1, 0, 0, "#a5dcf2", "#ffffff", 8, 1],
];
export const fan = (i: number): Person => {
  const [m, tall, hair, hairC, tipC, skin, top, coat, c1, c2, acc, pat] = FANS[i]!;
  const look: Look = { skin, face: i % 4, eye: i % 5, iris: "#4a2f24", brow: i % 3, lip: "#d08a86", mark: 0, man: !!m, tall, hair, hairC, tipC, shadow: "", gem: 0 };
  const fit: Fit = { hair, hairC, tipC, lip: look.lip, shadow: "", gem: 0, top, coat, bottom: 1, shoes: 0, acc, c1, c2, c3: "#6f86ae", pat };
  return { id: 9000 + i, look, fit };
};
/** Ways to cheer. `u` sways from -1 to 1. */
const CHEERS: ((u: number) => Partial<Pose>)[] = [
  (u) => ({ la: 146 + u * 13, lf: 170 + u * 19, ra: 16, rf: 26, lean: u * 2.5, nod: u * 4 }),
  (u) => ({ la: 122 + u * 9, lf: 172 + u * 22, ra: 128, rf: 164 - u * 12, lean: u * 2, nod: u * 3 }),
  (u) => ({ la: 74 + u * 26, lf: 176 + u * 6, ra: 34, rf: 160, front: 0.4, nod: -u * 3 }),
];
const STEPS = 7;
type Shot = { img: HTMLCanvasElement; hand: [number, number]; tip: number };
const shots = new Map<string, Shot>();
/** One fan in one moment of a cheer, painted once and kept. `s` is points to a metre. */
function shot(i: number, way: number, u: number, s: number, dpr: number, facing: boolean, room: { left: number }): Shot | undefined {
  const key = [i, way, u, Math.round(s), dpr, facing].join();
  const had = shots.get(key);
  if (had) return had;
  if (!room.left) {
    // Until this moment is painted, show the nearest one that is
    for (let d = 1; d < STEPS; d++) for (const v of [u - d, u + d]) { const near = shots.get([i, way, v, Math.round(s), dpr, facing].join()); if (near) return near; }
    return undefined;
  }
  room.left--;
  const [w, h] = [s * 1.5, s * 1.35];
  const [img, x] = sheet(w * dpr, h * dpr);
  x.scale(dpr, dpr);
  const d = fan(i);
  const v = (u / (STEPS - 1)) * 2 - 1;
  const f: Figure = { d, x: w / 2, y: s * 2.13, s, pose: { ...REST, ...CHEERS[way]!(v), turn: facing ? 0 : Math.PI + ((i % 3) - 1) * 0.22, grip: 0.95 }, mood: i % 2 ? "joy" : "smile", still: true };
  people(x, w, h, dpr, [f], 1);
  if (!facing) {
    // They stand in the dark, with the stage lighting them from in front
    x.globalCompositeOperation = "source-atop";
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(74,40,110,0.16)");
    g.addColorStop(1, "rgba(58,28,92,0.62)");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
  }
  const out: Shot = { img, hand: handOf(f, "l"), tip: (facing ? -1 : 1) * v * 0.34 };
  if (shots.size > 260) shots.clear();
  shots.set(key, out);
  return out;
}
/** Paint a crowd along the bottom of a picture. `size` is points to a metre; `full` from 0 to 1 says how packed it is. */
export function crowd(x: C2, w: number, h: number, dpr: number, t: number, beat: number, o: { size: number; full: number; loud: number; light?: Stick; logo?: Logo; facing?: boolean; rows?: number; drop?: number }) {
  if (!castReady()) return;
  const s = o.size;
  const rows = o.rows ?? 2;
  const gap = s * 0.56;
  const n = Math.ceil(w / gap) + 1;
  const room = { left: 2 };
  const px = Math.min(2, dpr);
  for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) {
    const r = ((Math.imul(i * 73 + j * 191 + 7, 2654435761) >>> 8) % 1000) / 1000;
    if (((i * 7 + j * 3) % 10) / 10 >= o.full) continue;
    const who = (i * 3 + j * 4 + (i >> 2)) % FANS.length;
    const way = r < 0.62 ? 0 : r < 0.82 ? 1 : 2;
    // Most follow the music, each a little early or late, and nobody moves quite the same
    const phase = beat * Math.PI * 0.5 + (r - 0.5) * 1.3 + (way === 2 ? beat * Math.PI * 0.5 : 0) + (r > 0.9 ? t : 0);
    const u = Math.round(((Math.sin(phase) + 1) / 2) * (STEPS - 1));
    const img = shot(who, way, u, s * (o.facing ? 1 : 1 + j * 0.1), px, !!o.facing, room);
    if (!img) continue;
    const k = s * (o.facing ? 1 : 1 + j * 0.1);
    const jump = Math.abs(Math.sin(beat * Math.PI * 0.5 + r * 2)) * s * (0.02 + o.loud * (r > 0.45 ? 0.07 : 0.03));
    const cx = (i + (j % 2 ? 0.5 : 0) + (r - 0.5) * 0.3) * gap;
    const y = h - s * ((o.drop ?? 0.62) - j * 0.24) - jump - (r - 0.5) * s * 0.06;
    const [left, top] = [cx - k * 0.75, y - k * 0.75];
    if (o.light) {
      x.save();
      x.translate(left + img.hand[0], top + img.hand[1]);
      x.rotate(img.tip + (r - 0.5) * 0.2);
      stick(x, o.light, 0, -k * 0.2, k * 0.085, 0.85, o.logo);
      x.restore();
    }
    x.drawImage(img.img, left, top, k * 1.5, k * 1.35);
  }
}
