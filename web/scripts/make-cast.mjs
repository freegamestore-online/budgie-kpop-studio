// Builds the 3D cast before every build. The faces, hair and clothes start from VRoid's sample
// characters, which their makers released as CC0 (free for any use). This picks out the parts,
// fits them to one girl and one boy skeleton, and packs them small for phones.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { jpeg, png, shrink, unpng } from "./image.mjs";

const HOME = "https://raw.githubusercontent.com/madjin/vrm-samples/e16eb187100149a315ad92c3c9968f1d5baa6c7d/vroid/beta/";
const FILES = {
  HairSample_Female: "adfd242317aaabc773f31f7fff7b013979fbb5baa47e97427a78913d9cb4e979",
  Sendagaya_Shibu: "b7bcad5e5890abc4d7c65f9afc31da2445db03197d44f1ec10447f9db5abeaff",
  Sendagaya_Shino: "1e177c1a7b14f783a9c48395831db8616260d3bddd4154cb2784b779adca49b5",
  Victoria_Rubin: "b1372131bdbf233f46320146d565f342a7e4f6f4b8f2aefb301f1a283ec07e1e",
  Vita: "f2bf78f28a24e2f75f5ca0b6c3b646654c394e4b03592dfaa0d0633ef0972b4d",
  Vivi: "eaf902e041a7a810f1423599ae75682f61184ab6ef0206da9a8ed9caa8ec3a9d",
  HairSample_Male: "7aeca142dabbc26ba0f5b9c998c8f3cb6df341287d67788427ac837223785a3f",
  Sakurada_Fumiriya: "d8fb05f33e377df028cb6b9d58c441ce68326c41fa23f6c735d40c65ae3dc710",
};
const OUT = new URL("../public/cast/", import.meta.url);

// ---------- reading ----------
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const KIND = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
async function open(name) {
  let b;
  if (process.env.CAST_SRC) b = readFileSync(`${process.env.CAST_SRC}/${name}.vrm`);
  else {
    for (let go = 0; !b; go++) {
      try {
        const r = await fetch(`${HOME}${name}.vrm`);
        if (!r.ok) throw new Error(`${name}: ${r.status}`);
        b = Buffer.from(await r.arrayBuffer());
      } catch (e) {
        if (go > 3) throw e;
        await new Promise((ok) => setTimeout(ok, 2000 * (go + 1)));
      }
    }
  }
  const sum = createHash("sha256").update(b).digest("hex");
  if (FILES[name] !== sum) throw new Error(`${name} is not the file this game was made with`);
  const n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + n));
  const bin = b.subarray(28 + n);
  const cut = (C, at, k) => new C(bin.buffer.slice(bin.byteOffset + at, bin.byteOffset + at + k * C.BYTES_PER_ELEMENT));
  const acc = (i) => {
    const a = j.accessors[i];
    const [k, C] = [SIZE[a.type], KIND[a.componentType]];
    const out = new C(a.count * k);
    if (a.bufferView !== undefined) {
      const v = j.bufferViews[a.bufferView];
      const step = v.byteStride || k * C.BYTES_PER_ELEMENT;
      for (let e = 0; e < a.count; e++) out.set(cut(C, (v.byteOffset || 0) + (a.byteOffset || 0) + e * step, k), e * k);
    }
    if (a.sparse) {
      const { indices: p, values: q, count } = a.sparse;
      const at = cut(KIND[p.componentType], (j.bufferViews[p.bufferView].byteOffset || 0) + (p.byteOffset || 0), count);
      const val = cut(C, (j.bufferViews[q.bufferView].byteOffset || 0) + (q.byteOffset || 0), count * k);
      at.forEach((e, s) => { for (let c = 0; c < k; c++) out[e * k + c] = val[s * k + c]; });
    }
    return out;
  };
  // Where each joint rests. VRoid characters face away, so x and z are flipped throughout.
  const rest = [];
  const up = [];
  const walk = (i, p, parent) => {
    const t = j.nodes[i].translation || [0, 0, 0];
    rest[i] = [p[0] - t[0], p[1] + t[1], p[2] - t[2]];
    up[i] = parent;
    for (const c of j.nodes[i].children || []) walk(c, rest[i], i);
  };
  for (const r of j.scenes[0].nodes) walk(r, [0, 0, 0], -1);
  const bones = {};
  for (const h of j.extensions.VRM.humanoid.humanBones) if (h.bone !== "jaw") bones[h.bone] = h.node;
  const image = (m) => {
    const v = j.bufferViews[j.images[j.textures[j.materials[m].pbrMetallicRoughness.baseColorTexture.index].source].bufferView];
    return unpng(bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength));
  };
  return { name, j, acc, rest, up, bones, image, at: (b) => rest[bones[b]] };
}

