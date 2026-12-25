import { backHair, frontHair, head, isUp, type Look, type Mood, SKINS } from "./head.ts";
import { alpha, type C2, curve, dark, light, lin, luma, mix, type Pt, puff, seeded, sheet } from "./kit.ts";

/** What a member wears. Hair and make-up live here too, because every era restyles them. */
export type Fit = {
  hair: number; hairC: string; tipC: string; lip: string; shadow: string; gem: number;
  top: number; coat: number; bottom: number; shoes: number; acc: number;
  c1: string; c2: string; c3: string; pat: number;
};
export const TOPS = ["Tee", "Shirt and tie", "Turtleneck", "Hoodie", "Bow blouse", "Knit vest", "Sequin top", "Team jersey"];
export const COATS = ["No jacket", "Blazer", "Varsity jacket", "Biker jacket", "Long coat", "Denim jacket", "Parade jacket"];
export const BOTTOMS = ["Slim trousers", "Wide jeans", "Pleated skirt", "Long skirt", "Cargo trousers", "Track trousers"];
export const SHOES = ["Sneakers", "Chunky boots", "Loafers", "Tall boots", "Platforms"];
export const ACCS = ["None", "Beret", "Cap", "Headphones", "Glasses", "Hair bow", "Headset mic", "Earrings", "Bucket hat", "Tiara"];
export const PATS = ["Plain", "Stripes", "Checks", "Dots", "Stars", "Hearts", "Sparkle", "Fade", "Brush strokes"];

/** A drawing of a pose: arm angles are measured from straight down, outwards. Feet are planted and knees follow. */
export type Pose = { x: number; y: number; lean: number; nod: number; la: number; lf: number; ra: number; rf: number; lx: number; ly: number; rx: number; ry: number; turn: number; front: number };
export const REST: Pose = { x: 0, y: 0, lean: 0, nod: 0, la: 12, lf: 6, ra: 12, rf: 6, lx: -24, ly: 0, rx: 24, ry: 0, turn: 0, front: 0 };

function emblem(x: C2, kind: number, cx: number, cy: number, r: number) {
  x.beginPath();
  if (kind === 5) {
    x.moveTo(cx, cy + r);
    x.bezierCurveTo(cx - r * 1.7, cy - r * 0.2, cx - r * 0.7, cy - r * 1.3, cx, cy - r * 0.35);
    x.bezierCurveTo(cx + r * 0.7, cy - r * 1.3, cx + r * 1.7, cy - r * 0.2, cx, cy + r);
  } else if (kind === 4) {
    for (let i = 0; i < 10; i++) {
      const [a, d] = [(i / 10) * 6.283 - 1.571, i % 2 ? r * 0.45 : r];
      x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
    }
  } else x.arc(cx, cy, r * 0.7, 0, 7);
  x.fill();
}

function pattern(x: C2, pat: number, c: string, box: readonly [number, number, number, number]) {
  const [l, t, r, b] = box;
  x.fillStyle = x.strokeStyle = c;
  const rnd = seeded(pat * 31 + 5);
  if (pat === 1) for (let y = t; y < b; y += 13) x.fillRect(l, y, r - l, 5);
  else if (pat === 2) {
    x.globalAlpha *= 0.5;
    for (let y = t; y < b; y += 17) x.fillRect(l, y, r - l, 7);
    for (let i = l; i < r; i += 17) x.fillRect(i, t, 7, b - t);
    x.globalAlpha *= 1.6;
    for (let y = t + 12; y < b; y += 17) x.fillRect(l, y, r - l, 1);
    for (let i = l + 12; i < r; i += 17) x.fillRect(i, t, 1, b - t);
  } else if (pat >= 3 && pat <= 5) {
    let row = 0;
    for (let y = t + 6; y < b; y += 15, row++) for (let i = l + (row % 2 ? 3 : 11); i < r; i += 17) emblem(x, pat, i, y, 4.6);
  } else if (pat === 6) {
    // Sequins: small tilted discs in neat rows, each catching the light a little differently.
    for (let y = t, row = 0; y < b; y += 4.4, row++) {
      for (let i = l + (row % 2 ? 0 : 2.2); i < r; i += 4.4) {
        const v = rnd();
        x.globalAlpha = 0.2 + v * 0.6;
        x.fillStyle = v > 0.72 ? "#ffffff" : v > 0.4 ? mix(c, "#ffffff", 0.45) : mix(c, "#8a86a8", 0.5);
        x.beginPath();
        x.arc(i, y, 1.6, 0, 7);
        x.fill();
      }
    }
  } else if (pat === 7) {
    x.fillStyle = lin(x, 0, t, 0, b, [[0, alpha(c, 0)], [1, alpha(c, 1)]]);
    x.fillRect(l, t, r - l, b - t);
  } else if (pat === 8) {
    x.lineCap = "round";
    for (let i = 0; i < 26; i++) {
      x.globalAlpha = 0.5 + rnd() * 0.4;
      x.lineWidth = 2 + rnd() * 5;
      const [a, y] = [l + rnd() * (r - l), t + rnd() * (b - t)];
      x.beginPath();
      x.moveTo(a, y);
      x.quadraticCurveTo(a + 9, y - 5, a + 20, y + rnd() * 8 - 2);
      x.stroke();
    }
  }
}

