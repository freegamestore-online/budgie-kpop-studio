import type { Fit } from "../art/look.ts";

/** What a brand wants its ad to feel like. Every brand has one slogan for each. */
export const TONES = ["funny", "calm", "lively"] as const;
export type Brand = {
  n: string; kind: string; d: string;
  /** Two brands of the same camp are rivals: a group can only work for one of them. */
  camp: string;
  c: [string, string];
  /** The skill the star of the ad needs most: 0 vocal, 1 dance, 2 rap, 3 charm. */
  need: 0 | 1 | 2 | 3;
  ask: string;
  /** What the members wear from the brand while they film. */
  wear?: Partial<Fit>;
  lines: [string, string, string];
};
/** Made-up brands. Each name was looked up to make sure that nobody uses it. */
export const BRANDS: Brand[] = [
  { n: "Dallimoon", kind: "Jewellery", d: "Little moons and stars on a chain", camp: "jewellery", c: ["#4b3f8f", "#f6d98a"], need: 3, ask: "a warm smile", wear: { acc: 7 }, lines: ["My moon is smaller than yours. It wins.", "A little moon for every night.", "Shine first, explain later!"] },
  { n: "Kkobiyo", kind: "Fried chicken", d: "The bucket every practice room orders", camp: "fast food", c: ["#ffb52e", "#d8402f"], need: 2, ask: "a quick tongue", lines: ["We ordered for eight. We are three.", "Warm box, long day, good friends.", "Crunch it louder!"] },
  { n: "Bunzilli", kind: "Burgers", d: "Tall burgers in tiny paper hats", camp: "fast food", c: ["#ff7f50", "#3f8f5b"], need: 3, ask: "a warm smile", lines: ["It wears a hat. We do not ask why.", "Sit down. It is burger time.", "One more bite, one more song!"] },
  { n: "Haruvie", kind: "Clothing", d: "Soft hoodies and wide jeans for every day", camp: "clothes", c: ["#a9c8ee", "#fff3dc"], need: 3, ask: "a warm smile", wear: { top: 3, coat: 0, bottom: 1, c1: "#a9c8ee", c2: "#fff3dc", c3: "#4f6fa8", pat: 0 }, lines: ["Yes, I slept in it. Still looks good.", "Soft like a Sunday.", "Zip up and go!"] },
  { n: "Stridoki", kind: "Trainers", d: "Shoes that squeak on purpose", camp: "clothes", c: ["#37c5b1", "#22314f"], need: 1, ask: "a strong dancer", wear: { shoes: 0 }, lines: ["They squeak so you know I practised.", "Every step counts, even the slow ones.", "Eight counts and off we go!"] },
  { n: "Fizzelo", kind: "Fruit soda", d: "Yuzu, peach and one secret flavour", camp: "drinks", c: ["#ffd84d", "#ff7fa8"], need: 2, ask: "a quick tongue", lines: ["I shook it. Please do not open it.", "The first sip after practice.", "Pop it, pour it, dance it!"] },
  { n: "Hummora", kind: "Headphones", d: "Hear the breath before the first note", camp: "music", c: ["#6c5ce7", "#dff7ff"], need: 0, ask: "a clear voice", wear: { acc: 3 }, lines: ["Sorry, were you talking to me?", "Quiet outside. Music inside.", "Turn it up and take it with you!"] },
  { n: "Notemori", kind: "Notebooks", d: "Paper for lyrics, homework and doodles", camp: "school", c: ["#8fd3a7", "#fffaf0"], need: 0, ask: "a clear voice", lines: ["Page one: lyrics. Page two: snacks.", "Write it down before it flies away.", "New page, new song!"] },
  { n: "Scoopami", kind: "Ice cream", d: "Three scoops, never the same three", camp: "sweets", c: ["#ffc6dc", "#8ad8d2"], need: 1, ask: "a strong dancer", lines: ["It is melting. Film faster.", "Slow down. It is only Tuesday.", "Three scoops, two moves, one summer!"] },
];
export const PLACES_AD = ["Colour studio", "Rooftop", "The shop"];

export type Task = { t: string; k: 0 | 1 | 2 | 3; yes: string; no: string };
export type Tv = { n: string; d: string; c: [string, string]; art: number; tasks: [Task, Task, Task] };
/** Made-up shows. {n} is whoever steps forward. */
export const TV: Tv[] = [
  { n: "Rice Cooker Rangers", d: "Cook for the judges in ten minutes", c: ["#ffb072", "#fff0d8"], art: 0, tasks: [
    { t: "Flip the pancake", k: 1, yes: "{n} flips it twice and catches it.", no: "The pancake is now on the lamp. {n} bows to it." },
    { t: "Sell the dish to the judges", k: 3, yes: "{n} makes the judges clap before they taste it.", no: "{n} forgets the name of the dish and calls it Dave." },
    { t: "Read the recipe in one breath", k: 2, yes: "{n} gets through 34 ingredients without a slip.", no: "{n} says \"soy sauce\" nine times and gives up laughing." },
  ] },
  { n: "Idol Field Day", d: "Races and silly games on the grass", c: ["#8edb8a", "#d8f0ff"], art: 1, tasks: [
    { t: "Hoop race", k: 1, yes: "{n} is through the last hoop first.", no: "{n} takes the hoop along to the finish line." },
    { t: "Lead the cheer", k: 3, yes: "The whole stand copies {n}.", no: "{n} cheers for the other team by mistake." },
    { t: "Long note contest", k: 0, yes: "{n} holds the note until the whistle.", no: "A bird joins in and {n} starts to laugh." },
  ] },
  { n: "Past Bedtime Radio", d: "Songs and stories before lights out", c: ["#cdb4f5", "#fff1f7"], art: 2, tasks: [
    { t: "Sing one line live", k: 0, yes: "{n} sings it clean, and the host asks for more.", no: "{n} starts too high and ends as a squeak." },
    { t: "Answer a listener", k: 3, yes: "{n}'s story about practice makes the host cry with laughter.", no: "{n} answers a question nobody asked." },
    { t: "Rap the weather report", k: 2, yes: "{n} makes light rain sound like a hit.", no: "{n} rhymes rain with rain, four times." },
  ] },
  { n: "Name That Move", d: "Guess the dance, then do it better", c: ["#7fb6ff", "#ffe3f1"], art: 3, tasks: [
    { t: "Copy a dance seen once", k: 1, yes: "{n} has it after one look.", no: "{n} invents a new dance. The host learns that one." },
    { t: "Dance it at double speed", k: 1, yes: "{n} keeps up to the last beat.", no: "The music wins. {n} waves it goodbye." },
    { t: "Win over the host", k: 3, yes: "The host wants {n} back next week.", no: "{n} shakes hands with the microphone stand." },
  ] },
  { n: "Borrowed Song Night", d: "Sing another group's hit your own way", c: ["#ff9fbe", "#ffe9b8"], art: 4, tasks: [
    { t: "Open the song alone", k: 0, yes: "The hall goes quiet for {n}.", no: "{n} comes in a line early and keeps going." },
    { t: "Write a new rap for it", k: 2, yes: "{n}'s verse gets the loudest cheer.", no: "{n} loses the paper and hums the rest." },
    { t: "Take the high part", k: 0, yes: "{n} lands it, soft and clear.", no: "{n} aims high and lands next door." },
  ] },
];
