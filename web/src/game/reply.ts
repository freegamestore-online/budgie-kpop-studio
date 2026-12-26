// Answers that fit the exact question. talk.ts knows broad subjects; this looks at the whole message first,
// so "who taught you to dance" is not answered like "do you like dancing". All written ahead of time.
import { RIVALS } from "./data.ts";
import { did, story, teacher } from "./past.ts";
import { answer as broad, type Talker, topic, type Topic, understood } from "./talk.ts";

type Say = string[] | ((i: Talker) => string[]);
const good = (i: Talker, k: number) => i.s[k]! >= 50;
const order = (i: Talker) => [0, 1, 2, 3].sort((a, b) => i.s[b]! - i.s[a]!);
const NOUN = ["singing", "dancing", "rapping", "stage presence"];
const best = (i: Talker) => (i.s[order(i)[0]!]! >= 50 ? [`My ${NOUN[order(i)[0]!]}. I've worked on it for a long time.`] : [`My ${NOUN[order(i)[0]!]}, I think. I'm still a beginner, though.`]);
const weak = (i: Talker) => [`My ${NOUN[order(i)[3]!]}. I'm working on it every week.`];

/** Everyone has a favourite group of their own, always an invented one. */
const fave = (i: Talker, k = 0) => RIVALS[(i.id * 5 + k * 7) % RIVALS.length]!;
/** Questions that have nothing to do with music get a friendly way back. */
const BACK = ["Ha, that's a bit random! Can we talk about music instead?", "Let's stick to K-pop. Ask me about my favourite group!", "I'd rather talk about songs. Do you want to know what I'm listening to?"];

