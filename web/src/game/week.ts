import { ACCS, BOTTOMS, COATS, PATS, SHOES, TOPS } from "../art/look.ts";
import { cheers, spend } from "./time.ts";
import { clamp, int, type Past, pick, rnd, songName, type State, won } from "./core.ts";
import { GENRES, PLANS, RIVALS } from "./data.ts";
import { clipsWeek } from "./clips.ts";
import { dealsWeek } from "./deals.ts";
import { fold, goodsWeek, rank, say, upkeep } from "./groups.ts";
import { crew } from "./people.ts";
import { bond } from "./score.ts";
import { mixTeams } from "./show.ts";

export type Digest = { lines: string[]; folded: Past[]; money: number };
export function week(s: State): Digest {
  const out: Digest = { lines: [], folded: [], money: 0 };
  const before = s.cash;
  const party = cheers(spend(s, 7));
  s.week++;
  if (party) out.lines.push(party);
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
    out.lines.push(...dealsWeek(s, g), ...clipsWeek(s, g));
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
  { t: "Film your first ad", pay: 6, ok: (s) => s.groups.some((g) => g.work?.ads.length) },
  { t: "Go on a TV show", pay: 4, ok: (s) => s.groups.some((g) => (g.work?.seen ?? -1) >= 0) },
  { t: "Get a song trending", pay: 8, ok: (s) => s.groups.some((g) => g.feed?.some((c) => c.hot)) },
];
export const eras = (s: State) => s.groups.flatMap((g) => [g.era, ...g.past]);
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