const BONES = ["hips", "spine", "chest", "upperChest", "neck", "head", "leftEye", "rightEye"];
for (const s of ["left", "right"]) {
  for (const b of ["UpperLeg", "LowerLeg", "Foot", "Toes", "Shoulder", "UpperArm", "LowerArm", "Hand"]) BONES.push(s + b);
  for (const f of ["Thumb", "Index", "Middle", "Ring", "Little"]) for (const k of ["Proximal", "Intermediate", "Distal"]) BONES.push(s + f + k);
}
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Fit points from one character onto another's joints, stretching limbs along their length. */
function fitter(src, dst, slim = [1, 1]) {
  const seg = (m, a, b, k) => Math.abs(m.at(a)[k] - m.at(b)[k]);
  const map = {};
  for (const b of BONES) {
    const side = b.startsWith("left") ? "left" : "right";
    let s = [1, 1, 1];
    if (/UpperLeg$/.test(b)) s = [slim[0], seg(dst, b, `${side}LowerLeg`, 1) / seg(src, b, `${side}LowerLeg`, 1), slim[1]];
    else if (/LowerLeg$/.test(b)) s = [slim[0], seg(dst, b, `${side}Foot`, 1) / seg(src, b, `${side}Foot`, 1), slim[1]];
    else if (/UpperArm$/.test(b)) s = [seg(dst, b, `${side}LowerArm`, 0) / seg(src, b, `${side}LowerArm`, 0), slim[0], slim[0]];
    else if (/LowerArm$/.test(b)) s = [seg(dst, b, `${side}Hand`, 0) / seg(src, b, `${side}Hand`, 0), slim[0], slim[0]];
    else if (/hips|spine|hest/.test(b)) s = [slim[0], seg(dst, "hips", "neck", 1) / seg(src, "hips", "neck", 1), slim[1]];
    map[b] = { s, a: src.at(b), b: dst.at(b) };
  }
  return map;
}

