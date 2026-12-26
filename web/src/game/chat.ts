// Talking with members in the practice room. Everything is written here, and nothing you type leaves your device.
import type { Idol } from "./core.ts";
import { answer, reply } from "./reply.ts";
import { notice as warn, type weigh } from "./talk.ts";
import { TIRED } from "./practice.ts";

export const notice = (why: string) => warn(why).replace("the audition, like singing, dancing or teamwork", "practice, like singing, dancing or teamwork");
const HARD = ["", "The count into the first move. I wait for the others.", "The turn before the chorus. I mix up left and right.", "The part after the chorus. My head goes empty there.", "The quick turn. I lose my balance a little.", "The first note. I'm not sure I hit it.", "Looking up. I still read the words in my head."];
type Ask = { q: string; say: string; a: (i: Idol, fault: number, k: number) => string };
const one = (i: Idol, k: number, list: string[]) => list[(i.id + k) % list.length]!;
/** The questions on the buttons. */
export const QUESTIONS: Ask[] = [
  { q: "How are you?", say: "How are you doing?", a: (i) => (i.en < TIRED ? "Pretty tired. I'd like to sit for a while." : i.en < 55 ? "A bit out of breath, but good." : "Good! I'm ready to go again.") },
  { q: "Hard part?", say: "Which part is the hardest for you?", a: (i, f) => HARD[f] || one(i, 0, ["Honestly, nothing now. I went over it so many times.", "It was the chorus, but I've got it now.", "Keeping my face relaxed while I count."]) },
  { q: "New song?", say: "What do you think of the new song?", a: (i, _, k) => one(i, k, ["The chorus stays in my head all day.", "I like it more every time we run it.", "It suits us. I can already hear the fans singing.", "The beat makes the steps easy to remember."]) },
  { q: "Teamwork?", say: "How is it going with the others?", a: (i, _, k) => one(i, k, ["We laugh a lot. Somebody always forgets their water.", "They help me count when I get lost.", "Good. We watch each other in the mirror now."]) },
  { q: "Warm-up?", say: "How do you warm up?", a: (i, _, k) => one(i, k, ["Shoulders first, then ankles, then one slow run.", "I hum up and down until my voice wakes up.", "I walk through the whole dance without music."]) },
  { q: "Stage?", say: "Are you ready for the stage?", a: (i, f) => (f ? "Almost. One part still feels strange." : one(i, 0, ["Yes. I want to do it right now!", "I think so. I'm nervous in a good way.", "Ready. I keep picturing the light sticks."])) },
];
const LOST = ["I'm not sure I follow. Shall we go over the new song?", "Hm, let me think about that one. Can you ask me about the dance?", "I'd rather get back to practice, if that's okay."];
const TALKS: [RegExp, (i: Idol) => string][] = [
  [/\b(tired|rest|break|sit|water|sleep)\b/i, (i) => (i.en < 55 ? "A short break would be nice, thank you." : "I'm fine for now, but I'll say when I need a break.")],
  [/\b(how are you|you ok|okay|feeling|how do you feel)\b/i, (i) => QUESTIONS[0]!.a(i, 0, 0)],
  [/\b(sorry|my fault)\b/i, () => "It's okay! Let's keep going."],
  [/\b(good|great|well done|amazing|proud|nice|perfect|awesome)\b/i, (i) => one(i, 0, ["Thank you! I practised that part all week.", "That makes me so happy. Thank you!", "Thank you. Let's do it like that on stage."])],
  [/\b(practi[sc]e|again|one more|repeat|dance|sing|song|chorus|steps?)\b/i, (i) => one(i, 1, ["Okay! From the top?", "Yes, let's run it once more.", "I'll watch the mirror this time."])],
  [/\b(hi|hello|hey)\b/i, () => "Hi! Did you see that last run?"],
];
/** An answer to something you typed. `show` is whether your own words may appear. */
export function respond(i: Idol, text: string, w: ReturnType<typeof weigh>, turn: number, resting: boolean): { say: string; show: boolean } {
  const known = w.how === "sent";
  const own = reply(i, text, turn);
  const fits = (v?: string) => (v && !/audition|debut|chosen|pick me|this room|nervous today/i.test(v) ? v : undefined);
  const mine = known ? TALKS.find(([r]) => r.test(text))?.[1](i) : undefined;
  return { show: known || !!own?.show, say: fits(own?.show ? own.say : undefined) ?? mine ?? fits(w.topic === "lost" ? undefined : answer(i, w.topic, turn)) ?? (resting ? "Let me catch my breath first, then we can talk about the song." : LOST[(turn + i.id) % LOST.length]!) };
}
/** What they say when you walk up. */
export const aside = (i: Idol, resting: boolean) => (resting ? one(i, 0, ["Just catching my breath.", "My legs are done for now. I'll watch.", "I'll be back in a minute."]) : one(i, 0, ["How did that look?", "Did you see my part?", "I'm still working on the middle bit.", "What do you think?"]));