const EXACT: [RegExp, Say][] = [
  // Things that are easy to mix up, so they come first
  [/\bwhy\b.{0,30}\b(idol|debut|join|audition|be here|sing|dance|train)\b/, (i) => [broad(i, "why"), broad(i, "why", 1)]],
  [/\bwhy\b.{0,30}\bk ?pop\b/, ["One song can have singing, rap and a dance break. Nothing else feels like that.", "It's the dancing. I can't sit still when a good one comes on."]],
  [/\b(hard\w*|difficult|tricky)\b.{0,30}\bdanc\w*|\bdanc\w*\b.{0,30}\b(hard\w*|difficult|tricky)\b/, (i) => (good(i, 1) ? ["Slow parts, actually. You can't hide in a slow part.", "Staying light at the end, when my legs are heavy."] : ["Fast footwork. My arms know it before my feet do.", "Remembering what comes next while I'm still doing the last move."])],
  [/\b(hard\w*|difficult|tricky)\b.{0,30}\b(sing\w*|vocal\w*)\b|\bsing\w*\b.{0,30}\b(hard\w*|difficult|tricky)\b/, (i) => (good(i, 0) ? ["Very quiet notes. Loud ones are easier than people think.", "Singing while I dance. The breathing has to be planned."] : ["Staying on the tune when the music gets loud.", "High notes. I get there, but not always in one try."])],
  [/\b(hard\w*|difficult|tricky)\b.{0,30}\brap\w*\b|\brap\w*\b.{0,30}\b(hard\w*|difficult|tricky)\b/, ["Not running out of air before the last word."]],
  [/\b(hard\w*|difficult|toughest)\b.{0,30}\b(trainee|training|k ?pop)\b/, ["Waiting. You work every day and you don't know when your chance comes.", "Early mornings after a late practice. The music helps."]],
  // Nothing to do with music
  [/\b(favou?rite|like|love|prefer|best) (food|snacks?|colou?rs?|animals?|seasons?|weather|sports?|teams?|films?|movies?|games?|drinks?|desserts?|fruits?|pizza|chicken|ramen|noodles|kimchi|cats?|dogs?|numbers?|subjects?|shows? on tv|cartoons?|anime|books?|holidays?)\b|\bwhat.{0,16}\b(food|colou?r|animal|movie|film)\b.{0,16}\blike\b|\bdo you have (a )?(pets?|cats?|dogs?)\b/, BACK],
  // Backgrounds
  [/\bballet\b/, (i) => did(i, "ballet")],
  [/\bmodel(s|led|ling|ing|ed)?\b|\b(adverts?|ads?|commercials?)\b/, (i) => did(i, "model")],
  [/\b(learn\w*|taught|teach|watch\w*)\b.{0,24}\bvideos?\b|\bself taught\b|\bteach yourself\b/, (i) => did(i, "videos")],
  [/\b(dance|dancing) (class(es)?|school|lessons?|studio|academy)\b|\btake (any )?(class(es)?|lessons?)\b/, (i) => did(i, "classes")],
  [/\bwho (taught|teaches|trained|helped)\b|\b(your|a) (dance |singing |vocal )?teacher\b/, teacher],
  [/\bhow did you (learn|start|get into)\b|\bwhen did you (start|begin)\b.{0,16}\b(danc|sing|train)\w*|\bhow long\b.{0,24}\b(train|danc|sing|practi)\w*|\bbackground\b|\bexperience\b|\btrained before\b/, (i) => [story(i), story(i, 1)]],
  // K-pop
  [/\b(old|new|different) name\b|\bstage name\b/, ["I'd like a short one that's easy to shout from the back row!", "I haven't picked one. I think the group should decide together."]],
  [/\bbias\b|\bfavou?rite member\b|\bfavou?rite idol\b/, (i) => [`The main dancer of ${fave(i)}. Every move has a reason.`, `The leader of ${fave(i)}. They always check that everyone is all right.`, `The rapper in ${fave(i)}. The words are so clear, even when it's fast.`]],
  [/\bfavou?rite\b.{0,16}\b(groups?|bands?|artists?|singers?|acts?|rappers?|dancers?)\b|\b(what|which|who)\b.{0,20}\b(groups?|bands?|artists?|singers?)\b.{0,16}\b(like|love|listen|favou?rite|best|into|fan|stan|enjoy|prefer)\b|\bfan of\b.{0,12}\b(groups?|bands?)\b|\bwho (do you listen to|do you stan|are you a fan of)\b|\b(like|love|know) any (k ?pop )?(groups?|bands?)\b|\bfavou?rite k ?pop\b(?! (song|dance|move|concept|music|choreo))/, (i) => [`${fave(i)}! I know every dance they've ever done.`, `${fave(i)}. Their live singing sounds just like the record.`, `It used to be ${fave(i, 1)}, but now it's ${fave(i)}. Their last song is so good!`, `${fave(i)}, because they never do the same thing twice.`]],
  [/\binspire\w*|\brole model\b|\blook up to\b/, (i) => [`${fave(i)}. They practised for years before anyone knew them.`, "My first teacher. I still hear the advice in my head.", "Anyone who smiles after three hours of practice. I want to be like that."]],
  [/\b(second|other|another) (favou?rite )?(group|band)\b/, (i) => [`${fave(i, 1)}. My friends and I argue about them all the time!`]],
  [/\bfavou?rite k ?pop (song|music)\b|\bfavou?rite (song|music|track|tune)\b|\bbest song\b/, (i) => [`Anything by ${fave(i)}, but the slow one at the end of the album most of all.`, "It changes every week! Right now it's one with a big last chorus.", "The first song I ever learned to dance to. I still know all of it."]],
  [/\b(what|which)\b.{0,16}\b(music|songs?|genres?)\b.{0,16}\b(listen|like|love|into|enjoy|play)\b|\blistening to\b|\blisten to\b|\bplaylist\b|\bfavou?rite genres?\b|\bheadphones\b/, (i) => [["Slow songs in the morning, dance songs on the way to practice.", "Ballads, mostly. I sing along on the bus and people look at me!"], ["Anything with a good beat. I make up steps while I listen.", `${fave(i)} on repeat, and then some old disco.`], ["Hip hop. I write the words down to see how they fit.", `Rap, funk, and a lot of ${fave(i)}.`], ["Bright pop. It wakes me up before school.", "Live concert recordings. I like hearing the crowd sing."]][order(i)[0]!]!],
  [/\b(stuck|songs?)\b.{0,10}\bin (your|my) head\b/, (i) => [`Yes! The chorus of the new ${fave(i)} song. It's been there since Monday.`]],
  [/\b(what|which|favou?rite|like|best)\b.{0,16}\bconcepts?\b|\bconcepts?\b.{0,16}\b(suit|like|want|fit|try|prefer|best)\w*/, (i) => [["Something soft and dreamy, with a big vocal part.", "Elegant ones, where the voice does the work."], ["Bold and powerful, with a hard dance break.", "Sporty and fast. I want people to get tired just from watching!"], ["Dark and cool, with a heavy beat.", "Street style. Loud colours, louder rap."], ["Bright and fun. I like it when the crowd smiles back.", "Something playful, like a story with a surprise at the end."]][order(i)[0]!]!],
  [/\blight ?sticks?\b/, (i) => [`I have the ${fave(i)} one! It's on the shelf above my bed.`, "I saved up for my first one for months. I still take it to every concert."]],
  [/\bphoto ?cards?\b|\bcollect\w*\b|\balbums?\b/, (i) => [`I've got every ${fave(i)} album. I read all the lyrics in the booklet.`, "I swap photocards with my friends at lunch. It's serious business!"]],
  [/\bfirst concert\b|\b(been|go|went|gone) to (a |any |see a )?(k ?pop )?concerts?\b|\bconcerts?\b.{0,16}\b(been|like|love|go)\b/, (i) => [`${fave(i)}, with my family. I lost my voice from singing along.`, "Just one so far. The lights went down and I knew I wanted to be up there."]],
  [/\bcomebacks?\b|\bera\b/, (i) => [`The last ${fave(i)} comeback. New style, new sound, and it still felt like them.`, "I like it when a group tries something brave, even if people are surprised."]],
  [/\bfan ?doms?\b|\b(name|call)\b.{0,12}\b(your|the) fans\b/, ["A name we'd choose with them. It belongs to the fans, really."]],
  [/\b(say|write|message|talk) to (your |the )?fans\b|\byour fans\b|\bfans\b/, ["I'd tell them thank you, and that we'll practise even harder.", "I'd love to have fans one day. I'd read every letter."]],
  [/\b(choreo\w*|dance|moves?|steps?)\b.{0,16}\bfavou?rite\b|\bfavou?rite (k ?pop )?(choreo\w*|dance|move|step|routine)\b|\bdance (covers?|breaks?|practices?)\b|\bcover dance\b/, (i) => [`The dance break in ${fave(i)}'s big song. I learned it in two days!`, "Any part where the group splits up and comes back together on one beat.", "I film covers with my friends in the park. We always run out of space."]],
  [/\b(write|wrote|written|writing|make|made|compose)\b.{0,16}\b(songs?|lyrics|music|raps?|tunes?|melod\w*)\b/, ["I write little tunes on my phone. Most of them are only eight seconds long!", "I've finished one song. It's about missing the last bus.", "Not yet, but I keep a notebook full of lines."]],
  [/\bkaraoke\b|\bnoraebang\b/, ["Every week with my friends! I always pick a song that's too high.", "Yes! That's where I found out I like singing."]],
  [/\b(work|sing|perform|collab\w*|duet|stage) with\b.{0,16}\b(who|artist|singer|group|idol)\b|\bwho\b.{0,24}\b(work|sing|perform|collab\w*|stage) with\b|\bcollab\w*\b|\bduet\b/, (i) => [`${fave(i)}! I'd be so nervous that I'd forget my own name.`]],
  [/\bdream stage\b|\b(where|which stage)\b.{0,20}\b(perform|sing|concert)\b|\bbiggest stage\b|\bworld tour\b/, ["An outdoor stage at night, with light sticks all the way to the back.", "My home town first. After that, everywhere!"]],
  [/\bawards?\b|\bnumber one\b|\btop of the chart\b|\bwin a music show\b/, ["I'd thank my group first, and then I'd forget everything else I planned to say.", "It would be amazing, but I'd be happy just to hear people sing along."]],
  [/\bsurvival show\b|\bmusic shows?\b|\bwatch\b.{0,12}\bshows?\b/, ["I watch music shows every week and copy the camera looks.", "I've watched a lot of them. The team missions are the best part."]],
  [/\b(main|lead) (vocal\w*|dancer|rapper)\b|\bposition\b|\bcent(er|re)\b|\bmaknae\b|\byoungest\b/, (i) => [`I'd like to be the ${["main singer", "main dancer", "rapper", "one who talks to the crowd"][order(i)[0]!]!}. But I'll take any part you give me.`]],
  [/\bday\b.{0,12}\b(as|of|for|in)\b.{0,12}\b(trainee|life)\b|\b(trainee|typical|normal|usual) (life|day)\b|\blife as a trainee\b|\bwhat.{0,12}\bday (look )?like\b/, ["School, homework, vocal class, then dance until dinner. I sleep very well!", "Stretching, scales, dance, notes from the coach, and then the same dance again."]],
  [/\bevaluations?\b|\bmonthly test\b/, ["My stomach does flips before every one. Afterwards I feel ten feet tall.", "I write down every note I get and tick them off one by one."]],
  [/\bhome ?sick\b|\bmiss (home|your (family|friends|parents))\b/, ["Sometimes. I call my family after practice and then I'm fine."]],
  [/\bbefore (you )?(go on|perform|sing|a show|the show)\b|\britual\b|\blucky\b/, ["Three deep breaths and one silly dance. It works every time.", "I hum the first line very quietly, so I know it's there."]],
  [/\bpractice room\b|\bmirrors?\b/, ["I like it when the room is empty and the music is loud.", "It's my favourite place. You can see every mistake, but you can fix them too."]],
  [/\b(like|love|enjoy|into) (the )?(k ?pop|music)\b|\bk ?pop fan\b/, (i) => [`Of course! I've listened to ${fave(i)} since I was nine.`, "Yes! I like that one song can have singing, rap and a dance break."]],
  [/\b(hip ?hop|rock|jazz|disco|funk|rnb|r b|trap|electronic|acoustic)\b/, ["Yes, I like it a lot. It would be fun to mix it into a K-pop song.", "I'd love to try that. My coach says I should sing everything once."]],
  [/\b(do you (like|know|stan)|have you heard( of)?|(a )?fan of|what do you think (of|about))\b.{0,30}\b(group|band|song|album)\b/, (i) => [`I like them! But ${fave(i)} will always be my number one.`]],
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
  // Songs
  [/\bballads?\b/, (i) => (good(i, 0) ? ["I love ballads. I can put everything into the long notes."] : ["I like listening to them. Singing one still makes me nervous."])],
  [/\b(what|which) songs? (will|are|did|do) you (sing|going|pick|choose|want)/, ["The one you choose today. I know all the words!", "Something simple, so you can hear my voice clearly."]],
  [/\bk ?pop\b/, ["Of course! It's the reason I started training.", "Yes! I like that one song can have singing, rap and a dance break."]],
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
const EXTRA = /\b(eat|ate|eaten|hungry|lunch|breakfast|slept|sleep|act|acting|actor|actress|excited|company|joke|unique|taught|teaches|teammates|instrument|argue|yourself|easily|sleepy|homework|singers?|artist|bands?|k pop|kpop|performed|ballet|model|modelling|modeling|adverts?|ads|videos?|lightsticks?|stick|sticks|photocards?|albums?|collect|comebacks?|era|fandoms?|collab|duet|karaoke|noraebang|playlist|headphones|genres|bias|stan|awards?|tour|evaluations?|mirrors?|center|centre|maknae|position|food|colou?rs?|animals?|movies?|films?|snacks?|pets?|random|artists|track|academy|studio|heard|r b|into|covers?|stuck|lives?|typical|normal|life|lucky|before|main|taught|yourself|dorm|biggest|homesick|(girl|boy) groups?|light|youngest|class|classes|dogs?|cats?|pizza|chicken|games?|colou?r|write|wrote|compose|bed)\b/g;

/** An answer to this exact message, if there is one, and whether the message may be shown as it was typed. */
export function reply(i: Talker, text: string, turn = 0): { say: string; show: boolean } | undefined {
  const t = text.toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const hit = EXACT.find(([r]) => r.test(t));
  if (!hit) {
    // A name nobody here has heard of
    if (topic(text) !== "lost" || !/^(so |and )?(do|did|have|are) you (even |ever |also |really )?(like|know|listen to|heard of|hear of|a fan of|stan) \w+( \w+){0,2}$/.test(t)) return;
    return { say: [`I don't know that one well. I'm a big ${fave(i)} fan!`, `Hmm, not really. Most days I'm listening to ${fave(i)}.`][(i.id + turn) % 2]!, show: understood(t.replace(EXTRA, " ")) };
  }
  const list = typeof hit[1] === "function" ? hit[1](i) : hit[1];
  return { say: list[(i.id + turn) % list.length]!, show: understood(t.replace(EXTRA, " ")) };
}
/** What the newer buttons ask, answered like the same words typed. */
const ASKED: Partial<Record<Topic | "lost", string>> = { fave: "who is your favourite k pop group", listen: "what music do you listen to", concept: "what concept suits you" };
/** The answer to a button. */
export const answer = (i: Talker, t: Topic | "lost", turn = 0) => (t === "best" ? best(i)[0]! : t === "weak" ? weak(i)[0]! : ASKED[t] ? reply(i, ASKED[t]!, turn)!.say : broad(i, t, turn));