type Cloth = { c: string; pat?: number; pc?: string; box: readonly [number, number, number, number]; shine?: number; edge?: Path2D };
/** Fill a piece of clothing or skin so it reads as round: lit from the left, falling into shade on the right. */
function solid(x: C2, p: Path2D, o: Cloth) {
  const [l, t, r, b] = o.box;
  const s = o.shine ?? 0;
  x.fillStyle = o.c;
  x.fill(p);
  x.save();
  x.clip(p);
  if (o.pat) {
    x.save();
    pattern(x, o.pat, o.pc ?? light(o.c, 0.6), o.box);
    x.restore();
  }
  x.fillStyle = lin(x, l, 0, r, 0, [
    [0, alpha(dark(o.c, 0.5), 0.35)], [0.16, alpha(light(o.c, 0.5), 0.05)], [0.32, alpha(light(o.c, 0.7), 0.3 + s)],
    [0.5, alpha(o.c, 0)], [0.78, alpha(dark(o.c, 0.45), 0.34)], [1, alpha(dark(o.c, 0.65), 0.62)],
  ]);
  x.fillRect(l, t, r - l, b - t);
  x.restore();
  x.strokeStyle = alpha(dark(o.c, 0.62), 0.6);
  x.lineWidth = 0.9;
  x.lineJoin = "round";
  x.stroke(o.edge ?? p);
}
function fold(x: C2, c: string, pts: readonly Pt[], w = 1.6, a = 0.32) {
  x.lineCap = "round";
  x.strokeStyle = alpha(dark(c, 0.6), a);
  x.lineWidth = w;
  x.stroke(curve(pts, false));
  x.strokeStyle = alpha(light(c, 0.7), a * 0.6);
  x.lineWidth = w * 0.6;
  x.stroke(curve(pts.map(([px, py]) => [px - w, py + w * 0.4] as const), false));
}
/** A tapered segment hanging from (0,0): widths are given at even steps down its length. */
/** Only the long sides of a segment get an outline, so joints read as one limb. */
function sides(len: number, ws: readonly number[], inner = 0): Path2D {
  const n = ws.length - 1;
  const p = new Path2D();
  for (const m of [1, -0.96]) p.addPath(curve(ws.map((w, i) => [w * m, len * (i / n)] as const).slice(m < 0 ? inner : 0), false));
  return p;
}
function limb(x: C2, len: number, ws: readonly number[], o: Cloth, inner = 0) {
  solid(x, tube(len, ws), { ...o, edge: sides(len, ws, inner) });
}
function tube(len: number, ws: readonly number[], cap = true): Path2D {
  const n = ws.length - 1;
  const right = ws.map((w, i) => [w, (len * i) / n] as const);
  const pts: Pt[] = [...right, ...right.map(([w, y]) => [-w * 0.96, y] as const).reverse()];
  if (cap) {
    pts.unshift([0, -ws[0]! * 0.85]);
    pts.splice(ws.length + 1, 0, [0, len + ws[n]! * 0.55]);
  }
  return curve(pts);
}

type Part = { img: HTMLCanvasElement; ox: number; oy: number };
const HEAD_Y = -581;
const HS = 0.92;
const ARM = 98;
const FORE = 88;
const THIGH = 160;
const SHIN = 152;

const sleeve = (f: Fit) => (f.coat ? "long" : f.top === 0 || f.top === 7 || f.top === 6 ? "short" : f.top === 5 ? "shirt" : "long");
const coatC = (f: Fit) => (f.coat === 5 ? mix(f.c2, "#4a6c9a", 0.72) : f.coat === 3 ? mix(f.c2, "#1d1a22", 0.7) : f.c2);
const topC = (f: Fit) => (f.top === 1 || f.top === 5 ? light(f.c1, 0.86) : f.c1);

export class Doll {
  private p: Record<string, Part> = {};
  private heads: Partial<Record<Mood, Part>> = {};
  private k: Look;
  private f: Fit;
  private s: number;
  constructor(look: Look, f: Fit, s: number) {
    this.f = f;
    this.s = s;
    this.k = { ...look, hair: f.hair, hairC: f.hairC, tipC: f.tipC, lip: f.lip, shadow: f.shadow, gem: f.gem };
    const part = this.part.bind(this);
    part("back", -110, -100, 110, 180, (x) => backHair(x, this.k));
    part("lock", -110, -100, 110, 180, (x) => frontHair(x, this.k));
    part("torso", -130, -575, 130, -90, (x) => this.torso(x));
    part("tail", -130, -520, 130, -60, (x) => this.tail(x));
    part("arm", -30, -26, 30, 130, (x) => this.arm(x));
    part("fore", -30, -26, 30, 140, (x) => this.fore(x));
    part("thigh", -40, -30, 40, 200, (x) => this.thigh(x));
    part("shin", -44, -30, 44, 200, (x) => this.shin(x));
  }

  private part(name: string, l: number, t: number, r: number, b: number, draw: (x: C2) => void) {
    const [img, x] = sheet((r - l) * this.s, (b - t) * this.s);
    x.scale(this.s, this.s);
    x.translate(-l, -t);
    draw(x);
    this.p[name] = { img, ox: l, oy: t };
  }
  private flare = 1;
  /** The body with its skirt swung out by some steps, drawn the first time a move needs it. */
  private swing(n: number): string {
    if (n < 1) return "torso";
    const name = `torso${n}`;
    if (!this.p[name]) {
      this.flare = 1 + n * 0.15;
      this.part(name, -150, -575, 150, -90, (x) => this.torso(x));
      this.flare = 1;
    }
    return name;
  }

  private get w() {
    return this.k.man ? 1.16 : 1;
  }

  private headPart(m: Mood): Part {
    const had = this.heads[m];
    if (had) return had;
    const s = this.s;
    const [img, x] = sheet(190 * s, 190 * s);
    x.scale(s, s);
    x.translate(95, 110);
    head(x, this.k, m);
    this.hat(x);
    return (this.heads[m] = { img, ox: -95, oy: -110 });
  }

