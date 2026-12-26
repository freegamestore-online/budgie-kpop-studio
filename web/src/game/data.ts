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
  ...pool("Korea", false, "Seorin/서린,Nayul/나율,Sohwi/소휘,Haeju/해주,Chaeon/채온,Byeolha/별하,Haedam/해담,Soldam/솔담,Yebom/예봄,Sorae/소래,Miseol/미설,Byeolbi/별비,Danhae/단해,Yurae/유래,Seorae/서래,Yeoul/여울,Onyul/온율,Garim/가림,Chaerok/채록,Rohwa/로화,Dahwi/다휘,Boyul/보율,Haeryeong/해령,Seonyul/선율,Haebit/해빛,Dalhae/달해,Byeolim/별임,Jiwol/지월,Chorok/초록"),
  ...pool("Korea", true, "Haegyeom/해겸,Baram/바람,Siyul/시율,Muyeol/무열,Taegyeom/태겸,Harang/하랑,Gyuha/규하,Seungyul/승율,Jaeyul/재율,Dohae/도해,Haeseo/해서,Jaeon/재온,Haebeom/해범,Yunjae/윤재,Taeyul/태율,Jeha/제하,Onjae/온재,Haedeun/해든,Gyeomseo/겸서,Hwiyul/휘율,Garyul/가률,Byeolhan/별한,Yeomin/여민,Dahon/다혼,Gyeoljin/결진,Raum/라움,Seungdam/승담,Taebit/태빛,Namgyul/남결"),
  ...pool("Japan", false, "Natsume/나츠메,Kotoha/코토하,Yuzuki/유즈키,Ayane/아야네,Misora/미소라,Chinatsu/치나츠,Tsubaki/츠바키,Yukino/유키노,Itoha/이토하,Kanade/카나데"),
  ...pool("Japan", true, "Yamato/야마토,Naoki/나오키,Haruma/하루마,Ryusei/류세이,Kazuma/카즈마,Tatsuya/타츠야,Akito/아키토,Hibiki/히비키,Shunsuke/슌스케"),
  ...pool("China", false, "Ruoxi/뤄시,Meilin/메이린,Lanxin/란신,Qiuyu/치우위,Ruolan/뤄란,Qingyi/칭이"),
  ...pool("China", true, "Mingze/밍저,Ruifeng/루이펑,Lixuan/리쉬안,Muchen/무천,Zeyu/저위,Yichen/이천"),
  ...pool("Thailand", false, "Ploy/플로이,Nammon/남몬,Praew/프래우,Khaofang/카오팡"),
  ...pool("Thailand", true, "Phum/품,Tonkla/톤끌라,Phupha/푸파,Tawan/따완"),
  ...pool("Seoul, raised in Los Angeles", false, "Josie/조시,Audrey/오드리"),
  ...pool("Seoul, raised in Sydney", false, "Hazel/헤이즐,Tessa/테사"),
  ...pool("Seoul, raised in Melbourne", true, "Callum/캘럼,Declan/데클런"),
  ...pool("Seoul, raised in New York", true, "Miles/마일스,Jasper/재스퍼"),
  // More people, so that every new group can have an audition full of new faces
  ...pool("Korea", false, "Dahwa/다화,Haesol/해솔,Nabyeol/나별,Haeseul/해슬,Eunbyeol/은별,Boreum/보름,Seulbi/슬비,Sebyeol/세별,Dabyeol/다별,Dallae/달래,Haeon/해온,Seohwa/서화,Dansol/단솔,Eunsol/은솔,Yesol/예솔,Haebom/해봄,Yeonbom/연봄,Eunbom/은봄,Seobom/서봄,Haran/하란,Seoran/서란,Yeran/예란,Soran/소란,Garan/가란,Yuran/유란,Dohwa/도화,Yeonhwa/연화,Chaehwa/채화,Seolhwa/설화,Ihwa/이화,Naryeong/나령,Soryeong/소령,Haryeong/하령,Miryeong/미령,Seoryeon/서련,Haryeon/하련,Boyeong/보영,Naon/나온,Yeoni/연이,Dayul/다율,Gayul/가율,Yeyul/예율,Chaeyul/채율,Eunyul/은율,Miyul/미율,Seojae/서재,Yejae/예재,Boseul/보슬,Aram/아람,Taerin/태린,Gyurin/규린,Dorin/도린,Hyesol/혜솔,Hyeyul/혜율,Hyebom/혜봄,Hyedam/혜담,Jidam/지담,Chaedam/채담,Eundam/은담,Yudam/유담,Nadam/나담,Bodam/보담,Chaerim/채림,Seorim/서림,Suhwa/수화,Subom/수봄,Hyoju/효주,Hyosol/효솔,Hyorim/효림,Naerin/내린,Bitna/빛나,Seulah/슬아,Byeolbit/별빛,Onbit/온빛,Eunbit/은빛,Darae/다래,Sorim/소림,Haeryeon/해련,Haemi/해미,Chaena/채나,Seona/서나,Hyeryeon/혜련,Jion/지온"),
  ...pool("Korea", true, "Doyul/도율,Hayul/하율,Siheon/시헌,Seoheon/서헌,Doheon/도헌,Yunheon/윤헌,Gyuheon/규헌,Haegang/해강,Taegang/태강,Dohan/도한,Taehan/태한,Taeram/태람,Taedam/태담,Hyeondam/현담,Seodam/서담,Dodam/도담,Gyudam/규담,Taebeom/태범,Seungbeom/승범,Gyubeom/규범,Dobeom/도범,Hyeonbeom/현범,Hanbeom/한범,Garon/가론,Taeon/태온,Juon/주온,Gyuon/규온,Seungon/승온,Taeho/태호,Gyuho/규호,Hyeonyul/현율,Hanyul/한율,Muyul/무율,Geonyul/건율,Dongyul/동율,Juyul/주율,Geonjae/건재,Taejae/태재,Hanjae/한재,Seungjae/승재,Gyujae/규재,Dojae/도재,Hojae/호재,Haejae/해재,Yujae/유재,Dongha/동하,Geonha/건하,Hyeonha/현하,Juha/주하,Taeyeol/태열,Hyeonyeol/현열,Gyuyeol/규열,Doyeol/도열,Jiyeol/지열,Hanyeol/한열,Haeyeol/해열,Gyeore/겨레,Doseon/도선,Haeseong/해성,Munseong/문성,Taeseong/태성,Gyuseong/규성,Doseong/도성,Taegyu/태규,Gyuchan/규찬,Dochan/도찬,Hanchan/한찬,Gichan/기찬,Gyuwon/규원,Dowon/도원,Hanwon/한원,Geonwon/건원,Hyeonwon/현원,Gyuyeong/규영,Isaem/이샘,Hansaem/한샘,Hanbit/한빛,Eungyeol/은결,Taegyeol/태결,Dogyeol/도결,Seogyeol/서결,Dangyeol/단결,Hogyeol/호결,Hanul/한울,Dohun/도훈,Haehun/해훈,Gyuhun/규훈,Seohun/서훈,Taeseo/태서,Doseo/도서,Yunseo/윤서"),
  ...pool("Japan", false, "Ayame/아야메,Chiyo/치요,Fumika/후미카,Hanane/하나네,Komugi/코무기,Konoha/코노하,Koharu/코하루,Mahiro/마히로,Michiru/미치루,Mikoto/미코토,Minori/미노리,Nagisa/나기사,Nanoha/나노하,Natsuha/나츠하,Nozomi/노조미,Otoha/오토하,Rinka/린카,Sayuki/사유키,Shiori/시오리,Shizuka/시즈카,Suzuka/스즈카,Suzune/스즈네,Tomoka/토모카,Wakana/와카나,Yoshino/요시노,Yuzuha/유즈하,Futaba/후타바,Madoka/마도카,Midori/미도리,Hotaru/호타루,Akane/아카네,Kohaku/코하쿠,Tsumugi/츠무기,Hiyori/히요리"),
  ...pool("Japan", true, "Arata/아라타,Daichi/다이치,Eiji/에이지,Hayato/하야토,Kanata/카나타,Kenshin/켄신,Kyohei/쿄헤이,Makoto/마코토,Masaki/마사키,Minato/미나토,Satoru/사토루,Shoma/쇼마,Souta/소타,Subaru/스바루,Taiki/타이키,Takumi/타쿠미,Takuto/타쿠토,Tomoya/토모야,Tsubasa/츠바사,Yoshiki/요시키,Yusei/유세이,Rintaro/린타로,Kosuke/코스케,Shinya/신야,Sosuke/소스케,Raito/라이토,Ikki/잇키"),
  ...pool("China", false, "Yutong/위통,Mengyao/멍야오,Shiyao/스야오,Yaxin/야신,Yanran/옌란,Wanqing/완칭,Xiaohe/샤오허,Muqing/무칭,Ruoyi/뤄이,Linxi/린시,Yunxi/윈시,Zhilan/즈란,Wenjing/원징,Luoyi/뤄이"),
  ...pool("China", true, "Jingxuan/징쉬안,Wenbo/원보,Yunfan/윈판,Zhiyuan/즈위안,Chengze/청저,Ruichen/루이천,Hanwen/한원,Weichen/웨이천,Xinghe/싱허,Yihang/이항,Shaoyu/샤오위,Jinhai/진하이,Kaiwen/카이원"),
  ...pool("Thailand", false, "Mali/말리,Fahsai/파사이,Kaew/깨우,Praewa/프래와,Pailin/파이린,Namwan/남완,Nuan/누안,Saifon/사이폰,Rungfa/룽파,Tubtim/탑팀"),
  ...pool("Thailand", true, "Tanawat/타나왓,Kawin/카윈,Phayu/파유,Pakin/파킨,Thiwa/티와,Singha/싱하,Saran/사란,Thara/타라,Nuea/느아,Phoom/푸엄"),
  ...pool("Seoul, raised in Los Angeles", false, "Isla/아일라,Willa/윌라,Maeve/메이브,Phoebe/피비"),
  ...pool("Seoul, raised in Sydney", false, "Matilda/마틸다,Piper/파이퍼,Freya/프레야,Harriet/해리엇"),
  ...pool("Seoul, raised in Melbourne", true, "Lachlan/라클런,Angus/앵거스,Hudson/허드슨,Hamish/헤이미시"),
  ...pool("Seoul, raised in New York", true, "Beckett/베켓,Emmett/에밋,Rowan/로언,Archer/아처"),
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
  // New ones only go at the end: a saved group remembers its concept by number
  { n: "Bold", d: "Big colours, bigger steps", genres: [1, 3, 4], feel: "power", cols: [["#d81e3a", "#17151c", "#ffd23f"], ["#ff4d1c", "#ffffff", "#17151c"]], tops: [3, 0, 6], coats: [3, 2, 6], bottoms: [4, 0, 5], accs: [2, 7, 6] },
  { n: "Monster", d: "Playful beasts, giant moon", genres: [1, 4], feel: "power", cols: [["#2e1f4a", "#7be03c", "#ff5fa8"], ["#1f3b36", "#ff7a2f", "#d8c7ff"]], tops: [3, 2, 0], coats: [3, 4, 2], bottoms: [4, 0, 1], accs: [8, 3, 6] },
  { n: "Soft light", d: "Morning sun, thin curtains", genres: [5, 0], feel: "elegant", cols: [["#fdf3e7", "#cfe3f7", "#f6c9b8"], ["#e4efd6", "#ffffff", "#b9cc92"]], tops: [4, 1, 2, 5], coats: [0, 4, 1], bottoms: [3, 2, 0], accs: [5, 0, 7] },
  { n: "Sea breeze", d: "An empty beach, warm wind", genres: [0, 5, 3], feel: "elegant", cols: [["#bfe6ea", "#ffffff", "#e8c48c"], ["#f7f0df", "#7cc4c9", "#ff9f7a"]], tops: [1, 4, 0], coats: [0, 5], bottoms: [3, 6, 1], accs: [8, 0, 7] },
  { n: "Match day", d: "Full stands, last minute", genres: [3, 0, 4], feel: "cool", cols: [["#1d4ed8", "#ffffff", "#ffce1f"], ["#d7263d", "#ffffff", "#1b1f33"]], tops: [7, 0, 3], coats: [2, 0], bottoms: [5, 6, 2], accs: [2, 0, 3] },
  { n: "Snow day", d: "Warm coats, quiet streets", genres: [5, 2], feel: "elegant", cols: [["#eaf2ff", "#9db7e0", "#c2324a"], ["#f5efe6", "#2f5d50", "#d9a441"]], tops: [2, 5, 3], coats: [4, 0, 1], bottoms: [0, 3, 1], accs: [1, 7, 0] },
  { n: "Star travel", d: "Silver suits, far planets", genres: [2, 3, 1], feel: "cool", cols: [["#dfe6f5", "#6a4df5", "#9ff0e0"], ["#151a3a", "#c7d2ff", "#ff8bd0"]], tops: [6, 2, 7], coats: [6, 0, 3], bottoms: [0, 5, 4], accs: [6, 3, 4] },
  { n: "Storybook", d: "A map and a talking fox", genres: [0, 5, 2], feel: "cute", cols: [["#b5523b", "#f6e3c0", "#3f6b4c"], ["#6b4fa0", "#f7e9c9", "#e08aa6"]], tops: [5, 4, 1], coats: [1, 4, 6], bottoms: [2, 3, 0], accs: [1, 5, 9] },
];
/** What you can ask the stylist for. Together: one outfit for all, with small changes. */
export type Taste = { n: string; d: string; together?: boolean; tops: number[]; coats: number[]; bottoms: number[]; shoes: number[]; accs: number[]; pats: number[] };
export const TASTES: Taste[] = [
  { n: "Matching", d: "One outfit for all, with small changes", together: true, tops: [], coats: [], bottoms: [], shoes: [], accs: [], pats: [0] },
  { n: "All different", d: "The same colours, but nobody dressed alike", tops: [], coats: [], bottoms: [], shoes: [], accs: [], pats: [0, 0, 1, 2, 4, 7] },
  { n: "Relaxed", d: "Loose tees, hoodies and jeans", tops: [0, 3, 5], coats: [0, 5, 2], bottoms: [1, 4, 6], shoes: [0, 1], accs: [2, 8, 0], pats: [0, 0, 1, 8] },
  { n: "Smart", d: "Shirts, blazers and polished shoes", tops: [1, 2, 4], coats: [1, 6, 4], bottoms: [0, 3, 2], shoes: [2, 3], accs: [1, 7, 0], pats: [0, 0, 2] },
  { n: "Sparkly", d: "Sequins and glitter for the big stage", tops: [6, 2, 4], coats: [0, 6], bottoms: [0, 3, 2], shoes: [3, 4], accs: [7, 9, 0], pats: [6, 4, 0] },
  { n: "Sporty", d: "Jerseys, track trousers and sneakers", tops: [7, 0, 3], coats: [2, 0], bottoms: [5, 6, 4], shoes: [0], accs: [2, 3, 0], pats: [0, 0, 1] },
];
/** Hit songs of this made-up world, for cover missions. */
export const COVER_SONGS = [
  { t: "Look at Me Go", by: "LUNEVA", g: 0 },
  { t: "Try and Stop Me", by: "KYRIS", g: 1 },
  { t: "Run It Back Again", by: "MIREYA", g: 2 },
  { t: "Right Now, Right Here", by: "ORELLE", g: 3 },
  { t: "Who Told You", by: "VYREN", g: 4 },
  { t: "Don't Wake Me Yet", by: "CEVRA", g: 5 },
  { t: "Okay, I Like It", by: "MUVIN", g: 0 },
  { t: "I Said What I Said", by: "ZENYX", g: 1 },
];
/** Groups of this made-up world. Checked against real groups' names. */
export const RIVALS = ["VYREN", "KYRIS", "ZENYX", "ORELLE", "LUNEVA", "MIREYA", "SEVEYA", "CEVRA", "ONYXA", "MUVIN", "VELISSE", "ASTRYN"];
/** What those groups were called in earlier versions, in the same order. */
export const OLD_RIVALS = ["Moonpepper", "Kite-8", "Paper Tigers", "Sugar Comet", "Cloudberry", "Neon Harbor", "Velvet Static", "Glasshouse", "Honeyfox", "Popcorn Club", "Rosewire", "Blue Parade"];
/** Song titles, checked against more than a thousand real K-pop songs. */
export const TITLES = [
  "That's So Me", "Not Your Background", "Just Like I Said", "Keep It Real Loud", "I'm the One Tonight", "Like It's Mine",
  "You Know It's Us", "Can't Tell Me No", "Eyes Up", "One Look Is Enough", "Hold That Thought", "Too Late to Be Shy",
  "Oh My, It's Me", "All Eyes, No Fear", "Next Time I See You", "Not Even Close", "So What If I Do", "Heard You Talking",
  "Got It Like That", "Tell Me I'm Wrong", "Stay a Little Louder", "Ready or Never", "Nobody Does It Like Me", "Up All Night Again",
  "Can You Hear Us", "This Is My Part", "More Than a Maybe", "Turn Around Twice", "Call Me When It's Real", "Back to Me Again",
];
export const GROUP_NAMES = ["RUVIA", "NYXIS", "IRISEN", "HALOVE", "AURELL", "NOVIRE", "VIORA", "OVRE", "LYRIX", "DEVYN"];
export const FANDOMS = ["Glowbirds", "Tuners", "Daylights", "Echoes", "Petals", "Nightlights", "Wavers", "Sparks", "Keepers", "Comets"];
export const COMPANIES = ["Budgie Entertainment", "Greenlight Studio", "Skylark Sound", "Butterlemon Music"];
export const LINES = {
  verse: ["Streetlights hum along with me", "I keep the chorus on repeat", "Shoes untied and still on time", "The city blinks, I blink right back", "Count the windows one by one", "Every shadow learns our steps"],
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
  { n: "Thank you", text: "Dear {fandom}, thank you for shining so bright. We read every letter you send." },
  { n: "Behind the scenes", text: "Hi {fandom}! Today {member} laughed so hard in practice that we had to stop the music." },
  { n: "Get well soon", text: "{fandom}, please drink warm tea and sleep early. We will be here." },
];

