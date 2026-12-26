// What each trainee did before the audition. The same person always tells the same story.
import type { Talker } from "./talk.ts";

type Kind = "ballet" | "classes" | "videos" | "model" | "choir" | "club" | "piano" | "fresh";
const roll = (id: number, k: number) => {
  const v = Math.sin(id * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** How often each story comes up, for strong, middling and weak dancers. */
const ODDS: [Kind, number][][] = [
  [["ballet", 34], ["classes", 34], ["videos", 8], ["model", 10], ["club", 14]],
  [["ballet", 20], ["classes", 28], ["videos", 14], ["model", 10], ["choir", 12], ["club", 16]],
  [["videos", 18], ["choir", 22], ["model", 10], ["piano", 14], ["fresh", 16], ["classes", 14], ["ballet", 6]],
];
export function past(i: Talker): { kind: Kind; years: number; start: number } {
  const list = ODDS[i.s[1]! >= 50 ? 0 : i.s[1]! >= 34 ? 1 : 2]!;
  let r = roll(i.id, 1) * 100;
  const kind = (list.find(([, n]) => (r -= n) < 0) ?? list[0]!)[0];
  const start = kind === "ballet" ? 5 + Math.floor(roll(i.id, 2) * 3) : kind === "classes" ? 6 + Math.floor(roll(i.id, 2) * 4) : kind === "model" ? 6 + Math.floor(roll(i.id, 2) * 3) : 9 + Math.floor(roll(i.id, 2) * 3);
  return { kind, start, years: kind === "classes" ? i.age - start : Math.max(2, Math.min(i.age - start, 3 + Math.floor(roll(i.id, 3) * 5))) };
}
const N = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const pick = (i: Talker, k: number, l: string[]) => l[Math.floor(roll(i.id, k) * l.length)]!;

/** One short line for when they walk in. */
export function intro(i: Talker): string {
  const { kind, years, start } = past(i);
  switch (kind) {
    case "ballet": return pick(i, 4, [`I went to ballet school for ${N[years]} years.`, `I started ballet when I was ${N[start]}.`]);
    case "classes": return pick(i, 4, [`I've taken dance classes since I was ${N[start]}.`, `I did ${N[years]} years of hip hop classes.`, `I took jazz and street dance classes for ${N[years]} years.`]);
    case "videos": return pick(i, 4, ["I learned to dance from videos in my room.", "I taught myself from practice videos."]);
    case "model": return pick(i, 4, ["I was in adverts for children's clothes, so I'm used to cameras.", "I was in a few toy adverts when I was little."]);
    case "choir": return pick(i, 4, ["I sang in my school choir.", `I've had singing lessons for ${N[Math.min(4, years)]} years.`]);
    case "club": return pick(i, 4, ["I'm in my school's dance club.", "I dance covers with my school club."]);
    case "piano": return `I've played the piano since I was ${N[start - 2]}.`;
    default: return "I only started training this year.";
  }
}
/** The longer answer, when you ask about their training. */
export function story(i: Talker, turn = 0): string {
  const { kind, years, start } = past(i);
  const l: Record<Kind, string[]> = {
    ballet: [`I went to ballet school from the age of ${N[start]}. Then I saw K-pop choreography, and I wanted to do that too.`, `${cap(N[years]!)} years of ballet. It gave me balance, but I had to learn how to move to a hard beat.`],
    classes: [`I took dance classes every week from the age of ${N[start]}. My teacher put us on stage twice a year.`, `${cap(N[years]!)} years of proper classes. We learned a new routine every month.`],
    videos: ["I learned from videos. I slow them down and copy one step at a time.", "Just me, my phone and a mirror. I'd love to have a real teacher."],
    model: ["I was in catalogues for children's clothes when I was small. After that I started dance lessons.", "I did a few toy adverts as a kid, so cameras feel normal. Singing and dancing are the new part for me."],
    choir: ["I sang in a choir for years, so I like harmonies. Dancing is newer for me.", "Singing lessons every Saturday. I only started dancing last year."],
    club: ["I'm in the dance club at school. We learn a new K-pop cover every month.", "School dance club, three times a week. We came third in a competition."],
    piano: [`I've played the piano since I was ${N[start - 2]}, so I learn songs quickly. My feet are slower!`, "Music lessons first, then dance. I'm still catching up on the dance part."],
    fresh: ["Only a few months, but I practise every single day.", "I'm quite new. I started this year, and I learn fast."],
  };
  return l[kind][(i.id + turn) % l[kind].length]!;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** Who showed them how. */
export function teacher(i: Talker): string[] {
  switch (past(i).kind) {
    case "ballet": return ["My ballet teacher. They never let me skip the basics.", "My ballet school. We stretched for an hour before every class."];
    case "classes": return ["My dance teacher at the studio near my school. They never let me skip the basics.", "The teachers in my dance class. I still use their warm-up."];
    case "videos": return ["Nobody, really. I copied videos until it looked right.", "Practice videos. The pause button was my teacher!"];
    case "model": return ["I had a dance teacher after the adverts stopped. They started me from zero.", "A kind teacher at a small studio. Before that I only knew how to stand in front of a camera!"];
    case "choir": return ["My choir teacher taught me to sing. For dance I'm still looking for a good teacher.", "My singing teacher. They made me sing every line three ways."];
    case "club": return ["The older students in my dance club. Now I teach the new ones.", "We teach each other in the club. The teacher helps when we get stuck."];
    case "piano": return ["My piano teacher taught me to listen. A friend taught me my first dance.", "Music came from my piano teacher. Dance came from my cousin."];
    default: return ["My older cousin showed me first. Then I found a small studio.", "A friend who dances. I followed them to a class and stayed."];
  }
}
/** Yes or no questions about one kind of background. */
export function did(i: Talker, what: "ballet" | "classes" | "model" | "videos"): string[] {
  const k = past(i).kind;
  if (k === what) return [story(i), `Yes! ${intro(i)}`];
  const own = intro(i);
  return what === "ballet" ? [`No, I never did ballet. ${own}`] : what === "classes" ? [`Not many. ${own}`] : what === "model" ? [`No, never. ${own}`] : [`Sometimes, to learn a new step. ${own}`];
}
