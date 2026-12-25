import type { Feel } from "../art/pose.ts";

export const STATS = ["Vocal", "Dance", "Rap", "Charm"] as const;
export type Name = { n: string; h: string; man: boolean; from: string };
/** Every trainee is invented. Names were checked so that none is a real idol's stage name. */
const pool = (from: string, man: boolean, s: string): Name[] =>
  s.split(",").map((p) => {
    const [n, h] = p.trim().split("/");
    return { n: n!, h: h!, man, from };
  });
export const NAMES: Name[] = [
  ...pool("Korea", false, "Seorin/서린,Nayul/나율,Sohwi/소휘,Haeju/해주,Chaeon/채온,Byeolha/별하,Haedam/해담,Soldam/솔담,Yebom/예봄,Sorae/소래,Miseol/미설,Byeolbi/별비,Danhae/단해,Yurae/유래,Seorae/서래,Yeoul/여울"),
  ...pool("Korea", true, "Haegyeom/해겸,Baram/바람,Siyul/시율,Muyeol/무열,Taegyeom/태겸,Harang/하랑,Gyuha/규하,Seungyul/승율,Jaeyul/재율,Dohae/도해,Haeseo/해서,Jaeon/재온,Haebeom/해범,Yunjae/윤재,Taeyul/태율,Jeha/제하"),
  ...pool("Japan", false, "Natsume/나츠메,Kotoha/코토하,Yuzuki/유즈키,Ayane/아야네,Misora/미소라,Chinatsu/치나츠,Tsubaki/츠바키,Yukino/유키노,Itoha/이토하,Kanade/카나데"),
  ...pool("Japan", true, "Yamato/야마토,Naoki/나오키,Haruma/하루마,Ryusei/류세이,Kazuma/카즈마,Tatsuya/타츠야,Akito/아키토,Hibiki/히비키,Shunsuke/슌스케"),
  ...pool("China", false, "Ruoxi/뤄시,Meilin/메이린,Lanxin/란신,Qiuyu/치우위,Ruolan/뤄란,Qingyi/칭이"),
  ...pool("China", true, "Mingze/밍저,Ruifeng/루이펑,Lixuan/리쉬안,Muchen/무천,Zeyu/저위,Yichen/이천"),
  ...pool("Thailand", false, "Ploy/플로이,Nammon/남몬,Praew/프래우,Khaofang/카오팡"),
  ...pool("Thailand", true, "Phum/품,Tonkla/톤끌라,Phupha/푸파,Tawan/따완"),
  ...pool("Seoul, raised in Los Angeles", false, "Josie Kang/조시,Audrey Moon/오드리"),
  ...pool("Seoul, raised in Sydney", false, "Hazel Shin/헤이즐,Tessa Yoon/테사"),
  ...pool("Seoul, raised in Melbourne", true, "Callum Yoo/캘럼,Declan Bae/데클런"),
  ...pool("Seoul, raised in New York", true, "Miles Seo/마일스,Jasper Noh/재스퍼"),
];
export const TRAITS = [
  { n: "Mood maker", d: "Lifts everyone's teamwork" },
  { n: "Perfectionist", d: "Learns more, tires faster" },
  { n: "Quick learner", d: "Coaches teach them faster" },
  { n: "Stage natural", d: "Better in front of a crowd" },
  { n: "Shy at first", d: "Slow start, grows close later" },
  { n: "Peacemaker", d: "Stops clashes in a group" },
  { n: "Songwriter", d: "Makes your songs stronger" },
  { n: "Trendsetter", d: "Makes your styling stronger" },
];
export type Genre = { n: string; bpm: number; chords: number[]; feel: Feel; w: [number, number, number]; d: string };
/** w is how much the genre asks of vocal, dance and rap. */
export const GENRES: Genre[] = [
  { n: "Bright pop", bpm: 124, chords: [0, 4, 5, 3], feel: "cute", w: [4, 4, 1], d: "Sweet and bouncy" },
  { n: "Bold trap", bpm: 142, chords: [5, 5, 3, 4], feel: "power", w: [2, 4, 4], d: "Hard drums and attitude" },
  { n: "Retro synth", bpm: 112, chords: [5, 3, 0, 4], feel: "cool", w: [4, 4, 1], d: "Night drive in the eighties" },
  { n: "Dance house", bpm: 126, chords: [3, 4, 5, 5], feel: "cool", w: [3, 5, 1], d: "Made for the dance floor" },
  { n: "Hip hop", bpm: 94, chords: [5, 3, 5, 4], feel: "power", w: [1, 4, 5], d: "Slow swagger, fast words" },
  { n: "Dreamy ballad", bpm: 80, chords: [0, 5, 3, 4], feel: "elegant", w: [7, 2, 0], d: "Big voices, big feelings" },
];
export type Concept = { n: string; d: string; genres: number[]; feel: Feel; cols: [string, string, string][]; tops: number[]; coats: number[]; bottoms: number[]; accs: number[] };
export const CONCEPTS: Concept[] = [
  { n: "Fresh", d: "School festival, blue skies", genres: [0, 3], feel: "cute", cols: [["#8fd3f4", "#ffffff", "#ffd86b"], ["#a8e6b0", "#fffbe8", "#ff9f8a"]], tops: [0, 1, 5], coats: [0, 5, 2], bottoms: [2, 1], accs: [0, 5, 7] },
  { n: "Dark", d: "Midnight city, silver stars", genres: [1, 4], feel: "power", cols: [["#1d1a24", "#6d1430", "#c9c4d4"], ["#24202e", "#3a2f5a", "#d9d4e6"]], tops: [2, 0, 6], coats: [3, 4], bottoms: [0, 4], accs: [6, 7, 0] },
  { n: "Retro", d: "Roller discos and cassettes", genres: [2, 3], feel: "cool", cols: [["#ff8a5c", "#2f6f73", "#ffe2a8"], ["#e0517a", "#3b4a8c", "#ffd86b"]], tops: [5, 7, 1], coats: [2, 5], bottoms: [1, 5, 2], accs: [3, 8, 4] },
  { n: "Cyber", d: "Neon city in the rain", genres: [1, 2, 3], feel: "power", cols: [["#2b2f4a", "#39e0d0", "#ff4fa0"], ["#e6ecf5", "#5a6cff", "#1b1f33"]], tops: [6, 2, 3], coats: [3, 0], bottoms: [4, 0], accs: [6, 4, 3] },
  { n: "Street", d: "Baggy fits and spray paint", genres: [4, 1], feel: "cool", cols: [["#f2b134", "#20242e", "#f5f2ea"], ["#4f9d69", "#2a2a30", "#f3efe4"]], tops: [3, 0, 7], coats: [2, 5, 0], bottoms: [1, 4, 5], accs: [2, 8, 3] },
  { n: "Royal", d: "Palace gates and gold braid", genres: [5, 1, 2], feel: "elegant", cols: [["#f4efe2", "#7a1f3d", "#d8b04c"], ["#24386b", "#f2ead6", "#d8b04c"]], tops: [4, 1, 6], coats: [6, 4, 1], bottoms: [3, 0], accs: [9, 7, 0] },
  { n: "Summer", d: "Beach party until sunset", genres: [0, 3], feel: "cute", cols: [["#ff7f6b", "#ffe9b8", "#2bb7b3"], ["#ffd24a", "#ffffff", "#ff5f8a"]], tops: [0, 7, 1], coats: [0, 5], bottoms: [1, 2, 5], accs: [8, 4, 2] },
  { n: "Dreamy", d: "Clouds, lace and starlight", genres: [5, 0, 2], feel: "elegant", cols: [["#cdb8f2", "#fff5fb", "#8f7ad1"], ["#f7c9d9", "#ffffff", "#b58ad6"]], tops: [4, 2, 6], coats: [0, 4, 1], bottoms: [3, 2], accs: [5, 9, 7] },
];
/** Hit songs of this made-up world, for cover missions. */
export const COVER_SONGS = [
  { t: "Paper Moon Run", by: "Moonpepper", g: 0 },
  { t: "No Brakes Tonight", by: "Paper Tigers", g: 1 },
  { t: "Cassette Heart", by: "Neon Harbor", g: 2 },
  { t: "Up Up Tempo", by: "Sugar Comet", g: 3 },
  { t: "Crown Street", by: "Kite-8", g: 4 },
  { t: "Snow Letter", by: "Glasshouse", g: 5 },
  { t: "Jelly Alarm", by: "Popcorn Club", g: 0 },
  { t: "Glitter Riot", by: "Velvet Static", g: 1 },
];
export const RIVALS = ["Moonpepper", "Kite-8", "Paper Tigers", "Sugar Comet", "Cloudberry", "Neon Harbor", "Velvet Static", "Glasshouse", "Honeyfox", "Popcorn Club", "Rosewire", "Blue Parade"];
export const TITLES_A = ["Starlight", "Midnight", "Lemon", "Echo", "Sugar", "Thunder", "Mirror", "Paper", "Velvet", "Runway", "Firefly", "Cobalt"];
export const TITLES_B = ["Signal", "Parade", "Rush", "Letter", "Heartbeat", "Season", "Drive", "Garden", "Motion", "Promise", "Skyline", "Static"];
export const GROUP_NAMES = ["Lumiq", "Peachwave", "Aviary", "Orbital", "Sundew", "Lantern", "Halcyon", "Marble", "Tidal", "Starling"];
export const FANDOMS = ["Glowbirds", "Tuners", "Daylights", "Echoes", "Petals", "Nightlights", "Wavers", "Sparks", "Keepers", "Comets"];
export const COMPANIES = ["Budgie Entertainment", "Greenlight Studio", "Skylark Sound", "Butterlemon Music"];
export const LINES = {
  verse: ["Streetlights hum along with me", "I keep your message on repeat", "Shoes untied and still on time", "The city blinks, I blink right back", "Count the windows one by one", "Every shadow learns our steps"],
  chorus: ["We go up, up, never looking down", "Say my name and turn it louder", "One more night, one more light", "Catch me if the music slows", "Hey hey, this is our parade", "Hold on tight, we fly tonight"],
  rap: ["Tick tock, new clock, watch how I run it", "Big dream, small room, look what we done with it", "No map, no plan, still I got direction", "Step one, step two, that's a whole collection"],
};
export const COACHES = [
  { n: "Vocal", d: "Learn the song" },
  { n: "Dance", d: "Learn the choreography" },
  { n: "Rap", d: "Sharpen the rap part" },
  { n: "Stage", d: "Faces, angles and nerves" },
  { n: "Team talk", d: "Grow closer" },
  { n: "Rest", d: "Get energy back" },
];
export const PLANS = [
  { n: "Practise", d: "Skills up, a little tired", cost: 0.5 },
  { n: "Rest", d: "Energy back, closer team", cost: 0 },
  { n: "Music show", d: "New fans while a song is out", cost: 1.5 },
  { n: "Fan meeting", d: "Fans love you more, some income", cost: 1 },
  { n: "Variety show", d: "Charm wins new fans", cost: 0.5 },
  { n: "Concert", d: "Big income, needs 20,000 fans", cost: 8 },
];
export const ROOMS = [
  { n: "Vocal booth", d: "Songs score higher" },
  { n: "Dance hall", d: "Practice teaches more" },
  { n: "Style atelier", d: "Styling scores higher" },
  { n: "Goods workshop", d: "Merch earns more" },
];
export const LETTERS = [
  { n: "New album", text: "Hello {fandom}! We have a secret. Our new album is coming in {when}. Please wait for us!" },
  { n: "Thank you", text: "Dear {fandom}, thank you for shining so bright. We read every beep you send." },
  { n: "Behind the scenes", text: "Hi {fandom}! Today {member} laughed so hard in practice that we had to stop the music." },
  { n: "Get well soon", text: "{fandom}, please charge your batteries, drink some oil and sleep early. We will be here." },
];

