import { type Cover, type Logo, type Stick } from "../art/goods.ts";
import { type Fit, type Look } from "../art/look.ts";
import { GENRES, RIVALS, TITLES } from "./data.ts";
import type { Clip } from "./clips.ts";
import type { Work } from "./deals.ts";
import { hold } from "./people.ts";

export type Four = [number, number, number, number];
export type Idol = { id: number; n: string; h: string; /** The name they were born with, once they have a stage name. */ real?: string; /** Here since before the newest group: not from the latest audition. */ old?: boolean; man: boolean; from: string; age: number; look: Look; s: Four; trait: number; en: number; fit: Fit };
export type Song = {
  title: string; genre: number; verse: number[]; chorus: number[]; beat: number[][]; words: [string, string, string];
  /** Who sings verse, chorus and rap. */
  parts: [number[], number[], number[]];
  by?: string;
};
export type Result = { week: number; total: number; parts: Part[]; money: number; cost: number; fans: number; rank: number; verdict: "loved" | "liked" | "shaky" | "flop" };
export type Part = { n: string; got: number; max: number; why: string };
export type Era = { concept: number; song: Song; moves: number[]; form: number; fits: Record<number, Fit>; cover: Cover; done: boolean[]; heat: number; /** How curious the videos made people before it came out. */ buzz?: number; prac?: Practice; result?: Result };
export type Goods = { on: boolean; price: number; sold: number };
export type Letter = { week: number; text: string; replies: string[]; promise?: number; kept?: boolean };
/** A mistake in the new song: in which eight counts, and whether you told them. */
export type Fault = { id: number; kind: 1 | 2 | 3 | 4 | 5 | 6; block: number; fixed?: boolean };
export type Practice = { faults: Fault[]; runs: number; week: number; /** 1 for the dance, 2 for the singing. */ heard: number; rest?: number[]; good?: number[] };
/** `cover` is who sings their part, 0 when the song waits, and nothing until you choose. */
export type Away = { id: number; why: number; back: number; cover?: number };
export type Group = {
  id: number; name: string; fandom: string; c1: string; c2: string; members: number[]; leader: number; logo: Logo; purse: number; fans: number; love: number;
  era: Era; past: Era[]; plan: number; stick: Stick; goods: Goods[]; tee: { c: string; pat: number }; card: { bg: number; mood: number }; letters: Letter[]; promise?: { week: number; title: string }; born: number; log: string[]; /** Brands and TV shows, once a song is out. */ work?: Work; /** Their videos, newest first. */ feed?: Clip[]; /** Who is resting at home. */ away?: Away[];
};
export type Team = { ids: number[]; song: number; learn: Four; mood: number; log: string; score?: number; parts?: Part[]; mvp?: number; heart?: number; sparks: { a: number; b: number; v: number }[] };
/** Trainees of one kind only: all girls or all boys. */
export type Show = { boys?: boolean; round: number; phase: "teams" | "practice" | "perform" | "wait" | "done"; day: number; teams: Team[]; points: Record<number, number>; next: number; /** Whose birthday it just was. */ cake?: string };
/** The audition room. Everyone says hello, then everyone sings, then everyone dances, then you choose. */
export type Hall = { boys: boolean; step: 0 | 1 | 2 | 3; at: number; song: number; rate: Record<number, number[]>; talk: Record<number, Line[]>; /** Someone called back in from the board. */ see?: number; /** What they do when called back in: 0 talk, 1 sing, 2 dance. */ part?: 0 | 1 | 2; /** Sent home a moment ago, in case it was a slip. */ left?: { i: Idol; at: number; step: Hall["step"] }; /** The people waiting for the other kind of audition, kept with your stars after a switch. */ other?: Queue };
export type Queue = { line: Idol[]; hall: Hall };
/** One line of the script: 0 is you, 1 is the trainee, 2 is a note from the game. */
export type Line = [who: 0 | 1 | 2, text: string];
export type Past = { name: string; fandom: string; c1: string; c2: string; logo: Logo; weeks: number; best: number; fans: number; why: string };
export type Row = { t: string; by: string; heat: number; mine?: number };
export type State = {
  v: 1; company: string; r: number; next: number; week: number; /** The day it is, counted from the first January. */ day?: number; cash: number; trainees: Idol[]; signed: Idol[]; groups: Group[]; past: Past[]; trend: number;
  show?: Show; hall?: Hall; /** The audition just finished, which can be opened again until the show starts. */ before?: Queue & { ids: number[]; paid?: number }; /** Everyone who ever stood in the audition room. */ met?: string[]; /** What they looked like, so that new people look new too. */ faces?: string[]; /** Which changes an old save has been through. */ tidy?: number; last?: boolean; /** How you look in the practice room mirrors. */ me?: number; audition: Idol[]; bonds: Record<string, number>; seen: Record<string, true>; rooms: number[]; chart: Row[]; news: string[]; goals: number[]; over?: boolean; helped: number;
};

export const START = 100;
export const SIGN = 1;
export const AUDITION = 3;
export const MAX_TRAINEES = 40;
/** The most trainees one survival show takes, the newest ones. */
export const SHOW_MAX = 16;
/** How many people stand in the line at one audition. */
export const LINE = 24;
/** The most people one audition can send through to the survival show. */
export const PLACES = 12;
export const AGES: [number, number] = [13, 19];
export const MAX_GROUPS = 6;
/** Below this the public walks away and the group goes bankrupt. */
export const FLOP = 45;
export const SIZE: [number, number] = [2, 12];
export const PRICES = [10, 20, 35];
export const GOODS = ["Light stick", "Photo cards", "T-shirt", "Album"];
export const won = (n: number) => (n < 0 ? "-" : "") + (Math.abs(n) >= 1000 ? `₩${(Math.abs(n) / 1000).toFixed(1)}B` : `₩${Math.abs(n) < 10 ? Math.abs(Math.round(n * 10) / 10) : Math.round(Math.abs(n))}M`);
export const big = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n)}`);
export const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const mean = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/** The game's dice. They live in the save, so a week cannot be rolled again. */
export function rnd(s: { r: number }): number {
  s.r = (s.r + 0x6d2b79f5) | 0;
  let t = Math.imul(s.r ^ (s.r >>> 15), 1 | s.r);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const int = (s: { r: number }, a: number, b: number) => a + Math.floor(rnd(s) * (b - a + 1));
export const pick = <T,>(s: { r: number }, a: readonly T[]): T => a[Math.floor(rnd(s) * a.length)]!;
export function shuffle<T>(s: { r: number }, a: readonly T[]): T[] {
  const o = [...a];
  for (let i = o.length - 1; i > 0; i--) {
    const j = int(s, 0, i);
    [o[i], o[j]] = [o[j]!, o[i]!];
  }
  return o;
}

export function begin(company: string, seed: number, boys = false): State {
  const s: State = {
    v: 1, company, r: seed | 0, next: 1, week: 1, cash: START, trainees: [], signed: [], groups: [], past: [], trend: 0, audition: [], bonds: {}, seen: {},
    rooms: [0, 0, 0, 0], chart: [], news: [`${company} opens its doors.`], goals: [], helped: 0,
  };
  s.tidy = 2;
  s.trend = int(s, 0, GENRES.length - 1);
  const hits = shuffle(s, TITLES);
  s.chart = RIVALS.slice(0, 9).map((by, i) => ({ t: hits[i]!, by, heat: 20 + rnd(s) * 70 }));
  hold(s, true, boys);
  return s;
}
export const songName = (s: { r: number }) => pick(s, TITLES);
