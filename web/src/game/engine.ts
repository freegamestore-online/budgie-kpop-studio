import { ACCS, BOTTOMS, COATS, type Fit, PATS, SHOES, TOPS } from "../art/look.ts";
import type { Cover, Logo, Stick } from "../art/goods.ts";
import type { Look } from "../art/look.ts";
import { luma } from "../art/kit.ts";
import { FORMS, MOVES } from "../art/pose.ts";
import { COACHES, CONCEPTS, COVER_SONGS, FANDOMS, GENRES, GROUP_NAMES, LETTERS, LINES, NAMES, PLANS, OLD_RIVALS, RIVALS, STATS, TITLES, TRAITS } from "./data.ts";

export type Four = [number, number, number, number];
export type Idol = { id: number; n: string; h: string; /** The name they were born with, once they have a stage name. */ real?: string; man: boolean; from: string; age: number; look: Look; s: Four; trait: number; en: number; fit: Fit };
export type Song = {
  title: string; genre: number; verse: number[]; chorus: number[]; beat: number[][]; words: [string, string, string];
  /** Who sings verse, chorus and rap. */
  parts: [number[], number[], number[]];
  by?: string;
};
export type Result = { week: number; total: number; parts: Part[]; money: number; cost: number; fans: number; rank: number; verdict: "loved" | "liked" | "shaky" | "flop" };
export type Part = { n: string; got: number; max: number; why: string };
export type Era = { concept: number; song: Song; moves: number[]; form: number; fits: Record<number, Fit>; cover: Cover; done: boolean[]; heat: number; result?: Result };
export type Goods = { on: boolean; price: number; sold: number };
export type Letter = { week: number; text: string; replies: string[]; promise?: number; kept?: boolean };
export type Group = {
  id: number; name: string; fandom: string; c1: string; c2: string; members: number[]; leader: number; logo: Logo; purse: number; fans: number; love: number;
  era: Era; past: Era[]; plan: number; stick: Stick; goods: Goods[]; tee: { c: string; pat: number }; card: { bg: number; mood: number }; letters: Letter[]; promise?: { week: number; title: string }; born: number; log: string[];
};
export type Team = { ids: number[]; song: number; learn: Four; mood: number; log: string; score?: number; parts?: Part[]; mvp?: number; heart?: number; sparks: { a: number; b: number; v: number }[] };
/** Trainees of one kind only: all girls or all boys. */
export type Show = { boys?: boolean; round: number; phase: "teams" | "practice" | "perform" | "wait" | "done"; day: number; teams: Team[]; points: Record<number, number>; next: number };
/** The audition room. Everyone says hello, then everyone sings, then everyone dances, then you choose. */
export type Hall = { boys: boolean; step: 0 | 1 | 2 | 3; at: number; song: number; rate: Record<number, number[]>; talk: Record<number, Line[]>; /** Someone called back in from the board. */ see?: number; /** Sent home a moment ago, in case it was a slip. */ left?: { i: Idol; at: number; step: Hall["step"] }; /** The people waiting for the other kind of audition, kept with your stars after a switch. */ other?: Queue };
type Queue = { line: Idol[]; hall: Hall };
/** One line of the script: 0 is you, 1 is the trainee, 2 is a note from the game. */
export type Line = [who: 0 | 1 | 2, text: string];
export type Past = { name: string; fandom: string; c1: string; c2: string; logo: Logo; weeks: number; best: number; fans: number; why: string };
export type Row = { t: string; by: string; heat: number; mine?: number };
export type State = {
  v: 1; company: string; r: number; next: number; week: number; cash: number; trainees: Idol[]; signed: Idol[]; groups: Group[]; past: Past[]; trend: number;
  show?: Show; hall?: Hall; /** The audition just finished, which can be opened again until the show starts. */ before?: Queue & { ids: number[] }; /** Everyone who ever stood in the audition room. */ met?: string[]; /** Which changes an old save has been through. */ tidy?: number; last?: boolean; audition: Idol[]; bonds: Record<string, number>; seen: Record<string, true>; rooms: number[]; chart: Row[]; news: string[]; goals: number[]; over?: boolean; helped: number;
};

