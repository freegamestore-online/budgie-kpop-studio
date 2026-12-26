import { expect, test } from "vitest";
import { damaged, TUNES, voicesOk } from "../audio/sing.ts";
import { GROUP_NAMES } from "../game/data.ts";
import { AUDITION, begin, callBack, callNext, canReopen, draft, dress, drop, FEM, FLOP, finish, fold, form, helpDance, hold, letter, LINE, MAX_TRAINEES, nextEra, openShow, pass, places, PLACES, rate, rated, rename, renew, reopen, side, SIZE, sign, START, type State, suggest, swapKind, wait, week } from "../game/engine.ts";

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
  expect(s.audition).toHaveLength(LINE);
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

test("an audition is all girls or all boys, aged 13 to 17, mostly 13 to 15", () => {
  for (const boys of [false, true]) for (let k = 0; k < 30; k++) {
    const s = begin("Test House", k * 13 + 1, boys);
    expect(s.audition).toHaveLength(LINE);
    for (const i of s.audition) {
      expect(i.man).toBe(boys);
      expect(i.age).toBeGreaterThanOrEqual(13);
      expect(i.age).toBeLessThanOrEqual(17);
    }
    expect(s.audition.filter((i) => i.age > 15).length).toBeLessThan(LINE / 2);
  }
});

test("everyone says hello, then everyone sings, then everyone dances, then you choose", () => {
  const s = begin("Test House", 5);
  const steps: number[] = [];
  while (s.hall!.step < 3) {
    steps.push(s.hall!.step);
    callNext(s);
  }
  expect(steps).toEqual([0, 1, 2].flatMap((v) => Array(LINE).fill(v)));
  rate(s, s.audition[3]!.id, 1, 4);
  const ids = s.audition.slice(0, 5).map((i) => i.id);
  finish(s, ids);
  expect(s.trainees.map((i) => i.id)).toEqual(ids);
  expect(s.audition).toHaveLength(0);
  expect(s.hall).toBeUndefined();
});

test("the show and the line-ups never mix girls and boys", () => {
  const s = company(7);
  hold(s, true, true);
  finish(s, s.audition.slice(0, 5).map((i) => i.id));
  expect(form(s, { ...draft(s), ids: [side(s, true)[0]!.id, side(s, false)[0]!.id] })).toBeUndefined();
  for (const boys of [true, false]) {
    expect(new Set(suggest(s, 4, boys).map((id) => s.trainees.find((i) => i.id === id)!.man))).toEqual(new Set([boys]));
    s.show = undefined;
    expect(openShow(s, boys)).toBe(true);
    const ids = s.show!.teams.flatMap((t) => t.ids);
    expect(ids).toHaveLength(side(s, boys).length);
    expect(ids.every((id) => s.trainees.find((i) => i.id === id)!.man === boys)).toBe(true);
  }
  expect(form(s, { ...draft(s), ids: side(s, true).map((i) => i.id) })?.members).toHaveLength(5);
});

test("a save from the first version still opens, with its mixed group kept", () => {
  const s = company(6);
  hold(s, true, true);
  finish(s, s.audition.slice(0, 6).map((i) => i.id));
  const g = group(s, 4)!;
  // The first version mixed everyone and had no audition room
  const extra = side(s, true)[0]!;
  g.members.push(extra.id);
  s.signed.push(extra);
  s.trainees = s.trainees.filter((i) => i !== extra);
  s.signed[0]!.age = 23;
  hold(s, true);
  s.hall = undefined;
  s.show = { round: 1, phase: "teams", day: 1, points: {}, next: s.week, teams: [{ ids: s.trainees.map((i) => i.id), song: 0, learn: [0, 0, 0, 0], mood: 60, log: "" }] } as unknown as State["show"];
  const cash = s.cash;
  renew(s);
  expect(g.members).toHaveLength(5);
  expect(s.signed[0]!.age).toBe(19);
  expect(s.audition).toHaveLength(0);
  expect(s.cash).toBe(cash + AUDITION);
  expect(s.show!.teams.length).toBeGreaterThan(1);
  expect(new Set(s.show!.teams.flatMap((t) => t.ids).map((id) => s.trainees.find((i) => i.id === id)!.man)).size).toBe(1);
  week(s);
  expect(s.groups).toContain(g);
});

test("each audition has some beginners, some standouts and not enough places for all", () => {
  for (const boys of [false, true]) for (let k = 0; k < 30; k++) {
    const s = begin("Test House", k * 7 + 2, boys);
    const sum = s.audition.map((i) => i.s.reduce((a, v) => a + v, 0) / 4).sort((a, b) => a - b);
    expect(s.audition.filter((i) => i.s[0] < 38 && i.s[1] < 38).length).toBeGreaterThanOrEqual(7);
    expect(sum.at(-3)! - sum[2]!).toBeGreaterThan(20);
    expect(places(s)).toBe(PLACES);
    expect(PLACES).toBeLessThan(LINE);
  }
});