/** Collect some of a mesh's pieces into one part. */
function part(m, mesh, keep, { fit, skirt = false, drop, ranges = (p) => p.mat, bare = false, tidy = false } = {}) {
  const me = m.j.meshes[mesh];
  const joints = m.j.skins[m.j.nodes.find((n) => n.mesh === mesh).skin].joints;
  const named = Object.fromEntries(Object.entries(m.bones).map(([k, v]) => [v, k]));
  const owner = joints.map((n) => { let i = n; while (i >= 0 && !named[i]) i = m.up[i]; return Math.max(0, BONES.indexOf(named[i])); });
  const second = joints.map((n) => m.j.nodes[n].name);
  const out = { pos: [], nor: [], uv: [], jnt: [], wgt: [], idx: [], runs: [] };
  const seen = new Map();
  const groups = new Map();
  me.primitives.forEach((q, qi) => {
    const mat = m.j.materials[q.material].name;
    if (!keep(mat, qi)) return;
    const a = q.attributes;
    const [P, N, U] = [m.acc(a.POSITION), m.acc(a.NORMAL), m.acc(a.TEXCOORD_0)];
    const [J, W] = bare ? [] : [m.acc(a.JOINTS_0), m.acc(a.WEIGHTS_0)];
    const I = m.acc(q.indices);
    const vert = (i) => {
      const key = `${a.POSITION}:${i}`;
      const had = seen.get(key);
      if (had !== undefined) return had;
      let p = [-P[i * 3], P[i * 3 + 1], -P[i * 3 + 2]];
      const w = new Map();
      if (!bare) for (let k = 0; k < 4; k++) if (W[i * 4 + k] > 0.004) { const b = owner[J[i * 4 + k]]; w.set(b, (w.get(b) || 0) + W[i * 4 + k]); }
      if (fit && w.size) {
        const r = [0, 0, 0];
        let sum = 0;
        for (const [b, v] of w) { const f = fit[BONES[b]]; sum += v; for (let k = 0; k < 3; k++) r[k] += v * (f.b[k] + (p[k] - f.a[k]) * f.s[k]); }
        p = r.map((v) => v / sum);
      }
      if (skirt) {
        const hip = (skirt.at("leftUpperLeg")[1] + skirt.at("hips")[1]) / 2;
        const leg = smooth(0, 0.2, hip - p[1]) * 0.86;
        if (leg > 0) {
          w.clear();
          const l = smooth(-0.07, 0.07, p[0]);
          w.set(0, 1 - leg).set(BONES.indexOf("leftUpperLeg"), leg * l).set(BONES.indexOf("rightUpperLeg"), leg * (1 - l));
        }
      }
      const top = [...w].sort((x, y) => y[1] - x[1]).slice(0, 4);
      const sum = top.reduce((s, x) => s + x[1], 0) || 1;
      const id = out.pos.length / 3;
      out.pos.push(...p);
      out.nor.push(-N[i * 3], N[i * 3 + 1], -N[i * 3 + 2]);
      out.uv.push(U[i * 2], U[i * 2 + 1]);
      if (!bare) for (let k = 0; k < 4; k++) { out.jnt.push(top[k]?.[0] ?? 0); out.wgt.push(top[k] ? top[k][1] / sum : 0); }
      seen.set(key, id);
      return id;
    };
    for (let i = 0; i < I.length; i += 3) {
      const t = [I[i], I[i + 1], I[i + 2]];
      const names = bare ? [] : t.flatMap((v) => [0, 1, 2, 3].filter((k) => W[v * 4 + k] > 0.01).map((k) => second[J[v * 4 + k]]));
      const c = [0, 1, 2].map((k) => t.reduce((s, v) => s + P[v * 3 + k], 0) / 3 * (k === 1 ? 1 : -1));
      const main = bare ? "" : BONES[owner[J[t[0] * 4 + [0, 1, 2, 3].reduce((b, k) => (W[t[0] * 4 + k] > W[t[0] * 4 + b] ? k : b), 0)]]];
      if (drop?.({ c, main, names, mat })) continue;
      const g = ranges({ c, main, names, mat, qi });
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(...t.map(vert));
    }
  });
  if (tidy) {
    // Scraps cut loose from the main cloth go with the hood
    const root = new Map();
    const find = (k) => { while (root.get(k) !== k) { root.set(k, root.get(root.get(k))); k = root.get(k); } return k; };
    const spot = (v) => [0, 1, 2].map((c) => Math.round(out.pos[v * 3 + c] * 2500)).join();
    const list = groups.get("cloth");
    const ks = list.map(spot);
    for (const k of ks) root.set(k, k);
    for (let i = 0; i < ks.length; i += 3) for (const o of [1, 2]) root.set(find(ks[i + o]), find(ks[i]));
    const count = new Map();
    for (const k of ks) count.set(find(k), (count.get(find(k)) ?? 0) + 1);
    const main = [...count].sort((x, y) => y[1] - x[1])[0][0];
    const kept = [];
    for (let i = 0; i < list.length; i += 3) (count.get(find(ks[i])) > 60 || find(ks[i]) === main ? kept : groups.get("hood")).push(list[i], list[i + 1], list[i + 2]);
    groups.set("cloth", kept);
  }
  // Corners that share a spot share a direction too, so cloth can puff out without splitting
  if (!bare) {
    const spots = new Map();
    const where = (i) => `${Math.round(out.pos[i] * 2500)},${Math.round(out.pos[i + 1] * 2500)},${Math.round(out.pos[i + 2] * 2500)}`;
    for (let i = 0; i < out.pos.length; i += 3) { const k = where(i); const v = spots.get(k) ?? [0, 0, 0]; for (let c = 0; c < 3; c++) v[c] += out.nor[i + c]; spots.set(k, v); }
    for (let i = 0; i < out.pos.length; i += 3) { const v = spots.get(where(i)); const l = Math.hypot(...v); if (l > 0.3) for (let c = 0; c < 3; c++) out.nor[i + c] = v[c] / l; }
  }
  for (const [g, list] of groups) { out.runs.push([g, out.idx.length, list.length]); out.idx.push(...list); }
  return out;
}

