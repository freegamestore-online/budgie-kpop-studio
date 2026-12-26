import { AGES, AUDITION, type Idol, pick, rnd, shuffle, type State } from "./core.ts";
import { OLD_RIVALS, RIVALS, TITLES } from "./data.ts";
import { AGE_MIX, BOY_FITS, everyone, FEM, GIRL_FITS, girlHair, mostly, naturalHair, side } from "./people.ts";
import { mixTeams } from "./show.ts";
import { eras } from "./week.ts";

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
  // Saves from before every group had its own audition: whoever is waiting for a first group or is in the show may go on
  s.met = [...new Set([...(s.met ?? []), ...[...s.trainees, ...s.signed].map((i) => i.real ?? i.n)])];
  // Before there was a calendar, nobody was older than this
  if (s.day === undefined) for (const i of everyone(s)) i.age = Math.min(i.age, AGES[1]);
  if (s.tidy !== 2) {
    if (s.groups.length + s.past.length && !s.show && !s.before) for (const i of s.trainees) i.old = true;
    s.tidy = 2;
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