test("someone sent home leaves the line, and the next person comes up", () => {
  const s = begin("Test House", 9);
  const [a, b] = s.audition;
  pass(s, a!.id);
  expect(s.audition).toHaveLength(LINE - 1);
  expect(s.audition[s.hall!.at]!.id).toBe(b!.id);
  s.hall!.at = s.audition.length - 1;
  pass(s, s.audition.at(-1)!.id);
  expect(s.hall).toMatchObject({ step: 1, at: 0 });
});

test("no girl has short hair, in new games or old saves", () => {
  const s = company(8);
  const g = group(s, 4)!;
  for (let k = 0; k < 200; k++) expect(FEM).toContain(dress(s, s.signed[0]!, k % 6).hair);
  s.trainees[0]!.look.hair = 14;
  s.trainees[0]!.fit.hair = 9;
  g.era.fits[g.members[1]!]!.hair = 14;
  renew(s);
  for (const i of [...s.trainees, ...s.signed]) for (const h of [i.look.hair, i.fit.hair, g.era.fits[i.id]?.hair ?? 0]) expect(FEM).toContain(h);
});

test("the singing voices are whole and every word has a note", () => {
  expect(voicesOk()).toBe(true);
  expect(damaged).toEqual([]);
  for (const t of TUNES) for (const l of t.lines) expect(l.w).toHaveLength(l.n.length);
});

test("the house choreographer always fills all four parts of a dance", () => {
  for (let k = 0; k < 40; k++) {
    const s = company(6, k + 1);
    const g = group(s, 4)!;
    helpDance(s, g);
    expect(new Set(g.era.moves).size).toBe(4);
  }
});

test("most trainees are 15 or 16 and Korean, with Japan second, and everyone goes by one name", () => {
  let [young, all] = [0, 0];
  for (const boys of [false, true]) for (let k = 0; k < 40; k++) {
    const s = begin("Test House", k * 11 + 4, boys);
    const from = (f: string) => s.audition.filter((i) => i.from.startsWith(f)).length;
    expect(from("Korea")).toBeGreaterThan(LINE / 2);
    expect(from("Japan")).toBeGreaterThan(from("China"));
    for (const f of ["China", "Thailand", "Seoul"]) expect(from(f)).toBeGreaterThan(0);
    for (const i of s.audition) {
      expect(i.n).not.toContain(" ");
      all++;
      if (i.age < 17) young++;
    }
  }
  expect(young / all).toBeGreaterThan(0.6);
});

test("a stage name sticks, and the real name comes back when it is cleared", () => {
  const s = company(5);
  const i = s.trainees[0]!;
  const real = i.n;
  rename(s, i.id, "Comet");
  expect(s.trainees[0]).toMatchObject({ n: "Comet", real });
  s.trainees = s.trainees.slice();
  renew(s);
  expect(s.trainees[0]!.n).toBe("Comet");
  hold(s, true);
  expect(s.audition.some((p) => p.n === real)).toBe(false);
  rename(s, i.id, "");
  expect(s.trainees[0]!.n).toBe(real);
  expect(s.trainees[0]!.real).toBeUndefined();
});

test("your stars are averaged, and stars from the talk count", () => {
  const s = begin("Test House", 2);
  const id = s.audition[0]!.id;
  expect(rated(s, id)).toBe(0);
  rate(s, id, 4, 5);
  rate(s, id, 0, 2);
  expect(rated(s, id)).toBe(3.5);
});

test("a girl group can be changed to a boy group and back, for free and with nothing lost", () => {
  const s = begin("Test House", 4);
  const girls = s.audition.map((i) => i.id);
  rate(s, girls[0]!, 0, 5);
  callNext(s);
  const cash = s.cash;
  swapKind(s);
  expect(s.audition).toHaveLength(LINE);
  expect(s.audition.every((i) => i.man)).toBe(true);
  const boys = s.audition.map((i) => i.id);
  swapKind(s);
  expect(s.audition.map((i) => i.id)).toEqual(girls);
  expect(s.hall!.at).toBe(1);
  expect(rated(s, girls[0]!)).toBe(5);
  swapKind(s);
  expect(s.audition.map((i) => i.id)).toEqual(boys);
  expect(s.cash).toBe(cash);
});

test("you can go back to the person before, also after sending them home", () => {
  const s = begin("Test House", 6);
  const [a, b] = s.audition;
  callNext(s);
  callBack(s);
  expect(s.audition[s.hall!.at]!.id).toBe(a!.id);
  pass(s, a!.id);
  expect(s.audition[s.hall!.at]!.id).toBe(b!.id);
  callBack(s);
  expect(s.audition[s.hall!.at]!.id).toBe(a!.id);
  expect(s.audition).toHaveLength(LINE);
});

test("picks can be taken back until the survival show starts", () => {
  const s = begin("Test House", 8);
  while (s.hall!.step < 3) callNext(s);
  const cash = s.cash;
  finish(s, s.audition.slice(0, 6).map((i) => i.id));
  expect(canReopen(s)).toBe(true);
  expect(s.cash).toBeLessThan(cash);
  const again = structuredClone(s);
  reopen(again);
  expect(again.cash).toBe(cash);
  expect(again.trainees).toHaveLength(0);
  expect(again.audition).toHaveLength(LINE);
  openShow(s);
  expect(s.show).toBeTruthy();
  expect(canReopen(s)).toBe(false);
});
