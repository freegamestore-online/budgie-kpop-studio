import { clamp, type Idol, mean, type Part, pick, rnd, shuffle, type State, type Team } from "./core.ts";
import { COACHES, COVER_SONGS, GENRES } from "./data.ts";
import { say } from "./groups.ts";
import { crew, isFresh, line, mostly, who } from "./people.ts";
import { bond, chem, pair } from "./score.ts";
import { BREAK, cheers, LESSON, spend } from "./time.ts";

export function openShow(s: State, boys = mostly(s.trainees)): boolean {
  const n = line(s, boys).length;
  if (n < 4 || s.show || !isFresh(s, boys)) return false;
  s.before = undefined;
  s.show = { boys, round: 1, phase: "teams", day: 1, teams: [], points: {}, next: s.week };
  mixTeams(s, n >= 9 ? 3 : 2);
  return true;
}
const blank = (ids: number[], song: number): Team => ({ ids, song, learn: [10, 10, 10, 10], mood: 50, log: "", sparks: [] });
export function mixTeams(s: State, n: number) {
  const show = s.show!;
  const ids = shuffle(s, line(s, !!show.boys).map((i) => i.id));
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
/** Five weeks with the coaches. choice holds one coach for each team. */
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
  show.cake = cheers(spend(s, LESSON).filter((i) => show.teams.some((t) => t.ids.includes(i.id))));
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
  const mine = show.teams.flatMap((t) => t.ids);
  show.cake = cheers(spend(s, BREAK).filter((i) => mine.includes(i.id)));
  if (show.round >= 3) {
    show.phase = "done";
    say(s, "The survival show is over. Time to choose a line-up.");
    s.helped |= 1;
  } else {
    show.round++;
    show.phase = "teams";
    for (const i of crew(s, mine)) i.en = clamp(i.en + 30);
    mixTeams(s, show.teams.length);
  }
}
