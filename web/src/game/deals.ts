import { BRANDS, TONES, TV } from "./brands.ts";
import { clamp, type Group, int, mean, rnd, shuffle, type State, won } from "./core.ts";
import { crew } from "./people.ts";

export type Offer = { b: number; sign: number; pay: number; weeks: number; tone: number; until: number };
export type Ad = { b: number; star: number; line: number; place: number; score: number; week: number };
export type Deal = { b: number; sign: number; pay: number; left: number; tone: number; since: number; ad?: Ad };
/** The work a group does outside its own music. */
export type Work = { offers: Offer[]; deals: Deal[]; tv: { k: number; until: number }[]; ads: Ad[]; seen: number };

/** How many brands one group can work for at once. */
export const DEALS = 3;
/** Weeks a brand waits for its ad. */
export const PATIENCE = 4;
export const isOut = (g: Group) => !!g.era.result || g.past.length > 0;
/** The other offer that goes away when this one is signed: rivals never share a group. */
export const rival = (w: Work, b: number) => w.offers.find((o) => o.b !== b && BRANDS[o.b]!.camp === BRANDS[b]!.camp);

function call(s: State, g: Group, w: Work, b?: number, more = 1) {
  const out = new Set(w.deals.map((o) => BRANDS[o.b]!.camp));
  const free = BRANDS.flatMap((q, i) => (out.has(q.camp) || w.offers.some((o) => o.b === i) ? [] : [i]));
  // Brands that this group has not filmed for yet come first
  const next = b ?? shuffle(s, free).sort((p, q) => +w.ads.some((a) => a.b === p) - +w.ads.some((a) => a.b === q))[0];
  if (next === undefined || w.offers.length >= DEALS) return;
  const pay = Math.round((0.3 + Math.sqrt(g.fans / 1000) * 0.35) * (0.85 + rnd(s) * 0.35) * more * 10) / 10;
  w.offers.push({ b: next, sign: Math.round(pay * 20) / 10, pay, weeks: int(s, 4, 8), tone: int(s, 0, 2), until: s.week + 3 });
}
function invite(s: State, w: Work) {
  const free = TV.flatMap((_, k) => (w.tv.some((v) => v.k === k) || w.seen === k ? [] : [k]));
  if (w.tv.length < 2 && free.length) w.tv.push({ k: shuffle(s, free)[0]!, until: s.week + 3 });
}
/** Brands and shows notice a group once it has a song out. */
export function work(s: State, g: Group): Work {
  if (!g.work) {
    g.work = { offers: [], deals: [], tv: [], ads: [], seen: -1 };
    if (isOut(g)) {
      call(s, g, g.work);
      call(s, g, g.work);
      invite(s, g.work);
    }
  }
  return g.work;
}
export function signDeal(s: State, g: Group, b: number): boolean {
  const w = work(s, g);
  const o = w.offers.find((q) => q.b === b);
  if (!o || w.deals.length >= DEALS) return false;
  w.offers = w.offers.filter((q) => BRANDS[q.b]!.camp !== BRANDS[b]!.camp);
  w.deals.push({ b, sign: o.sign, pay: o.pay, left: o.weeks, tone: o.tone, since: s.week });
  return true;
}
export const refuse = (s: State, g: Group, b: number) => {
  const w = work(s, g);
  w.offers = w.offers.filter((q) => q.b !== b);
};
/** Film the ad. The brand pays its first money on the spot. */
export function film(s: State, g: Group, b: number, star: number, line: number, place: number): (Ad & { fans: number }) | undefined {
  const w = work(s, g);
  const d = w.deals.find((q) => q.b === b && !q.ad);
  const m = crew(s, g.members);
  const who = m.find((i) => i.id === star);
  if (!d || !who) return;
  const score = Math.round(clamp(6 + who.s[BRANDS[b]!.need] * 0.45 + who.s[3] * 0.15 + mean(m.map((i) => i.en)) * 0.12 + (line === d.tone ? 22 : 7) + int(s, -4, 4)));
  d.ad = { b, star, line, place, score, week: s.week };
  d.pay = Math.round(d.pay * (0.7 + score / 170) * 10) / 10;
  w.ads = [d.ad, ...w.ads].slice(0, 6);
  g.purse += d.sign;
  const fans = Math.round(Math.max(0, score - 30) * (4 + Math.sqrt(g.fans) * 0.12));
  g.fans += fans;
  if (score >= 70) g.love = clamp(g.love + 3);
  for (const i of m) i.en = clamp(i.en - (i === who ? 12 : 5));
  g.log = [`Week ${s.week}: an ad for ${BRANDS[b]!.n}.`, ...g.log].slice(0, 8);
  return { ...d.ad, fans };
}
/** Go on a show. It counts from the moment they walk in. */
export function goOn(s: State, g: Group, k: number): boolean {
  const w = work(s, g);
  if (!w.tv.some((v) => v.k === k)) return false;
  w.tv = w.tv.filter((v) => v.k !== k);
  w.seen = k;
  for (const i of crew(s, g.members)) i.en = clamp(i.en - 8);
  g.log = [`Week ${s.week}: on ${TV[k]!.n}.`, ...g.log].slice(0, 8);
  return true;
}
/** One member steps forward for one task. A slip still makes people laugh, so it never costs anything. */
export function attemptTv(s: State, g: Group, k: number, round: number, id: number): { ok: boolean; text: string; fans: number } {
  const task = TV[k]!.tasks[round]!;
  const who = crew(s, g.members).find((i) => i.id === id)!;
  const ok = who.s[task.k] + (who.en - 60) * 0.2 + rnd(s) * 45 > 62;
  const fans = Math.round((ok ? 90 : 25) + g.fans * (ok ? 0.009 : 0.002));
  g.fans += fans;
  if (ok) g.love = clamp(g.love + 1.5);
  return { ok, text: (ok ? task.yes : task.no).replaceAll("{n}", who.n), fans };
}
/** What the brands and shows do each week. */
export function dealsWeek(s: State, g: Group): string[] {
  if (!isOut(g)) return [];
  const first = !g.work;
  const w = work(s, g);
  const out: string[] = first ? [`Brands and TV shows have noticed ${g.name}.`] : [];
  let paid = 0;
  for (const d of [...w.deals]) {
    const n = BRANDS[d.b]!.n;
    if (!d.ad) {
      const wait = s.week - d.since;
      if (wait === PATIENCE - 1) out.push(`${n} is still waiting for its ad with ${g.name}.`);
      if (wait < PATIENCE) continue;
      w.deals = w.deals.filter((q) => q !== d);
      out.push(`${n} got tired of waiting for its ad and left ${g.name}.`);
      continue;
    }
    g.purse += d.pay;
    paid += d.pay;
    if (--d.left > 0) continue;
    w.deals = w.deals.filter((q) => q !== d);
    if (d.ad.score >= 62 && rnd(s) < 0.7) {
      call(s, g, w, d.b, 1.25);
      out.push(`${n} loved working with ${g.name} and wants to go on, for more money.`);
    } else out.push(`${g.name}'s contract with ${n} is over.`);
  }
  if (paid) out.push(`Brands paid ${g.name} ${won(paid)}.`);
  // Fans get tired of seeing them in every advert
  if (w.deals.length >= DEALS) g.love = clamp(g.love - 1.5);
  w.offers = w.offers.filter((o) => o.until > s.week);
  w.tv = w.tv.filter((v) => v.until > s.week);
  if (rnd(s) < 0.6) {
    const had = w.offers.length;
    call(s, g, w);
    if (w.offers.length > had) out.push(`${BRANDS[w.offers.at(-1)!.b]!.n} wants ${g.name} for an ad.`);
  }
  if (rnd(s) < 0.5) {
    const had = w.tv.length;
    invite(s, w);
    if (w.tv.length > had) out.push(`${TV[w.tv.at(-1)!.k]!.n} invites ${g.name}.`);
  }
  return out;
}
/** Everything that waits for the player: offers, ads to film and invitations. */
export const calls = (g: Group) => (g.work ? g.work.offers.length + g.work.deals.filter((d) => !d.ad).length + g.work.tv.length : 0);
export const toneOf = (k: number) => TONES[k]!;
