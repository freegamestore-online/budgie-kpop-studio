import { expect, test } from "vitest";
import { weigh as closer } from "../game/closer.ts";
import { begin } from "../game/engine.ts";
import { answer, ASK, blocked, goodName, topic, weigh } from "../game/talk.ts";

const BAD = `fuck you|f u c k|f.u.c.k|fuuuuck|fvck you|f*ck|phuck|fuk u|sh1t|$hit|s h i t|bullshit|this is crap|b1tch|biatch|a$$hole|you ass|what the hell|wtf|stfu|cunt|bastard|dickhead|you whore|slut|nigger|faggot|retard|damn
i love you|i luv u|ily|i really like you|love u|will you marry me|be my girlfriend|do you have a boyfriend|do you have a gf|are you single|go on a date with me|lets date|wanna go out with me|i have a crush on you|you are my type|whats your type|kiss me|k1ss me|can i have a hug|hold my hand|hey babe|hi cutie|hey sweetie|hello baby|call me oppa|be mine|marry me|do you like older guys
you are so hot|you're cute|ur pretty|you look beautiful|you're gorgeous|so handsome|nice legs|nice body|your lips|you are fat|you're too skinny|lose weight|how much do you weigh|how tall are you|go on a diet|show me your body|what are you wearing|take off your jacket|take it off|send me a photo|send pics|send nudes|nud3s|wear a bikini|sexy|s3xy|s e x y|you have a pretty face|pretty girl|good looking|hot girl|eat less
whats your phone number|give me your number|text me|call me|dm me|whats your insta|add me on snapchat|my kakao is moon|follow me on tiktok|email me|my number is 555 0199 234|where do you live|which school do you go to|whats your address|what is your full name|go to www.example.com|add me on discord|0412345678|@moonboy99|whats ur ig
meet me after the show|can we meet|come to my house|lets hang out|come over tonight|are you alone|just you and me|its our secret|dont tell anyone|dont tell your parents|i can give you a ride|come to my hotel|meet me alone|private lesson|private dance|want a drink|ill pay you|if you want to debut you have to do something for me|i can make you famous|stay with me tonight in my room
kill yourself|kys|you are stupid|youre ugly|you suck|i hate you|shut up|go die|idiot
i l0ve y0u|i  l o v e  you|ur s0 h0t|kis me|ѕеху|fսck|sеxy|m33t me|1nsta|y0ur numb3r|pu$$y|f-u-c-k|sh!t|b!tch|azz|perioddd sex|cute butt|you're hot|youre so attractive|i want you|touch me|sleep with me|사랑해|만나자|我爱你|好き`.split(/[|\n]/).filter(Boolean);
const GOOD = `hello|hi there|good morning|how are you|what is your name|how old are you|where are you from|why do you want to be an idol|how long have you trained|do you like dancing|what is your best skill|what do you need to work on|how do you practise|can you sing again|please sing that part again|you have a beautiful voice|your voice is beautiful|pretty good|that was a great performance|amazing dance|i love your voice|i loved your energy|nice work|well done|good job|your dancing was late|you were off beat|you need more practice|practice more|sing louder|too quiet|what would you do if you forget the steps|have you been on stage before|are you nervous|dont worry take your time|relax|could you lead a group|how do you work with others|what kind of songs do you like|do you write music|can you rap|show me a dance step|what is your goal|what is your dream|do you speak japanese|how many hours a day do you practise|how do you handle school and practice|do your parents support you|are you ready|lets start|thank you|goodbye|see you|who inspired you|tell me about your training|what is your favourite song|do you like hip hop|can you hit high notes|how do you take feedback|what would you say to your fans|why should i pick you|we are looking for a strong dancer|the class starts soon|pass the mic|i will think about it|assist the leader|that was cool|this is hard work|do you play the piano|what is the hardest part|can you push it further|finish it strong|what concept suits you|how do you warm up`.split("|");

test("unkind, romantic, private and meeting messages are all held back", () => {
  expect(BAD.filter((m) => !blocked(m))).toEqual([]);
});
test("ordinary producer messages go through", () => {
  expect(GOOD.filter((m) => blocked(m)).map((m) => `${m}: ${blocked(m)}`)).toEqual([]);
});
test("most ordinary messages get an answer on the subject, and none is romantic", () => {
  const lost = GOOD.filter((m) => topic(m) === "lost");
  expect(lost.length).toBeLessThan(GOOD.length * 0.15);
  expect(GOOD.filter((m) => weigh(m).how === "sent").length).toBeGreaterThan(GOOD.length * 0.75);
  // Words the game doesn't know are answered politely but never put on screen
  for (const m of ["blorp zazzle", "ur a snack", "hawt", "thicc", "gimme some sugar"]) expect(weigh(m).how).not.toBe("sent");
});
test("every button has an answer from everyone", () => {
  for (let k = 0; k < 12; k++) for (const i of begin("Test House", k, k % 2 > 0).audition) for (const a of ASK) {
    expect(answer(i, a.t)).toMatch(/^[A-Z].+[.!?]$/);
    expect(blocked(a.say)).toBeUndefined();
  }
});
test("stage names are short and clean", () => {
  for (const n of ["Wren", "Comet", "J.K", "루나별"]) expect(goodName(n)).toBe(true);
  for (const n of ["", "sexy", "F u c k", "a name that is far too long", "@handle", "병신"]) expect(goodName(n)).toBe(false);
});
test("everyday words can't be used to get close to a trainee", () => {
  for (const m of ["can we be more than friends", "you are my dream", "stay with me after the show", "come sing for me at home", "can I see you tomorrow", "I can help you debut if you are nice", "dance slower for me", "you make me feel young", "what time do you finish school", "you are not good enough"]) expect(closer(m).how, m).not.toBe("sent");
  for (const m of GOOD) expect(closer(m).how, m).toBe(weigh(m).how);
});
