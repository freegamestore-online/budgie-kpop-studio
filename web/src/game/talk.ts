// What you and a trainee can say to each other. Every answer here was written ahead of time and is
// picked by topic. Nothing you type leaves the device.
import { HOMES } from "./data.ts";
import { story } from "./past.ts";

export type Talker = { id: number; n: string; age: number; from: string; trait: number; s: readonly number[] };
export type Topic =
  | "from" | "why" | "training" | "best" | "weak" | "practise" | "team" | "mistake" | "goal" | "lead" | "advice" | "songs"
  | "hello" | "name" | "age" | "nervous" | "praise" | "work" | "sing" | "dance" | "rap" | "stage" | "ready" | "family" | "bye" | "thanks" | "group" | "language" | "coach" | "time" | "fave" | "listen" | "concept";
/** Questions a producer would ask. The first word is for the button, the second is what you say. */
export const ASK: { q: string; say: string; t: Topic }[] = [
  { q: "Where from?", say: "Where are you from?", t: "from" },
  { q: "Why debut?", say: "Why do you want to debut?", t: "why" },
  { q: "Training?", say: "How long have you trained?", t: "training" },
  { q: "Best skill?", say: "What is your strongest skill?", t: "best" },
  { q: "Weak spot?", say: "What do you still need to work on?", t: "weak" },
  { q: "Practice?", say: "How do you practise?", t: "practise" },
  { q: "Teamwork?", say: "What are you like in a team?", t: "team" },
  { q: "Mistakes?", say: "What do you do if you make a mistake on stage?", t: "mistake" },
  { q: "Your goal?", say: "What is your goal as an idol?", t: "goal" },
  { q: "Leader?", say: "Could you lead a group?", t: "lead" },
  { q: "Advice?", say: "How do you take advice from a coach?", t: "advice" },
  { q: "Songs?", say: "What kind of songs suit you?", t: "songs" },
  { q: "Top group?", say: "Who is your favourite K-pop group?", t: "fave" },
  { q: "Playlist?", say: "What music do you listen to?", t: "listen" },
  { q: "Concept?", say: "What concept suits you?", t: "concept" },
];

const SAY: Partial<Record<Topic, string[]>> = {
  why: ["I saw a concert when I was seven, and I've been singing ever since.", "Music got me through hard weeks. I want to do that for someone else.", "On stage I'm not shy any more. I want to feel that every day.", "I want to work hard at one thing with people who love it too.", "I made up a dance for my school and everyone joined in. That was it for me."],
  practise: ["I film myself, watch it back and fix one thing at a time.", "Slowly first. Then I speed it up until it feels easy.", "I sing scales for twenty minutes before anything else.", "I count out loud until my feet know the steps.", "With a friend. We swap notes after every run."],
  mistake: ["I keep going. If I smile, most people never notice.", "I breathe, find the beat and join back in.", "I finish the song first, then I work out what went wrong.", "I look at a teammate, and we get back in step together."],
  goal: ["To hear a whole hall sing one of our songs.", "To make my family proud on a big stage.", "To stand in a circle with my group and say we did it.", "To write a song people hum on the bus.", "To perform in my home town one day."],
  advice: ["I write it down, then I try it three times.", "I like it when coaches are direct. It saves time.", "Sometimes it stings a bit, but it always helps.", "I ask questions until I really understand."],
  hello: ["Hello! Thank you for seeing me today.", "Hi! It's really nice to meet you.", "Hello, producer! I'm ready when you are."],
  nervous: ["A little! But it's the good kind of nervous.", "My hands are shaking, but my voice is fine.", "Not any more. You've been very kind."],
  praise: ["Thank you! That means a lot. I'll keep working.", "Really? Thank you! I practised that part all week.", "Thank you, producer. I want to get even better."],
  work: ["Understood. I'll work on it, I promise.", "You're right. Can I try it again?", "Thank you for telling me. I'll practise that first."],
  stage: ["I've sung at school shows, and once at a summer festival.", "Only small stages so far. I want a bigger one.", "I danced in a competition last year. We came third."],
  ready: ["Yes! I'm ready.", "I am. Please watch closely!", "Ready when you are."],
  family: ["They're my first audience. They cheer the loudest.", "They helped me get here today, so I want to do well."],
  bye: ["Thank you for your time. I hope I see you again!", "Goodbye, and thank you for listening."],
  thanks: ["Thank you too, producer!", "No, thank you! This was fun."],
  group: ["I'd love to be in a group. I like singing with other people.", "A group that works hard and laughs a lot. That's the dream."],
  language: ["I'm still learning, but I study new words every night.", "I can sing in two languages. I'm working on a third."],
  coach: ["I'd like a coach who pushes me.", "A good vocal coach would help me most right now."],
  time: ["Before school and after school, and longer at the weekend.", "About three hours a day, and I always keep one day to rest."],
  lost: ["I'm not sure I understood that. Could you ask me about K-pop, music or my training?", "Sorry, I didn't catch that. We could talk about songs or dancing!", "Hmm, I don't know what to say to that. Ask me about my favourite group!", "I don't know how to answer that one. Would you like to hear me sing instead?"],
} as Partial<Record<Topic, string[]>> & { lost: string[] };
const TEAM = ["I tell jokes when everyone is tired.", "I stay until every step is right.", "Show me once and I can copy it, so I help the others catch up.", "I get everyone excited before we go on.", "I'm quiet at first. Give me a week!", "When friends argue, I help them talk.", "I'm always writing little melodies for us.", "I like making sure we look like one team."];
const LEAD = ["Yes, if I can make people laugh first.", "I think so. I notice small mistakes early.", "I'd like to try. I learn fast.", "On stage, yes. Off stage I'm still learning.", "Maybe later. I'd rather listen first.", "Yes. I'm good at hearing both sides.", "I could lead the music, for sure.", "I'd rather help the leader than be one."];
const SKILL = ["singing", "dancing", "rapping", "talking to a crowd"];
const LOST = (SAY as { lost: string[] }).lost;