// ---------- the audition room ----------
export const HELLO = ["Hello! My name is {n}. I'm {a} years old.", "Hi, I'm {n} and I'm {a}. Thank you for seeing me today!", "Good morning! I'm {n}, {a} years old. I'm a little nervous.", "Nice to meet you! I'm {n}. I'm {a}, and I practised all week."];
export const HOMES: Record<string, string[]> = {
  Korea: ["Busan, right by the sea", "Daegu, where summers are very hot", "Jeju. My family grows tangerines", "Incheon. I took the train here at six", "Gwangju. My whole class said good luck", "Daejeon, but I love visiting Seoul"],
  Japan: ["Osaka, so I talk a lot", "Fukuoka. The noodles there are the best", "Sapporo. I learned to ski before I could sing", "Nagoya. I came with my big sister", "Kyoto, near a very old bridge"],
  China: ["Chengdu. Yes, I have seen the pandas", "Harbin, where we build castles out of ice", "Xiamen. I miss the island already", "Hangzhou, next to the lake"],
  Thailand: ["Chiang Mai, up in the hills", "Bangkok. I dance in the park there every Sunday", "Phuket. I can swim better than I can walk"],
};
/** Ideas for stage names. */
export const STAGE_NAMES = ["Wren", "Comet", "Clover", "Indigo", "Robin", "Maple", "Echo", "Pepper", "Marlo", "Sparrow", "Dune", "Lark", "Sable", "Tempo", "Poppy", "Fable", "Cosmo", "Willow"];
