// Practice for the next song: who slips up where, what you tell them, and who has to rest.
import { clamp, type Fault, type Group, type Idol, int, pick, rnd, type State } from "./core.ts";
import { crew } from "./people.ts";

/** What you can tell someone. 1 to 4 are about the dance, 5 and 6 about the singing. */
export const NOTES = [
  "",
  "You came in late",
  "You went the wrong way",
  "You forgot a move",
  "Watch your balance",
  "You went off the tune",
  "Look up and sing out",
];
/** The same mistakes, told to someone else. */
export const FAULTS = ["", "comes in late", "goes the wrong way", "forgets a move", "stumbles", "goes off the tune", "sings to the floor"];
const THANKS = [
  "",
  "You're right, I was waiting for the others. I'll count it in.",
  "Oh! I was going left there. It's right, isn't it? Got it.",
  "I blanked out for a second. I'll go over that part again.",
  "I rushed the turn. I'll slow it down and land it.",
  "I could hear it too. I'll listen to the first note before I start.",
  "I was reading the words in my head. I'll look at the back row.",
];
const PUZZLED = ["Really? I'll watch for it, but I think that part was right.", "Hm, that wasn't me, I think. I'll check in the mirror.", "I'm not sure I did. Can you watch me once more?"];
/** Tired people sit down below this, and get up again above `FRESH`. */
export const TIRED = 30;
export const FRESH = 45;
const WHY = ["a cold", "a sore throat", "a short break"];

export const isAway = (g: Group, id: number) => g.away?.find((a) => a.id === id);
/** Everyone who is well and here. */
export const present = (s: State, g: Group): Idol[] => {
  const m = crew(s, g.members);
  const here = m.filter((i) => !isAway(g, i.id));
  return here.length ? here : m;
};
/** Who sings which part while someone is away. */
export const parts = (g: Group): Group["era"]["song"]["parts"] => g.era.song.parts.map((p) => {
  const to = p.map((id) => { const a = isAway(g, id); return a ? (a.cover ?? 0) : id; }).filter(Boolean);
  return [...new Set(to)];
}) as Group["era"]["song"]["parts"];

const luck = (a: number, b: number) => ((Math.imul(a * 7919 + b * 104729 + 31, 2654435761) >>> 12) % 1000) / 1000;
/** The mistakes people bring to a new song. Weak dancers and singers bring more, and nobody is ever perfect at everything. */
export function firstFaults(s: State, g: Group): Fault[] {
  const turn = g.past.length * 17 + g.id * 5;
  const out: Fault[] = [];
  for (const i of crew(s, g.members)) {
    const d = i.s[1];
    const n = d < 36 ? 2 : d < 55 ? 1 + Number(luck(i.id, turn) < 0.35) : Number(luck(i.id, turn + 1) < (d < 72 ? 0.6 : 0.25));
    for (let k = 0; k < n; k++) out.push({ id: i.id, kind: 1 + Math.floor(luck(i.id + k * 3, turn + 2) * 4) as Fault["kind"], block: (1 + Math.floor(luck(i.id, turn + 3) * 4) + k * 3) % 8 });
    if (luck(i.id, turn + 4) < (i.s[0] < 45 ? 0.75 : i.s[0] < 62 ? 0.3 : 0.06)) out.push({ id: i.id, kind: 5, block: 0 });
    else if (luck(i.id, turn + 5) < (i.trait === 4 || i.s[3] < 42 ? 0.55 : 0.1)) out.push({ id: i.id, kind: 6, block: 0 });
  }
  return out;
}
/** This era's practice so far. Without any practice, everything still goes wrong. */
export const rehearsal = (s: State, g: Group) => g.era.prac ?? { faults: firstFaults(s, g), runs: 0, week: s.week, heard: 0 };
/** The same, kept for good. */
export function rehearse(s: State, g: Group) {
  const p = (g.era.prac ??= rehearsal(s, g));
  if (p.week !== s.week) Object.assign(p, { week: s.week, runs: 0, rest: undefined });
  return p;
}
export const open = (s: State, g: Group) => { const here = present(s, g).map((i) => i.id); return rehearsal(s, g).faults.filter((f) => !f.fixed && here.includes(f.id)); };
/** Whoever sits on the bench: tired, or told to take a rest. Sitting out is always fine. */
export const benched = (g: Group, i: Idol) => i.en < TIRED || !!g.era.prac?.rest?.includes(i.id);

