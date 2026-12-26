import { type Fit, PATS, SHOES } from "../art/look.ts";
import { FORMS, MOVES } from "../art/pose.ts";
import { clamp, type Era, type Group, type Idol, int, mean, pick, rnd, type Song, songName, type State } from "./core.ts";
import { CONCEPTS, COVER_SONGS, GENRES, LINES, STATS, TASTES } from "./data.ts";
import { HAIR_COLOURS, hairFor, LIPS, mostly, SHADOWS, side, who } from "./people.ts";

// ---------- chemistry and balance ----------
export const pair = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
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
export function bond(s: State, ids: number[], n: number) {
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
  // The new group is for the new people. Earlier trainees only fill the gaps.
  const now = side(s, boys).filter((i) => !i.old);
  const left = now.length < n ? side(s, boys) : now;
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
export function autoParts(m: Idol[]): Song["parts"] {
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
/** What a stylist is told: the concept, the kind of clothes, which colours, and whether hair may be dyed. */
export type Wish = { concept: number; taste: number; cols: number; dye: boolean };
/** The stylist's idea for a whole group. The same number gives the same idea, so you can see it before you say yes. */
export function styled(seed: number, m: Idol[], now: Record<number, Fit>, w: Wish): Record<number, Fit> {
  const s = { r: seed };
  const [c, t] = [CONCEPTS[w.concept]!, TASTES[w.taste]!];
  const cols = c.cols[w.cols] ?? c.cols[0]!;
  // Pieces that say both come first, then the concept leads and the taste follows
  const mix = (a: number[], b: number[]) => { const both = a.filter((v) => b.includes(v)); return !b.length ? pick(s, a) : both.length && rnd(s) < 0.75 ? pick(s, both) : pick(s, rnd(s) < 0.6 ? a : b); };
  const set = () => ({ top: mix(c.tops, t.tops), coat: mix(c.coats, t.coats), bottom: mix(c.bottoms, t.bottoms), shoes: t.shoes.length ? pick(s, t.shoes) : int(s, 0, SHOES.length - 1), flip: rnd(s) < 0.35 });
  const one = set();
  const seen = new Set<string>();
  const out: Record<number, Fit> = {};
  for (const i of m) {
    const base = { ...dress(s, i, w.concept, cols, w.dye), ...(w.dye ? {} : { hair: (now[i.id] ?? i.fit).hair, hairC: (now[i.id] ?? i.fit).hairC, tipC: (now[i.id] ?? i.fit).tipC }) };
    let o = t.together ? { ...one, bottom: rnd(s) < 0.75 ? one.bottom : pick(s, c.bottoms) } : set();
    for (let k = 0; k < 6 && !t.together && seen.has(`${o.top}${o.coat}${o.bottom}`); k++) o = set();
    seen.add(`${o.top}${o.coat}${o.bottom}`);
    let acc = rnd(s) < 0.7 ? mix(c.accs, t.accs) : 0;
    if (i.man && (acc === 5 || acc === 9)) acc = 7;
    out[i.id] = {
      ...base, top: i.man && o.top === 4 ? 1 : o.top, coat: o.coat, bottom: i.man && (o.bottom === 2 || o.bottom === 3) ? 0 : o.bottom, shoes: o.shoes, acc,
      c1: o.flip ? cols[1] : cols[0], c2: o.flip ? cols[0] : cols[1], c3: t.together ? (o.flip ? cols[0] : cols[1]) : pick(s, [cols[1], cols[2], "#23232c"]), pat: pick(s, t.pats),
    };
  }
  return out;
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