// ---------- pictures ----------
const lum = (d, i) => (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255;
/** Cloth as shade and mask, so it can take any two colours. Red is shade, green is the second colour. */
function cloth(img, size, second, calm) {
  const { w, h, d } = shrink(img, size);
  if (calm) {
    // Smooth one area, to turn a hoodie front into a plain tee
    const [x0, y0, x1, y1] = [calm[0] * w, calm[1] * h, calm[2] * w, calm[3] * h].map(Math.round);
    const sum = [0, 0, 0];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let c = 0; c < 3; c++) sum[c] += d[(y * w + x) * 4 + c];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const e = Math.min(1, Math.min(x - x0, x1 - x, y - y0, y1 - y) / (w * 0.03));
      for (let c = 0; c < 3; c++) d[(y * w + x) * 4 + c] = d[(y * w + x) * 4 + c] * (1 - e) + (sum[c] / ((x1 - x0) * (y1 - y0))) * e * (1 + 0.03 * Math.sin(x / w * 90 + y / h * 25));
    }
  }
  const all = [[], []];
  const mask = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const [r, g, b, a] = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2], d[i * 4 + 3]];
    mask[i] = second ? second(r / 255, g / 255, b / 255, (i % w) / w, Math.floor(i / w) / h) : 0;
    if (a > 128) all[mask[i] > 0.5 ? 1 : 0].push(second && mask[i] > 0.5 ? r / 255 : lum(d, i * 4));
  }
  const ref = all.map((l) => { l.sort((x, y) => x - y); return Math.max(0.03, l[Math.floor(l.length * 0.72)] ?? 1); });
  const o = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) {
    const s = (mask[i] > 0.5 ? d[i * 4] / 255 / ref[1] : lum(d, i * 4) / ref[0]);
    o[i * 3] = Math.max(0, Math.min(255, (d[i * 4 + 3] < 100 ? 1 : s) * 170));
    o[i * 3 + 1] = mask[i] * 255;
    o[i * 3 + 2] = 128;
  }
  return jpeg(o, w, h, 82);
}
const flat = (img, size, q = 88) => {
  const { w, h, d } = shrink(img, size);
  const o = Buffer.alloc(w * h * 3);
  for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = d[i * 4 + c];
  return jpeg(o, w, h, q);
};
/** Fine lines and irises keep their see-through edges. */
const fine = (img, w0, top, tall, only) => {
  const c = { w: img.w, h: Math.round(img.h * tall), d: img.d.subarray(Math.round(img.h * top) * img.w * 4) };
  const { w, h, d } = shrink(c, w0);
  const o = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const l = Math.min(255, lum(d, i * 4) * 255);
    for (let k = 0; k < 3; k++) o[i * 4 + k] = only ? 255 : l;
    o[i * 4 + 3] = d[i * 4 + 3];
  }
  return png(o, w, h, 4);
};

// ---------- packing ----------
function pack(file, sex, parts, extra) {
  const chunks = [];
  let size = 0;
  const put = (arr) => { const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const at = size; chunks.push(b); size += b.length; const pad = (4 - (size % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); size += pad; } return at; };
  // Neighbouring values are close, so storing the steps between them zips far better
  const steps = (src, k, C) => {
    const n = src.length / k;
    const o = new C(src.length);
    for (let c = 0; c < k; c++) { let was = 0; for (let i = 0; i < n; i++) { o[c * n + i] = src[i * k + c] - was; was = src[i * k + c]; } }
    return o;
  };
  const list = {};
  for (const [name, p] of Object.entries(parts)) {
    const n = p.pos.length / 3;
    const e = { n, t: p.idx.length, runs: p.runs };
    e.p = put(steps(p.pos.map((v) => Math.round(v * 16000)), 3, Int16Array));
    e.o = put(steps(p.nor.map((v) => Math.round(v * 127)), 3, Int8Array));
    e.u = put(steps(p.uv.map((v) => Math.round((v + 1) * 16383)), 2, Uint16Array));
    e.i = put(steps(p.idx, 1, Int16Array));
    if (p.jnt.length) {
      e.j = put(steps(p.jnt, 4, Uint8Array));
      e.w = put(steps(p.wgt.map((v) => Math.round(v * 255)), 4, Uint8Array));
    }
    if (p.shapes) e.shapes = p.shapes.map(([k, d]) => [k, put(steps(d.map((v) => Math.max(-32767, Math.min(32767, Math.round(v * 100000)))), 3, Int16Array))]);
    list[name] = e;
  }
  const head = Buffer.from(JSON.stringify({ ...extra, sex, bones: BONES, parts: list }));
  const len = Buffer.alloc(4);
  const pad = Buffer.alloc((4 - (head.length % 4)) % 4, 32);
  len.writeUInt32LE(head.length + pad.length);
  const all = gzipSync(Buffer.concat([len, head, pad, ...chunks]), { level: 9 });
  writeFileSync(new URL(file, OUT), all);
  console.log(file, `${Math.round(all.length / 1024)} KB`);
}