/** Go through the dance (1) or the singing (2) once. People get tired, and those on the bench get their breath back. */
export function goThrough(s: State, g: Group, kind: 1 | 2): boolean {
  const p = rehearse(s, g);
  const m = present(s, g);
  const up = m.filter((i) => !benched(g, i));
  if (!up.length) return false;
  for (const i of m) {
    if (!up.includes(i)) {
      i.en = clamp(Math.max(i.en, Math.min(60, i.en + 12)));
      if (i.en >= FRESH) p.rest = p.rest?.filter((id) => id !== i.id);
      continue;
    }
    i.en = clamp(i.en - (kind === 1 ? 7 : 4));
    if (p.runs < 3) i.s[kind === 1 ? 1 : 0] = clamp(i.s[kind === 1 ? 1 : 0] + 0.35, 0, 99);
  }
  p.runs++;
  p.heard |= kind;
  return true;
}
/** Tell someone what you noticed. Right or wrong, nobody is ever told off. */
export function tell(s: State, g: Group, id: number, kind: number): { ok: boolean; say: string } {
  const p = rehearse(s, g);
  const i = present(s, g).find((q) => q.id === id);
  if (!i) return { ok: false, say: "" };
  const mine = p.faults.filter((f) => f.id === id && !f.fixed);
  if (!kind) {
    if (mine.length) return { ok: false, say: "Thank you! Something still felt off to me, though. Did you see it too?" };
    if (!p.good?.includes(id)) {
      (p.good ??= []).push(id);
      i.en = clamp(i.en + 6);
    }
    return { ok: true, say: ["Thank you! That was the first time it felt easy.", "Yes! I think I've got it now.", "That means a lot. Let's do it like that on stage."][id % 3]! };
  }
  const hit = mine.filter((f) => f.kind === kind);
  if (!hit.length) return { ok: false, say: PUZZLED[(id + kind) % 3]! };
  for (const f of hit) f.fixed = true;
  const k = kind < 5 ? 1 : kind === 5 ? 0 : 3;
  i.s[k] = clamp(i.s[k] + 1, 0, 99);
  return { ok: true, say: THANKS[kind]! };
}
/** A rest is always yes. */
export function sitOut(s: State, g: Group, id: number): string {
  const p = rehearse(s, g);
  const i = present(s, g).find((q) => q.id === id);
  if (!i) return "";
  if (!p.rest?.includes(id)) (p.rest ??= []).push(id);
  i.en = clamp(i.en + 6);
  return ["Thank you. I'll sit down and drink some water.", "Good idea. I'll watch the others for a bit.", "Okay! Call me when it's my part."][id % 3]!;
}
export function getUp(s: State, g: Group, id: number): string {
  const p = rehearse(s, g);
  const i = present(s, g).find((q) => q.id === id);
  if (!i) return "";
  if (i.en < TIRED) return "I'd like to sit out the rest of today, if that's okay.";
  p.rest = p.rest?.filter((q) => q !== id);
  return "I'm ready. Let's go!";
}

/** Practice as the public sees it on the day: every mistake nobody mentioned is still there. */
export function rehearsed(s: State, g: Group): { got: number; why: string } {
  const left = open(s, g);
  const fixed = rehearsal(s, g).faults.filter((f) => f.fixed).length;
  const got = Math.min(6, fixed) - Math.min(6, left.length);
  const f = left[0];
  const n = f && crew(s, [f.id])[0]?.n;
  return { got, why: !f ? (fixed ? "Your notes in the practice room paid off." : "") : `${n} ${FAULTS[f.kind]}${left.length > 1 ? `, and ${left.length - 1} more ${left.length > 2 ? "mistakes" : "mistake"}` : ""}. Tell them in the practice room.` };
}

// ---------- when someone is ill or needs a break ----------
export const awayText = (s: State, g: Group, id: number) => {
  const a = isAway(g, id);
  const n = crew(s, [id])[0]?.n ?? "";
  if (!a) return "";
  return a.why === 2 ? `${n} is on a short hiatus, resting at home until week ${a.back}. Nothing serious.` : `${n} has ${WHY[a.why]} and rests at home for a few days. Back in week ${a.back}.`;
};
/** Someone away with no plan for their part yet. */
export const undecided = (g: Group) => (g.era.result ? undefined : g.away?.find((a) => a.cover === undefined));
/** The song waits for them. */
export const waiting = (g: Group) => (g.era.result ? undefined : g.away?.find((a) => a.cover === 0));
/** Resting is settled. You only choose who sings their part, or that the song waits (0). */
export function decide(g: Group, id: number, cover: number) {
  const a = isAway(g, id);
  if (!a || a.cover !== undefined) return;
  a.cover = cover;
  g.love = clamp(g.love + 2);
  if (!cover && g.promise && g.promise.week < a.back) g.promise = { ...g.promise, week: a.back };
}
export function practiceWeek(s: State, g: Group): string[] {
  const out: string[] = [];
  for (const a of g.away ?? []) {
    const i = crew(s, [a.id])[0];
    if (!i) continue;
    i.en = clamp(i.en + 40);
    if (a.back <= s.week) out.push(`${i.n} is back with ${g.name}, rested and well.`);
  }
  g.away = g.away?.filter((a) => a.back > s.week && g.members.includes(a.id));
  // The coaches go over the steps in a practice week, and catch one mistake themselves
  const left = open(s, g)[0];
  if (g.plan === 0 && !g.era.result && left) {
    const p = rehearse(s, g);
    p.faults.find((f) => f.id === left.id && f.kind === left.kind && !f.fixed)!.fixed = true;
    out.push(`The coaches worked with ${crew(s, [left.id])[0]!.n}, who ${FAULTS[left.kind]}.`);
  }
  if (!g.away?.length && s.week - g.born > 3 && g.members.length > 1 && rnd(s) < 0.09) {
    const id = pick(s, g.members);
    const why = rnd(s) < 0.25 ? 2 : int(s, 0, 1);
    g.away = [{ id, why, back: s.week + (why === 2 ? 2 : 1) }];
    out.push(awayText(s, g, id));
  }
  return out;
}