// ---------- the audition room ----------
export const HELLO = ["Hello! My name is {n}. I'm {a} years old.", "Hi, I'm {n} and I'm {a}. Thank you for seeing me today!", "Good morning! I'm {n}, {a} years old. I'm a little nervous.", "Nice to meet you! I'm {n}. I'm {a}, and I practised all week."];
export const HOMES: Record<string, string[]> = {
  Korea: ["Busan, right by the sea", "Daegu, where summers are very hot", "Jeju. My family grows tangerines", "Incheon. I took the train here at six", "Gwangju. My whole class said good luck", "Daejeon, but I love visiting Seoul"],
  Japan: ["Osaka, so I talk a lot", "Fukuoka. The noodles there are the best", "Sapporo. I learned to ski before I could sing", "Nagoya. I came with my big sister", "Kyoto, near a very old bridge"],
  China: ["Chengdu. Yes, I have seen the pandas", "Harbin, where we build castles out of ice", "Xiamen. I miss the island already", "Hangzhou, next to the lake"],
  Thailand: ["Chiang Mai, up in the hills", "Bangkok. I dance in the park there every Sunday", "Phuket. I can swim better than I can walk"],
};
/** What you can ask. Each person always gives the same answer. */
export const ASK: { q: string; a: string[] }[] = [
  { q: "Where from?", a: [] },
  { q: "Why an idol?", a: ["I saw a concert when I was seven and I never stopped singing.", "Music got me through hard weeks. I want to do that for someone.", "On stage I'm not shy any more. I want to feel that every day.", "My grandma says my singing makes the plants grow.", "I want to work hard at one thing with people who love it too.", "I made up a dance for my school and everyone joined in."] },
  { q: "Training?", a: ["Two years of singing lessons, every Saturday.", "I learned from videos in my room for a year.", "Four years at a dance school. I still stretch every morning.", "I sang in a choir, so I like harmonies.", "Only six months, but I practise every single day.", "I play the piano, and I started dancing last spring."] },
  { q: "Hobbies?", a: ["I bake bread. It is not always round.", "Drawing comics about my cat.", "Football with my cousins.", "I collect stickers and old cassettes.", "Puzzles. The bigger the better.", "Taking photos of clouds.", "I write songs about snacks."] },
  { q: "In a team?", a: ["I tell jokes when everyone is tired.", "I stay until every step is right.", "Show me once and I can copy it.", "I get louder when the lights go on.", "I'm quiet at first. Give me a week!", "When friends argue, I help them talk.", "I'm always writing little melodies for us.", "I like putting outfits together for everyone."] },
  { q: "Your dream?", a: ["To hear a whole hall sing one of our songs.", "To make my family proud on a big stage.", "To stand in a circle with my group and say we did it.", "To write a song people hum on the bus.", "To perform in my home town one day."] },
];
export const answer = (i: { id: number; from: string; trait: number }, q: number): string => {
  const at = (l: string[]) => l[(i.id * 7 + q * 3) % l.length]!;
  if (q === 4) return ASK[4]!.a[i.trait]!;
  if (q) return at(ASK[q]!.a);
  const far = i.from.split("raised in ")[1];
  return far ? `I was born in Seoul, but I grew up in ${far}.` : `I'm from ${at(HOMES[i.from]!)}.`;
};