  private hat(x: C2) {
    const { acc, c1, c2, c3 } = this.f;
    const box = [-60, -100, 60, 30] as const;
    if (acc === 1) {
      solid(x, curve([[-46, -34], [-54, -56], [-34, -82], [6, -90], [44, -76], [50, -52], [42, -36], [0, -45]]), { c: c2, box });
      fold(x, c2, [[-30, -72], [4, -60], [38, -60]], 2);
      solid(x, curve([[6, -90], [9, -97], [12, -89]]), { c: c2, box });
    } else if (acc === 2) {
      solid(x, curve([[-49, -26], [-48, -58], [-26, -82], [0, -87], [26, -82], [48, -58], [49, -26], [0, -36]]), { c: c2, box });
      fold(x, c2, [[0, -86], [0, -60], [0, -38]], 1.4);
      solid(x, curve([[-46, -31], [0, -42], [46, -31], [40, -14], [0, -22], [-40, -14]]), { c: dark(c2, 0.2), box: [-50, -44, 50, -10] });
      x.fillStyle = light(c1, 0.3);
      emblem(x, 4, 0, -56, 8);
    } else if (acc === 3) {
      x.strokeStyle = dark(c2, 0.3);
      x.lineWidth = 7;
      x.stroke(curve([[-47, 2], [-50, -38], [-28, -72], [0, -79], [28, -72], [50, -38], [47, 2]], false));
      x.strokeStyle = light(c2, 0.35);
      x.lineWidth = 2;
      x.stroke(curve([[-48, -8], [-50, -40], [-28, -74], [0, -81]], false));
      for (const m of [-1, 1]) solid(x, curve([[40 * m, -12], [51 * m, -14], [56 * m, 4], [51 * m, 22], [40 * m, 20]]), { c: c2, box: [44 * m - 12, -16, 44 * m + 14, 24], shine: 0.2 });
    } else if (acc === 4) {
      x.strokeStyle = dark(c3, 0.45);
      x.lineWidth = 1.8;
      for (const m of [-1, 1]) {
        x.beginPath();
        x.ellipse(18.5 * m, 10, 14.5, 12.5, 0, 0, 7);
        x.fillStyle = "rgba(255,255,255,0.12)";
        x.fill();
        x.stroke();
      }
      x.stroke(curve([[-4, 8], [0, 6.4], [4, 8]], false));
    } else if (acc === 5) {
      for (const m of [-1, 1]) solid(x, curve([[2 * m, -72], [16 * m, -86], [31 * m, -84], [30 * m, -62], [15 * m, -62]]), { c: c2, box: [Math.min(0, 34 * m), -90, Math.max(0, 34 * m), -58], shine: 0.15 });
      solid(x, curve([[-6, -78], [6, -78], [7, -66], [-7, -66]]), { c: dark(c2, 0.12), box: [-8, -80, 8, -64] });
    } else if (acc === 6) {
      x.strokeStyle = "#2a2530";
      x.lineWidth = 2;
      x.stroke(curve([[40, 8], [37, 28], [22, 41], [14, 43]], false));
      puff(x, 13, 43, 4.4, 3.6, "#17131c", 1);
      puff(x, 13, 43, 4, 3.2, "#17131c", 1);
    } else if (acc === 7) {
      for (const m of [-1, 1]) {
        x.strokeStyle = "#e8c65a";
        x.lineWidth = 1.5;
        x.beginPath();
        x.ellipse(40 * m, 27, 4, 7.5, 0, 0, 7);
        x.stroke();
        puff(x, 38.5 * m, 22, 2, 2, "#ffffff", 0.9);
      }
    } else if (acc === 8) {
      solid(x, curve([[-42, -34], [-37, -70], [-18, -84], [18, -84], [37, -70], [42, -34]]), { c: c2, box });
      solid(x, curve([[-42, -44], [0, -50], [42, -44], [62, -16], [32, -26], [0, -30], [-32, -26], [-62, -16]]), { c: light(c2, 0.08), box: [-64, -50, 64, -12] });
    } else if (acc === 9) {
      x.fillStyle = lin(x, 0, -88, 0, -58, [[0, "#fff3c2"], [1, "#d9a93e"]]);
      x.strokeStyle = "#a87722";
      x.lineWidth = 0.8;
      const p = new Path2D("M-34 -56 L-31 -70 L-22 -63 L-14 -79 L-7 -67 L0 -90 L7 -67 L14 -79 L22 -63 L31 -70 L34 -56 Q0 -69 -34 -56Z");
      x.fill(p);
      x.stroke(p);
      for (const [px, py] of [[0, -76], [-14, -70], [14, -70]] as const) puff(x, px, py, 3.4, 3.4, "#ff9ec2", 1);
    }
  }

