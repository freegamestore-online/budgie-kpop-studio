// The video app in the game. Everyone who likes or comments is made up by the game, and nothing leaves the device.
import { clamp, type Era, type Group, int, mean, rnd, shuffle, type State } from "./core.ts";
import { crew } from "./people.ts";
import { rank, say } from "./groups.ts";
import { danceScore, songScore } from "./score.ts";

/** Our own app, not a real one. */
export const APP = "Clipini";
export type Clip = { id: number; week: number; song: string; /** A song that is not out yet. */ soon?: boolean; kind: number; star: number; line: number; score: number; likes: number; up: number; hot?: boolean; notes: [string, string][] };
/** What to film. `solo` clips follow one member, `k` is the skill that carries them. */
export const KINDS: { n: string; d: string; solo: boolean; k: 0 | 1; lines: string[] }[] = [
  { n: "Dance video", d: "The whole group in the set of your concept", solo: false, k: 1, lines: ["{song}, all the way through", "We learned this one in a week", "Watch the last eight counts"] },
  { n: "Practice video", d: "The whole group in front of the mirror", solo: false, k: 1, lines: ["Straight from the practice room", "One more time before dinner", "Can you spot the hard part?"] },
  { n: "Dance challenge", d: "One member shows a part that fans can learn", solo: true, k: 1, lines: ["Try the {song} challenge", "Four moves, your turn", "Learn it with {name}"] },
  { n: "Singing clip", d: "One member sings a part by the window", solo: true, k: 0, lines: ["{name} sings {song}", "Just a voice and a window", "Sing it with me"] },
];
export const POSTS = 2;
const FANS = ["minttea_07", "starlight.dori", "nightbus22", "haneul_days", "paperplane", "lightstick4u", "moka.bread", "encore_club", "rainyseoul", "tuna.and.rice", "onebeatlate", "blue.umbrella"];
const GOOD = ["The chorus has been in my head since breakfast.", "I have watched the turn in the middle ten times.", "Everyone moves differently and it still fits. How?", "My dance class wants to learn this now.", "See you at the show, I have my light stick ready!", "That last pose!", "{song} deserves the top of the chart."];
const DANCE = ["The footwork is so clean.", "I tried this and fell over my own feet.", "Those position changes are so smooth."];
const SING = ["That high part gave me chills.", "Please put this version on the album.", "So steady, even without the music."];
const MEH = ["The song is nice. A bit more practice and it will be great.", "Someone was a little late there, but keep going!", "I like the song more than the dance.", "You will get there, {group}!"];
const SOON = ["Wait, is this a new song?", "When does {song} come out?", "I need the whole song now."];

