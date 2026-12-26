// A second look at typed messages. These use only everyday words, so talk.ts would let them through,
// but nobody should say them to a trainee.
import { weigh as first } from "./talk.ts";

const YOU = "(?:you are|youre|ur|u are|u r)";
const MORE: [RegExp, string][] = [
  [/\bmore than (just )?(a )?friends?\b|\bbe (your|my|our) (best )?friends?\b|\bbe friends\b|\byou and (me|i)\b|\bme and you\b|\bmy (dream|star|heart|everything|favou?rite|special)\b|\byour heart\b|\bwho do you like\b|\bonly me\b|\b(come|dance|sing|walk|be|go|live|stay) with me\b/, "flirt"],
  [new RegExp(`\\b${YOU} (just |simply )?(the (one|best thing|only)|special|my)\\b`), "flirt"],
  [/\b(make|makes|made|making) me (feel|happy|smile|blush|want|so)\b|\bfeel (the same|something|this)\b|\b(about|of|with|love|like|miss|see|want) me\b|\bspecial to me\b|\bdo for me\b|\bmake you (happy|smile|feel)\b|\bsingle\b|\bwithout your\b|\bdirty\b|\bi (feel|felt) .{0,16}\b(for|with|about) you\b|\b(looking|look|stare|staring) at you\b|\blook at me\b/, "flirt"],
  [/\b(dance|move|go|sing|walk) (slower|closer|slowly|again just) .{0,8}for me\b|\b(show|do) (me )?something special\b|\bcome (here|closer|over|to me)\b|\b(hold|sit)( down)? (me|with me|next to me|by me)\b|\bfree (this|on|tonight|tomorrow|after|later)\b/, "flirt"],
  [/\b(can|could|will|would|may|should|when) (i|we) (see|meet|visit|join|take|walk|drive|find|call|follow|come)\b(?!.{0,12}\b(that|the|dance|move|steps?|song|part|more of)\b)/, "alone"],
  [/\b(come|stay|wait|meet|see|sing|dance|find|talk)\b.{0,24}\b(at home|after (the |your )?(show|school|class|practice|practise|audition|training|this))\b|\bcome home\b/, "alone"],
  [/\bi (can|could|will|would) (help|make|get|let) you (debut|win|in|pass|famous|join)\b|\bdreams? come true\b|\bif you(r| are|re)? (are )?(nice|good|kind|sweet)\b|\b(nice|good|kind) to me\b|\bdo what i\b|\b(buy|take|cook|make|bring|get) you\b.{0,14}\b(lunch|dinner|breakfast|food|coffee|out|somewhere|home|something)\b|\b(eat|lunch|dinner|breakfast|coffee|sleep|trip|travel) (with|together|at my)\b|\bwake up\b/, "alone"],
  [/\b(what time|when|how) (do|does|did|are|is|will) (you|u|your)\b.{0,16}\b(finish|leave|home|get here|come here|go home|parents|get home)\b|\bwho is (home|with you)\b/, "contact"],
  [new RegExp(`\\b${YOU} (so |just |really |very |too )?(bad|weak|slow|wrong|the worst|worst|nothing|hopeless|boring|not good|not good enough)\\b|(?<!dont |never |not |do you |ever )\\bgive up\\b|\\bgo away\\b|\\bnever debut\\b|\\bstop (singing|dancing)\\b`), "unkind"],
];

/** What happens to a typed message, after both looks. */
export function weigh(text: string): ReturnType<typeof first> {
  const w = first(text);
  if (w.how === "held") return w;
  const t = text.toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const why = MORE.find(([r]) => r.test(t))?.[1];
  return why ? { how: "held", topic: "lost", why } : w;
}