  /** Neck, top, bottoms at the hip, and the jacket. */
  private torso(x: C2) {
    const { f, k, w } = this;
    const skin = SKINS[k.skin]!;
    const n = k.man ? 13.5 : 11;
    const box = [-60 * w, -525, 60 * w, -330] as const;
    // Neck
    solid(x, curve([[n, -548], [n - 0.5, -528], [n + 5, -514], [26, -506], [22, -490], [-22, -490], [-26, -506], [-n - 5, -514], [-n + 0.5, -528], [-n, -548]]), { c: skin, box: [-24, -550, 24, -488] });
    x.save();
    puff(x, 2, -533, n * 1.5, 15, dark(mix(skin, "#b45848", 0.5), 0.3), 0.75);
    x.restore();
    x.strokeStyle = alpha(dark(mix(skin, "#b45848", 0.4), 0.2), 0.4);
    x.lineWidth = 1;
    x.stroke(curve([[-17, -505], [-8, -501], [-2, -503]], false));
    x.stroke(curve([[17, -505], [8, -501], [2, -503]], false));

    const loose = f.top === 3 || f.top === 7;
    const low = loose ? -338 : -382;
    const sh = k.man ? 55 : 47;
    const waist = (k.man ? 39 : 31) + (loose ? 6 : 0);
    const hip = (k.man ? 42 : 42) + (loose ? 2 : 0);
    const neck: Pt[] = f.top === 2 ? [[n + 1, -536], [n + 4, -520]] : f.top === 1 || f.top === 5 ? [[n + 2, -522]] : [[n + 7, -515]];
    const half: Pt[] = [...neck, [30, -509], [sh, -497], [sh + 1, -484], [sh - 6, -458], [sh - 8, -440], [waist, -404], ...(loose ? [[hip - 3, -365] as Pt, [hip - 2, low] as Pt] : [[k.man ? 36 : 31, low] as Pt])];
    const dip = f.top === 2 ? -535 : f.top === 1 || f.top === 5 ? -500 : f.top === 4 ? -508 : -503;
    const c = topC(f);
    const shape = curve([[0, dip], ...half, [0, low + 4], ...half.map(([a, b]) => [-a, b] as const).reverse()]);
    if (f.top === 3) solid(x, curve([[0, -498], [24, -503], [31, -522], [22, -541], [0, -537], [-22, -541], [-31, -522], [-24, -503]]), { c: dark(c, 0.16), box: [-32, -545, 32, -495] });
    const sheer = f.top === 6;
    solid(x, shape, { c, pat: sheer ? 6 : f.top === 1 || f.top === 5 ? 0 : f.pat, pc: f.c3, box, shine: sheer ? 0.2 : 0 });
    if (f.top === 3) this.neckRedraw(x, skin, n);
    for (const m of [-1, 1]) {
      fold(x, c, [[(sh - 9) * m, -462], [(sh - 19) * m, -450], [(sh - 25) * m, -434]]);
      fold(x, c, [[(waist - 2) * m, -408], [(waist - 13) * m, -398], [(waist - 24) * m, -395]], 1.4);
    }
    if (!k.man) for (const m of [-1, 1]) puff(x, 17 * m + 3, -441, 15, 5, dark(c, 0.55), 0.22);
    if (f.top === 0 || f.top === 7) {
      x.strokeStyle = alpha(dark(c, 0.4), 0.7);
      x.lineWidth = 2.4;
      x.stroke(curve([[-n - 6, -514], [-9, -505], [0, -502.5], [9, -505], [n + 6, -514]], false));
    }
    if (f.top === 7) {
      x.fillStyle = light(f.c3, 0.2);
      x.font = "800 38px Manrope, Arial, sans-serif";
      x.textAlign = "center";
      x.fillText(String((k.eye * 17 + k.brow * 5 + k.hair * 3) % 89 + 10), 0, -418);
      x.fillRect(-sh, -390, sh * 2, 0.01);
    }
    if (f.top === 0 && !f.pat) {
      x.fillStyle = f.c3;
      emblem(x, 4, 0, -450, 13);
    }
    if (f.top === 1 || f.top === 5) this.collar(x, c, n, f.top === 1);
    if (f.top === 5) {
      const v: Pt[] = [[22, -507], [sh - 5, -499], [sh - 9, -466], [sh - 7, -442], [waist + 1, -404], [hip - 2, -365], [hip - 1, -350]];
      solid(x, curve([[0, -444], ...v, [0, -346], ...v.map(([a, b]) => [-a, b] as const).reverse()]), { c: f.c1, pat: f.pat, pc: f.c3, box });
      x.strokeStyle = alpha(light(f.c3, 0.2), 0.95);
      x.lineWidth = 3;
      x.stroke(new Path2D("M-22 -505 Q-13 -470 0 -444 Q13 -470 22 -505"));
      this.collar(x, c, n, false);
      this.bow(x, f.c3, -496, 0.72);
    }
    if (f.top === 2) for (let i = 0; i < 3; i++) fold(x, c, [[-n - 1, -533 + i * 5], [0, -529 + i * 5], [n + 1, -533 + i * 5]], 1, 0.4);
    if (f.top === 3) {
      for (const m of [-1, 1]) {
        x.strokeStyle = light(f.c3, 0.4);
        x.lineWidth = 2;
        x.stroke(curve([[9 * m, -497], [10 * m, -475], [8.5 * m, -458]], false));
      }
      solid(x, curve([[-22, -392], [22, -392], [30, -358], [-30, -358]]), { c, pat: 0, box: [-34, -395, 34, -355] });
    }
    if (f.top === 4) {
      this.collar(x, light(c, 0.3), n, false);
      this.bow(x, f.c3, -494, 1);
      for (let i = 0; i < 3; i++) puff(x, 0, -462 + i * 24, 2.4, 2.4, light(f.c3, 0.4), 1);
    }
    this.hips(x, loose);
    if (f.coat) this.coat(x, sh, waist, hip);
  }
  private neckRedraw(x: C2, skin: string, n: number) {
    x.save();
    x.beginPath();
    x.rect(-n, -550, n * 2, 36);
    x.clip();
    solid(x, curve([[n, -555], [n, -528], [n, -505], [-n, -505], [-n, -528], [-n, -555]]), { c: skin, box: [-24, -550, 24, -488] });
    puff(x, 2, -533, n * 1.5, 15, dark(mix(skin, "#b45848", 0.5), 0.3), 0.75);
    x.restore();
  }
  private collar(x: C2, c: string, n: number, tie: boolean) {
    if (tie) {
      solid(x, new Path2D("M-5 -503 L5 -503 L4 -492 L-4 -492Z"), { c: this.f.c3, box: [-6, -504, 6, -490] });
      solid(x, new Path2D("M-4 -492 L4 -492 L8 -408 L0 -396 L-8 -408Z"), { c: this.f.c3, pat: this.f.pat, pc: light(this.f.c3, 0.5), box: [-9, -494, 9, -394] });
    }
    for (const m of [-1, 1]) solid(x, new Path2D(`M${(n + 1) * m} -527 Q${(n + 8) * m} -514 ${(n + 9) * m} -508 L${(n - 1) * m} -486 L${1 * m} -505 Q${(n - 3) * m} -512 ${(n + 1) * m} -527Z`), { c, box: [m < 0 ? -24 : 0, -528, m < 0 ? 0 : 24, -484] });
  }
  private bow(x: C2, c: string, y: number, z: number) {
    for (const m of [-1, 1]) {
      solid(x, curve([[2 * m, y + 2], [7 * m * z, y + 24 * z], [16 * m * z, y + 40 * z], [6 * m * z, y + 38 * z]]), { c: dark(c, 0.1), box: [-18, y, 18, y + 40] });
      solid(x, curve([[1 * m, y], [13 * m * z, y - 10 * z], [23 * m * z, y - 6 * z], [22 * m * z, y + 11 * z], [11 * m * z, y + 8 * z]]), { c, box: [m < 0 ? -25 * z : 0, y - 12, m < 0 ? 0 : 25 * z, y + 14], shine: 0.1 });
    }
    solid(x, curve([[-5 * z, y - 5 * z], [5 * z, y - 5 * z], [6 * z, y + 7 * z], [-6 * z, y + 7 * z]]), { c: dark(c, 0.08), box: [-6, y - 6, 6, y + 8] });
  }
  private get legC() {
    const b = this.f.bottom;
    return b === 1 ? mix(this.f.c3, "#47628c", 0.6) : b === 4 ? mix(this.f.c3, "#6d6a56", 0.35) : this.f.c3;
  }
  private hips(x: C2, loose: boolean) {
    const { f, k } = this;
    const c = this.legC;
    const h = k.man ? 43 : 44;
    const wst = k.man ? 38 : 32;
    const top = loose ? -345 : -392;
    const skirt = f.bottom === 2 || f.bottom === 3;
    x.save();
    if (loose) {
      x.beginPath();
      x.rect(-160, -340, 320, 260);
      x.clip();
    }
    if (skirt) {
      const end = f.bottom === 2 ? -196 : -112;
      const flare = (f.bottom === 2 ? 74 : 66) * this.flare;
      const hem: Pt[] = [];
      const pl = f.bottom === 2 ? 9 : 6;
      for (let i = 0; i <= pl * 2; i++) hem.push([flare - (flare * i) / pl, end + (i % 2 ? -3.5 : 1.5) + Math.abs(i - pl) * -0.9]);
      const p = new Path2D();
      p.moveTo(-wst, top);
      p.quadraticCurveTo(0, top + 5, wst, top);
      p.quadraticCurveTo(h + 6 * this.flare, -345, hem[0]![0], hem[0]![1]);
      hem.forEach((q, i) => i && p.quadraticCurveTo((q[0] + hem[i - 1]![0]) / 2, Math.max(q[1], hem[i - 1]![1]) + 1.5, q[0], q[1]));
      p.quadraticCurveTo(-h - 6 * this.flare, -345, -wst, top);
      solid(x, p, { c, pat: f.bottom === 2 && f.pat ? f.pat : 0, pc: f.c1, box: [-flare, top, flare, end + 6] });
      hem.forEach(([hx, hy], i) => {
        if (i % 2) fold(x, c, [[(hx / flare) * (wst - 2), top + 14], [(hx / flare) * (h + 4), -330], [hx, hy]], 1.8, 0.4);
      });
    } else {
      const wide = f.bottom === 1 || f.bottom === 4 ? 4 : 0;
      const p = new Path2D();
      p.moveTo(-wst, top);
      p.quadraticCurveTo(0, top + 5, wst, top);
      p.quadraticCurveTo(h, -365, h + 2 + wide, -326);
      p.quadraticCurveTo(h, -306, 30, -306);
      p.quadraticCurveTo(8, -312, 0, -322);
      p.quadraticCurveTo(-8, -312, -30, -306);
      p.quadraticCurveTo(-h, -306, -h - 2 - wide, -326);
      p.quadraticCurveTo(-h, -365, -wst, top);
      const edge = new Path2D();
      for (const m of [-1, 1]) {
        edge.moveTo(wst * m, top);
        edge.quadraticCurveTo(h * m, -365, (h + 2 + wide) * m, -330);
      }
      // Drawn apart and faded at the bottom, so hips run into the legs without a seam.
      const [img, y] = sheet(130 * this.s, 120 * this.s);
      y.scale(this.s, this.s);
      y.translate(65, 415);
      solid(y, p, { c, box: [-h - 6, top, h + 6, -298], edge });
      y.globalCompositeOperation = "destination-out";
      y.fillStyle = lin(y, 0, -340, 0, -312, [[0, "rgba(0,0,0,0)"], [0.8, "rgba(0,0,0,1)"]]);
      y.fillRect(-65, -340, 130, 45);
      x.drawImage(img, -65, -415, 130, 120);
      fold(x, c, [[0, top + 14], [1.5, -345], [0, -324]], 1.4, 0.45);
      for (const m of [-1, 1]) fold(x, c, [[(wst - 6) * m, top + 14], [(h - 8) * m, -362], [(h - 1) * m, -352]], 1.2, 0.4);
    }
    if (!loose) {
      const belt = f.bottom === 5 ? c : dark(f.c2, 0.55);
      solid(x, new Path2D(`M${-wst} ${top - 2} Q0 ${top + 4} ${wst} ${top - 2} L${wst + 1.5} ${top + 9} Q0 ${top + 15} ${-wst - 1.5} ${top + 9}Z`), { c: belt, box: [-wst, top - 4, wst, top + 16] });
      if (f.bottom !== 5) {
        x.strokeStyle = "#e6cf8a";
        x.lineWidth = 2;
        x.strokeRect(-6, top + 3, 12, 8);
      }
    }
    x.restore();
  }
  private coat(x: C2, sh: number, waist: number, hip: number) {
    const { f } = this;
    const c = coatC(f);
    const end = [0, -322, -372, -380, -372, -366, -350][f.coat]!;
    const open = f.coat === 1 ? 12 : f.coat === 4 ? 22 : 18;
    for (const m of [-1, 1]) {
      const pts: Pt[] = [[15, -521], [32, -510], [sh + 3, -499], [sh + 5, -482], [sh - 2, -452], [waist + 7, -404], [hip + 5, (end - 404) / 2], [hip + 7, end]];
      const p = curve(pts.map(([a, b]) => [a * m, b] as const), false);
      p.quadraticCurveTo((hip - 8) * m, end + 6, (open + 3) * m, end + 5);
      p.quadraticCurveTo((open - 2) * m, -410, (open - 3) * m, -460);
      p.quadraticCurveTo((open - 4) * m, -480, 15 * m, -521);
      p.closePath();
      const box: Cloth["box"] = m < 0 ? [-66, -525, -4, end + 8] : [4, -525, 66, end + 8];
      solid(x, p, { c, pat: f.coat === 1 || f.coat === 4 ? f.pat : 0, pc: light(c, 0.35), box, shine: f.coat === 3 ? 0.35 : 0 });
      fold(x, c, [[(sh - 4) * m, -460], [(sh - 14) * m, -446], [(sh - 20) * m, -424]], 1.8);
      fold(x, c, [[(waist + 5) * m, -406], [(waist - 6) * m, -396]], 1.6);
      if (f.coat === 1 || f.coat === 4) {
        solid(x, new Path2D(`M${14 * m} -522 Q${26 * m} -512 ${30 * m} -500 L${37 * m} -484 L${28 * m} -478 L${31 * m} -466 L${(open - 1) * m} -418 Q${(open - 5) * m} -470 ${14 * m} -522Z`), { c: light(c, 0.1), box });
        if (m > 0) for (const y of f.coat === 4 ? [-405, -385] : [-402, -378]) puff(x, open + 7, y, 3.4, 3.4, "#e8cf86", 1);
      }
      if (f.coat === 2 || f.coat === 5) {
        x.strokeStyle = f.coat === 2 ? light(f.c3, 0.35) : dark(c, 0.35);
        x.lineWidth = f.coat === 2 ? 6 : 3;
        x.stroke(curve([[(open - 1) * m, -410], [(open - 2) * m, -462], [14 * m, -500], [17 * m, -520]], false));
        x.save();
        x.clip(p);
        x.lineWidth *= 2.4;
        x.stroke(curve([[(open - 6) * m, end + 6], [(hip - 4) * m, end + 3], [(hip + 14) * m, end + 1]], false));
        x.restore();
        if (f.coat === 2 && m > 0) {
          x.fillStyle = light(f.c3, 0.4);
          emblem(x, 4, 35, -458, 9);
        }
        if (f.coat === 5) {
          x.setLineDash([3, 2]);
          x.strokeStyle = "#d8a860";
          x.lineWidth = 0.9;
          x.strokeRect(m > 0 ? 24 : -42, -470, 18, 18);
          x.setLineDash([]);
        }
      }
      if (f.coat === 3) {
        solid(x, new Path2D(`M${14 * m} -520 L${36 * m} -498 L${30 * m} -470 L${(open - 1) * m} -440 L${13 * m} -496Z`), { c: light(c, 0.14), box, shine: 0.3 });
        x.strokeStyle = "#cfd0da";
        x.lineWidth = 1.4;
        x.stroke(curve([[(open - 1) * m, -438], [(open + 1) * m, -410], [(open + 4) * m, end + 4]], false));
        x.stroke(curve([[26 * m, -430], [37 * m, -424]], false));
      }
      if (f.coat === 6) {
        x.strokeStyle = "#e8c65a";
        x.lineWidth = 3;
        x.stroke(curve([[(open - 1) * m, -410], [(open - 2) * m, -462], [13 * m, -505]], false));
        for (let i = 0; i < 4; i++) {
          x.lineWidth = 2.4;
          x.stroke(curve([[open * m, -474 + i * 19], [(open + 16) * m, -478 + i * 19], [(sh - 14) * m, -470 + i * 19]], false));
          puff(x, (sh - 13) * m, -470 + i * 19, 3.4, 3.4, "#fff0b8", 1);
        }
        solid(x, curve([[(sh - 13) * m, -505], [(sh + 2) * m, -503], [(sh + 8) * m, -492], [(sh - 8) * m, -491]]), { c: "#e8c65a", box, shine: 0.2 });
      }
    }
  }
  /** The skirt of a long coat hangs behind the legs. */
  private tail(x: C2) {
    if (this.f.coat !== 4) return;
    const c = dark(coatC(this.f), 0.14);
    solid(x, curve([[-42, -400], [42, -400], [56, -340], [70, -220], [76, -118], [30, -110], [0, -116], [-30, -110], [-76, -118], [-70, -220], [-56, -340]]), { c, box: [-78, -400, 78, -104] });
    for (const u of [-46, -20, 16, 44]) fold(x, c, [[u * 0.7, -330], [u, -220], [u * 1.15, -120]], 2.4, 0.4);
  }

