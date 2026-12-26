import type { Idol, State } from "./core.ts";

const YEAR = 365;
const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** A lesson in the survival show takes five weeks, and there is a month between rounds: a bit over a year in all. */
export const LESSON = 35;
export const BREAK = 28;
/** Days since the company's first January. */
export const today = (s: State) => s.day ?? 60 + s.week * 7;
/** The day of the year someone was born. */
export const born = (i: Idol) => (Math.imul(i.id * 7919 + i.h.length * 104729 + (i.h.codePointAt(0) ?? 0), 0x9e3779b1) >>> 7) % YEAR;
export function birthday(i: Idol): string {
  let d = born(i);
  let m = 0;
  while (d >= MONTHS[m]!) d -= MONTHS[m++]!;
  return `${d + 1} ${NAMES[m]}`;
}
/** Let days go by. Whoever has a birthday turns a year older, and grows a little while still young. */
export function spend(s: State, days: number): Idol[] {
  const from = today(s);
  s.day = from + days;
  return [...s.trainees, ...s.signed].filter((i) => {
    const n = Math.floor((s.day! - born(i)) / YEAR) - Math.floor((from - born(i)) / YEAR);
    for (let k = 0; k < n; k++) if (++i.age <= 18) i.look.tall += 0.009;
    return n > 0;
  });
}
export const cheers = (list: Idol[]) => (list.length ? `Happy birthday! ${list.map((i) => `${i.n} is ${i.age}`).join(", ")}.` : "");