export const START = 100;
export const SIGN = 1;
export const AUDITION = 3;
export const MAX_TRAINEES = 16;
/** How many people stand in the line at one audition. */
export const LINE = 24;
/** The most people one audition can send through to the survival show. */
export const PLACES = 12;
export const AGES: [number, number] = [13, 19];
export const MAX_GROUPS = 6;
/** Below this the public walks away and the group goes bankrupt. */
export const FLOP = 45;
export const SIZE: [number, number] = [2, 12];
export const PRICES = [10, 20, 35];
export const GOODS = ["Light stick", "Photo cards", "T-shirt", "Album"];
export const won = (n: number) => (n < 0 ? "-" : "") + (Math.abs(n) >= 1000 ? `₩${(Math.abs(n) / 1000).toFixed(1)}B` : `₩${Math.abs(n) < 10 ? Math.abs(Math.round(n * 10) / 10) : Math.round(Math.abs(n))}M`);
export const big = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n)}`);
const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/** The game's dice. They live in the save, so a week cannot be rolled again. */
export function rnd(s: { r: number }): number {
  s.r = (s.r + 0x6d2b79f5) | 0;
  let t = Math.imul(s.r ^ (s.r >>> 15), 1 | s.r);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const int = (s: { r: number }, a: number, b: number) => a + Math.floor(rnd(s) * (b - a + 1));
export const pick = <T,>(s: { r: number }, a: readonly T[]): T => a[Math.floor(rnd(s) * a.length)]!;
function shuffle<T>(s: { r: number }, a: readonly T[]): T[] {
  const o = [...a];
  for (let i = o.length - 1; i > 0; i--) {
    const j = int(s, 0, i);
    [o[i], o[j]] = [o[j]!, o[i]!];
  }
  return o;
}

export function begin(company: string, seed: number, boys = false): State {
  const s: State = {
    v: 1, company, r: seed | 0, next: 1, week: 1, cash: START, trainees: [], signed: [], groups: [], past: [], trend: 0, audition: [], bonds: {}, seen: {},
    rooms: [0, 0, 0, 0], chart: [], news: [`${company} opens its doors.`], goals: [], helped: 0,
  };
  s.tidy = 1;
  s.trend = int(s, 0, GENRES.length - 1);
  const hits = shuffle(s, TITLES);
  s.chart = RIVALS.slice(0, 9).map((by, i) => ({ t: hits[i]!, by, heat: 20 + rnd(s) * 70 }));
  hold(s, true, boys);
  return s;
}
export const songName = (s: { r: number }) => pick(s, TITLES);

// ---------- people ----------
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
const AGE_MIX = [13, 13, 13, 13, 13, 14, 14, 14, 14, 14, 15, 15, 15, 15, 16, 17];
/** Hair at an audition: mostly black, a few very dark brown. Some have lighter ends. */
const BLACK = ["#1b1618", "#1f1a1e", "#231e28"];
const BROWN = ["#2a1c1a", "#35231d"];
const LIGHTS = ["#7a4c34", "#8f5f42", "#a06c48"];
const naturalHair = (s: { r: number }) => ({ hairC: pick(s, rnd(s) < 0.8 ? BLACK : BROWN), tipC: rnd(s) < 0.22 ? pick(s, LIGHTS) : "" });
/** Mostly down or in a ponytail. Pigtails, buns and braids are rare. */
const girlHair = (s: { r: number }) => { const r = rnd(s); return r < 0.12 ? pick(s, [4, 4, 7, 15]) : r < 0.42 ? 3 : pick(s, [0, 1, 2, 5, 6]); };
/** What people wear to an audition: a top and what goes with it. */
const GIRL_FITS: [number, number][] = [[1, 2], [1, 2], [5, 2], [0, 2], [3, 2], [1, 3], [5, 3], [0, 6], [3, 6], [7, 6], [0, 1], [2, 1], [3, 5], [7, 5], [5, 0], [1, 0], [0, 4]];
const BOY_FITS: [number, number][] = [[0, 6], [3, 6], [7, 6], [1, 6], [0, 1], [2, 1], [3, 5], [7, 5], [5, 0], [1, 0], [1, 1], [0, 4], [3, 4], [2, 0]];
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
  const c = pick(s, ["#ffb3d1", "#c9b6f7", "#a5dcf2", "#b2ead0", "#ffe3a6", "#fff1f7", "#ffc4b2"]);
  const fit: Fit = { hair, hairC, tipC, lip, shadow: "", gem: 0, top, coat: 0, bottom, shoes: !n.man && (bottom === 2 || bottom === 3) && rnd(s) < 0.5 ? 2 : 0, acc: rnd(s) < 0.08 ? 4 : 0, c1: c, c2: pick(s, ["#8a6fc4", "#f07fb0", "#5f8fd0"]), c3: pick(s, ["#8fb4e3", "#6f8fcb", "#cbbdf2", "#f4ecfb", "#5b6fae"]), pat: 0 };
  return { id: s.next++, n: n.n, h: n.h, man: n.man, from: n.from, age, look, s: st, trait: int(s, 0, TRAITS.length - 1), en: 100, fit };
}
/** Remember who has been in the room, so that nobody comes back as someone new. */
function meet(s: State, h = s.hall, line = s.audition) {
  if (h) s.met = [...new Set([...(s.met ?? []), ...line.slice(0, h.step ? line.length : h.at + 1).map((i) => i.real ?? i.n)])];
}
/** Hold an audition for girls or for boys, never both. The first is free. */
export function hold(s: State, free = false, boys = s.hall?.boys ?? false): boolean {
  const used = new Set([...s.trainees, ...s.signed].map((i) => i.real ?? i.n));
  const met = new Set(s.met);
  // People you have not met come first
  const open = shuffle(s, NAMES.filter((n) => n.man === boys && !used.has(n.n))).sort((a, b) => Number(met.has(a.n)) - Number(met.has(b.n)));
  if (!open.length || (!free && s.cash < AUDITION)) return false;
  if (!free) s.cash -= AUDITION;
  // Mostly Korea, then Japan, then China, Thailand and Korean trainees raised abroad
  const want = { Korea: 13, Japan: 5, China: 2, Thailand: 2, Seoul: 2 };
  const list = Object.entries(want).flatMap(([from, k]) => open.filter((n) => n.from.startsWith(from)).slice(0, k));
  list.push(...open.filter((n) => !list.includes(n)).slice(0, LINE - list.length));
  // Some of the line are still beginners and a few are standouts, so listening pays off
  const tiers = shuffle(s, list.map((_, i): Tier => (i < list.length * 0.32 ? 0 : i < list.length * 0.56 ? 2 : 1)));
  s.audition = shuffle(s, list).map((n, i) => person(s, n, tiers[i]));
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
  s.cash += SIGN * back.size;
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
export const places = (s: State) => Math.max(0, Math.min(PLACES, MAX_TRAINEES - s.trainees.length, Math.floor(s.cash / SIGN)));
/** Sign the chosen ones and send the others home. */
export function finish(s: State, ids: number[]) {
  meet(s);
  if (s.hall?.other) meet(s, s.hall.other.hall, s.hall.other.line);
  const before = s.hall && ids.length ? { line: s.audition, hall: { ...s.hall, see: undefined }, ids } : undefined;
  for (const id of ids) sign(s, id);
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
/** Whoever there is more of. */
export const mostly = (m: Idol[]) => m.filter((i) => i.man).length * 2 > m.length;

export function sign(s: State, id: number): boolean {
  const i = s.audition.find((a) => a.id === id);
  if (!i || s.trainees.length >= MAX_TRAINEES || s.cash < SIGN) return false;
  s.cash -= SIGN;
  s.audition = s.audition.filter((a) => a.id !== id);
  s.trainees.push(i);
  return true;
}
export function release(s: State, id: number) {
  s.trainees = s.trainees.filter((i) => i.id !== id);
  if (s.show) for (const t of s.show.teams) t.ids = t.ids.filter((x) => x !== id);
}
export const lookOf = (i: Idol, fit: Fit = i.fit) => ({ id: i.id, look: i.look, fit });

// ---------- chemistry and balance ----------
const pair = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
/** How well two people work together, 0 to 100. */
export function chem(s: State, a: Idol, b: Idol): number {
  const h = { r: Math.imul(Math.min(a.id, b.id) * 7919 + Math.max(a.id, b.id) * 104729, 2654435761) | 0 };
  let v = 30 + rnd(h) * 45 + (s.bonds[pair(a.id, b.id)] ?? 0);
  if (a.trait === 0 || b.trait === 0) v += 7;
  if (a.trait === 4 || b.trait === 4) v -= 5;
  if (a.trait === 5 || b.trait === 5) v = Math.max(v, 52);
  return clamp(v);
}
export const known = (s: State, a: number, b: number) => !!s.seen[pair(a, b)];
function bond(s: State, ids: number[], n: number) {
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
    const k = pair(a, b);
    const shy = [who(s, a), who(s, b)].some((p) => p?.trait === 4) ? 1.6 : 1;
    s.bonds[k] = Math.min(45, (s.bonds[k] ?? 0) + n * shy);
  }));
}
export type Balance = { total: number; roles: { n: string; best: Idol; v: number }[]; team: number; notes: string[] };
/** A balanced group has someone strong in every role, and people who work well together. */
export function balance(s: State, m: Idol[]): Balance {
  if (m.length < 2) return { total: 0, roles: [], team: 0, notes: ["Pick at least two members."] };
  const free = [...m];
  const roles = [0, 1, 2, 3].map((k) => {
    const best = [...(free.length ? free : m)].sort((a, b) => b.s[k as 0]! - a.s[k as 0]!)[0]!;
    if (free.length > 4 - k - 1) free.splice(free.indexOf(best), 1);
    return { n: STATS[k]!, best, v: best.s[k as 0]! };
  });
  const pairs: { a: Idol; b: Idol; v: number }[] = [];
  m.forEach((a, i) => m.slice(i + 1).forEach((b) => pairs.push({ a, b, v: chem(s, a, b) })));
  const low = pairs.reduce((p, q) => (q.v < p.v ? q : p));
  const team = clamp(mean(pairs.map((p) => p.v)) - (low.v < 35 ? 6 : 0));
  const cover = mean(roles.map((r) => clamp((r.v - 28) * 1.55)));
  const total = Math.round(clamp(cover * 0.5 + team * 0.5));
  const notes: string[] = [];
  const weak = roles.reduce((p, q) => (q.v < p.v ? q : p));
  if (weak.v < 50) notes.push(`${weak.n} is the weak spot. ${weak.best.n} leads it with ${Math.round(weak.v)}.`);
  if (low.v < 42) notes.push(known(s, low.a.id, low.b.id) ? `${low.a.n} and ${low.b.n} clash.` : "Someone here may clash. The survival show would tell you who.");
  if (team >= 62) notes.push("They work well together.");
  if (!notes.length) notes.push("A steady mix. More practice together makes it stronger.");
  return { total, roles, team: Math.round(team), notes };
}
/** A good line-up of a given size, for a one-tap start. */
export function suggest(s: State, n: number, boys = mostly(s.trainees)): number[] {
  const left = side(s, boys);
  const got: Idol[] = [];
  while (got.length < n && left.length) {
    const next = left.map((c) => ({ c, v: got.length ? balance(s, [...got, c]).total + mean(c.s) * 0.2 : Math.max(...c.s) })).sort((a, b) => b.v - a.v)[0]!.c;
    got.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return got.map((i) => i.id);
}

// ---------- songs ----------
const BEATS: [number[], number[], number[]][] = [
  [[0, 4, 8, 12], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]],
  [[0, 3, 7, 10], [8], [0, 2, 3, 4, 6, 8, 10, 11, 12, 14, 15]],
  [[0, 4, 8, 12], [4, 12], [2, 6, 10, 14]],
  [[0, 4, 8, 12], [4, 12, 15], [2, 6, 10, 14]],
  [[0, 5, 10], [4, 12], [0, 2, 4, 6, 8, 10, 12, 14]],
  [[0, 10], [8], [0, 4, 8, 12]],
];
const CLAPS = [[4, 12, 14], [4, 12], [4, 12], [4, 7, 12], [7, 12], [8]];
export const beatOf = (g: number) => [...BEATS[g]!, CLAPS[g]!].map((on) => Array.from({ length: 16 }, (_, i) => (on.includes(i) ? 1 : 0)));
/** A tune: sixteen steps, each a row from 0 (low) to 7 (high) or -1 for a rest. */
export function tune(s: { r: number }, high: boolean): number[] {
  const shape = pick(s, [[1, 1, 0, 1, 1, 0, 1, 0], [1, 0, 1, 1, 0, 1, 1, 0], [1, 1, 1, 0, 1, 0, 1, 0], [1, 0, 1, 0, 1, 1, 1, 0]]);
  let at = high ? int(s, 4, 6) : int(s, 1, 4);
  const half = shape.map((on) => {
    if (!on) return -1;
    at = Math.max(high ? 2 : 0, Math.min(high ? 7 : 5, at + pick(s, [-2, -1, -1, 0, 1, 1, 2])));
    return at;
  });
  const back = [...half];
  if (high) back[6] = 7 - int(s, 0, 2);
  else back[4] = int(s, 1, 5);
  return [...half, ...back];
}
export function write(s: { r: number }, genre: number, ids: number[] = [], title = songName(s)): Song {
  return { title, genre, verse: tune(s, false), chorus: tune(s, true), beat: beatOf(genre), words: [pick(s, LINES.verse), pick(s, LINES.chorus), pick(s, LINES.rap)], parts: [ids.slice(0, 2), ids, ids.slice(-1)] };
}
export function cover(i: number): Song {
  const c = COVER_SONGS[i]!;
  return { ...write({ r: i * 977 + 5 }, c.g, [], c.t), by: c.by };
}
function autoParts(m: Idol[]): Song["parts"] {
  const by = (k: 0 | 2) => [...m].sort((a, b) => b.s[k] - a.s[k]);
  const third = Math.max(1, Math.round(m.length / 3));
  return [by(0).slice(0, third).map((i) => i.id), m.map((i) => i.id), by(2).slice(0, Math.max(1, Math.round(m.length / 4))).map((i) => i.id)];
}
/** Marks a song out of 100 and says why. */
export function songScore(song: Song, concept: number, m: Idol[], trend: number): { v: number; why: string; tips: string[] } {
  const notes = song.chorus.filter((n) => n >= 0);
  const tips: string[] = [];
  let v = 8;
  const repeat = song.chorus.slice(0, 8).filter((n, i) => n >= 0 && n === song.chorus[i + 8]).length;
  if (repeat >= 3) v += 16;
  else tips.push("Repeat part of the chorus tune so fans remember it.");
  const lift = mean(notes) - mean(song.verse.filter((n) => n >= 0));
  if (notes.length && lift >= 1.5) v += 14;
  else tips.push("Make the chorus higher than the verse.");
  if (notes.length >= 7 && notes.length <= 14) v += 10;
  else tips.push(notes.length < 7 ? "The chorus tune needs more notes." : "Leave a few gaps in the chorus to breathe.");
  let leap = 0;
  let prev = -1;
  for (const n of song.chorus) if (n >= 0) {
    if (prev >= 0) leap = Math.max(leap, Math.abs(n - prev));
    prev = n;
  }
  if (leap <= 4) v += 8;
  else tips.push("One jump in the chorus is too big to sing.");
  const hits = song.beat.map((r) => r.filter(Boolean).length);
  if (hits[0]! >= 2 && hits[1]! + hits[3]! >= 2 && hits[2]! >= 3) v += 10;
  else tips.push("The beat needs a kick, a snare and hats.");
  if (CONCEPTS[concept]!.genres.includes(song.genre)) v += 12;
  else tips.push(`${GENRES[song.genre]!.n} is not a natural fit for a ${CONCEPTS[concept]!.n} era.`);
  const best = (k: 0 | 2) => [...m].sort((a, b) => b.s[k] - a.s[k]).slice(0, Math.max(1, Math.round(m.length / 2)));
  const pairs = [[0, 0], [2, 2]] as const;
  for (const [part, k] of pairs) {
    const ids = song.parts[part];
    if (ids.length && m.length && ids.every((id) => best(k).some((b) => b.id === id))) v += 5;
    else tips.push(part ? "Give the rap to your strongest rappers." : "Give the verse to your strongest singers.");
  }
  if (m.some((i) => i.trait === 6)) v += 5;
  if (song.genre === trend) v += 4;
  return { v: Math.min(100, v), why: tips[0] ?? "Catchy, singable and right for the era.", tips };
}
export function danceScore(moves: number[], form: number, concept: number, song: Song, m: Idol[]): { v: number; why: string; tips: string[] } {
  const want = [CONCEPTS[concept]!.feel, GENRES[song.genre]!.feel];
  const tips: string[] = [];
  const fit = moves.filter((i) => want.includes(MOVES[i]!.feel)).length / Math.max(1, moves.length);
  const kinds = new Set(moves).size;
  let v = 6 + fit * 44 + (kinds / 4) * 18;
  if (fit < 0.7) tips.push(`Use more ${want[0] === want[1] ? want[0] : `${want[0]} or ${want[1]}`} moves for this era.`);
  if (kinds < 4) tips.push("Four different moves keep people watching.");
  const skill = mean(m.map((i) => i.s[1]));
  const hard = moves.filter((i) => [4, 5, 10, 13].includes(i)).length;
  if (hard >= 1) v += skill > 48 ? 14 : 4;
  else tips.push("One showpiece move gives fans something to copy.");
  if (hard >= 2 && skill <= 48) {
    v -= 8;
    tips.push("These moves are too hard for them right now.");
  }
  const goodForm = m.length <= 4 ? [0, 1, 4, 5] : m.length <= 7 ? [0, 1, 2, 5] : [0, 2, 3, 4];
  if (goodForm.includes(form)) v += 14;
  else tips.push(`${FORMS[form]} looks thin or crowded with ${m.length} people.`);
  return { v: clamp(Math.round(v)), why: tips[0] ?? "Clean, fresh and easy to copy.", tips };
}

// ---------- styling ----------
export function dress(s: { r: number }, i: Idol, concept: number, cols = pick(s, CONCEPTS[concept]!.cols), recolour = true): Fit {
  const c = CONCEPTS[concept]!;
  const flip = rnd(s) < 0.35;
  let bottom = pick(s, c.bottoms);
  if (i.man && (bottom === 2 || bottom === 3)) bottom = pick(s, [0, 1]);
  const top = i.man && pick(s, c.tops) === 4 ? 1 : pick(s, c.tops);
  const hair = rnd(s) < 0.6 ? i.look.hair : pick(s, hairFor(i.man));
  let acc = rnd(s) < 0.65 ? pick(s, c.accs) : 0;
  if (i.man && (acc === 5 || acc === 9)) acc = 7;
  return {
    hair, hairC: recolour && rnd(s) < 0.45 ? pick(s, HAIR_COLOURS) : i.fit.hairC, tipC: rnd(s) < 0.15 ? cols[2] : "", lip: i.man ? "#c98078" : pick(s, LIPS), shadow: i.man ? "" : pick(s, SHADOWS), gem: !i.man && rnd(s) < 0.2 ? int(s, 1, 3) : 0,
    top: i.man && top === 4 ? 1 : top, coat: pick(s, c.coats), bottom, shoes: int(s, 0, SHOES.length - 1), acc,
    c1: flip ? cols[1] : cols[0], c2: flip ? cols[0] : cols[1], c3: pick(s, [cols[1], cols[2], "#23232c"]), pat: rnd(s) < 0.6 ? 0 : int(s, 1, PATS.length - 1),
  };
}
const near = (a: string, b: string) => {
  const v = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [v(a), v(b)];
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!) < 70;
};
export function styleScore(g: Pick<Group, "past">, era: Pick<Era, "concept" | "fits">, m: Idol[]): { v: number; why: string; tips: string[] } {
  const c = CONCEPTS[era.concept]!;
  const tips: string[] = [];
  const fits = m.map((i) => era.fits[i.id] ?? i.fit);
  const match = mean(fits.map((f) => Number(c.tops.includes(f.top)) * 0.4 + Number(c.coats.includes(f.coat)) * 0.35 + Number(c.bottoms.includes(f.bottom) || f.bottom === 0) * 0.25));
  const share = mean(fits.map((f) => Number(fits.filter((o) => o !== f && [o.c1, o.c2, o.c3].some((x) => near(x, f.c1) || near(x, f.c2))).length >= Math.min(2, fits.length - 1))));
  const kinds = new Set(fits.map((f) => `${f.top}${f.coat}${f.bottom}`)).size / fits.length;
  const last = g.past.at(-1);
  const fresh = last ? mean(m.map((i) => Number(JSON.stringify([last.fits[i.id]?.hair, last.fits[i.id]?.hairC, last.fits[i.id]?.c1]) !== JSON.stringify([era.fits[i.id]?.hair, era.fits[i.id]?.hairC, era.fits[i.id]?.c1])))) : 1;
  const v = 4 + match * 46 + share * 22 + Math.min(1, kinds * 1.5) * 10 + fresh * 14 + (m.some((i) => i.trait === 7) ? 6 : 0);
  if (match < 0.6) tips.push(`More pieces should say ${c.n}. The wardrobe tells you which ones do.`);
  if (share < 0.7) tips.push("Share a colour across the group so they read as one team.");
  if (kinds * 1.5 < 0.8) tips.push("Give everyone a slightly different outfit.");
  if (fresh < 0.6) tips.push("Change hair or colours. It looks like the last era.");
  return { v: clamp(Math.round(v)), why: tips[0] ?? "One team, one story, nobody the same.", tips };
}

// ---------- groups ----------
export function newEra(s: State, m: Idol[], concept: number): Era {
  const c = CONCEPTS[concept]!;
  const song = write(s, rnd(s) < 0.5 ? c.genres[0]! : int(s, 0, GENRES.length - 1), m.map((i) => i.id));
  const cols = pick(s, c.cols);
  const fits: Era["fits"] = {};
  for (const i of m) fits[i.id] = dress(s, i, rnd(s) < 0.35 ? concept : int(s, 0, CONCEPTS.length - 1), rnd(s) < 0.5 ? cols : undefined, false);
  return { concept, song, moves: [0, 0, 0, 0].map(() => int(s, 0, MOVES.length - 1)), form: int(s, 0, 5), fits, cover: { bg: int(s, 0, 5), art: 0, c1: cols[0], c2: cols[1] }, done: [false, false, false, false], heat: 0 };
}
export type Draft = { name: string; fandom: string; ids: number[]; c1: string; c2: string; concept: number; logo: Logo; purse: number };
export function draft(s: State): Draft {
  const used = new Set([...s.groups, ...s.past].map((g) => g.name));
  const concept = int(s, 0, CONCEPTS.length - 1);
  const [c1, c2] = pick(s, [["#7a5bd0", "#ff8fb0"], ["#1f7a5c", "#ffd84d"], ["#2456c9", "#7fe0ff"], ["#c2325f", "#ffc46b"], ["#30283f", "#c9b6ff"], ["#d9532c", "#ffe08a"]] as [string, string][]);
  return { name: GROUP_NAMES.find((n) => !used.has(n)) ?? "", fandom: pick(s, FANDOMS), ids: [], c1, c2, concept, logo: { mark: int(s, 0, 9), font: 0, layout: 0, c: c1, c2 }, purse: 40 };
}
export function form(s: State, d: Draft): Group | undefined {
  const m = crew(s, d.ids).filter((i) => s.trainees.includes(i));
  if (m.some((i) => i.man !== m[0]!.man) || m.length < SIZE[0] || m.length > SIZE[1] || s.cash < d.purse || s.groups.length >= MAX_GROUPS) return;
  s.cash -= d.purse;
  s.before = undefined;
  s.trainees = s.trainees.filter((i) => !m.includes(i));
  s.signed.push(...m);
  if (s.show) {
    for (const t of s.show.teams) t.ids = t.ids.filter((id) => !d.ids.includes(id));
    if (s.show.phase === "done" || side(s, !!s.show.boys).length < 4) s.show = undefined;
  }
  const g: Group = {
    id: s.next++, name: d.name.trim() || "New Group", fandom: d.fandom.trim() || "Friends", c1: d.c1, c2: d.c2, members: m.map((i) => i.id), leader: [...m].sort((a, b) => b.age - a.age || b.s[3] - a.s[3])[0]!.id, logo: d.logo,
    purse: d.purse, fans: 200, love: 50, era: newEra(s, m, d.concept), past: [], plan: 0, stick: { shape: int(s, 0, 7), c: luma(d.c1) < 0.3 ? d.c2 : d.c1, grip: "#ffffff" }, goods: GOODS.map(() => ({ on: false, price: 1, sold: 0 })), tee: { c: "#ffffff", pat: 0 }, card: { bg: 0, mood: 1 }, letters: [], born: s.week, log: [],
  };
  s.groups.push(g);
  say(s, `${g.name} is formed with ${m.length} members.`);
  return g;
}
export const invest = (s: State, g: Group, n: number) => {
  if (n > 0 ? s.cash < n : g.purse + n < 0) return false;
  s.cash -= n;
  g.purse += n;
  return true;
};
export const releaseCost = (g: Group) => 11 + g.members.length * 1.2;
export const upkeep = (g: Group) => 1 + g.members.length * 0.45;
const say = (s: State, t: string) => (s.news = [t, ...s.news].slice(0, 30));

/** What the public would think of an era today. Nothing here is hidden from the player. */
export function judge(s: State, g: Group, era = g.era): { total: number; parts: Part[] } {
  const m = crew(s, g.members);
  const bal = balance(s, m);
  const w = GENRES[era.song.genre]!.w;
  const need = w[0] + w[1] + w[2];
  const top = (k: number) => mean(m.map((i) => i.s[k as 0]!).sort((a, b) => b - a).slice(0, Math.max(1, Math.ceil(m.length / 2))));
  const energy = mean(m.map((i) => i.en));
  const act = clamp(((top(0) * w[0] + top(1) * w[1] + top(2) * w[2]) / need - 14) * 1.05 + top(3) * 0.14 - Math.max(0, 60 - energy) * 0.5 + (m.some((i) => i.trait === 3) ? 5 : 0));
  const so = songScore(era.song, era.concept, m, s.trend);
  const st = styleScore(g, era, m);
  const da = danceScore(era.moves, era.form, era.concept, era.song, m);
  const part = (n: string, v: number, max: number, why: string): Part => ({ n, got: Math.round((clamp(v) / 100) * max), max, why });
  // Half-good work earns less than half the marks
  const keen = (v: number, by = 1.6) => (clamp(v) / 100) ** by * 100;
  const parts = [
    part("Balance and teamwork", keen(bal.total * 1.25, 2.4), 30, bal.notes[0]!),
    part("Performance", act, 25, energy < 60 ? "They are tired. Let them rest before the stage." : act > 62 ? "They own the stage." : "More practice would show."),
    part("Song", keen(so.v + s.rooms[0]! * 4, 1.8), 20, so.why),
    part("Styling", keen(st.v + s.rooms[2]! * 4, 1.8), 15, st.why),
    part("Choreography", da.v, 10, da.why),
  ];
  let extra = era.song.genre === s.trend ? 3 : 0;
  let why = extra ? `${GENRES[s.trend]!.n} is in fashion.` : "";
  if (g.promise) {
    if (s.week === g.promise.week) {
      extra += 5;
      why = "Released exactly when your letter promised.";
    } else {
      extra -= 3;
      why = "Your letter promised another week.";
    }
  }
  const last = g.past.at(-1)?.result;
  if (last && s.week - last.week < 4) {
    extra -= 6;
    why = "Too soon after the last album.";
  }
  if (extra) parts.push({ n: "Timing", got: extra, max: 0, why });
  return { total: Math.round(clamp(parts.reduce((a, p) => a + p.got, 0))), parts };
}
/** Weeks before the group can release: one to rehearse a debut, three between eras. */
export const wait = (s: State, g: Group) => Math.max(0, (g.past.at(-1)?.result?.week ?? g.born - 2) + 3 - s.week);
/** Put the album out. The public decides on the spot. */
export function drop(s: State, g: Group): Result | undefined {
  const cost = releaseCost(g);
  if (g.purse < cost || wait(s, g)) return;
  g.purse -= cost;
  const era = g.era;
  const { parts } = judge(s, g);
  const luck = int(s, -3, 3);
  const total = Math.round(clamp(parts.reduce((a, p) => a + p.got, 0) + luck));
  const verdict: Result["verdict"] = total >= 75 ? "loved" : total >= 55 ? "liked" : total >= FLOP ? "shaky" : "flop";
  const money = verdict === "flop" ? 2 : Math.round((total / 50) ** 2.4 * 12 + Math.sqrt(g.fans / 1000) * 2.4 * (total / 70));
  const gain = total < FLOP ? -g.fans * 0.5 : (total - 38) ** 1.7 * 7 * (1 + Math.sqrt(g.fans) / 150);
  g.purse += money;
  g.fans = Math.round(Math.max(50, g.fans + gain));
  g.love = clamp(g.love + (total - 55) / 3);
  era.heat = total + Math.min(25, g.fans / 8000);
  for (const i of crew(s, g.members)) i.en = clamp(i.en - 22);
  bond(s, g.members, 1);
  if (g.promise) {
    const l = g.letters.find((x) => x.promise);
    if (l) l.kept = s.week === g.promise.week;
    g.promise = undefined;
  }
  s.chart = rank(s);
  const spot = s.chart.findIndex((r) => r.mine === g.id) + 1;
  era.result = { week: s.week, total, parts, money, cost, fans: Math.round(gain), rank: spot, verdict };
  say(s, `${g.name} released ${era.song.title}: ${total} out of 100.`);
  g.log = [`Week ${s.week}: ${era.song.title} scored ${total}.`, ...g.log].slice(0, 8);
  if (g.goods[3]!.on) g.goods[3]!.sold += Math.round(g.fans * 0.2);
  if (total < FLOP) fold(s, g, `The public did not take to ${era.song.title}. It scored ${total}, and under ${FLOP} the money runs out.`);
  return era.result;
}
/** After a release: put the era on the shelf and start the next. */
export function nextEra(s: State, g: Group, concept: number) {
  g.past.push(g.era);
  g.era = newEra(s, crew(s, g.members), concept);
}
function rank(s: State): Row[] {
  const mine = s.groups.flatMap((g) => [g.era, ...g.past.slice(-1)].filter((e) => e.result && e.heat > 8).map((e) => ({ t: e.song.title, by: g.name, heat: e.heat, mine: g.id })));
  return [...s.chart.filter((r) => !r.mine), ...mine].sort((a, b) => b.heat - a.heat).slice(0, 12);
}
/** A group that loses the public or its money breaks up. The rest of the company carries on. */
export function fold(s: State, g: Group, why: string) {
  s.groups = s.groups.filter((x) => x.id !== g.id);
  s.past.unshift({ name: g.name, fandom: g.fandom, c1: g.c1, c2: g.c2, logo: g.logo, weeks: s.week - g.born, best: Math.max(0, ...[g.era, ...g.past].map((e) => e.result?.total ?? 0)), fans: g.fans, why });
  const m = crew(s, g.members);
  s.signed = s.signed.filter((i) => !g.members.includes(i.id));
  // Members may come back as trainees, wiser than before
  const stay = m.slice(0, Math.max(0, MAX_TRAINEES - s.trainees.length));
  s.trainees.push(...stay);
  s.chart = s.chart.filter((r) => r.mine !== g.id);
  say(s, `${g.name} went bankrupt and broke up.${stay.length < m.length ? ` The studio is full, so ${m.length - stay.length} of them left.` : ""}`);
}

// ---------- goods and letters ----------
const GOODS_COST = [6, 2, 3, 4];
export const goodsCost = (k: number) => GOODS_COST[k]!;
export function launch(g: Group, k: number): boolean {
  if (g.goods[k]!.on || g.purse < GOODS_COST[k]!) return false;
  g.purse -= GOODS_COST[k]!;
  g.goods[k]!.on = true;
  return true;
}
export function goodsWeek(s: State, g: Group): number {
  return g.goods.reduce((sum, x, k) => {
    if (!x.on) return sum;
    const keen = [0.012, 0.02, 0.014, 0.012][k]! * [1.5, 1, 0.55][x.price]! * (0.5 + g.love / 100) * (k === 3 && !g.era.result && !g.past.length ? 0 : 1);
    return sum + Math.sqrt(g.fans) * keen * PRICES[x.price]! * 0.035 * (1 + s.rooms[3]! * 0.2);
  }, 0);
}
export function letter(s: State, g: Group, text: string, weeks: number) {
  const m = crew(s, g.members);
  const beep = ["Beep! ", "Bzzt! ", "", "Whirr. ", ""];
  const mood = weeks
    ? [`Album in ${weeks === 1 ? "1 week" : `${weeks} weeks`}! Setting 400 alarms.`, "My fan is spinning so fast right now.", `Saving battery for ${g.name}.`, "Countdown program started."]
    : [`${pick(s, m).n} wrote that part, I can tell.`, `I read this ${int(s, 12, 900)} times.`, "Saved to permanent memory.", `${g.fandom} forever, version 2.0.`, "My screen is leaking. Is this crying?"];
  const quote = text.split(/\s+/).filter((w) => w.length > 5)[0]?.replace(/[^\p{L}\p{N}]/gu, "");
  const replies = shuffle(s, [...mood, ...(quote ? [`"${quote}"? Now I feel things in my circuits.`] : [])]).slice(0, 4).map((r) => pick(s, beep) + r);
  g.letters.unshift({ week: s.week, text, replies, promise: weeks ? s.week + weeks : undefined });
  g.letters = g.letters.slice(0, 12);
  if (weeks) g.promise = { week: s.week + weeks, title: g.era.song.title };
  if (g.letters.filter((l) => l.week === s.week).length === 1) {
    g.love = clamp(g.love + 5);
    g.fans = Math.round(g.fans * 1.02 + 30);
  }
}
export const letterText = (g: Group, m: Idol[], k: number, weeks: number) =>
  LETTERS[k]!.text.replace("{fandom}", g.fandom).replace("{when}", weeks === 1 ? "1 week" : `${weeks} weeks`).replace("{member}", m[k % m.length]?.n ?? "someone");

// ---------- the survival show ----------
export function openShow(s: State, boys = mostly(s.trainees)): boolean {
  const n = side(s, boys).length;
  if (n < 4 || s.show) return false;
  s.before = undefined;
  s.show = { boys, round: 1, phase: "teams", day: 1, teams: [], points: {}, next: s.week };
  mixTeams(s, n >= 9 ? 3 : 2);
  return true;
}
const blank = (ids: number[], song: number): Team => ({ ids, song, learn: [10, 10, 10, 10], mood: 50, log: "", sparks: [] });
export function mixTeams(s: State, n: number) {
  const show = s.show!;
  const ids = shuffle(s, side(s, !!show.boys).map((i) => i.id));
  const songs = shuffle(s, COVER_SONGS.map((_, i) => i));
  show.teams = Array.from({ length: n }, (_, k) => blank(ids.filter((_, i) => i % n === k), show.teams[k]?.song ?? songs[k]!));
}
/** Move a trainee to the next team. */
export function shift(s: State, id: number) {
  const t = s.show!.teams;
  const at = t.findIndex((x) => x.ids.includes(id));
  t[at]!.ids = t[at]!.ids.filter((x) => x !== id);
  t[(at + 1) % t.length]!.ids.push(id);
}
export function startPractice(s: State): boolean {
  if (s.show!.teams.some((t) => t.ids.length < 2)) return false;
  s.show!.phase = "practice";
  s.show!.day = 1;
  return true;
}
/** One day with the coaches. choice holds one coach for each team. */
export function coachDay(s: State, choice: number[]) {
  const show = s.show!;
  show.teams.forEach((t, k) => {
    const c = choice[k]!;
    const m = crew(s, t.ids);
    const energy = mean(m.map((i) => i.en));
    const pace = (energy < 45 ? 0.6 : 1) * (1 + s.rooms[1]! * 0.12);
    if (c < 4) {
      t.learn[c as 0] = clamp(t.learn[c as 0]! + (26 + rnd(s) * 8 + mean(m.map((i) => i.s[c as 0]!)) * 0.16) * pace);
      for (const i of m) {
        i.s[c as 0] = clamp(i.s[c as 0]! + (1.2 + rnd(s) * 1.6) * pace * (i.trait === 2 ? 1.5 : i.trait === 1 ? 1.25 : 1), 0, 99);
        i.en = clamp(i.en - (i.trait === 1 ? 17 : 12));
      }
    } else if (c === 4) {
      t.mood = clamp(t.mood + 16);
      bond(s, t.ids, 4);
    } else for (const i of m) i.en = clamp(i.en + 34);
    const [a, b] = shuffle(s, m);
    const v = chem(s, a!, b!);
    const good = v >= 55;
    t.mood = clamp(t.mood + (good ? 4 : v < 42 ? -7 : 0));
    t.log = c === 5 ? `${a!.n} slept through three alarms. Everyone feels better.` : good ? pick(s, [`${a!.n} helped ${b!.n} with the hard part.`, `${a!.n} and ${b!.n} stayed late to practise together.`, `${b!.n} made ${a!.n} laugh at the right moment.`]) : v < 42 ? pick(s, [`${a!.n} and ${b!.n} argued about the count.`, `${b!.n} felt ignored by ${a!.n}.`]) : pick(s, [`${a!.n} asked the coach for one more run.`, `${b!.n} wrote notes on both hands.`]);
  });
  if (++show.day > 3) {
    show.phase = "perform";
    show.teams.forEach((t) => markTeam(s, t));
  }
}
function markTeam(s: State, t: Team) {
  const m = crew(s, t.ids);
  const g = COVER_SONGS[t.song]!.g;
  const w = GENRES[g]!.w;
  const need = w[0] + w[1] + w[2];
  const st = (k: number) => mean(m.map((i) => i.s[k as 0]!));
  const skill = (st(0) * w[0] + st(1) * w[1] + st(2) * w[2]) / need;
  const learnt = (t.learn[0] * w[0] + t.learn[1] * w[1] + t.learn[2] * w[2]) / need;
  const all: Team["sparks"] = [];
  t.ids.forEach((a, i) => t.ids.slice(i + 1).forEach((b) => {
    s.seen[pair(a, b)] = true;
    all.push({ a, b, v: Math.round(chem(s, who(s, a), who(s, b))) });
  }));
  all.sort((a, b) => b.v - a.v);
  t.sparks = all.length > 2 ? [all[0]!, all[1]!, all.at(-1)!] : all;
  const team = mean(all.map((x) => x.v)) * 0.6 + t.mood * 0.4;
  const energy = mean(m.map((i) => i.en));
  const p = (n: string, v: number, max: number, why: string): Part => ({ n, got: Math.round((clamp(v) / 100) * max), max, why });
  t.parts = [
    p("Skill", skill * 1.2, 30, skill > 50 ? "Strong voices and clean lines." : "Raw, but you can hear the potential."),
    p("Lesson learned", learnt * 1.15, 30, learnt > 60 ? "They know every count." : `They needed more ${COACHES[w.indexOf(Math.max(...w))]!.n.toLowerCase()} coaching for this song.`),
    p("Teamwork", team, 25, team > 55 ? "They looked at each other and smiled." : "They danced next to each other, not together."),
    p("Stage and energy", t.learn[3] * 0.6 + energy * 0.45, 15, energy < 45 ? "They ran out of breath." : "The room felt warm."),
  ];
  t.score = t.parts.reduce((a, x) => a + x.got, 0);
  const star = [...m].sort((a, b) => value(b, w) + rnd(s) * 6 - value(a, w))[0]!;
  t.mvp = star.id;
}
const value = (i: Idol, w: readonly number[]) => (i.s[0] * w[0]! + i.s[1] * w[1]! + i.s[2] * w[2]!) / 10 + i.s[3] * 0.3 + (i.trait === 3 ? 8 : 0);
/** Close the round once the producer has given out hearts. */
export function endRound(s: State) {
  const show = s.show!;
  const best = Math.max(...show.teams.map((t) => t.score ?? 0));
  for (const t of show.teams) {
    bond(s, t.ids, 3);
    for (const id of t.ids) show.points[id] = (show.points[id] ?? 0) + Math.round((t.score ?? 0) / 10) + (t.score === best ? 3 : 0) + (t.mvp === id ? 4 : 0) + (t.heart === id ? 5 : 0);
    const h = t.heart && who(s, t.heart);
    if (h) h.s[3] = clamp(h.s[3] + 3, 0, 99);
  }
  if (show.round >= 3) {
    show.phase = "done";
    say(s, "The survival show is over. Time to choose a line-up.");
    s.helped |= 1;
  } else {
    show.round++;
    show.phase = "wait";
    show.next = s.week + 1;
  }
}

// ---------- the week ----------
export type Digest = { lines: string[]; folded: Past[]; money: number };
export function week(s: State): Digest {
  const out: Digest = { lines: [], folded: [], money: 0 };
  const before = s.cash;
  s.week++;
  s.cash -= 1.2 + s.trainees.length * 0.2;
  for (const i of s.trainees) {
    i.en = clamp(i.en + 22);
    const k = int(s, 0, 3);
    i.s[k as 0] = clamp(i.s[k as 0]! + 0.8, 0, 99);
  }
  if (s.show?.phase === "wait" && s.week >= s.show.next) {
    s.show.phase = "teams";
    mixTeams(s, s.show.teams.length);
    out.lines.push(`Survival show round ${s.show.round} can start.`);
  }
  for (const g of [...s.groups]) {
    const m = crew(s, g.members);
    const was = g.purse;
    g.purse -= upkeep(g) + PLANS[g.plan]!.cost;
    const e = g.era.result ? g.era : g.past.at(-1);
    if (e && e.heat > 0) {
      g.purse += (e.heat / 100) * (2 + Math.sqrt(g.fans / 1000) * 0.6);
      e.heat *= 0.8;
    }
    const sales = goodsWeek(s, g);
    g.purse += sales;
    g.goods.forEach((x, k) => x.on && (x.sold += Math.round(g.fans * [0.012, 0.02, 0.014, 0.012][k]! * [1.5, 1, 0.55][x.price]!)));
    const name = PLANS[g.plan]!.n;
    if (g.plan === 0) {
      for (const i of m) {
        for (const k of [0, 1, 2, 3] as const) i.s[k] = clamp(i.s[k] + (0.7 + rnd(s) * 0.8) * (1 + s.rooms[1]! * 0.25) * (i.trait === 1 || i.trait === 2 ? 1.25 : 1) * (1 - i.s[k] / 125), 0, 99);
        i.en = clamp(i.en - 6);
      }
      bond(s, g.members, 1.6);
    } else if (g.plan === 1) {
      for (const i of m) i.en = clamp(i.en + 38);
      bond(s, g.members, 1);
    } else if (g.plan === 2) {
      const live = (e?.heat ?? 0) > 12;
      g.fans += Math.round(live ? 250 + g.fans * 0.03 * (e!.heat / 60) : 40);
      if (!live) out.lines.push(`${g.name} had no recent song to sing on the music show.`);
    } else if (g.plan === 3) {
      g.love = clamp(g.love + 8);
      g.purse += 1 + Math.sqrt(g.fans / 1000) * 0.4;
    } else if (g.plan === 4) g.fans += Math.round(100 + g.fans * 0.03 * (Math.max(...m.map((i) => i.s[3])) / 60));
    else if (g.fans >= 20000) {
      g.purse += 6 + Math.sqrt(g.fans / 1000) * 2.2;
      g.love = clamp(g.love + 6);
    }
    if (g.plan > 1) for (const i of m) i.en = clamp(i.en - (g.plan === 5 ? 24 : 12));
    else if (g.plan === 0) for (const i of m) i.en = clamp(i.en + 4);
    g.love = clamp(g.love - 0.8);
    g.fans = Math.round(g.fans * (0.985 + g.love / 5000));
    // Healthy groups pay the company its share
    if (g.purse > 45) {
      const share = (g.purse - 45) * 0.3;
      g.purse -= share;
      s.cash += share;
      if (share >= 1) out.lines.push(`${g.name} paid the company ${won(share)}.`);
    }
    if (g.promise && s.week > g.promise.week) {
      const l = g.letters.find((x) => x.promise);
      if (l) l.kept = false;
      g.promise = undefined;
      g.love = clamp(g.love - 14);
      g.fans = Math.round(g.fans * 0.92);
      out.lines.push(`${g.fandom} waited for the album that ${g.name} promised. Many are sad.`);
    } else if (g.promise?.week === s.week) out.lines.push(`Today is the day ${g.name} promised an album.`);
    out.lines.push(`${g.name}: ${name.toLowerCase()}, ${won(g.purse - was)} this week.`);
    g.log = [`Week ${s.week}: ${name}.`, ...g.log].slice(0, 8);
    if (g.purse < 0) {
      fold(s, g, "The group's money ran out.");
      out.folded.push(s.past[0]!);
    } else if (g.purse < upkeep(g) * 2) out.lines.push(`${g.name} is almost out of money.`);
  }
  // The rest of the industry
  if (s.week % 6 === 0) {
    s.trend = int(s, 0, GENRES.length - 1);
    out.lines.push(`${GENRES[s.trend]!.n} is the new trend.`);
  }
  for (const r of s.chart) if (!r.mine) r.heat = r.heat * 0.86 + rnd(s) * 6;
  if (rnd(s) < 0.75) {
    const by = pick(s, RIVALS);
    s.chart = s.chart.filter((r) => r.by !== by);
    s.chart.push({ t: songName(s), by, heat: 45 + rnd(s) * 60 });
  }
  s.chart = rank(s);
  if (s.week % 52 === 0) {
    const top = [...s.groups].sort((a, b) => b.fans - a.fans)[0];
    if (top) {
      const win = top.fans > 60000;
      if (win) s.cash += 40;
      out.lines.unshift(win ? `${top.name} won Group of the Year. The company earns ${won(40)}.` : `${top.name} was nominated at the year-end awards.`);
    }
  }
  if (s.cash < 0 && s.groups.length === 0) s.over = true;
  else if (s.cash < -20) s.over = true;
  out.money = s.cash - before;
  for (const l of [...out.lines].reverse()) say(s, l);
  return out;
}
export const GOALS: { t: string; pay: number; ok: (s: State) => boolean }[] = [
  { t: "Sign 5 trainees", pay: 3, ok: (s) => s.trainees.length + s.signed.length >= 5 },
  { t: "Finish a survival show", pay: 8, ok: (s) => (s.helped & 1) > 0 },
  { t: "Form your first group", pay: 5, ok: (s) => s.groups.length > 0 },
  { t: "Release an album the public likes", pay: 12, ok: (s) => eras(s).some((e) => (e.result?.total ?? 0) >= 55) },
  { t: "Sell a light stick", pay: 6, ok: (s) => s.groups.some((g) => g.goods[0]!.on) },
  { t: "Keep an album promise to fans", pay: 8, ok: (s) => s.groups.some((g) => g.letters.some((l) => l.kept)) },
  { t: "Run two groups at once", pay: 10, ok: (s) => s.groups.length >= 2 },
  { t: "Score 75 or more", pay: 15, ok: (s) => eras(s).some((e) => (e.result?.total ?? 0) >= 75) },
  { t: "Reach number 1 on the chart", pay: 20, ok: (s) => eras(s).some((e) => e.result?.rank === 1) },
  { t: "Win 20,000 fans in one group", pay: 15, ok: (s) => s.groups.some((g) => g.fans >= 20000) },
  { t: "Run three groups at once", pay: 25, ok: (s) => s.groups.length >= 3 },
  { t: "Win 200,000 fans in one group", pay: 40, ok: (s) => s.groups.some((g) => g.fans >= 200000) },
];
const eras = (s: State) => s.groups.flatMap((g) => [g.era, ...g.past]);
/** Pay out goals that were just reached; returns their names. */
export function reach(s: State): string[] {
  return GOALS.flatMap((g, i) => {
    if (s.goals.includes(i) || !g.ok(s)) return [];
    s.goals.push(i);
    s.cash += g.pay;
    return [`${g.t}: ${won(g.pay)}`];
  });
}
export const roomCost = (s: State, k: number) => 15 + s.rooms[k]! * 20;
export function build(s: State, k: number): boolean {
  if (s.rooms[k]! >= 3 || s.cash < roomCost(s, k)) return false;
  s.cash -= roomCost(s, k);
  s.rooms[k]!++;
  return true;
}
export const wardrobe = { TOPS, COATS, BOTTOMS, SHOES, ACCS, PATS };

/** Let the house team tidy a song, a dance or the outfits. Solid work, but not as good as yours can be. */
export function helpSong(s: State, g: Group) {
  const m = crew(s, g.members);
  const keep = g.era.song;
  let best = keep;
  for (let i = 0; i < 6; i++) {
    const t = write(s, pick(s, CONCEPTS[g.era.concept]!.genres), [], keep.title);
    t.parts = autoParts(m);
    if (songScore(t, g.era.concept, m, s.trend).v > songScore(best, g.era.concept, m, s.trend).v || best === keep) best = t;
  }
  g.era.song = best;
}
export function helpDance(s: State, g: Group) {
  const want = [CONCEPTS[g.era.concept]!.feel, GENRES[g.era.song.genre]!.feel];
  const [fit, rest] = [true, false].map((yes) => shuffle(s, MOVES.flatMap((v, i) => (want.includes(v.feel) === yes ? [i] : []))));
  g.era.moves = [...fit!, ...rest!].slice(0, 4);
  g.era.form = g.members.length < 4 ? 1 : 0;
}
export function helpStyle(s: State, g: Group) {
  const cols = pick(s, CONCEPTS[g.era.concept]!.cols);
  for (const i of crew(s, g.members)) g.era.fits[i.id] = dress(s, i, g.era.concept, cols);
}

/** Bring a save from an earlier version up to date. Groups that already mix girls and boys stay together. */
export function renew(s: State): State {
  if (!s.tidy) {
    // Hair at auditions is dark now, with pigtails on only a few. Looks you styled yourself stay
    for (const i of everyone(s)) {
      const was = i.look.hairC;
      const new_ = naturalHair(s);
      const style = !i.man && [4, 7, 15].includes(i.look.hair) && i.n !== "Chinatsu" && rnd(s) < 0.75 ? girlHair(s) : i.look.hair;
      for (const f of [i.fit, ...eras(s).map((e) => e.fits[i.id])]) {
        if (!f) continue;
        if (f.hairC === was) Object.assign(f, new_);
        if (f.hair === i.look.hair) f.hair = style;
      }
      Object.assign(i.look, new_, { hair: style });
    }
    // People still waiting to audition are as young as new ones, and dressed like them
    for (const i of s.audition) {
      i.age = pick(s, AGE_MIX);
      i.look.tall += (i.age - 14.5) * 0.009;
      [i.fit.top, i.fit.bottom] = pick(s, i.man ? BOY_FITS : GIRL_FITS);
    }
    // The other groups and their songs got better names
    const hits = shuffle(s, TITLES);
    s.chart.forEach((c, k) => {
      const at = OLD_RIVALS.indexOf(c.by);
      if (c.mine !== undefined || at < 0) return;
      c.by = RIVALS[at]!;
      c.t = hits[k % hits.length]!;
    });
    s.tidy = 1;
  }
  for (const i of everyone(s)) {
    i.age = Math.min(i.age, AGES[1]);
    // Everyone goes by one name now
    if (!i.real) i.n = i.n.split(" ")[0]!;
  }
  if (s.hall) s.hall.talk ??= {};
  // Girls once had a few short styles in the wardrobe. They grow out.
  const long = (i: Idol, f?: { hair: number }) => {
    if (f && !i.man && !FEM.includes(f.hair)) f.hair = FEM[(i.id + f.hair) % FEM.length]!;
  };
  for (const i of everyone(s)) {
    long(i, i.look);
    long(i, i.fit);
    for (const e of eras(s)) long(i, e.fits[i.id]);
  }
  // The house choreographer could once leave a dance with only three parts
  for (const e of eras(s)) for (let k = 0; e.moves.length < 4; k++) if (!e.moves.includes(k)) e.moves.push(k);
  if (s.audition.length && !s.hall) {
    s.audition = [];
    s.cash += AUDITION;
  }
  const show = s.show;
  if (show && show.boys === undefined) {
    show.boys = mostly(s.trainees);
    const pool = side(s, show.boys);
    if (pool.length < 4) s.show = undefined;
    else if (pool.length < s.trainees.length && show.phase !== "done") {
      show.phase = show.phase === "wait" ? "wait" : "teams";
      show.day = 1;
      mixTeams(s, pool.length < 6 || show.teams.length < 3 ? 2 : 3);
    }
  }
  return s;
}
