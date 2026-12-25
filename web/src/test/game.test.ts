import { expect, test } from "vitest";
import { GROUP_NAMES } from "../game/data.ts";
import { AUDITION, begin, draft, drop, FLOP, fold, form, hold, letter, MAX_TRAINEES, nextEra, SIZE, sign, START, type State, wait, week } from "../game/engine.ts";

/** A company with `n` trainees and plenty of money. */
function company(n: number, seed = 7): State {
  const s = begin("Test House", seed);
  s.cash = 900;
  while (s.trainees.length < n) {
    if (!s.audition.length) hold(s, true);
    sign(s, s.audition[0]!.id);
  }
  return s;
}
function group(s: State, n: number) {
  return form(s, { ...draft(s), ids: s.trainees.slice(0, n).map((i) => i.id) });
}

test("a new company has money and people waiting to audition", () => {
  const s = begin("Test House", 1);
  expect(s.cash).toBe(START);
  expect(s.audition).toHaveLength(12);
  expect(AUDITION).toBeLessThan(START);
});

test("groups can have 2 to 12 members and nothing outside that", () => {
  for (let n = SIZE[0]; n <= SIZE[1]; n++) expect(group(company(MAX_TRAINEES, n), n)?.members).toHaveLength(n);
  expect(group(company(4), 1)).toBeUndefined();
  expect(group(company(MAX_TRAINEES), 13)).toBeUndefined();
});

test("one bankrupt group leaves the others running", () => {
  const s = company(12);
  const a = group(s, 5)!;
  const b = group(s, 4)!;
  fold(s, a, "Test");
  expect(s.groups.map((g) => g.id)).toEqual([b.id]);
  expect(s.past[0]!.name).toBe(a.name);
  expect(s.trainees.map((i) => i.id)).toEqual(expect.arrayContaining(a.members));
  expect(s.over).toBeFalsy();
});

test("a release under the line bankrupts the group, any other keeps it", () => {
  let flops = 0;
  for (let k = 0; k < 40; k++) {
    const s = company(8, k * 31 + 1);
    const g = group(s, 5)!;
    week(s);
    const r = drop(s, g)!;
    expect(s.groups.includes(g)).toBe(r.total >= FLOP);
    if (r.total < FLOP) flops++;
  }
  expect(flops).toBeGreaterThan(0);
  expect(flops).toBeLessThan(40);
});

test("a new era waits three weeks, and a promised date is remembered", () => {
  for (let k = 0; k < 40; k++) {
    const s = company(8, k * 17 + 3);
    const g = group(s, 5)!;
    expect(wait(s, g)).toBe(1);
    week(s);
    if (drop(s, g)!.total < FLOP) continue;
    nextEra(s, g, 1);
    expect(wait(s, g)).toBe(3);
    letter(s, g, "See you soon", 3);
    expect(g.promise?.week).toBe(s.week + 3);
    expect(g.letters[0]!.replies.length).toBeGreaterThan(0);
    return;
  }
  throw new Error("no group survived its debut");
});

test("ready-made group names are all different", () => {
  expect(new Set(GROUP_NAMES).size).toBe(GROUP_NAMES.length);
});
