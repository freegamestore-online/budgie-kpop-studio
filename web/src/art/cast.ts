// Loads the 3D cast in the browser and paints people into the game's flat pictures.
import { flow } from "./flow.ts";
import { rgb, sheet, type C2 } from "./kit.ts";
import { type Figure, draw, grasp, ready } from "./people.ts";
import { Stage3 } from "./gl.ts";
import { Soft } from "./soft.ts";

const PICTURES = ["face-girl.jpg", "face-boy.jpg", "mouth.jpg", "skin.jpg", "shirt.jpg", "dress.jpg", "frill.jpg", "hoodie.jpg", "tee.jpg", "trousers.jpg", "pleats.jpg", "bow.jpg", "shoes.jpg", "hair.jpg", "iris0.png", "iris1.png", "iris2.png", "line0.png", "line1.png", "line2.png", "brow0.png", "brow1.png", "brow2.png", "lash.png", "shine.png"];
let stage: Stage3 | undefined;
let canvas: HTMLCanvasElement | undefined;
/** Set when this device has no 3D drawing of its own, so the game does the work itself. */
let soft: Soft | undefined;
let got = 0;
let state: "new" | "loading" | "ready" | "failed" = "new";
const told = new Set<() => void>();
/** How far the cast has loaded, from 0 to 1. */
export const progress = () => got / (PICTURES.length + 2);
export const castReady = () => state === "ready";
export const castFailed = () => state === "failed";
/** Be told once when the people can be drawn. */
export function onCast(fn: () => void) {
  told.add(fn);
  void load();
  return () => void told.delete(fn);
}
function begin(): Stage3 {
  soft = undefined;
  try {
    canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    // A phone may take the 3D picture away in the background; start afresh when it does
    canvas.addEventListener("webglcontextlost", () => { state = "new"; got = 0; stage = undefined; void load(); });
    if (gl) return new Stage3(gl);
  } catch {
    // This graphics chip can't run the 3D cast, so go on without it
  }
  canvas = document.createElement("canvas");
  soft = new Soft();
  return new Stage3(soft as unknown as WebGLRenderingContext);
}
async function load() {
  if (state !== "new") return;
  state = "loading";
  try {
    const s = begin();
    const file = async (n: string) => {
      const r = await fetch(`/cast/${n}`);
      if (!r.ok) throw new Error(n);
      return r;
    };
    const flat = sheet(1, 1);
    flat[1].fillStyle = "rgb(170,0,0)";
    flat[1].fillRect(0, 0, 1, 1);
    s.picture("plain", flat[0]);
    await Promise.all([
      ...["girl", "boy"].map(async (n) => {
        const r = await file(`${n}.bin`);
        const raw = await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
        s.add(raw);
        ready(s, n);
        got++;
      }),
      ...PICTURES.map(async (n) => {
        const img = await createImageBitmap(await (await file(n)).blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
        s.picture(n.split(".")[0]!, img);
        got++;
      }),
    ]);
    stage = s;
    state = "ready";
  } catch (e) {
    (globalThis as { DEBUG?: (e: unknown) => void }).DEBUG?.(e);
    state = "failed";
  }
  for (const f of [...told]) f();
}

/** The last moving picture painted without a graphics chip, shown again until there is time for the next. */
const film = { key: "", next: 0, w: 1, h: 1, c: undefined as HTMLCanvasElement | undefined };
/** Paint people straight into a picture that is w by h points. */
export function people(x: C2, w: number, h: number, dpr: number, list: Figure[], t: number) {
  if (!stage || !canvas || !list.length) return;
  const live = soft && !list[0]!.still;
  const key = live ? `${list.map((f) => f.d.id).join()} ${w} ${h}` : "";
  if (live && film.c && key === film.key && performance.now() < film.next) return void x.drawImage(film.c, 0, 0, film.w, film.h, 0, 0, w, h);
  // Without a graphics chip, moving pictures are painted a little coarser to keep up
  if (soft) dpr = live ? Math.min(dpr, 1) : Math.min(2, dpr * 1.5);
  const to = live ? (film.c ??= document.createElement("canvas")) : canvas;
  const [pw, ph] = [Math.max(1, Math.min(2048, Math.round(w * dpr))), Math.max(1, Math.min(2048, Math.round(h * dpr)))];
  if (to.width < pw || to.height < ph) {
    to.width = Math.max(to.width, pw);
    to.height = Math.max(to.height, ph);
  }
  const { gl } = stage;
  const began = performance.now();
  const up = to.height - ph;
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, up, pw, ph);
  gl.viewport(0, up, pw, ph);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  draw(stage, w, h, live || !list[0]!.still ? list.map((f) => ({ ...f, pose: flow(f.d.id, f.pose, began, f.sure) })) : list, t);
  soft?.show(to);
  if (live) {
    const end = performance.now();
    Object.assign(film, { key, w: pw, h: ph, next: end + (end - began) * (list.length > 2 ? 3 : 1) });
  }
  x.drawImage(to, 0, 0, pw, ph, 0, 0, w, h);
}
/** Where a person's hand is in the picture. "l" is the viewer's left when they face you. */
export const handOf = (f: Figure, side: "l" | "r"): [number, number] => (stage ? grasp(stage, f, side) : [f.x, f.y]);
const kept = new Map<string, HTMLCanvasElement>();
/** Still pictures, such as faces on cards, are painted once and kept. */
export function photo(x: C2, w: number, h: number, dpr: number, f: Figure) {
  if (!stage) return;
  const key = JSON.stringify([f.d.look, f.d.fit, f.d.id, f.pose, f.mood, Math.round(f.s), Math.round(f.x), Math.round(f.y), Math.round(w), Math.round(h), dpr]);
  let img = kept.get(key);
  if (img) kept.delete(key);
  else {
    let y: C2;
    [img, y] = sheet(w * dpr, h * dpr);
    y.scale(dpr, dpr);
    people(y, w, h, dpr, [{ ...f, still: true }], 1);
  }
  kept.set(key, img);
  if (kept.size > 90) kept.delete(kept.keys().next().value!);
  x.drawImage(img, 0, 0, w, h);
}
/** A soft waiting note while people are still loading. */
export function waiting(x: C2, w: number, h: number) {
  const r = Math.min(w * 0.3, 90);
  x.fillStyle = "rgba(255,255,255,0.8)";
  x.beginPath();
  x.roundRect(w / 2 - r, h * 0.55, r * 2, 10, 5);
  x.fill();
  const [a, b, c] = rgb("#e0559b");
  x.fillStyle = `rgb(${a},${b},${c})`;
  x.beginPath();
  x.roundRect(w / 2 - r, h * 0.55, Math.max(10, r * 2 * progress()), 10, 5);
  x.fill();
  x.fillStyle = "#4b2e52";
  x.textAlign = "center";
  x.font = "700 13px Manrope, sans-serif";
  x.fillText(state === "failed" ? "This device could not show the 3D people." : "Everyone is getting dressed", w / 2, h * 0.55 - 10);
}
