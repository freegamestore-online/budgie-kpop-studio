// Answers that fit the exact question. talk.ts knows broad subjects; this looks at the whole message first,
// so "who taught you to dance" is not answered like "do you like dancing". All written ahead of time.
import { answer as broad, type Talker, type Topic, understood } from "./talk.ts";

type Say = string[] | ((i: Talker) => string[]);
const good = (i: Talker, k: number) => i.s[k]! >= 50;
const order = (i: Talker) => [0, 1, 2, 3].sort((a, b) => i.s[b]! - i.s[a]!);
const NOUN = ["singing", "dancing", "rapping", "stage presence"];
const best = (i: Talker) => (i.s[order(i)[0]!]! >= 50 ? [`My ${NOUN[order(i)[0]!]}. I've worked on it for a long time.`] : [`My ${NOUN[order(i)[0]!]}, I think. I'm still a beginner, though.`]);
const weak = (i: Talker) => [`My ${NOUN[order(i)[3]!]}. I'm working on it every week.`];

const EXACT: [RegExp, Say][] = [
  // Skills
  [/\b(best|strongest|biggest|main) (skill|talent|strength|thing|move)|\bstrongest\b|\bwhat (are|is) (you|your) (really )?(good at|strength|talent)|\bgood at (?!sing|danc|rap)|\bwhat can you do\b/, best],
  [/\bweak|\bbad at\b|\bworst\b|\bneed to (improve|work on|get better)|\bstruggle|\bhardest\b|\bdifficult for you/, weak],
  [/\b(good|great|better) at (singing|sing)\b|\bcan you (really )?sing\b|\bare you a (good )?singer/, (i) => (good(i, 0) ? ["Yes. Singing is what I trust most.", "I am, I think. Please listen and decide!"] : ["I'm getting there. My high notes still shake.", "Not as good as I want to be yet, but I practise every day."])],
  [/\b(good|great|better) at (dancing|dance)\b|\bcan you (really )?dance\b|\bare you a (good )?dancer/, (i) => (good(i, 1) ? ["Yes! Dancing is where I feel most myself.", "I am. Give me a beat and I'll show you."] : ["I can follow slow steps. The fast ones still catch me out.", "A little. I need more time than most people."])],
  [/\b(good|great|better) at (rapping|rap)\b|\bcan you (really )?rap\b|\bare you a (good )?rapper/, (i) => (good(i, 2) ? ["Yes. Give me a beat and I'll give you sixteen bars!"] : ["Not yet. My words trip over each other when it gets fast."])],
  [/\bhigh notes?\b|\bhow high\b/, (i) => (good(i, 0) ? ["Yes, high notes are my favourite part."] : ["Some days. On other days my voice cracks a little."])],
  // Practice
  [/\b(practi[sc]\w*|learn|remember)\b.{0,20}\b(danc\w*|steps?|moves?|choreo\w*)\b/, ["I learn eight counts at a time, then I join them up.", "I watch the feet first. The arms come later.", "In front of the mirror, slowly, until my body remembers it.", "I film myself and check one step at a time."]],
  [/\b(practi[sc]\w*|train|learn)\b.{0,20}\b(sing\w*|voice|vocals?|songs?|notes?)\b/, ["Scales first, then one line at a time.", "I record myself and listen back. It's scary, but it helps.", "I hum the tune all day until it sits right."]],
  [/\b(practi[sc]\w*|learn)\b.{0,20}\brap\w*/, ["I read the words out loud, slowly, and speed up a little each day."]],
  [/\bpracti[sc]\w* .{0,12}\b(this week|today|yesterday|lately|last)\b/, ["The chorus, about a hundred times!", "Turns, mostly. I got dizzy, but they're cleaner now.", "Breathing. I ran and sang at the same time."]],
  [/\bbreath/, ["You're right, I run out of air near the end. I'll work on it.", "I'll do my breathing exercises tonight."]],
  [/\bwho (taught|teaches|trained|helped)\b/, ["A teacher at a small studio near my school. They never let me skip the basics.", "Mostly videos, and then a kind teacher who fixed everything I learned wrong.", "My older cousin showed me first. After that I took classes."]],
  [/\b(inspire\w*|favou?rite (singer|artist|idol|dancer|rapper|group|band)|role model|look up to)\b/, ["The seniors at my old studio. They stayed late to help everyone.", "My first teacher. I still hear the advice in my head.", "Anyone who smiles after three hours of practice. I want to be like that."]],
  // Songs
  [/\bballads?\b/, (i) => (good(i, 0) ? ["I love ballads. I can put everything into the long notes."] : ["I like listening to them. Singing one still makes me nervous."])],
  [/\b(what|which) songs? (will|are|did|do) you (sing|going|pick|choose|want)/, ["The one you choose today. I know all the words!", "Something simple, so you can hear my voice clearly."]],
  [/\bk ?pop\b/, ["Of course! It's the reason I started training.", "Yes! I like that one song can have singing, rap and a dance break."]],
  [/\bfavou?rite (song|music)\b/, ["It changes every week! Right now it's a slow one with a big last chorus.", "The first song I ever learned to dance to."]],
  [/\binstruments?\b|\bpiano\b|\bguitar\b|\bdrums?\b/, (i) => [["I play a little piano, enough to write a tune.", "I'm learning the guitar. My fingers hurt!", "Not yet. I'd like to learn the drums."][i.id % 3]!]],
  // Being chosen
  [/\bwhy should (i|we)\b|\bwhat makes you (different|special|stand out|unique)\b|\bwhy you\b/, ["Because I won't give up. I'll be the first one in and the last one out.", "I learn from every mistake, and I make people around me work harder too.", "I may not be the best today, but I improve fast. Please watch me."]],
  [/\bif you (dont|do not|cant) (debut|win|get in|make it|pass)\b|\bif (we|i) say no\b/, ["I'd be sad for a day. Then I'd go back to practice.", "I'd ask what I was missing, fix it and try again."]],
  [/\bif you (win|debut|pass|get in|make it)\b/, ["I'd call my family first. Then I'd probably cry.", "I'd thank my teacher, and then I'd go straight to practice."]],
  [/\bgive up\b/, ["No. I've wanted to, once or twice, but I always come back the next day."]],
  [/\b(you want|do you want|would you like) to join\b|\bjoin (my|our|the) (group|company)\b/, ["Yes, very much! I'll work hard every day."]],
  [/\b(our|this|the|my) company\b/, ["I like that you listen to everyone. That's rare.", "It feels friendly here. The budgie helps!"]],
  // Team
  [/\bget along\b|\bargu\w*|\bfight\b|\bdisagree/, ["I listen first. Most arguments are just tired people.", "I suggest a snack break, and then we talk it through.", "I say sorry quickly if it was me. Then we go again."]],
  [/\blike working (in|with)|\b(alone|solo) or\b/, ["Yes. A dance looks so much better with other people in it.", "I do. I learn faster when someone is next to me."]],
  // How they are
  [/\btired\b|\bbreaks?\b|\brest\b/, ["I drink some water, stretch and start again more slowly.", "I tell the coach. Practising badly doesn't help anyone.", "A short nap, then one more try."]],
  [/\bhow are you\b|\bhow do you feel\b|\bare you (ok|okay|alright|well)\b|\bhow is it going\b/, ["I'm well, thank you! A bit nervous, but happy to be here.", "Good, thank you. I warmed up twice this morning.", "Excited! I hardly noticed the wait."]],
  [/\bexcited\b|\bhappy\b/, ["So excited! I've waited for this all month.", "Yes! I keep smiling and I can't stop."]],
  [/\bnervous\b|\bscared\b|\bafraid\b/, ["A little! But it's the good kind of nervous.", "My hands are shaking, but my voice is fine."]],
  [/\bsle(ep|pt)\b/, ["Not much! I kept going over the steps in my head.", "Yes, I went to bed early so I'd be ready."]],
  [/\b(eat|ate|eaten|hungry|lunch|breakfast)\b/, ["I had some rice and fruit this morning, so I'm ready.", "Yes, thank you. I never dance on an empty stomach."]],
  [/\b(trip|travel|get here|journey|train ride|bus)\b/, ["It was long, but I practised the words the whole way.", "Easy, thank you. I came early, just in case."]],
  [/\bschool\b.{0,14}\b(hard|busy|like|going)\b|\b(hard|busy|like|handle|balance)\b.{0,24}\bschool\b/, ["It's busy. I do my homework first, then I practise.", "I like it. My friends quiz me on dance steps at lunch."]],
  [/\bschool\b/, ["Yes, I still go to school. Practice comes after homework."]],
  // Small talk
  [/\b(about yourself|introduce yourself|who are you)\b/, (i) => [`I'm ${i.n}, I'm ${i.age}, and I've dreamed of the stage since I was small.`]],
  [/\bjoke\b|\bfunny\b/, ["Why did the budgie join a group? It already knew all the tweets!", "My dance teacher says I have two left feet. At least they match!"]],
  [/\b(can you act|acting|actor|actress)\b/, ["I was a tree in a school play. A very good tree.", "A little. I'd like to try it one day."]],
  [/\bsmile more\b|\bsmile\b/, ["Oh! I forget when I concentrate. I'll remember.", "Thank you, I'll practise that in the mirror."]],
  [/\b(try|do|show) (it |that |this )?(once more|again)\b|\bone more time\b|\bagain please\b/, ["Yes, please! I can do it better.", "Of course. Let me take one breath first."]],
  [/\bperform(ed)?\b.{0,12}\bbefore\b|\bever (performed|been on|sung)\b|\bbeen on (a )?stage\b/, ["I've sung at school shows, and once at a summer festival.", "Only small stages so far. I want a bigger one."]],
  [/\bhow did .{0,20}\bgo\b/, ["I think it went well. I missed one step, but I kept going.", "I hope you liked it! My heart is still racing."]],
  [/\b(you did (well|great|good)|well done|good job|nice work|that was (amazing|great|good|cool|nice))\b/, ["Thank you! That means a lot. I'll keep working.", "Really? Thank you! I practised that part all week."]],
  [/\bsay .{0,12}\bin (korean|japanese|chinese|thai)\b|\bspeak (korean|japanese|chinese|thai|english)\b|\bwhat languages?\b/, (i) => [i.from.startsWith("Korea") ? "Korean at home, and I'm learning English from songs." : i.from.startsWith("Seoul") ? "English and Korean. I mix them up when I'm tired!" : "I speak my own language and I'm studying Korean every night."]],
];
/** Harmless words that talk.ts doesn't list, because it never needed them. */
const EXTRA = /\b(eat|ate|eaten|hungry|lunch|breakfast|slept|sleep|act|acting|actor|actress|excited|company|joke|unique|taught|teaches|teammates|instrument|argue|yourself|easily|sleepy|homework|singers?|artist|band|k pop|kpop|performed)\b/g;

/** An answer to this exact message, if there is one, and whether the message may be shown as it was typed. */
export function reply(i: Talker, text: string, turn = 0): { say: string; show: boolean } | undefined {
  const t = text.toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const hit = EXACT.find(([r]) => r.test(t));
  if (!hit) return;
  const list = typeof hit[1] === "function" ? hit[1](i) : hit[1];
  return { say: list[(i.id + turn) % list.length]!, show: understood(t.replace(EXTRA, " ")) };
}
/** The answer to a button. */
export const answer = (i: Talker, t: Topic | "lost", turn = 0) => (t === "best" ? best(i)[0]! : t === "weak" ? weak(i)[0]! : broad(i, t, turn));
