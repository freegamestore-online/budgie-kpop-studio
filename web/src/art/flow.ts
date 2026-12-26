// Keeps people moving smoothly: when a pose would jump, they carry on from where they are and ease into it.
import { type Pose, REST } from "./look.ts";
type Key = keyof Pose;
type Track = { at: number; dt: number; to: Pose; v: Pose; off: Pose; ov: Pose; since: number; out: Pose; sure: boolean };
const KEYS = Object.keys(REST) as Key[];
/** How far something may stray from its path in one frame before it counts as a jump: degrees, or shares of a turn. */
const JUMP: Partial<Record<Key, number>> = { turn: 0.06, front: 0.04, grip: 0.04, lv: 0.04, rv: 0.04, lq: 0.04, rq: 0.04, arms: 0.1, lo: 0.12, lu: 0.12, lt: 0.12, le: 0.12, ro: 0.12, ru: 0.12, rt: 0.12, re: 0.12 };
const SPEED = 9;
const TAU = Math.PI * 2;
const tracks = new Map<string | number, Track>();
const zero = () => Object.fromEntries(KEYS.map((k) => [k, 0])) as unknown as Pose;
/** What is left of an offset after `s` seconds, and how fast it still changes. */
const left = (o: number, v: number, s: number) => {
  const e = Math.exp(-SPEED * s);
  const c = v + SPEED * o;
  return [(o + c * s) * e, (c - SPEED * (o + c * s)) * e] as const;
};
/** The pose to draw now for one person. `now` is in milliseconds. `sure` means the poses already follow a smooth path, as in a dance, however fast it goes. */
export function flow(id: string | number, pose: Pose, now: number, sure = false): Pose {
  const f = tracks.get(id);
  const dt = f ? (now - f.at) / 1000 : 9;
  if (!f || dt > 0.6 || dt < 0) {
    if (tracks.size > 60) tracks.clear();
    tracks.set(id, { at: now, dt: 0, to: pose, v: zero(), off: zero(), ov: zero(), since: now, out: pose, sure });
    return pose;
  }
  if (dt < 0.002) return f.out;
  const s = (now - f.since) / 1000;
  const [off, ov, v, out] = [zero(), zero(), zero(), { ...pose }];
  for (const k of KEYS) {
    let step = pose[k] - f.to[k];
    if (k === "turn") step -= Math.round(step / TAU) * TAU;
    if (k === "yaw") step -= Math.round(step / 360) * 360;
    const [o, w] = left(f.off[k], f.ov[k], s);
    const stray = f.dt ? step - f.v[k] * dt : step;
    if (!(sure && f.sure) && Math.abs(stray) > (JUMP[k] ?? 2.5)) {
      // Start from what was last shown, at the speed it was moving
      const [o0, w0] = left(f.off[k], f.ov[k], s - dt);
      const pace = dt > 0.05 || f.sure !== sure ? 0 : f.v[k] + w0;
      off[k] = o0 - step + pace * dt;
      ov[k] = pace;
      v[k] = 0;
    } else {
      off[k] = o;
      ov[k] = w;
      v[k] = step / dt;
    }
    out[k] = pose[k] + off[k];
  }
  tracks.set(id, { at: now, dt, to: pose, v, off, ov, since: now, out, sure });
  return out;
}