  private arm(x: C2) {
    const { f, k, w } = this;
    const skin = SKINS[k.skin]!;
    const box = [-16 * w, -16, 16 * w, ARM + 12] as const;
    const kind = sleeve(f);
    const c = f.coat ? coatC(f) : topC(f);
    if (kind === "short") {
      limb(x, ARM, [11.5 * w, 11.4 * w, 10 * w, 9 * w], { c: skin, box: [-12 * w, -12, 12 * w, ARM + 8] });
      const e = f.top === 7 ? 66 : 50;
      const p = curve([[0, -14], [14 * w, -7], [17 * w, 20], [16.5 * w, e], [0, e + 4], [-16 * w, e], [-16 * w, 20], [-14 * w, -7]]);
      const edge = curve([[13 * w, -6], [17 * w, 20], [16.5 * w, e], [0, e + 4], [-16 * w, e], [-16.4 * w, 30]], false);
      solid(x, p, { c, pat: f.top === 6 ? 6 : f.pat, pc: f.c3, box, edge });
      fold(x, c, [[-12, e - 14], [0, e - 8], [11, e - 12]], 1.4);
      return;
    }
    const wide = f.coat ? 16 : f.top === 3 ? 16 : f.top === 4 ? 15.5 : 13.5;
    limb(x, ARM, [wide * w, (wide + 0.3) * w, (wide - 0.8) * w, (wide - 2) * w], { c: f.coat === 2 ? light(f.c3, 0.35) : c, pat: f.coat === 1 || f.coat === 4 ? f.pat : f.coat || f.top === 1 || f.top === 5 ? 0 : f.pat, pc: f.coat ? light(c, 0.35) : f.c3, box, shine: f.coat === 3 ? 0.3 : 0 }, 1);
    fold(x, c, [[-11, 22], [-1, 30], [9, 27]], 1.5);
    fold(x, c, [[11, ARM - 22], [2, ARM - 13], [-9, ARM - 12]], 1.7, 0.4);
  }
  private fore(x: C2) {
    const { f, k, w } = this;
    const skin = SKINS[k.skin]!;
    this.hand(x, skin, w);
    const kind = sleeve(f);
    if (kind === "short") {
      limb(x, FORE, [9.2 * w, 9.8 * w, 8 * w, 6.4 * w], { c: skin, box: [-10 * w, -10, 10 * w, FORE + 6] });
      x.strokeStyle = f.c2;
      x.lineWidth = 4;
      x.stroke(curve([[-7 * w, FORE - 9], [0, FORE - 7], [7 * w, FORE - 9]], false));
      return;
    }
    const c = f.coat ? coatC(f) : topC(f);
    const wide = f.coat ? 14 : f.top === 3 ? 14 : f.top === 4 ? 13 : 11.5;
    const cuff = f.coat === 1 ? light(f.c1, 0.6) : f.coat === 2 ? c : dark(c, 0.14);
    limb(x, FORE - 8, [wide * w, (wide + 0.4) * w, (wide - 0.6) * w, (wide - (f.top === 4 && !f.coat ? -2 : 2.4)) * w], { c: f.coat === 2 ? light(f.c3, 0.35) : c, pat: f.coat === 1 || f.coat === 4 ? f.pat : f.coat || f.top === 1 || f.top === 5 ? 0 : f.pat, pc: f.coat ? light(c, 0.35) : f.c3, box: [-16 * w, -16, 16 * w, FORE + 6], shine: f.coat === 3 ? 0.3 : 0 });
    fold(x, c, [[-10, 14], [0, 20], [9, 16]], 1.6, 0.4);
    fold(x, c, [[-9, 32], [1, 38], [8, 35]], 1.3);
    const cw = (wide - 2.2) * w;
    solid(x, curve([[-cw, FORE - 14], [cw, FORE - 14], [cw * 0.96, FORE - 3], [-cw * 0.96, FORE - 3]]), { c: cuff, box: [-cw, FORE - 14, cw, FORE] });
    if (f.coat === 6) {
      x.strokeStyle = "#e8c65a";
      x.lineWidth = 2;
      x.stroke(curve([[-cw, FORE - 15], [0, FORE - 13], [cw, FORE - 15]], false));
    }
  }
  private hand(x: C2, skin: string, w: number) {
    x.save();
    x.translate(0, FORE - 5);
    x.scale(w, w);
    const box = [-10, -4, 10, 36] as const;
    solid(x, curve([[-5, 3], [-10, 10], [-11, 19], [-8.5, 21], [-5, 14]]), { c: skin, box });
    solid(x, curve([[-5.4, 0], [5.4, 0], [8, 10], [7.6, 20], [6, 30], [2.6, 34], [-1.6, 34], [-5, 29], [-6.8, 18], [-7, 9]]), { c: skin, box });
    x.strokeStyle = alpha(dark(mix(skin, "#a5584c", 0.5), 0.2), 0.55);
    x.lineWidth = 0.8;
    for (const [a, b] of [[-2.8, -2.6], [0.8, 0.8], [4.2, 3.8]] as const) x.stroke(curve([[a, 18], [b, 32]], false));
    x.restore();
  }
  private thigh(x: C2) {
    const { f, k, w } = this;
    const c = this.legC;
    const skirt = f.bottom === 2 || f.bottom === 3;
    if (skirt) {
      const t = luma(f.c2) < 0.45 ? dark(f.c2, 0.35) : "#2b2430";
      limb(x, THIGH, [21, 20, 16.5, 13.5, 13], { c: t, box: [-22, -20, 22, THIGH + 10], shine: 0.05 });
      return;
    }
    const ws = f.bottom === 1 ? [25, 25.5, 24.5, 24, 24] : f.bottom === 4 ? [24.5, 25, 24, 22.5, 21.5] : f.bottom === 5 ? [22.5, 22.5, 20.5, 19, 18.5] : [21, 20.5, 17.8, 15.5, 15];
    const z = k.man ? 1.05 : 1;
    limb(x, THIGH, ws.map((v) => v * z), { c, box: [-27 * z, -26, 27 * z, THIGH + 14], shine: f.bottom === 5 ? 0.12 : 0 });
    fold(x, c, [[14, 14], [0, 24], [-12, 22]], 1.8, 0.35);
    fold(x, c, [[-13, THIGH - 24], [0, THIGH - 15], [12, THIGH - 18]], 1.7, 0.36);
    if (f.bottom === 5) {
      x.fillStyle = light(f.c1, 0.4);
      x.fillRect(12 * w, 4, 3.6, THIGH);
    }
    if (f.bottom === 4) solid(x, new Path2D(`M4 72 L25 70 L24 112 L5 114Z`), { c: light(c, 0.08), box: [2, 68, 27, 116] });
  }
  private shin(x: C2) {
    const { f, k } = this;
    const c = this.legC;
    const z = k.man ? 1.05 : 1;
    const skirt = f.bottom === 2 || f.bottom === 3;
    this.shoe(x);
    if (skirt) {
      const t = luma(f.c2) < 0.45 ? dark(f.c2, 0.35) : "#2b2430";
      limb(x, SHIN - 4, [13, 13.8, 13, 9.5, 8], { c: t, box: [-15, -14, 15, SHIN] });
    } else {
      const ws = f.bottom === 1 ? [24, 25, 26.5, 28.5, 30.5] : f.bottom === 4 ? [21.5, 22, 21, 19, 15] : f.bottom === 5 ? [18.5, 18.5, 17.5, 15.5, 13] : [15, 15.6, 14.2, 12, 11];
      const long = f.bottom === 1 ? SHIN + 2 : SHIN - 8;
      const w4 = ws.map((v) => v * z);
      const p = f.bottom === 1 ? curve([[0, -20], ...ws.map((v, i) => [v * z, (long * i) / 4] as const), [0, long + 4], ...ws.map((v, i) => [-v * z, (long * i) / 4] as const).reverse()]) : tube(long, w4);
      const edge = sides(long, w4);
      if (f.bottom === 1) edge.addPath(curve([[-w4[4]!, long], [0, long + 4], [w4[4]!, long]], false));
      solid(x, p, { c, edge, box: [-ws[4]! * z - 3, -22, ws[4]! * z + 3, long + 8], shine: f.bottom === 5 ? 0.12 : 0 });
      fold(x, c, [[13, 8], [0, 16], [-12, 12]], 1.7, 0.36);
      fold(x, c, [[-11, long - 26], [1, long - 17], [11, long - 21]], 1.7, 0.36);
      if (f.bottom === 5) {
        x.fillStyle = light(f.c1, 0.4);
        x.fillRect(11, 0, 3.4, long - 6);
      }
      if (f.bottom === 1) puff(x, -4, 50, 12, 60, light(c, 0.6), 0.3);
    }
    if (f.shoes === 3 || f.shoes === 1) {
      const up = f.shoes === 3 ? 26 : SHIN - 52;
      if (skirt || f.bottom === 0 || f.bottom === 5) {
        const b = f.shoes === 3 ? dark(f.c2, 0.25) : "#26212b";
        solid(x, curve([[-15, up], [15, up], [14.5, up + (SHIN - up) * 0.5], [11.5, SHIN - 8], [12, SHIN + 6], [-12, SHIN + 6], [-11.5, SHIN - 8], [-14.5, up + (SHIN - up) * 0.5]]), { c: b, box: [-16, up, 16, SHIN + 8], shine: 0.22 });
        if (f.shoes === 1) for (let i = 0; i < 4; i++) {
          x.strokeStyle = "#cfc9d6";
          x.lineWidth = 1.4;
          x.stroke(curve([[-6, up + 12 + i * 11], [6, up + 15 + i * 11]], false));
        }
      }
    }
  }
  private shoe(x: C2) {
    const { f } = this;
    const y = SHIN + 23;
    const c = f.shoes === 0 ? light(f.c1, 0.75) : f.shoes === 4 ? light(f.c2, 0.1) : f.shoes === 3 ? dark(f.c2, 0.25) : "#26212b";
    const sole = f.shoes === 1 || f.shoes === 4 ? 11 : f.shoes === 0 ? 7 : 4;
    const p = curve([[-10, SHIN - 12], [10, SHIN - 12], [13, SHIN + 2], [17, y - 8], [15, y - sole + 3], [-15, y - sole + 3], [-17, y - 8], [-13, SHIN + 2]]);
    solid(x, p, { c, box: [-18, SHIN - 14, 18, y], shine: f.shoes === 0 ? 0 : 0.25 });
    solid(x, new Path2D(`M-17 ${y - sole} Q0 ${y - sole + 4} 17 ${y - sole} L18 ${y - 2} Q0 ${y + 2} -18 ${y - 2}Z`), { c: f.shoes === 0 ? "#f3eef2" : f.shoes === 4 ? light(f.c3, 0.4) : "#17131a", box: [-19, y - sole, 19, y + 2] });
    if (f.shoes === 0) {
      x.strokeStyle = f.c3;
      x.lineWidth = 1.7;
      for (let i = 0; i < 3; i++) x.stroke(curve([[-6, SHIN - 2 + i * 5], [6, SHIN - 1 + i * 5]], false));
    }
    if (f.shoes === 2) puff(x, 0, SHIN + 6, 7, 2, "#e6cf8a", 1);
  }

