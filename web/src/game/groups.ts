import { type Logo } from "../art/goods.ts";
import { luma } from "../art/kit.ts";
import { MOVES } from "../art/pose.ts";
import { clamp, type Era, FLOP, GOODS, type Group, type Idol, int, MAX_GROUPS, MAX_TRAINEES, mean, type Part, pick, PRICES, type Result, rnd, type Row, shuffle, SIZE, type State } from "./core.ts";
import { CONCEPTS, FANDOMS, GENRES, GROUP_NAMES, LETTERS } from "./data.ts";
import { crew, isFresh, side } from "./people.ts";
import { autoParts, balance, bond, danceScore, dress, songScore, styleScore, write } from "./score.ts";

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
/** What starting a group costs the company. The first one after a bankruptcy can always start small. */
export const launchCost = (s: State, purse: number) => (purse <= 25 && !s.groups.length ? Math.min(purse, Math.max(0, s.cash)) : purse);
export function form(s: State, d: Draft): Group | undefined {
  const m = crew(s, d.ids).filter((i) => s.trainees.includes(i));
  if (m.some((i) => i.man !== m[0]!.man) || m.length < SIZE[0] || m.length > SIZE[1] || s.cash < launchCost(s, d.purse) || s.groups.length >= MAX_GROUPS || !isFresh(s, m[0]!.man)) return;
  s.cash -= launchCost(s, d.purse);
  s.before = undefined;
  s.trainees = s.trainees.filter((i) => !m.includes(i));
  s.signed.push(...m);
  for (const i of side(s, m[0]!.man)) i.old = true;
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
export const say = (s: State, t: string) => (s.news = [t, ...s.news].slice(0, 30));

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
export function rank(s: State): Row[] {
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
  for (const i of stay) i.old = true;
  s.trainees.unshift(...stay);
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
  const mood = weeks
    ? [`${weeks === 1 ? "1 week" : `${weeks} weeks`} to go! It's on my calendar in red.`, "I just screamed on the bus. Everyone looked.", `Saving my pocket money for ${g.name}.`, "Our fan club is already planning the countdown."]
    : [`${pick(s, m).n} wrote that part, I can tell.`, `I read this ${int(s, 12, 900)} times.`, "I copied it into my notebook.", `${g.fandom} forever!`, "I'm not crying, you're crying."];
  const quote = text.split(/\s+/).filter((w) => w.length > 5)[0]?.replace(/[^\p{L}\p{N}]/gu, "");
  const replies = shuffle(s, [...mood, ...(quote ? [`"${quote}"! I keep reading that word.`] : [])]).slice(0, 4);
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
/** Give an era that is still being made another concept. The song and the dance stay, and count for the new one. */
export function reconcept(g: Group, concept: number) {
  if (g.era.result || !CONCEPTS[concept]) return false;
  g.era.concept = concept;
  return true;
}
export function helpStyle(s: State, g: Group) {
  const cols = pick(s, CONCEPTS[g.era.concept]!.cols);
  for (const i of crew(s, g.members)) g.era.fits[i.id] = dress(s, i, g.era.concept, cols);
}