const SHAPES = [["close", "EYE_Close"], ["wink", "EYE_Close_L"], ["joy", "EYE_Joy"], ["sad", "ALL_Sorrow"], ["a", "MTH_A"], ["o", "MTH_O"], ["i", "MTH_I"], ["smile", "MTH_Fun"], ["grin", "MTH_Joy"], ["up", "BRW_Fun"], ["surprise", "ALL_Surprised"]];
const FACE = { Mouth: "mouth", White: "white", Eyeline: "line", Eyelash: "lash", Brow: "brow", Iris: "iris", Highlight: "shine", Face_00_SKIN: "skin" };
/** Head sizes differ a little, so features and hair are scaled to match. */
const HEADS = { Sendagaya_Shino: 1, Sendagaya_Shibu: 1, HairSample_Female: 1, Victoria_Rubin: 0.985, Vita: 1, Vivi: 1.085, HairSample_Male: 1, Sakurada_Fumiriya: 1.038 };
function face(m, others) {
  const kind = (mat) => Object.entries(FACE).find(([k]) => mat.includes(k))?.[1];
  const h = m.at("head");
  const p = part(m, 0, (mat) => !mat.includes("Extra"), { bare: true, ranges: (q) => kind(q.mat) });
  const q0 = m.j.meshes[0].primitives[0];
  // Which original corner each packed corner came from
  const src = [];
  const seen = new Set();
  const order = [];
  m.j.meshes[0].primitives.forEach((q) => { if (m.j.materials[q.material].name.includes("Extra")) return; for (const i of m.acc(q.indices)) if (!seen.has(i)) { seen.add(i); order.push(i); } });
  src.push(...order);
  const names = q0.extras?.targetNames ?? m.j.meshes[0].extras.targetNames;
  p.shapes = SHAPES.map(([k, want]) => {
    const t = names.findIndex((n) => n.endsWith(want));
    if (t < 0) throw new Error(`${m.name} has no ${want}`);
    const d = m.acc(q0.targets[t].POSITION);
    return [k, src.flatMap((i) => [-d[i * 3], d[i * 3 + 1], -d[i * 3 + 2]])];
  });
  for (let i = 0; i < p.pos.length; i += 3) for (let k = 0; k < 3; k++) p.pos[i + k] -= h[k];
  // Other people's features, as steps away from this face
  others.forEach((o, n) => {
    const g = o.j.meshes[0].primitives[0].attributes;
    const [P, U] = [o.acc(g.POSITION), o.acc(g.TEXCOORD_0)];
    const oh = o.at("head");
    const z = HEADS[o.name];
    const d = [];
    for (let i = 0; i < p.pos.length / 3; i++) {
      const here = [0, 1, 2].map((k) => p.pos[i * 3 + k]);
      let [best, gap] = [0, 1e9];
      for (let c = 0; c < P.length / 3; c++) {
        const e = [(-P[c * 3] - oh[0]) * z, (P[c * 3 + 1] - oh[1]) * z, (-P[c * 3 + 2] - oh[2]) * z];
        const v = Math.hypot(U[c * 2] - p.uv[i * 2], U[c * 2 + 1] - p.uv[i * 2 + 1]) * 4 + Math.hypot(e[0] - here[0], e[1] - here[1], e[2] - here[2]);
        if (v < gap) [best, gap] = [c, v];
      }
      d.push((-P[best * 3] - oh[0]) * z - here[0], (P[best * 3 + 1] - oh[1]) * z - here[1], (-P[best * 3 + 2] - oh[2]) * z - here[2]);
    }
    p.shapes.push([`face${n}`, d]);
  });
  return p;
}
/** Hair, kept as separate locks so that a fringe can go with any back. */
function hair(m, plain, grow = 1) {
  const h = m.at("head");
  const me = m.j.meshes[2];
  const low = me.primitives.map((q) => {
    const mat = m.j.materials[q.material].name;
    const P = m.acc(q.attributes.POSITION);
    let [y, z, x, n, top, near] = [9, 0, 0, 0, -9, 9];
    const I = new Set(m.acc(q.indices));
    for (const i of I) { y = Math.min(y, P[i * 3 + 1] - h[1]); top = Math.max(top, P[i * 3 + 1] - h[1]); near = Math.min(near, Math.abs(P[i * 3] - h[0])); }
    for (const i of I) if (P[i * 3 + 1] - h[1] < y + 0.025) { z += -P[i * 3 + 2] - h[2]; x += -P[i * 3] - h[0]; n++; }
    return { y, top, z: z / n, x: x / n, tail: near > 0.045 && top > 0.165 && top - y > 0.2, bun: m.name === "Vivi" && mat.includes("HAIR_02") && near > 0.055 };
  });
  // Cat ears and robot ears stay behind
  const p = part(m, 2, (mat, qi) => plain.test(mat) && !(m.name === "HairSample_Female" && qi < 6), { bare: true, ranges: ({ qi }) => { const l = low[qi]; return l.tail ? "tails" : l.bun ? "buns" : l.z > 0.045 && l.y > 0.035 && Math.abs(l.x) < 0.075 ? "fringe" : l.z > 0.0 && Math.abs(l.x) > 0.045 && l.y > -0.3 && l.y < 0.09 ? "side" : l.y < -0.12 ? "long" : "cap"; } });
  for (let i = 0; i < p.pos.length; i += 3) for (let k = 0; k < 3; k++) p.pos[i + k] = (p.pos[i + k] - h[k]) * HEADS[m.name] * grow;
  return p;
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const M = {};
  for (const n of Object.keys(FILES)) M[n] = await open(n);
  const { HairSample_Female: hf, Sendagaya_Shibu: shibu, Sendagaya_Shino: shino, Victoria_Rubin: vic, Vita: vita, Vivi: vivi, HairSample_Male: hm, Sakurada_Fumiriya: fumi } = M;
  const joints = (m) => BONES.map((b) => m.at(b).map((v) => Math.round(v * 1e4) / 1e4));
  const save = (n, b) => { writeFileSync(new URL(n, OUT), b); console.log(n, `${Math.round(b.length / 1024)} KB`); };
  // Only the skin that clothes leave uncovered is kept: neck, arms, and legs from above the knee
  const skin = (m) => part(m, 1, (mat) => mat.includes("Body"), {
    drop: ({ c, main }) => !(/Arm|Hand|Thumb|Index|Middle|Ring|Little|neck|head/.test(main) || (c[1] > m.at("neck")[1] - 0.1 && Math.abs(c[0]) < 0.11) || c[1] < m.at("leftLowerLeg")[1] + 0.2),
    ranges: () => "skin",
  });
  const hood = ({ names, c }) => (names.some((n) => /Hood/.test(n)) ? (names.some((n) => /String/.test(n)) ? "string" : "hood") : (Math.abs(c[0]) < 0.12 && c[1] > hm.at("neck")[1] - 0.03) ? "hood" : "cloth");
  const wear = (m, tag, o) => part(m, 1, (mat) => mat.includes(tag), { ranges: () => "cloth", ...o });
  const heads = { hf: hair(hf, /HAIR_01/), shibu: hair(shibu, /HAIR_01/), shino: hair(shino, /HAIR_01/), vic: hair(vic, /HAIR_0[12]/), vivi: hair(vivi, /HAIR_0[12]/), vita: hair(vita, /HAIR_01/, 1.03), crop: hair(shibu, /HAIR_01/, 1.03), hm: hair(hm, /HAIR/), fumi: hair(fumi, /HAIR_01/) };
  const back = (m) => { const p = part(m, 1, (mat) => mat.includes("HairBack"), { bare: true, ranges: () => "scalp" }); const h = m.at("head"); for (let i = 0; i < p.pos.length; i += 3) for (let k = 0; k < 3; k++) p.pos[i + k] = (p.pos[i + k] - h[k]) * HEADS[m.name]; return p; };
  const [toGirl, toBoy] = [fitter(hm, shino, [0.86, 0.88]), fitter(hf, hm, [1.22, 1.16])];
  pack("girl.bin", "girl", {
    face: face(shino, [vivi, vic, vita]), skin: skin(shino), scalp: back(shino),
    shirt: wear(shino, "Tops"), bow: wear(shino, "Accessory"), pleats: wear(shino, "Bottoms", { skirt: shino }), loafers: wear(shino, "Shoes"),
    dress: wear(hf, "Tops", { fit: fitter(hf, shino), skirt: shino }), hoodie: wear(hm, "Tops", { fit: toGirl, ranges: hood, tidy: true }), trousers: wear(hm, "Bottoms", { fit: toGirl }), platforms: wear(hf, "Shoes"),
    shino: heads.shino, twin: heads.hf, vic: heads.vic, vivi: heads.vivi, shibu: heads.shibu,
  }, { joints: joints(shino), lift: hf.at("leftFoot")[1] - shino.at("leftFoot")[1] });
  pack("boy.bin", "boy", {
    face: face(hm, [fumi]), skin: skin(hm), scalp: back(fumi),
    shirt: wear(fumi, "Tops", { fit: fitter(fumi, hm) }), bow: wear(fumi, "Accessory", { fit: fitter(fumi, hm) }), loafers: wear(hm, "Shoes"),
    dress: wear(hf, "Tops", { fit: toBoy, skirt: hm }), hoodie: wear(hm, "Tops", { ranges: hood, tidy: true }), trousers: wear(hm, "Bottoms"),
    hm: heads.hm, fumi: heads.fumi, vita: heads.vita, shibu: heads.crop,
  }, { joints: joints(hm), lift: 0 });

  const pic = (m, mesh, tag) => m.image(m.j.meshes[mesh].primitives.find((q) => m.j.materials[q.material].name.includes(tag)).material);
  save("face-girl.jpg", flat(pic(shino, 0, "Face_00_SKIN"), 1024));
  save("face-boy.jpg", flat(pic(hm, 0, "Face_00_SKIN"), 1024));
  save("mouth.jpg", flat(pic(shino, 0, "Mouth"), 256));
  // The body picture keeps arms, hands and legs only; the rest is painted over with plain skin
  const body = pic(hf, 1, "Body");
  for (let y = 0; y < body.h * 0.7; y++) for (let x = Math.round(body.w * 0.235); x < body.w * 0.765; x++) { const i = (y * body.w + x) * 4; body.d[i] = 250; body.d[i + 1] = 222; body.d[i + 2] = 200; }
  save("skin.jpg", flat(body, 512));
  const blue = (r, g, b) => smooth(0.3, 0.42, Math.max(b - 0.12, r));
  save("shirt.jpg", cloth(pic(shino, 1, "Tops"), 1024, blue));
  save("dress.jpg", cloth(pic(hf, 1, "Tops"), 1024));
  save("frill.jpg", cloth(pic(vic, 1, "Tops"), 1024, (r, g, b) => smooth(0.12, 0.3, r - g)));
  save("hoodie.jpg", cloth(pic(hm, 1, "Tops"), 1024));
  save("tee.jpg", cloth(pic(hm, 1, "Tops"), 512, undefined, [0.29, 0.6, 0.72, 0.9]));
  save("trousers.jpg", cloth(pic(hm, 1, "Bottoms"), 512));
  save("pleats.jpg", cloth(pic(shino, 1, "Bottoms"), 512));
  save("bow.jpg", cloth(pic(shino, 1, "Accessory"), 256));
  save("shoes.jpg", cloth(pic(hf, 1, "Shoes"), 256));
  const strand = shrink(pic(fumi, 2, "HAIR_01"), 256);
  save("hair.jpg", flat(strand, 256, 84));
  const eyes = [shino, vic, vivi];
  eyes.forEach((m, i) => save(`iris${i}.png`, fine(pic(m, 0, "Iris"), 512, 0, 1)));
  [[shino, "line0", "Eyeline"], [vic, "line1", "Eyeline"], [hm, "line2", "Eyeline"], [shino, "brow0", "Brow"], [vic, "brow1", "Brow"], [hm, "brow2", "Brow"], [shino, "lash", "Eyelash"]].forEach(([m, n, tag]) => save(`${n}.png`, fine(pic(m, 0, tag), 512, 0, 1, true)));
  save("shine.png", fine(pic(shino, 0, "Highlight"), 512, 0, 1, true));
}
if (!existsSync(new URL("girl.bin", OUT)) || process.env.CAST_SRC) await main();