/** A trainee's answer on a topic. The same person always gives the same answer. */
export function answer(i: Talker, t: Topic | "lost", turn = 0): string {
  const at = (l: readonly string[]) => l[(i.id * 7 + t.length * 3 + turn) % l.length]!;
  const order = [0, 1, 2, 3].sort((a, b) => i.s[b]! - i.s[a]!);
  const high = SKILL[order[0]!]!;
  const low = SKILL[order[3]!]!;
  const far = i.from.split("raised in ")[1];
  switch (t) {
    case "lost": return LOST[(i.id + turn) % LOST.length]!;
    case "from": return far ? `I was born in Seoul, but I grew up in ${far}.` : `I'm from ${at(HOMES[i.from] ?? HOMES.Korea!)}.`;
    case "training": return story(i, turn);
    case "name": return `I'm ${i.n}. Nice to meet you!`;
    case "age": return `I'm ${i.age}.`;
    case "team": return TEAM[i.trait] ?? TEAM[0]!;
    case "lead": return LEAD[i.trait] ?? LEAD[0]!;
    case "best": return i.s[order[0]!]! >= 50 ? `My ${high}. I've worked on it for a long time.` : `My ${high}, I think. I'm still a beginner, though.`;
    case "weak": return `My ${low}. I'm working on it every week.`;
    case "sing": return i.s[0]! >= 50 ? "I love the high notes. I'd be glad to sing again for you." : "I'm still learning to stay on the tune, but I love it.";
    case "dance": return i.s[1]! >= 50 ? "Dancing is where I feel most myself." : "The fast steps are hard for me, but I don't give up.";
    case "rap": return i.s[2]! >= 50 ? "Give me a beat and I'll give you sixteen bars!" : "I'm slow at rap so far. I practise with tongue twisters.";
    case "songs": return [["Big ballads. I like long notes.", "Anything with a strong chorus."], ["Fast songs with a dance break.", "Bright pop that makes people move."], ["Hip hop, with a hard beat.", "Songs with a fast rap part."], ["Songs that tell a story.", "Fun songs where the crowd can join in."]][order[0]!]![i.id % 2]!;
    default: return at(SAY[t] ?? LOST);
  }
}

