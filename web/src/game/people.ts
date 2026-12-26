import { type Fit, type Look } from "../art/look.ts";
import { AUDITION, clamp, type Four, type Hall, type Idol, int, LINE, type Line, MAX_GROUPS, MAX_TRAINEES, pick, PLACES, type Queue, rnd, SHOW_MAX, shuffle, SIGN, type State } from "./core.ts";
import { NAMES, TRAITS } from "./data.ts";

export const everyone = (s: State) => [...s.trainees, ...s.signed, ...s.audition];
export const who = (s: State, id: number) => everyone(s).find((i) => i.id === id)!;
export const crew = (s: State, ids: number[]) => ids.map((i) => who(s, i)).filter(Boolean);
const NATURAL = ["#1b1618", "#2a1c1a", "#38241e", "#4b3026", "#231e28", "#65402d", "#7d5238"];
const DYED = ["#c9a27a", "#e6cfa6", "#b8545a", "#8d9ad6", "#d79ac0", "#7a5bb0", "#5f8f8a", "#c8c4d4"];
export const HAIR_COLOURS = [...NATURAL, ...DYED, "#3f6fc0", "#e07a4a"];
export const LIPS = ["#d9767a", "#c9505c", "#e58f86", "#a83a48", "#d86a9a", "#b8705c"];
export const SHADOWS = ["", "#c98a78", "#a86ac0", "#5a86c0", "#d8a04a", "#5a4a5a", "#e08ab0", "#58a890"];
/** Hairstyles for girls, all long, and for boys. */
export const FEM = [0, 1, 2, 3, 4, 5, 6, 7, 15];
export const MASC = [8, 9, 10, 11, 12, 13, 14];
export const hairFor = (man: boolean) => (man ? MASC : FEM);
/** Where a person starts: 0 still a beginner, 1 in the middle, 2 a standout. */
type Tier = 0 | 1 | 2;
/** Most trainees are 13 to 15, since training and the show take a long time. */
export const AGE_MIX = [13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 16, 17];
/** Hair at an audition: mostly black, a few very dark brown. Some have lighter ends. */
const BLACK = ["#1b1618", "#1f1a1e", "#231e28"];
const BROWN = ["#2a1c1a", "#35231d"];
const LIGHTS = ["#7a4c34", "#8f5f42", "#a06c48"];
export const naturalHair = (s: { r: number }) => ({ hairC: pick(s, rnd(s) < 0.8 ? BLACK : BROWN), tipC: rnd(s) < 0.22 ? pick(s, LIGHTS) : "" });
/** Mostly down or in a ponytail. Pigtails, buns and braids are rare. */
export const girlHair = (s: { r: number }) => { const r = rnd(s); return r < 0.12 ? pick(s, [4, 4, 7, 15]) : r < 0.42 ? 3 : pick(s, [0, 1, 2, 5, 6]); };
/** What people wear to an audition: a top and what goes with it. */
export const GIRL_FITS: [number, number][] = [[1, 2], [1, 2], [5, 2], [0, 2], [3, 2], [1, 3], [5, 3], [0, 6], [3, 6], [7, 6], [0, 1], [2, 1], [3, 5], [7, 5], [5, 0], [1, 0], [0, 4]];
export const BOY_FITS: [number, number][] = [[0, 6], [3, 6], [7, 6], [1, 6], [0, 1], [2, 1], [3, 5], [7, 5], [5, 0], [1, 0], [1, 1], [0, 4], [3, 4], [2, 0]];
const LOW = [10, 22, 34];
const WIDE = [16, 26, 24];
function person(s: State, n: (typeof NAMES)[number], tier: Tier = 1): Idol {
  const strong = int(s, 0, 3);
  const st = [0, 1, 2, 3].map((k) => Math.round(clamp(LOW[tier]! + rnd(s) * WIDE[tier]! + (k === strong ? [6, 17, 22][tier]! + rnd(s) * [4, 13, 12][tier]! : 0), 8, 84))) as Four;
  // Chinatsu keeps her twin tails: the first person anyone met
  const hair = n.n === "Chinatsu" ? 4 : n.man ? pick(s, MASC) : girlHair(s);
  const { hairC, tipC } = naturalHair(s);
  const age = pick(s, AGE_MIX);
  const [top, bottom] = pick(s, n.man ? BOY_FITS : GIRL_FITS);
  const lip = n.man ? "#c98078" : pick(s, LIPS);
  const look: Look = {
    skin: pick(s, [0, 0, 1, 1, 1, 2, 2, 3]), face: int(s, 0, 3), eye: int(s, 0, 4), iris: pick(s, ["#4a2f24", "#5f3d2a", "#3a2a2c", "#6e4a30", "#4c3a44"]), brow: int(s, 0, 2),
    lip, mark: rnd(s) < 0.3 ? int(s, 1, 3) : 0, man: n.man, tall: (n.man ? 1.0 : 0.945) + (age - 13) * 0.011 + rnd(s) * 0.035, hair, hairC, tipC, shadow: "", gem: 0,
  };
  const c = pick(s, n.man ? ["#a5dcf2", "#b2ead0", "#ffe3a6", "#f4f6fb", "#c3cde6", "#9fb4dc", "#cfd9c4"] : ["#ffb3d1", "#c9b6f7", "#a5dcf2", "#b2ead0", "#ffe3a6", "#fff1f7", "#ffc4b2"]);
  const fit: Fit = { hair, hairC, tipC, lip, shadow: "", gem: 0, top, coat: 0, bottom, shoes: !n.man && (bottom === 2 || bottom === 3) && rnd(s) < 0.5 ? 2 : 0, acc: rnd(s) < 0.08 ? 4 : 0, c1: c, c2: pick(s, n.man ? ["#5b6fae", "#4f8f8a", "#5f8fd0"] : ["#8a6fc4", "#f07fb0", "#5f8fd0"]), c3: pick(s, n.man ? ["#8fb4e3", "#6f8fcb", "#6b7488", "#d9d3c3", "#5b6fae"] : ["#8fb4e3", "#6f8fcb", "#cbbdf2", "#f4ecfb", "#5b6fae"]), pat: 0 };
  return { id: s.next++, n: n.n, h: n.h, man: n.man, from: n.from, age, look, s: st, trait: int(s, 0, TRAITS.length - 1), en: 100, fit };
}
/** Hair, eyes, face, brows and beauty mark in one short word. */
const faceOf = ({ look: l }: Idol) => [l.hair, l.eye, l.face, l.brow, l.mark].join("");
/** Someone who doesn't look like anybody you already know. */
function stranger(s: State, n: (typeof NAMES)[number], tier: Tier, taken: Set<string>): Idol {
  let i = person(s, n, tier);
  for (let k = 0; k < 12 && taken.has(faceOf(i)); k++) i = { ...person(s, n, tier), id: i.id };
  taken.add(faceOf(i));
  return i;
}
/** What an audition costs. A company with almost no money left gets one for free, so it can always start again. */
export const auditionFee = (s: State) => (s.cash < AUDITION + 4 * SIGN ? 0 : AUDITION);
export const signFee = (s: State) => (s.cash < SIGN ? 0 : SIGN);
/** Remember who has been in the room, so that nobody comes back as someone new. */
function meet(s: State, h = s.hall, line = s.audition) {
  if (!h) return;
  const seen = line.slice(0, h.step ? line.length : h.at + 1);
  s.met = [...new Set([...(s.met ?? []), ...seen.map((i) => i.real ?? i.n)])];
  s.faces = [...new Set([...(s.faces ?? []), ...seen.map(faceOf)])].slice(-400);
}
/** Hold an audition for girls or for boys, never both. The first is free. */
export function hold(s: State, free = false, boys = s.hall?.boys ?? false): boolean {
  const used = new Set([...s.trainees, ...s.signed].map((i) => i.real ?? i.n));
  const met = s.met ?? [];
  const all = shuffle(s, NAMES.filter((n) => n.man === boys && !used.has(n.n)));
  // Only people you have never met. After very many auditions the names met longest ago go to someone new.
  const open = all.filter((n) => !met.includes(n.n));
  if (open.length < LINE) open.push(...all.filter((n) => met.includes(n.n)).sort((a, b) => met.indexOf(a.n) - met.indexOf(b.n)).slice(0, LINE - open.length));
  if (!open.length) return false;
  if (!free) s.cash -= auditionFee(s);
  // Mostly Korea, then Japan, then China, Thailand and Korean trainees raised abroad
  const want = { Korea: 13, Japan: 5, China: 2, Thailand: 2, Seoul: 2 };
  const list = Object.entries(want).flatMap(([from, k]) => open.filter((n) => n.from.startsWith(from)).slice(0, k));
  list.push(...open.filter((n) => !list.includes(n)).slice(0, LINE - list.length));
  // Some of the line are still beginners and a few are standouts, so listening pays off
  const tiers = shuffle(s, list.map((_, i): Tier => (i < list.length * 0.32 ? 0 : i < list.length * 0.56 ? 2 : 1)));
  const taken = new Set([...(s.faces ?? []), ...[...s.trainees, ...s.signed].map(faceOf)]);
  s.audition = shuffle(s, list).map((n, i) => stranger(s, n, tiers[i]!, taken));
  s.hall = { boys, step: 0, at: 0, song: 0, rate: {}, talk: {} };
  s.before = undefined;
  return true;
}
/** Change to a boy group or back to a girl group. Free, and the people you leave wait with their stars. */
export function swapKind(s: State) {
  const h = s.hall!;
  const { other, ...rest } = h;
  const now: Queue = { line: s.audition, hall: { ...rest, see: undefined } };
  if (other) {
    s.audition = other.line;
    s.hall = other.hall;
  } else hold(s, true, !h.boys);
  s.hall!.other = now;
}
/** Until the survival show starts, the last audition can be opened again: the choices are taken back and paid back. */
export const canReopen = (s: State) => !!s.before && !s.hall && !s.show;
export function reopen(s: State) {
  if (!canReopen(s)) return;
  const b = s.before!;
  const back = new Map(s.trainees.filter((i) => b.ids.includes(i.id)).map((i) => [i.id, i]));
  s.trainees = s.trainees.filter((i) => !back.has(i.id));
  s.cash += b.paid ?? SIGN * back.size;
  s.audition = b.line.map((i) => back.get(i.id) ?? i);
  s.hall = b.hall;
  s.before = undefined;
}
/** Your stars for someone, as an average out of five. Zero means you gave none. */
export function rated(s: State, id: number): number {
  const l = (s.hall?.rate[id] ?? []).filter(Boolean);
  return l.length ? l.reduce((a, v) => a + v, 0) / l.length : 0;
}
/** Give one to five stars: 0 singing, 1 emotion, 2 dance, 3 visuals, 4 how they came across when you talked. */
export function rate(s: State, id: number, k: number, v: number) {
  if (s.hall) (s.hall.rate[id] ??= [0, 0, 0, 0, 0])[k] = v;
}
/** Add to the script of what was said. */
export function said(s: State, id: number, ...lines: Line[]) {
  if (s.hall) s.hall.talk[id] = [...(s.hall.talk[id] ?? []), ...lines].slice(-14);
}
/** Give someone a stage name, or their own name back when it is empty. */
export function rename(s: State, id: number, name: string) {
  const i = who(s, id);
  const real = i.real ?? i.n;
  const next = name.trim();
  i.n = next || real;
  i.real = next && next !== real ? real : undefined;
}
/** Call the next person, or move on to the next part once everyone has had a turn. */
export function callNext(s: State) {
  const h = s.hall!;
  h.left = undefined;
  if (++h.at < s.audition.length && h.step < 3) return;
  h.at = 0;
  h.step = Math.min(3, h.step + 1) as Hall["step"];
}
/** Send someone home before the end. The line gets shorter. */
export function pass(s: State, id: number) {
  const at = s.audition.findIndex((i) => i.id === id);
  if (at < 0 || !s.hall || s.audition.length < 5) return;
  const left = { i: s.audition[at]!, at: s.hall.at, step: s.hall.step };
  meet(s);
  s.audition.splice(at, 1);
  s.hall.at--;
  callNext(s);
  s.hall.left = left;
}
/** Who was in the room just before, if you want them back after a slip. */
export function earlier(s: State): Idol | undefined {
  const h = s.hall!;
  return h.left?.i ?? (h.at ? s.audition[h.at - 1] : h.step ? s.audition[s.audition.length - 1] : undefined);
}
/** Go back to the person before. Someone just sent home comes back in too. */
export function callBack(s: State) {
  const h = s.hall!;
  if (h.left) {
    s.audition.splice(h.left.at, 0, h.left.i);
    h.at = h.left.at;
    h.step = h.left.step;
    h.left = undefined;
  } else if (h.at) h.at--;
  else if (h.step) {
    h.step = (h.step - 1) as Hall["step"];
    h.at = s.audition.length - 1;
  }
}
/** How many people this audition can still take. */
export const places = (s: State) => Math.max(0, Math.min(PLACES, MAX_TRAINEES - s.trainees.length, Math.max(4, Math.floor(s.cash / SIGN))));
/** Sign the chosen ones and send the others home. */
export function finish(s: State, ids: number[]) {
  meet(s);
  if (s.hall?.other) meet(s, s.hall.other.hall, s.hall.other.line);
  const before = s.hall && ids.length ? { line: s.audition, hall: { ...s.hall, see: undefined }, ids, paid: 0 } : undefined;
  const cash = s.cash;
  for (const id of ids) sign(s, id);
  if (before) before.paid = cash - s.cash;
  s.last = s.hall?.boys;
  // New faces make room for a new show
  if (ids.length && s.show?.phase === "done") s.show = undefined;
  s.audition = [];
  s.hall = undefined;
  s.before = before;
}
/** Group pictures put the leader and the youngest in front. */
export function front(m: Idol[], leader?: number): Idol[] {
  const young = (a: Idol, b: Idol) => a.age - b.age || a.look.tall - b.look.tall;
  const first = m.find((i) => i.id === leader) ?? [...m].sort(young).at(-1);
  const last = m.filter((i) => i !== first).sort(young)[0];
  return [first, last, ...m.filter((i) => i !== first && i !== last)].filter((i) => i !== undefined);
}
/** Free trainees of one kind, since groups are all girls or all boys. */
export const side = (s: State, boys: boolean) => s.trainees.filter((i) => i.man === boys);
/** Every new group starts with its own audition. This says if one was held since the last group of that kind. */
export const isFresh = (s: State, boys: boolean) => side(s, boys).some((i) => !i.old) && side(s, boys).length > 1;
export const canForm = (s: State) => s.groups.length < MAX_GROUPS && (isFresh(s, false) || isFresh(s, true));
/** Who goes into the survival show: the people from the new audition, with earlier trainees only when there are too few. */
export const line = (s: State, boys: boolean) => {
  const all = side(s, boys);
  const now = all.filter((i) => !i.old);
  return (now.length < 4 ? [...now, ...all.filter((i) => i.old).slice(0, 8 - now.length)] : now).slice(-SHOW_MAX);
};
/** Whoever there is more of. */
export const mostly = (m: Idol[]) => m.filter((i) => i.man).length * 2 > m.length;

export function sign(s: State, id: number): boolean {
  const i = s.audition.find((a) => a.id === id);
  if (!i || s.trainees.length >= MAX_TRAINEES) return false;
  s.cash -= signFee(s);
  s.audition = s.audition.filter((a) => a.id !== id);
  s.trainees.push(i);
  return true;
}
export function release(s: State, id: number) {
  const i = s.trainees.find((x) => x.id === id);
  if (i) s.met = [...new Set([...(s.met ?? []), i.real ?? i.n])];
  s.trainees = s.trainees.filter((x) => x !== i);
  if (s.show) for (const t of s.show.teams) t.ids = t.ids.filter((x) => x !== id);
}
export const lookOf = (i: Idol, fit: Fit = i.fit) => ({ id: i.id, look: i.look, fit });
