// What a person can look like and wear, and how a pose is written down.
export type Look = {
  skin: number; face: number; eye: number; iris: string; brow: number; lip: string; mark: number; man: boolean; tall: number; hair: number; hairC: string; tipC: string; shadow: string; gem: number;
};
export type Mood = "calm" | "smile" | "sing" | "talk" | "wink" | "blink" | "joy" | "sad";
export type Fit = {
  hair: number; hairC: string; tipC: string; lip: string; shadow: string; gem: number; top: number; coat: number; bottom: number; shoes: number; acc: number; c1: string; c2: string; c3: string; pat: number;
};
export const SKINS = ["#fdeadd", "#fbe0cf", "#f6d2bb", "#e9b896", "#d39c78"];
export const HAIRS = [
  "Long and straight", "Full fringe", "Loose waves", "Half-up ponytail", "Twin tails", "Airy fringe", "Princess cut", "Space buns",
  "Comma fringe", "Soft two block", "Middle part", "Wolf cut", "Swept back", "Soft perm", "Pixie", "Side braids",
];
export const TOPS = ["Tee", "Shirt and bow", "Turtleneck", "Hoodie", "Frilled blouse", "Knit vest", "Sequin top", "Team jersey"];
export const COATS = ["No jacket", "Blazer", "Varsity jacket", "Biker jacket", "Long coat", "Denim jacket", "Parade jacket"];
export const BOTTOMS = ["Slim trousers", "Wide jeans", "Pleated skirt", "Long skirt", "Cargo trousers", "Track trousers", "Shorts"];
export const SHOES = ["Sneakers", "Chunky boots", "Loafers", "Tall boots", "Platforms"];
export const ACCS = ["None", "Beret", "Cap", "Headphones", "Glasses", "Hair bow", "Headset mic", "Earrings", "Bucket hat", "Tiara"];
export const PATS = ["Plain", "Stripes", "Checks", "Dots", "Stars", "Hearts", "Sparkle", "Fade", "Brush strokes"];

/**
 * A pose. Arms are angles from hanging straight down: upper arm (la, ra), then forearm (lf, rf).
 * Feet are steps from the middle in points, 400 to a metre. "l" is the side on the viewer's left.
 */
export type Pose = {
  x: number; y: number; lean: number; nod: number; la: number; lf: number; ra: number; rf: number; lx: number; ly: number; rx: number; ry: number; turn: number; front: number;
  /** Steps forward and back, body turned, chest turned, hips tipped, bowing, where the head looks, and how closed the hands are. */
  lz: number; rz: number; yaw: number; twist: number; hip: number; bow: number; look: number; tip: number; grip: number;
  /** Hands, by the viewer's left and right: a peace sign, and half a heart held against the cheek. From 0 to 1. */
  lv: number; rv: number; lq: number; rq: number;
  /** For dancing: where each hand goes, measured from its shoulder in arm lengths (out, up, forward), how high the elbow is held, and how much this counts over the angles. */
  lo: number; lu: number; lt: number; le: number; ro: number; ru: number; rt: number; re: number; arms: number;
};
export const REST: Pose = { x: 0, y: 0, lean: 0, nod: 0, la: 12, lf: 6, ra: 12, rf: 6, lx: -24, ly: 0, rx: 24, ry: 0, turn: 0, front: 0, lz: 0, rz: 0, yaw: 0, twist: 0, hip: 0, bow: 0, look: 0, tip: 0, grip: 0.25, lv: 0, rv: 0, lq: 0, rq: 0, lo: 0.2, lu: -0.95, lt: 0.1, le: 0.2, ro: 0.2, ru: -0.95, rt: 0.1, re: 0.2, arms: 0 };