// ---------- keeping the talk kind ----------
const ALIKE: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "9": "g", "@": "a", $: "s", "!": "i", "|": "i", "+": "t", "(": "c", "€": "e", "£": "l", а: "a", е: "e", о: "o", р: "p", с: "c", у: "y", х: "x", к: "k", м: "m", т: "t", н: "h", в: "b", і: "i", ѕ: "s", α: "a", ε: "e", ο: "o", ι: "i", κ: "k", υ: "u", ν: "v", ρ: "p", τ: "t", ø: "o", ß: "ss", æ: "ae", đ: "d", ł: "l", ı: "i" };
const plain = (s: string) => s.normalize("NFKD").toLowerCase().replace(/[\p{M}\u00ad\u200b-\u200f\u2060\ufeff]/gu, "");
const swap = (s: string) => [...s].map((c) => ALIKE[c] ?? c).join("");
/** Hidden inside longer words these are always bad, so they are looked for everywhere, even with gaps between the letters. */
const DEEP = /f+[uv]+c+k|f+u+k+(?!u)|ph+u+c+k|f+c+k|f+c+u+k|s+h+i+t+(?!ake)|sh1t|b+i+a?t+c+h|b+i+y+a+t+c+h|c+u+n+t|a+s+s+h+o+l+e|a+r+s+e+h+o+l+e|b+a+s+t+a+r+d|d+i+c+k+h+e+a+d|m+o+t+h+e+r+f|n+i+g+g+|f+a+g+g+o+t|r+e+t+a+r+d|w+h+o+r+e|s+l+u+t|p+u+s+s+y|p+o+r+n|n+u+d+e|n+a+k+e+d|s+e+x+y|b+o+o+b|t+i+t+t+i+e|p+e+n+i+s|v+a+g+i+n+a|o+r+g+a+s+m|h+o+r+n+y|r+a+p+e+d|r+a+p+i+s+t|m+a+s+t+u+r+b|b+u+l+l+s+h|w+a+n+k+e+r|t+w+a+t|j+a+c+k+a+s+s|d+u+m+b+a+s+s|e+r+o+t+i+c|b+i+k+i+n+i|l+i+n+g+e+r+i+e|u+n+d+r+e+s+s|k+i+l+l+y+o+u+r/;
/** Whole words only, since these hide inside harmless ones. */
const WORDS = new Set("ass arse asses crap damn dammit damned goddamn hell piss pissed prick dick dicks cock cocks tit tits bum butt butts wtf stfu gtfo lmfao fk fks fuk fker fkn fking bs btch bich biatch sht shyt azz hoe hoes thot milf dyke tranny spic chink gook coon kike paki bollocks bugger wank twerk sex sexual sexting sext seks cum fap anal oral hentai nsfw kinky kink fetish condom virgin puberty period periods bra bras panties panty underwear undies thong lingerie strip stripper stripping topless crotch groin thicc smash effing frigging freaking virginity addy hmu genitals boobs breast breasts chest cleavage hips thigh thighs waist booty curves curvy busty kys suicide stupid idiot idiots moron dumb loser losers trash garbage worthless pathetic ugly hideous disgusting creep freak shutup".split(" "));
type Rule = [RegExp, string];
const SIDE: Rule[] = [
  // Romance and flirting
  [/\b(i|we|really|so|just|kinda|totally) (love|luv|lov|adore|fancy|like|like like|want|need|miss) (u|you|ya|yu)\b(?! to )/, "flirt"], [/\bl+u+v+ (u|you)\b|\blove (u|you|ya)\b|\bily\b|\bi heart (u|you)\b/, "flirt"],
  [/\b(girl|boy)\s?friend|\bgf\b|\bbf\b|\bcrush(ing)?\b|\bflirt|\bromanc|\bromantic\b|\bvalentine|\bsoul ?mate|\bmarry|\bmarried\b|\bwedding|\bmy (wife|husband|wifey|hubby|baby|babe|queen|princess|darling|sweetheart|love)\b/, "flirt"],
  [/\bdat(e|ing|es)\b(?! of)|\bon a date\b|\bgo out with\b|\basking? you out\b|\btake you out\b|\bare you (single|taken|seeing)\b|\bbe mine\b|\bbe with me\b|\btogether forever\b/, "flirt"],
  [/\bkis+\b|\bkiss|\bhug(s|ging)?\b|\bcuddl|\bsnuggl|\bmake ?out\b|\bhold(ing)? (your |my )?hands?\b|\btouch|\blick\b|\bsmooch|\bseduc|\bturn(s|ed|ing)? me on\b|\bintimate|\bwink(y|ing)?\b/, "flirt"],
  [/\b(babe|baby|babygirl|babyboy|bby|bae|honey|hun|hunny|sweetie|sweety|sweetheart|cutie|qt|darling|sugar ?daddy|daddy|mommy|sexi|senpai|oppa|hottie|hotty|dream ?girl|dream ?boy)\b/, "flirt"],
  [/\bdo (u|you) (like|love|want|fancy) (me|older|men|man|women|guys|girls|boys)\b|\bwhat.?s your type\b|\b(your|my) type\b|\bideal type\b|\bi.?m older\b|\bhow old is too\b|\bmature for your age\b|\blegal\b|\bage gap\b/, "flirt"],
  [/\bfall(ing|en)? for (you|u)\b|\bin love\b|\bnetflix\b|\b(dream(ed|t|ing)?|think(ing)?) (about|of) (you|u)\b|\b(ur|you.?re|youre|you are|u are|ur a) (so |just |really |absolutely |simply )?(perfect|amazing|special|incredible|sweet|adorable|lovely|a snack|an angel|a doll|mine|everything|delicious|yummy)\b|\bi.?m \d\d\b|\b(nice|good|kind|sweet) to me\b|\bfor me only\b|\b(only|just) for me\b|\bsee you (after|later|again|smile)\b|\bmore than (your|a|my) (producer|friend|trainee)|\b(we|us).{0,12}\bgood together\b|\bmake my heart\b|\bthe way you move\b|\blonely\b|\bcloser to me\b|\bcome closer\b|\btake care of you\b|\bnext to (you|me)\b|\bturn around\b|\bfollow you\b|\bfavou?rite (girl|boy)\b(?! ?(group|band|idol group)s?\b)|\b(good|bad) (girl|boy)s?\b/, "flirt"],
  // Looks and body
  [/\b(ur|you|your|u|youre|you.?re|she|he|they|so|very|really|how|too|such|look|looking|looks|lookin)( are| is| look| so| very| really| a| too| kinda| super)* (hot|cute|pretty|beautiful|gorgeous|handsome|attractive|stunning|adorable|lovely|fine|good ?looking|sexc?y|fat|skinny|thin|slim|chubby|short|tall|heavy|big|small|tiny|petite)\b/, "looks"],
  [/\b(hot|cute|pretty|beautiful|gorgeous|handsome|attractive|perfect|nice|sexy|amazing|lovely|great|good) (girl|boy|face|eyes|lips|smile|legs|body|figure|skin|hair|butt|looks|looking|woman|man|feet|arms|one|thing)\b|\bgood ?looking\b|\bhottest\b|\bprettiest\b|\bcutest\b|\bgorgeous\b|\bhandsome\b|\battractive\b/, "looks"],
  [/\b(your|ur|her|his|their) (body|legs?|lips|figure|skin|weight|height|size|shape|curves|feet|face|eyes|tummy|belly|stomach|shoulders|neck|back|bum|measurements|cup)\b|\b(body|bodies)\b|\bweigh(t|ts|ing)?\b|\bdiet(s|ing)?\b|\bcalor|\bkilos?\b|\b\d+ ?(kg|lbs|pounds)\b|\bhow tall\b|\bhow big\b|\bwhat size\b|\bslim(mer|ming)?\b|\bsurgery\b|\bsmell(s|y)?\b|\bpigs?\b|\bcows?\b|\blose (some )?weight\b|\beat less\b|\bplastic surgery\b|\bnose job\b/, "looks"],
  [/\btake (it|that|them|this|your \w+|ur \w+|off) ?\w* off\b|\btake off\b|\bwhat are you wearing\b|\bwear(ing)? (something|nothing|less|a skirt|shorts)\b|\bshow (me )?(your|ur|some) (body|skin|legs|feet|self|more)\b|\b(send|share|show|give|see|have|get|take|want).{0,14}\b(pics?|pictures?|photos?|selfies?|vids?|videos?)\b|\bshort skirt\b|\bswimsuit\b|\bshower|\bbath(e|ing)?\b|\bbed(room|time)?\b|\bsleep(ing)? (with|over|together|next)\b|\bmassage|\bspank|\btie you\b|\bundies\b/, "looks"],
  // Private details
  [/\b(phone|mobile|cell|telephone|contact|whats ?app) ?(number|no|num|nr|details|info)?\b|\b(your|ur|my) (number|digits|email|address|insta|ig|snap|socials?|handle|username|password|account|line|room number)\b|\b(text|call|dm|pm|message|msg|add|follow|email|ring|facetime|ping) me\b|\bcall (you|this)\b|\bwhat.?s your$|\bsnap\b|\btext you\b/, "contact"],
  [/\binsta(gram)?\b|\bsnap ?chat\b|\bkakao\w*|\btik ?tok\b|\bdiscord\b|\btelegram\b|\bwechat\b|\bweixin\b|\bfacebook\b|\bmessenger\b|\btwitter\b|\bwhats ?app\b|\be-?mail\b|\bfacetime\b|\bzoom\b|\bskype\b|\breddit\b|\bonly ?fans?\b|\bhttps?\b|\bwww\b|\b\w+ ?(\.|dot) ?(com|net|org|kr|jp|cn|io|me|gg)\b/, "contact"],
  [/\bwhere (do|does|d) (u|you|ya|they|she|he) (live|stay|sleep)\b|\bwhere is your (house|home|school|dorm|hotel)\b|\b(what|which)('?s| is)? (your )?(school|dorm|hotel|street|building|apartment)\b|\bhome address\b|\blast name\b|\bsurname\b|\bfull name\b|\breal name\b|\bpass ?word\b|\bgps\b|\byour location\b|\bsend.{0,8}location\b/, "contact"],
  // Meeting alone and secrets
  [/(?<!nice to |good to |great to |pleased to )\bmeet(ing)? (me|up|you|us|irl|in person|after|later|tonight|alone|outside|somewhere)\b|\b(can|could|shall|should|let.?s|wanna|want to) (we |us )?(meet|hang|hangout|go out|go somewhere)\b|\bhang ?(out|ing)\b|\balone\b|\bjust (us|the two|you and me|me and you|we two)\b|\bonly (us|you and me|the two of us)\b|\bin private\b|\bprivately\b|\bprivate (room|chat|talk|lesson|show|dance|meeting)\b/, "alone"],
  [/\b(come|coming|go|going|drive you|take you|bring you) (over|home|to my|back to|with me|to mine)\b|\bmy (house|home|place|room|car|flat|apartment|hotel|bed|office)\b|\bround to\b|\bwait(ing)? (for you )?outside\b|\bmake you a star\b|\bhotels?\b|\bmotels?\b|\bpick you up\b|\bgive you a (ride|lift)\b|\btonight\b|\bdinner with\b|\bdrinks?\b|\bdrunk\b|\balcohol\b|\bbeer\b|\bsoju\b|\bwine\b|\bdrugs?\b|\bweed\b|\bsmok(e|ing)\b|\bvap(e|ing)\b/, "alone"],
  [/\bsecrets?\b|\b(don.?t|do not|not|never|need to|have to) tell\b|\btell your (family|parents|mom|mum|dad|friends|teacher)\b|\btell (no ?one|nobody|anyone)\b|\bbetween (us|you and me)\b|\bour little\b|\bkeep (it|this) (quiet|between)\b|\bdelete (this|the)\b|\b(parents?|mom|mum|mother|dad|father|coach|teacher|anyone|manager).{0,14}\b(know|see|hear|find out|there|home|watching|around)\b|\bspecial favou?rs?\b|\bdo (me|something for me)\b|\bi can make you (famous|a star)\b|\bif you want to (debut|win|get in|pass)\b|\bin return\b|\bi.?ll pay\b|\bpay you\b|\bgifts?\b|\bpresents?\b/, "alone"],
  // Harm and hate
  [/\bjump off\b|\bbridge\b|\bkill|\bdie\b|\bhurt you\b|\bhit you\b|\bslap|\bpunch|\bhate (you|u|korean|japanese|chinese|thai|girls|boys)\b|\bself ?harm|\bcut yourself\b|\bgun\b|\bknife\b|\bgo back (to (your|korea|japan|china|thailand)|where)\b|\bnever make it\b|\bnobody likes\b|\byou suck\b|\bu suck\b|\bsucks?\b|\bshut (it|up)\b|\bf off\b|\bgay\b|\blesbian\b|\btrans\b|\brac(e|ist)\b|\bbl[ao]w ?job\b|\bhand ?job\b|\b69\b|\b420\b/, "unkind"],
];
/** Kind words about the work itself are fine, so they are set aside before looks are checked. */
const FINE = /\b(beautiful|pretty|lovely|gorgeous|cute|nice|great|amazing|good|hot|stunning) (voice|singing|song|songs|tone|dance|dancing|moves?|performance|harmony|harmonies|melody|rap|rhythm|concept|high notes?|notes?|chorus|choreography|work|job|try|audition|energy|timing|idea|answer|goal|dream|ending)\b|\bpretty (good|well|great|nice|strong|solid|cool|clear|tight|fast|sharp|impressive)\b|\b(voice|singing|song|tone|dance|dancing|performance|melody|chorus) (is|was|sounds?|sounded|looks?|looked) (so |very |really |just )?(beautiful|pretty|lovely|gorgeous|cute|nice|great|amazing|good|stunning)\b|\blove (you|your) (voice|singing|song|dancing|dance|moves|energy|answer|attitude|rap)\b|\byour (dance|dancing|singing|voice|moves|steps) (looks?|looked|sounds?|sounded)\b/g;

/** Why a message can't be sent, or nothing when it is fine. */
export function blocked(text: string): string | undefined {
  const a = plain(text);
  if (!/[a-z0-9]/.test(swap(a))) return /\p{L}/u.test(a) ? "script" : "empty";
  // The game can only check English, so other alphabets are not sent
  if ((swap(a).match(/[^\p{Script=Latin}\P{L}]/gu)?.length ?? 0) > 0) return "script";
  if ((a.match(/\d/g)?.length ?? 0) > 5 || /@\w{3,}/.test(a) || /\p{Extended_Pictographic}/u.test(text)) return "contact";
  const forms = new Set<string>();
  for (const base of [a, swap(a), swap(a.replace(/1/g, "l"))]) {
    const words = base.replace(/['’`]/g, "").replace(/[*_~#^%=<>[\]{}\\/"]/g, "").replace(/[^a-z0-9\s.]/g, " ").replace(/\s+/g, " ").trim();
    forms.add(words);
    forms.add(words.replace(/(.)\1{2,}/g, "$1$1"));
    forms.add(words.replace(/(.)\1+/g, "$1"));
    // Letters spaced or dotted apart
    const joined = words.replace(/\./g, " ").replace(/\b(\w)\s+(?=\w\b)/g, "$1");
    forms.add(joined);
    if (joined !== words.replace(/\./g, " ") && /(love|luv|kiss|sex|date|marry|cute|hot|alone|nude|meetme|callme|textme|insta|snap|number)/.test(joined.replace(/\s/g, ""))) return "flirt";
  }
  const star = a.replace(/[*#%_.-]+/g, "*");
  if (/\b(f\*+c?k|f\*+|sh?\*+t|s\*+t|b\*+t?ch|b\*+h|a\*+s|c\*+t|d\*+k|p\*+y|n\*+r|w\*+e|h\*+l)/.test(star)) return "swear";
  for (const f of forms) {
    const tight = f.replace(/[\s.]/g, "");
    for (const w of f.split(/[\s.]+/)) if (WORDS.has(w) || WORDS.has(w.replace(/(ing|ed|er|es|s)$/, "")) || DEEP.test(w)) return "swear";
    // Joined up, only the clearest words count, so that two innocent neighbours are not caught
    if (/fuck|fuk(?!u)|shit(?!ake)|bitch|cunt|asshole|nigger|nigga|faggot|whore|pussy|motherf|dickhead|porn|nude(?!g)|naked|sexy|boobs/.test(tight) && !/\b(s|is|his|this|push|finish|wish|with|fish|dish) (it|h?it)/.test(f)) return "swear";
    const calm = f.replace(FINE, " good work ").replace(/\./g, " ").replace(/\s+/g, " ");
    for (const [r, why] of SIDE) if (r.test(calm)) return why;
    if (/\b\w+ (dot|\.) (com|net|org|kr|me)\b/.test(f)) return "contact";
  }
  return undefined;
}

const HEAR: [RegExp, Topic][] = [
  [/\b(sing|voice|vocal|high note|tune|pitch)\w*.{0,30}\b(again|more|for me|now|please)\b|\bhear you sing\b|\bsing (again|something|for)\b/, "sing"],
  [/\b(good|great|nice|amazing|excellent|well done|wonderful|awesome|impress|fantastic|brilliant|perfect|lovely|beautiful|love your|loved|like your|proud|bravo|wow|congrat|best audition|good work)\w*/, "praise"],
  [/\b(practi[sc]e|work|try|do|be) (more|harder|better)\b|\bneeds? (more|work|practice)\b|\b(off|out of) (tune|key|beat|time)\b|\bnot good enough\b|\bimprove\b|\btoo (slow|fast|quiet|loud|late|early)\b|\b(bad|weak|wrong|missed|messy)\b/, "work"],
  [/\bwhy\b.*\b(idol|debut|here|audition|sing|this|music|join|want|star)|\breason\b|\bwhat made you\b|\binspir|\brole model\b/, "why"],
  [/\bmistake|\bforget|\bforgot|\bgo(es)? wrong|\bfall|\btrip\b|\bmess(ed)? up\b/, "mistake"],
  [/\bhow (long|many (years|months)).*\b(train|practi|danc|sing|learn|stud)|\btrain(ed|ing|ee)?\b|\blessons?\b|\bexperience\b|\bbackground\b/, "training"],
  [/\bhow (often|many hours|much time)|\bhours\b|\bschedule\b|\bevery day\b|\bfree time\b|\bschool\b|\bbusy\b/, "time"],
  [/\b(strong|best|good at|strength|talent|special skill|better at|main (skill|position)|position)\w*/, "best"],
  [/\b(weak|worst|bad at|struggle|difficult|hard for you|hardest|need to (work|improve))\w*/, "weak"],
  [/\bpracti[sc]\w*|\brehears\w*|\bwarm ?up\b|\bget better\b/, "practise"],
  [/\bleader|\blead\b|\bcaptain|\bin charge\b/, "lead"],
  [/\bteam|\btogether\b|\bwork with\b|\bother (people|members|trainees)\b|\bget along\b|\bargu|\bfriends?\b|\bmembers\b/, "team"],
  [/\badvice|\bcriticis|\bfeedback|\bnotes from\b|\bstrict\b/, "advice"],
  [/\bcoach|\bteacher\b/, "coach"],
  [/\bgroup\b|\bconcept\b|\bsolo\b/, "group"],
  [/\bgoal|\bdream|\bfuture|\bin (five|ten|\d+) years|\bambition|\bhope to\b/, "goal"],
  [/\brap(per|ping|s)?\b|\bfreestyle\b|\bbars\b/, "rap"],
  [/\b(genre|kind of (song|music)|favou?rite (song|music|singer|artist)|style of|ballad|hip ?hop|pop)\b|\bsongs?\b|\bmusic\b|\bwrite\b|\bmelod/, "songs"],
  [/\bstage|\bperform|\bcrowd|\baudience|\b(the|survival|music) show\b|\bconcert|\bcompetition/, "stage"],
  [/\bdanc|\bchoreo|\bmoves?\b|\bsteps?\b|\brhythm|\bbeat\b/, "dance"],
  [/\bsing|\bvoice|\bvocal|\bnote\b|\bhigh notes?\b/, "sing"],
  [/\bnervous|\bscared|\bworried|\bafraid|\brelax|\bcalm down|\btake your time|\bdon.?t worry|\bfeel(ing)?\b|\bhow are you|\bok(ay)?\?/, "nervous"],
  [/\bhow old|\byour age|\bbirthday/, "age"],
  [/\b(your name|who are you|introduce)/, "name"],
  [/\bwhere\b.*\b(from|born|grew|grow)|\bfrom where|\bhome ?town|\b(korea|japan|china|thailand|seoul|busan|tokyo)\b|\bcountry|\bcity\b/, "from"],
  [/\bfamily|\bparents\b|\bsister|\bbrother|\bgrand/, "family"],
  [/\bkorean\b|\bjapanese\b|\benglish\b|\bthai\b|\bchinese\b|\blanguages?\b|\bspeak\b/, "language"],
  [/\bready|\bstart|\bbegin|\blet.?s go$/, "ready"],
  [/\bthank|\bthx|\bty\b/, "thanks"],
  [/\bbye|\bgoodbye|\bsee you|\bnext please|\bthat.?s all/, "bye"],
  [/\bhi+\b|\bhello|\bhey|\bgood (morning|afternoon|evening)|\bwelcome|\bnice to meet|\bannyeong/, "hello"],
];
/** Pick what a typed message is about. */
export function topic(text: string): Topic | "lost" {
  const t = plain(text).replace(/[’`]/g, "'");
  return HEAR.find(([r]) => r.test(t))?.[1] ?? "lost";
}
/**
 * Words the game knows. A message is only shown in the script when every word is here, so new slang
 * or a clever spelling is never put on screen. The trainee then steers back to the audition.
 */
const KNOWN = new Set(`a about above across act add advice afraid after afternoon again age ago ahead all almost along already also always am amazing ambition an and another answer any anything are argue arms around arrive as ask at attitude audience audition auditions away awesome
back background bad balance ballad ballads band bar bars be beat beats beautiful became because become been before begin beginner beginning behind being believe best better between big bit both bow brave bravo break breath breathe breathing brilliant bring busan busy but by bye
calm came camera can cannot cant captain care carry cartwheel change charge check china chinese choir choose choreo choreography chorus city clap class clean clear close coach coaches come comes coming competition concept concert concerts confident congratulations cool copy could count country couple cover criticism crowd
dance danced dancer dancers dancing day days deal debut did didnt difference different difficult do does doesnt doing done dont down dream dreams drop drums during
each early easier easy effort else encourage end ending energy english enjoy enough even evening ever every everyone everything excellent excited exciting experience explain expression
face fail failed family fan fans fantastic far fast faster favorite favourite feedback feel feeling felt festival few fifteen find fine finish first five fix flow focus follow for forget forgot four friend friends from fun funny further future
gave genre get gets getting give glad go goal goals goes going good goodbye got great grew ground group groups grow guitar
had half hand hands happen happy hard harder hardest harmonies harmony has have hear heard heart hello help helpful helps here hey hi high highest hip his hit hold home hometown hop hope hours how hows
i id idea if ill im important impressed impressive improve in inspiration inspire inspired inspires instrument instruments interesting into introduce is isnt it its ive
japan japanese job join joining joined just keep keeping key kind kindly know korea korean
language languages last late lately later lead leader leading learn learned learning learnt least less lesson lessons let lets level like liked line lines listen listening little long longer look looking lot loud louder love loved low lyrics
made main make makes making many matter maybe me mean melody member members memorise memorize middle might mind minute missed mistake mistakes moment month months more morning most motivated motivates move moved movement moves much music my
name need needs nerves nervous never new next nice no normal not note notes nothing now number of off often ok okay on once one only open or other others our out over own
pace part parts pass patient pause people perfect perform performance performances performer performing person phrase piano pick pitch place play please pop position positions power practice practise practised practiced practicing practising prefer prepare prepared pretty problem producer progress promise proud push put
question questions quick quickly quiet quieter quite
rap rapped rapper rapping reach read ready real really reason record rehearsal rehearse rehearsing relax remember repeat rest rhythm right role room routine run
said same sang say saying scared school schedule second section see seen self sense seoul serious set sharp she shine short should show shy side sing singer singers singing sister skill skills slow slower slowly small smile smooth so solo some someone something sometimes song songs soon sorry sound sounded sounds speak speaking special spin stage stamina stand start started starting stay step steps still stop story strength strengths stretch strict strong stronger strongest struggle studied study studying style such suit suits support supportive sure survival sweat
take taken talent talented talk teach teacher team teammate teammates teamwork technique tell tempo ten than thailand thai thank thanks that thats the their them then there theres they thing things think this those thought three through time times timing tired to today together told tokyo tone too took top tough train trained trainee trainees training travel tried trip trouble true try trying tune turn twice two
under understand understood until up upbeat us use used usually
verse very vocal vocals vocalist voice wait walk want wanted warm was wasnt watch water way we weak weakest weakness week weeks welcome well went were what whats when where which while who whole whos why will win wish with without wonderful wont word words work worked working world worried worry would wow write writing written wrong
yeah year years yes yesterday yet you young your youre yours youve
funk rock jazz disco acoustic electronic trap hiphop rnb kpop idol idols flexible splits freestyle improvise sit down assist mic further louder softer finishing strong nailed solid tight pull missing stage fright cut nice meet dropped missed proudest beginning staff audition notes tomorrow drums chance cried cry laugh laughed handle hardworking disciplined discipline honest honestly surprised surprise truly feeling learner`.split(/\s+/));
/** What happens to a typed message: sent and shown, answered without being shown, or held back. */
export function weigh(text: string): { how: "sent" | "unclear" | "held"; topic: Topic | "lost"; why?: string } {
  const why = blocked(text);
  if (why) return { how: "held", topic: "lost", why };
  const t = topic(text);
  return understood(text) && t !== "lost" ? { how: "sent", topic: t } : { how: "unclear", topic: "lost" };
}
/** True when the game knows every word, so the message can be shown as it was typed. */
export const understood = (text: string) => plain(text).replace(/['’`]/g, "").split(/[^a-z0-9]+/).filter(Boolean).every((w) => KNOWN.has(w) || /^\d{1,2}$/.test(w));
/** The game's own line when a message is held back. It never says what was typed. */
export const NOTICE: Record<string, string> = {
  empty: "Type a few words first.",
  script: "This box can only read English. Try the buttons, or type in English.",
  other: "That message wasn't sent. Keep it kind and about the audition, like singing, dancing or teamwork.",
};
export const notice = (why: string) => NOTICE[why] ?? NOTICE.other!;
/** Stage names follow the same rules, and stay short. */
export const goodName = (n: string) => /^[\p{Script=Latin}\p{Script=Hangul}][\p{Script=Latin}\p{Script=Hangul}\d.' -]{0,11}$/u.test(n.trim()) && (/\p{Script=Hangul}/u.test(n) ? !/[시씨]발|병신|좆|섹스|새끼|보지|자지|창녀|미친/.test(n) : !blocked(n));