export const feed = (g: Group): Clip[] => g.feed ?? [];
export const posted = (s: State, g: Group) => feed(g).filter((c) => c.week === s.week).length;
/** The songs a group can film: the one that is out, and the next one as a first look. */
export function songs(g: Group): { era: Era; soon: boolean }[] {
  const last = g.past.at(-1);
  return [{ era: g.era, soon: !g.era.result }, ...(!g.era.result && last ? [{ era: last, soon: false }] : [])];
}
const fill = (t: string, g: Group, song: string, name: string) => t.replaceAll("{song}", song).replaceAll("{group}", g.name).replaceAll("{name}", name);
export const caption = (g: Group, c: Pick<Clip, "kind" | "line" | "song">, name: string) => fill(KINDS[c.kind]!.lines[c.line]!, g, c.song, name);
/** Put a video up. Fans see it at once. `at` is the song's place in `songs`. */
export function post(s: State, g: Group, kind: number, star: number, line: number, at = 0): Clip | undefined {
  const it = songs(g)[at];
  const m = crew(s, g.members);
  const who = m.find((i) => i.id === star) ?? m[0];
  if (!it || !who || posted(s, g) >= POSTS) return;
  const { era, soon } = it;
  const K = KINDS[kind]!;
  const last = feed(g)[0];
  const cast = K.solo ? [who] : m;
  const work = K.k ? danceScore(era.moves, era.form, era.concept, era.song, m).v : songScore(era.song, era.concept, m, s.trend).v;
  const tired = Math.max(0, 55 - mean(cast.map((i) => i.en))) * 0.4;
  const score = Math.round(clamp(mean(cast.map((i) => i.s[K.k])) * 0.5 + mean(cast.map((i) => i.s[3])) * 0.15 + work * 0.3 + (era.song.genre === s.trend ? 9 : 0) + (last?.kind === kind ? -9 : 3) - tired + int(s, -7, 10)));
  const again = feed(g).filter((c) => c.hot && c.song === era.song.title).length;
  // The same song can catch on more than once, but it gets harder each time
  const hot = score >= 68 + again * 7;
  const seen = (120 + g.fans * 0.11) * (0.35 + (score / 62) ** 2) * (0.85 + rnd(s) * 0.3);
  const likes = Math.round(hot ? seen * 1.6 + 26000 + (score - 60) * 1500 + rnd(s) * 6000 : seen);
  const pool = [...(score >= 50 ? [...GOOD, ...(K.k ? DANCE : SING)] : MEH), ...(soon ? SOON : [])];
  const names = shuffle(s, [...FANS]);
  const notes = shuffle(s, pool).slice(0, 3).map((t, i): [string, string] => [names[i]!, fill(t, g, era.song.title, who.n)]);
  const c: Clip = { id: s.next++, week: s.week, song: era.song.title, soon: soon || undefined, kind, star: who.id, line, score, likes, up: likes, hot: hot || undefined, notes };
  g.feed = [c, ...feed(g)].slice(0, 9);
  g.fans += Math.round(hot ? 400 + g.fans * 0.04 : Math.max(0, score - 25) * (1 + Math.sqrt(g.fans) * 0.03));
  if (score >= 60) g.love = clamp(g.love + 2);
  for (const i of cast) i.en = clamp(i.en - 4);
  if (soon) era.buzz = Math.min(12, (era.buzz ?? 0) + (hot ? 6 : score >= 50 ? 2 : 1));
  else if (hot) {
    // A song that trends here climbs the song chart too
    era.heat = Math.min(118, Math.max(era.heat + 24 - again * 6, 70 - again * 10));
    s.chart = rank(s);
  }
  if (hot) say(s, `${era.song.title} by ${g.name} is trending on ${APP}.`);
  g.log = [`Week ${s.week}: a ${K.n.toLowerCase()}, ${likes.toLocaleString("en")} likes.`, ...g.log].slice(0, 8);
  return c;
}
/** Older videos still collect likes, a little less every week. */
export function clipsWeek(s: State, g: Group): string[] {
  let sum = 0;
  for (const c of feed(g)) {
    c.up = Math.round(c.likes * (c.hot && s.week - c.week < 3 ? 0.35 : 0.07) / Math.max(1, s.week - c.week) * (0.8 + rnd(s) * 0.4));
    c.likes += c.up;
    sum += c.up;
  }
  return sum > 100 ? [`${g.name}'s videos got ${sum.toLocaleString("en")} more likes on ${APP}.`] : [];
}
export type Trend = { t: string; by: string; likes: number; mine?: number };
export const fresh = (s: State, c: Clip) => !!c.hot && s.week - c.week < 3;
/** The songs people post the most right now, ours among them when a video caught on. */
export function trending(s: State): Trend[] {
  const mine = s.groups.flatMap((g) => {
    const best = new Map<string, Trend>();
    for (const c of feed(g)) if (fresh(s, c) && c.likes > (best.get(c.song)?.likes ?? 0)) best.set(c.song, { t: c.song, by: g.name, likes: c.likes, mine: g.id });
    return [...best.values()];
  });
  const rest = s.chart.filter((r) => !r.mine).map((r) => ({ t: r.t, by: r.by, likes: Math.round(r.heat ** 2 * 9.13) })).sort((a, b) => b.likes - a.likes);
  return [...mine, ...rest.slice(0, Math.max(2, 7 - mine.length))].sort((a, b) => b.likes - a.likes).slice(0, 7);
}
/** Which place a song has on the song chart, or 0. */
export const place = (s: State, g: Group, song: string) => s.chart.findIndex((r) => r.mine === g.id && r.t === song) + 1;