  private put(x: C2, name: string, px: number, py: number, deg = 0, flip = 1, z = 1) {
    const q = this.p[name]!;
    x.save();
    x.translate(px, py);
    x.rotate((deg * Math.PI) / 180);
    x.scale(flip * z, z);
    x.drawImage(q.img, q.ox, q.oy, q.img.width / this.s, q.img.height / this.s);
    x.restore();
  }
  private leg(x: C2, m: number, hx: number, hy: number, fx: number, fy: number): Pt {
    const [dx, dy] = [fx - hx, fy - hy];
    const d = Math.min(THIGH + SHIN - 0.5, Math.hypot(dx, dy));
    const base = Math.atan2(dx, dy);
    const bend = Math.acos(Math.max(-1, Math.min(1, (THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d)))) * m;
    const a = base + bend;
    const [kx, ky] = [hx + Math.sin(a) * THIGH, hy + Math.cos(a) * THIGH];
    const b = Math.atan2(fx - kx, fy - ky);
    this.put(x, "shin", kx, ky, (-b * 180) / Math.PI, m);
    this.put(x, "thigh", hx, hy, (-a * 180) / Math.PI, m);
    return [kx, ky];
  }
  /** Draw standing at (0,0) with the feet on the ground, one unit to a pixel before the caller's own scaling. */
  draw(x: C2, q: Pose = REST, mood: Mood = "calm") {
    const tall = this.k.tall;
    x.save();
    x.scale(tall * (this.k.man ? 1.05 : 1), tall * (this.k.man ? 1.05 : 1));
    if (q.turn) x.scale(Math.max(0.12, Math.abs(Math.cos(q.turn))) * (Math.cos(q.turn) < 0 ? -1 : 1), 1);
    const r = (q.lean * Math.PI) / 180;
    const pivot = -335;
    const hipY = pivot + q.y;
    // Upper body leans around the hips
    const up = (px: number, py: number): Pt => [q.x + px * Math.cos(r) - (py - pivot) * Math.sin(r), hipY + px * Math.sin(r) + (py - pivot) * Math.cos(r)];
    const upper = (name: string) => {
      x.save();
      x.translate(q.x, hipY);
      x.rotate(r);
      x.translate(0, -pivot);
      const o = this.p[name]!;
      x.drawImage(o.img, o.ox, o.oy, o.img.width / this.s, o.img.height / this.s);
      x.restore();
    };
    const [hx, hy] = up(q.nod * 0.25, HEAD_Y);
    const nod = q.lean * 0.6 + q.nod;
    this.put(x, "back", hx, hy, nod, 1, HS);
    upper("tail");
    const hipW = this.k.man ? 21 : 21.5;
    const near = this.f.bottom === 3 ? 0.55 : this.f.bottom === 2 ? 0.82 : 1;
    if (this.f.bottom !== 2 && this.f.bottom !== 3) {
      x.fillStyle = dark(this.legC, 0.28);
      x.beginPath();
      x.ellipse(q.x, hipY + 6, 10, 14, 0, 0, 7);
      x.fill();
    }
    const knees = [this.leg(x, -1, q.x - hipW, hipY + 2, Math.min(-19, q.lx * near), q.ly - 22), this.leg(x, 1, q.x + hipW, hipY + 2, Math.max(19, q.rx * near), q.ry - 22)];
    const long = this.f.bottom === 3;
    if (long || this.f.bottom === 2) {
      // The skirt swings wide enough to keep bent knees under it.
      const [hem, flare] = long ? [-112, 66] : [-196, 74];
      let k = 1;
      for (const [kx, ky] of knees) {
        const [dx, dy] = [kx - q.x, ky - hipY];
        const [lx, ly] = [dx * Math.cos(r) + dy * Math.sin(r), -dx * Math.sin(r) + dy * Math.cos(r)];
        const at = Math.min(1, (ly + pivot + 345) / (hem + 345));
        const out = Math.abs(lx) * Math.min(1, (hem - pivot) / ly) + 19;
        k = Math.max(k, 1 + (out / (46 + (flare - 46) * at) - 1) / at);
      }
      upper(this.swing(Math.min(6, Math.ceil((k - 1.03) / 0.15))));
    } else upper("torso");
    const arms = () => {
      const s = this.k.man ? 48 : 41;
      for (const m of [-1, 1]) {
        const a = (m < 0 ? q.la : q.ra) * -m + q.lean;
        const b = (m < 0 ? q.lf : q.rf) * -m + q.lean;
        const [sx, sy] = up(s * m, -486);
        const ex = sx - Math.sin((a * Math.PI) / 180) * ARM;
        const ey = sy + Math.cos((a * Math.PI) / 180) * ARM;
        this.put(x, "fore", ex, ey, b, m);
        this.put(x, "arm", sx, sy, a, m);
      }
    };
    if (!q.front) arms();
    this.put(x, "lock", hx, hy, nod * 0.7, 1, HS);
    const h = this.headPart(mood);
    x.save();
    x.translate(hx, hy);
    x.rotate((nod * Math.PI) / 180);
    x.scale(HS, HS);
    x.drawImage(h.img, h.ox, h.oy, h.img.width / this.s, h.img.height / this.s);
    x.restore();
    if (q.front) arms();
    x.restore();
  }
  get ears() {
    return isUp(this.k);
  }
}
export const FIGURE_H = 650;
