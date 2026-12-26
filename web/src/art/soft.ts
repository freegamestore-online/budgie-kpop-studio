// Draws the 3D cast without a graphics chip. It answers the few WebGL calls that gl.ts, people.ts and
// cast.ts make, and paints the same shaders in plain code. Slower, so it is only used when WebGL is missing.
type Buf = { d: ArrayLike<number> };
type Tex = { mips: { w: number; h: number; d: Uint8Array | Uint8ClampedArray }[] };
type Program = { skin: boolean; u: Record<string, ArrayLike<number>> };
type Attr = { b: Buf; n: boolean } | undefined;
const { min, max, abs, floor, sin, cos, sqrt, exp, atan2, sign, hypot } = Math;
const smooth = (a: number, b: number, v: number) => { const t = max(0, min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const fract = (v: number) => v - floor(v);
const heart = (x0: number, y0: number) => {
  const [x, y] = [abs(x0) * 0.95, y0 * 0.95 + 0.52];
  if (y + x > 1) return hypot(x - 0.25, y - 0.75) - 0.3536;
  const k = 0.5 * max(x + y, 0);
  return sqrt(min(x * x + (y - 1) ** 2, (x - k) ** 2 + (y - k) ** 2)) * sign(x - y);
};
const star = (x: number, y: number) => {
  const a = atan2(x, y) + 0.6283;
  const b = abs(a - 1.2566 * floor(a / 1.2566) - 0.6283);
  const r = hypot(x, y);
  return (r * cos(b) - 0.5) * 0.3296 + r * sin(b) * 0.9441;
};
const h2 = (x: number, y: number) => fract(sin(x * 41.3 + y * 289.1) * 43758.5);
const KEY = [-0.4039, 0.5963, 0.6925] as const;
const NONE = [0, 0, 0, 0];

export class Soft {
  readonly soft = true;
  private bound: Record<number, Buf> = {};
  private tex: Tex | undefined;
  private at: Attr[] = [];
  private prog!: Program;
  private flags = new Set<number>();
  private mask = true;
  w = 1;
  h = 1;
  private rgb = new Float32Array(4);
  private z = new Float32Array(1);
  // The names below are WebGL's own; the numbers only have to differ from each other
  ARRAY_BUFFER = 1; ELEMENT_ARRAY_BUFFER = 2; STATIC_DRAW = 3; DYNAMIC_DRAW = 4; VERTEX_SHADER = 5; FRAGMENT_SHADER = 6; COMPILE_STATUS = 7; LINK_STATUS = 8; TEXTURE_2D = 9; RGBA = 10; UNSIGNED_BYTE = 11; BYTE = 12; FLOAT = 13;
  UNSIGNED_SHORT = 14; TRIANGLES = 15; DEPTH_TEST = 16; BLEND = 17; CULL_FACE = 18; SCISSOR_TEST = 19; LEQUAL = 20; ONE = 21; ONE_MINUS_SRC_ALPHA = 22; FRONT = 23; COLOR_BUFFER_BIT = 24; DEPTH_BUFFER_BIT = 32; TEXTURE_MIN_FILTER = 25; LINEAR_MIPMAP_LINEAR = 26;
  createProgram = (): Program => ({ skin: false, u: {} });
  createShader = () => ({ s: "" });
  shaderSource = (s: { s: string }, src: string) => { s.s = src; };
  compileShader() {}
  getShaderParameter = () => true;
  getShaderInfoLog = () => "";
  attachShader = (p: Program, s: { s: string }) => { if (s.s.startsWith("#define SKIN")) p.skin = true; };
  bindAttribLocation() {}
  linkProgram() {}
  getProgramParameter = () => true;
  getProgramInfoLog = () => "";
  useProgram = (p: Program) => { this.prog = p; };
  getUniformLocation = (p: Program, n: string) => ({ p, n: n.split("[")[0]! });
  uniform1f = (l: { p: Program; n: string }, ...v: number[]) => { l.p.u[l.n] = v; };
  uniform2f = this.uniform1f;
  uniform3f = this.uniform1f;
  uniform4f = this.uniform1f;
  uniform4fv = (l: { p: Program; n: string }, v: Float32Array) => { l.p.u[l.n] = v.slice(); };
  createBuffer = (): Buf => ({ d: [] });
  bindBuffer = (k: number, b: Buf) => { this.bound[k] = b; };
  bufferData = (k: number, d: ArrayLike<number>) => { this.bound[k]!.d = d; };
  createTexture = (): Tex => ({ mips: [] });
  bindTexture = (_: number, t: Tex) => { this.tex = t; };
  texParameteri() {}
  depthFunc() {}
  blendFunc() {}
  cullFace() {}
  scissor() {}
  clearColor() {}
  enable = (f: number) => { this.flags.add(f); };
  disable = (f: number) => { this.flags.delete(f); };
  depthMask = (v: boolean) => { this.mask = v; };
  disableVertexAttribArray = (i: number) => { this.at[i] = undefined; };
  enableVertexAttribArray() {}
  vertexAttribPointer = (i: number, _k: number, _t: number, n: boolean) => { this.at[i] = { b: this.bound[1]!, n }; };
  viewport = (_x: number, _y: number, w: number, h: number) => {
    [this.w, this.h] = [w, h];
    if (this.z.length < w * h) {
      this.z = new Float32Array(w * h);
      this.rgb = new Float32Array(w * h * 4);
    }
  };
  clear = () => {
    this.z.fill(1, 0, this.w * this.h);
    this.rgb.fill(0, 0, this.w * this.h * 4);
  };
  texImage2D = (...a: unknown[]) => {
    const img = a.at(-1) as TexImageSource | Uint8Array;
    if (img instanceof Uint8Array) {
      this.tex!.mips = [{ w: a[3] as number, h: a[4] as number, d: img }];
      return;
    }
    const { width: w, height: h } = img as ImageBitmap;
    const c = document.createElement("canvas");
    [c.width, c.height] = [w, h];
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.drawImage(img as ImageBitmap, 0, 0);
    this.tex!.mips = [{ w, h, d: x.getImageData(0, 0, w, h).data }];
  };
  generateMipmap = () => {
    const m = this.tex!.mips;
    while (m.at(-1)!.w > 1 && m.at(-1)!.h > 1) {
      const a = m.at(-1)!;
      const [w, h] = [a.w >> 1, a.h >> 1];
      const d = new Uint8Array(w * h * 4);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 4; k++) {
        const p = (y * 2 * a.w + x * 2) * 4 + k;
        d[(y * w + x) * 4 + k] = (a.d[p]! + a.d[p + 4]! + a.d[p + a.w * 4]! + a.d[p + a.w * 4 + 4]!) >> 2;
      }
      m.push({ w, h, d });
    }
  };
  /** Copy the finished picture out. */
  show(c: HTMLCanvasElement) {
    const x = c.getContext("2d")!;
    const { w, h, rgb } = this;
    const img = x.createImageData(w, h);
    for (let i = 0; i < w * h * 4; i += 4) {
      const a = rgb[i + 3]!;
      if (!a) continue;
      for (let k = 0; k < 3; k++) img.data[i + k] = (rgb[i + k]! / a) * 255;
      img.data[i + 3] = a * 255;
    }
    x.putImageData(img, 0, 0);
  }

  drawElements = (_: number, count: number, _t: number, bytes: number) => {
    const { w, h, z, rgb, flags, mask } = this;
    const { u, skin } = this.prog;
    // The dark outline is left out here, to save time
    if (flags.has(this.CULL_FACE)) return;
    const idx = this.bound[2]!.d;
    const from = bytes / 2;
    const [ap, an, au, aj, aw] = this.at.map((a) => a?.b.d) as [ArrayLike<number>, ArrayLike<number>, ArrayLike<number>, ArrayLike<number>, ArrayLike<number>];
    const g = (n: string) => u[n] ?? NONE;
    const [V, D, B, bulk, len, S, G] = [g("V"), g("D"), g("B"), g("bulk"), g("len"), g("S"), g("G")];
    const fat = g("fat")[0]!;
    // Every corner once: place on screen, depth, resting place, direction, picture place
    const F = 11;
    const out = new Float32Array((ap.length / 3) * F);
    const seen = new Uint8Array(ap.length / 3);
    const corner = (i: number) => {
      if (seen[i]) return;
      seen[i] = 1;
      let [qx, qy, qz] = [ap[i * 3]!, ap[i * 3 + 1]!, ap[i * 3 + 2]!];
      let [mx, my, mz] = [an[i * 3]!, an[i * 3 + 1]!, an[i * 3 + 2]!];
      const ml = hypot(mx, my, mz) || 1;
      mx /= ml; my /= ml; mz /= ml;
      let [Wx, Wy, Wz, Nx, Ny, Nz] = [0, 0, 0, 0, 0, 0];
      const o = i * F;
      const row = (r: number, x: number, y: number, c: number) => B[r * 4]! * x + B[r * 4 + 1]! * y + B[r * 4 + 2]! * c;
      if (skin) {
        if (qy < len[0]!) qy = len[0]! - (len[0]! - qy) * len[1]!;
        out[o + 3] = qx; out[o + 4] = qy; out[o + 5] = qz;
        const f = fat + bulk[0]! * smooth(bulk[1]!, bulk[1]! - 0.28, qy);
        qx += mx * f; qy += my * f; qz += mz * f;
        for (let k = 0; k < 4; k++) {
          const f2 = aw[i * 4 + k]! / 255;
          if (!f2) continue;
          const b = aj[i * 4 + k]! * 3;
          Wx += f2 * (row(b, qx, qy, qz) + B[b * 4 + 3]!); Wy += f2 * (row(b + 1, qx, qy, qz) + B[b * 4 + 7]!); Wz += f2 * (row(b + 2, qx, qy, qz) + B[b * 4 + 11]!);
          Nx += f2 * row(b, mx, my, mz); Ny += f2 * row(b + 1, mx, my, mz); Nz += f2 * row(b + 2, mx, my, mz);
        }
      } else {
        const l = max(0, G[2]! - qy);
        if (l > 0) qy = G[2]! - l * G[3]!;
        const wave = G[0]! * smooth(0, 0.12, l);
        const zz = qz;
        qz += cos(l * G[1]! + qx * 9) * wave;
        qx += sin(l * G[1]! + zz * 9) * wave;
        out[o + 3] = qx; out[o + 4] = qy; out[o + 5] = qz;
        qx += mx * fat; qy += my * fat; qz += mz * fat;
        const f = smooth(-0.02, -0.24, qy) * S[3]!;
        const s = smooth(0.02, -0.45, qy);
        const p = (r: number) => (row(r, qx, qy, qz) + B[r * 4 + 3]!) * (1 - f) + (f ? (row(r + 3, qx, qy, qz) + B[r * 4 + 15]!) * f : 0) + S[r]! * s;
        Wx = p(0); Wy = p(1); Wz = p(2);
        Nx = row(0, mx, my, mz); Ny = row(1, mx, my, mz); Nz = row(2, mx, my, mz);
      }
      const k = 1 / (1 - Wz * V[3]!);
      out[o] = ((D[0]! + Wx * k * V[0]!) * 0.5 + 0.5) * w;
      out[o + 1] = (0.5 - (D[1]! + ((Wy - V[2]!) * k + V[2]!) * V[1]!) * 0.5) * h;
      out[o + 2] = D[2]! - Wz * D[3]!;
      out[o + 6] = Nx; out[o + 7] = Ny; out[o + 8] = Nz;
      out[o + 9] = au[i * 2]!; out[o + 10] = au[i * 2 + 1]!;
    };
    const mips = this.tex!.mips;
    const paint = this.shader(u);
    const v = new Float64Array(8);
    const c = [0, 0, 0, 1];
    const blend = flags.has(this.BLEND);
    for (let t = from; t < from + count; t += 3) {
      const [a, b, e] = [idx[t]! & 65535, idx[t + 1]! & 65535, idx[t + 2]! & 65535];
      corner(a); corner(b); corner(e);
      const [A, Bb, C] = [a * F, b * F, e * F];
      const [x0, y0, x1, y1, x2, y2] = [out[A]!, out[A + 1]!, out[Bb]!, out[Bb + 1]!, out[C]!, out[C + 1]!];
      const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (!area) continue;
      const [l, r, top, bot] = [max(0, floor(min(x0, x1, x2))), min(w - 1, floor(max(x0, x1, x2))), max(0, floor(min(y0, y1, y2))), min(h - 1, floor(max(y0, y1, y2)))];
      if (l > r || top > bot) continue;
      const front = area < 0;
      const texels = abs((out[Bb + 9]! - out[A + 9]!) * (out[C + 10]! - out[A + 10]!) - (out[C + 9]! - out[A + 9]!) * (out[Bb + 10]! - out[A + 10]!)) * mips[0]!.w * mips[0]!.h;
      const m = mips[max(0, min(mips.length - 1, Math.round(Math.log2(texels / abs(area) + 1e-9) / 2)))]!;
      for (let y = top; y <= bot; y++) for (let x = l; x <= r; x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        const k1 = ((px - x0) * (y2 - y0) - (x2 - x0) * (py - y0)) / area;
        const k2 = ((x1 - x0) * (py - y0) - (px - x0) * (y1 - y0)) / area;
        const k0 = 1 - k1 - k2;
        if (k0 < 0 || k1 < 0 || k2 < 0) continue;
        const i = y * w + x;
        const d = out[A + 2]! * k0 + out[Bb + 2]! * k1 + out[C + 2]! * k2;
        if (d > z[i]!) continue;
        for (let q = 0; q < 8; q++) v[q] = out[A + 3 + q]! * k0 + out[Bb + 3 + q]! * k1 + out[C + 3 + q]! * k2;
        if (!paint(v, m, front, c)) continue;
        if (mask) z[i] = d;
        const al = c[3]!;
        const j = i * 4;
        if (blend) {
          for (let q = 0; q < 3; q++) rgb[j + q] = max(0, min(1, c[q]!)) * al + rgb[j + q]! * (1 - al);
          rgb[j + 3] = al + rgb[j + 3]! * (1 - al);
        } else {
          for (let q = 0; q < 3; q++) rgb[j + q] = max(0, min(1, c[q]!)) * al;
          rgb[j + 3] = al;
        }
      }
    }
  };

  /** The painting rules of gl.ts, one dot at a time. It answers false where nothing should be painted. */
  private shader(u: Program["u"]) {
    const g = (n: string) => u[n] ?? NONE;
    const K = g("K")[0]!;
    const [C1, C2, C3, X, Y, P, L, O] = [g("C1"), g("C2"), g("C3"), g("X"), g("Y"), g("P"), g("L"), g("O")];
    const alpha = g("A")[0]!;
    const tx = [0, 0, 0, 0];
    const b = [0, 0, 0];
    const mix = (c: number[], to: ArrayLike<number>, f: number) => { if (f > 0) for (let k = 0; k < 3; k++) c[k] = c[k]! + (to[k]! - c[k]!) * f; };
    const tint = (c: number[], r: number, gg: number, bb: number) => { c[0]! *= r; c[1]! *= gg; c[2]! *= bb; };
    return (v: Float64Array, m: Tex["mips"][number], front: boolean, c: number[]) => {
      const [Rx, Ry, Rz] = [v[0]!, v[1]!, v[2]!];
      const ax = abs(Rx);
      if (K >= 1 && K < 3) {
        if (ax > X[0]! || Ry < X[1]! || Ry > X[2]! + (X[2]! > 1.05 && ax >= 0.125 ? 0.3 : 0)) return false;
        if (X[3]! > 0 && Rz > 0 && ax < X[3]! * (0.35 + 0.65 * smooth(X[2]! - 0.02, X[2]! - 0.25, Ry)) + Y[3]! * max(0, 0.95 - Ry)) return false;
        if (O[3]! > 0.5) {
          if (ax > 0.13 && Ry < O[2]! + 0.07 && Ry > O[1]!) return false;
          if (Ry < O[2]! && Ry > O[1]! && !(Rz > 0 && ax < O[0]! * (0.35 + 0.65 * smooth(O[2]! - 0.02, O[2]! - 0.25, Ry)) + 0.018)) return false;
        }
      }
      // The picture, softened between its dots
      const [fx, fy] = [fract(v[6]!) * m.w - 0.5, fract(v[7]!) * m.h - 0.5];
      const [ix, iy] = [floor(fx), floor(fy)];
      const [sx, sy] = [fx - ix, fy - iy];
      const [xa, xb, ya, yb] = [(ix + m.w) % m.w, (ix + 1) % m.w, ((iy + m.h) % m.h) * m.w, ((iy + 1) % m.h) * m.w];
      for (let k = 0; k < 4; k++) tx[k] = ((m.d[(ya + xa) * 4 + k]! * (1 - sx) + m.d[(ya + xb) * 4 + k]! * sx) * (1 - sy) + (m.d[(yb + xa) * 4 + k]! * (1 - sx) + m.d[(yb + xb) * 4 + k]! * sx) * sy) / 255;
      const [tr, tg, , ta] = tx as [number, number, number, number];
      const nl = (hypot(v[3]!, v[4]!, v[5]!) || 1) * (!front && K < 3 ? -1 : 1);
      const [Mx, My, Mz] = [v[3]! / nl, v[4]! / nl, v[5]! / nl];
      const d = (Mx * KEY[0] + My * KEY[1] + Mz * KEY[2]) * 0.5 + 0.5;
      const rim = (1 - max(0, min(1, Mz))) ** 3;
      c[3] = 1;
      if (K < 1) {
        if (Ry < X[1]! || ax > X[0]! || (ax < Y[0]! && Ry > 0.9 && (Ry < X[3]! || ax > 0.15)) || (Ry > X[2]! && Ry < 0.8)) return false;
        c[0] = (tr / 0.965) * C1[0]!; c[1] = (tg / 0.835) * C1[1]!; c[2] = (tx[2]! / 0.745) * C1[2]!;
        if (Ry < Y[1]!) {
          const f = (0.93 + 0.07 * sin(Rx * 900)) * (Ry > Y[1]! - 0.012 ? 0.9 : 1);
          for (let k = 0; k < 3; k++) c[k] = C2[k]! * f;
        }
        const f = smooth(0.3, 0.62, d);
        tint(c, 0.86 + 0.14 * f, 0.68 + 0.32 * f, 0.68 + 0.32 * f);
        for (let k = 0; k < 3; k++) c[k]! += rim * 0.1;
      } else if (K < 3) {
        const s = tr * 1.5;
        for (let k = 0; k < 3; k++) b[k] = C1[k]!;
        mix(b, C2, tg * Y[2]!);
        if (P[0]! > 0.5) {
          const arm = ax > 0.17 && Ry > 0.95;
          const [qx, qy] = [arm ? Ry * 1.6 + 3 : Rx, arm ? ax : Ry];
          const cell = (n: number) => { const e = qx * n; return [fract(e) - 0.5, fract(qy * n + 0.5 * floor(e - 2 * floor(e / 2))) - 0.5] as const; };
          let o = 0;
          if (P[0]! < 1.5) o = fract(qy * 17) >= 0.5 ? 1 : 0;
          else if (P[0]! < 2.5) o = (fract(qx * 14) >= 0.55 ? 0.45 : 0) + (fract(qy * 14) >= 0.55 ? 0.45 : 0);
          else if (P[0]! < 3.5) { const [e, f] = cell(20); o = 1 - smooth(0.2, 0.26, hypot(e, f)); }
          else if (P[0]! < 4.5) { const [e, f] = cell(13); o = 1 - smooth(-0.02, 0.03, star(e * 1.25, f * 1.25)); }
          else if (P[0]! < 5.5) { const [e, f] = cell(13); o = 1 - smooth(0, 0.05, heart(e * 1.7, f * 1.7)); }
          else if (P[0]! < 6.5) { const [e, f] = [floor(qx * 150), floor(qy * 150)]; o = h2(e, f) >= 0.8 ? 0.6 + 0.4 * sin(h2(e + 3, f + 3) * 40 + L[3]! * 3) : 0; }
          else if (P[0]! < 7.5) o = smooth(1.25, 0.9, Ry);
          else o = smooth(0.45, 0.6, sin(qx * 30 + sin(qy * 21) * 2) * 0.5 + 0.5);
          mix(b, C3, o * (1 - tg * Y[2]!));
        }
        if (P[1]! > 0.5 && Rz > 0) {
          const [ex, ey] = [Rx * 9.5, (Ry - P[2]!) * 9.5];
          let f = 0;
          if (P[1]! < 1.5) f = 1 - smooth(0, 0.05, star(ex, ey));
          else if (P[1]! < 2.5) f = 1 - smooth(0, 0.04, heart(ex, ey));
          else if (P[1]! < 3.5) f = abs(fract(Ry * 16) - 0.5) <= 0.2 && ax <= 0.085 && Ry >= P[2]! - 0.13 && Ry <= P[2]! + 0.06 ? 1 : 0;
          else if (P[1]! < 4.5) f = abs(ex) < 0.32 && abs(ey) <= 0.62 && !(abs(ex) <= 0.16 && abs(abs(ey) - 0.27) <= 0.17) ? 1 : 0;
          mix(b, C3, f);
        }
        if (P[3]! > 0 && ax >= P[3]! && Ry <= 0.86) mix(b, C3, 1);
        if (Y[0]! > 0 && ax >= Y[0]! && Ry >= 1.02) mix(b, C2, 1);
        const edge = min(X[0]! - ax, Ry - X[1]!);
        const e = 0.86 + 0.14 * smooth(0, 0.014, edge);
        tint(b, e, e, e);
        if (Y[1]! > 0 && edge <= Y[1]!) mix(b, C2, 1);
        if (L[0]! > 0.5 && Ry <= L[1]!) b.fill(0.97);
        const f = smooth(0.28, 0.66, d * (0.65 + 0.47 * max(0, min(1.2, s))));
        const s2 = (0.8 + 0.24 * smooth(0.35, 1.05, s)) * (front ? 1 : 0.62);
        const hl = L[2]! ? max(0, (Mx * KEY[0] + My * KEY[1] + Mz * (KEY[2] + 1)) / 1.8398) ** 40 * L[2]! : 0;
        for (let k = 0; k < 3; k++) {
          const sh = b[k]! * [0.6, 0.55, 0.72][k]! * 0.7 + (b[k]! * 0.8 + 0.02) * 0.3;
          c[k] = (sh + (b[k]! - sh) * f) * s2 + rim * 0.13 * (b[k]! * 0.5 + 0.5) + hl;
        }
      } else if (K < 4) {
        for (let k = 0; k < 3; k++) b[k] = C1[k]!;
        if (Y[1]! > 0) mix(b, C2, smooth(Y[0]!, Y[0]! - Y[1]!, Ry));
        // Light runs across the strands
        const gx = Mx * My, gy = My * My - 1, gz = Mz * My;
        const gl = hypot(gx, gy, gz) + 1e-4;
        const th = (gx * KEY[0] + gy * (KEY[1] + 0.25) + gz * (KEY[2] + 1)) / gl / 1.9266;
        const sp = max(0, 1 - th * th) ** 70 * (0.1 + 0.5 * tr * tr) * smooth(-0.35, 0.12, Ry);
        const lu = b[0]! * 0.3 + b[1]! * 0.59 + b[2]! * 0.11;
        const e = 0.55 + 0.55 * smooth(0.15, 0.95, tr);
        const f = smooth(0.22, 0.62, d);
        for (let k = 0; k < 3; k++) {
          const dim = [0.6, 0.55, 0.66][k]!;
          const w = [0.42, 0.38, 0.46][k]!;
          c[k] = b[k]! * e * (dim + (1 - dim) * f) + sp * (w + (0.5 - w) * lu) + rim * 0.12 * (b[k]! + 0.12);
        }
      } else if (K < 5) {
        c[0] = (tr / 0.975) * C1[0]!; c[1] = (tg / 0.86) * C1[1]!; c[2] = (tx[2]! / 0.78) * C1[2]!;
        if (X[0]! < 0) { const v = tr / 0.975; mix(c, [v * C1[0]!, v * C1[1]!, v * C1[2]!], -X[0]!); }
        const [mx, my, mz] = [Mx * 0.38, My * 0.38, Mz * 0.38 + 0.62];
        const f = smooth(0.36, 0.64, ((mx * KEY[0] + my * KEY[1] + mz * KEY[2]) / hypot(mx, my, mz)) * 0.5 + 0.5);
        tint(c, 0.88 + 0.12 * f, 0.71 + 0.29 * f, 0.7 + 0.3 * f);
        if (Rz > 0) {
          const spot = (x: number, y: number, p: number, q: number) => exp(-(((ax - x) * p) ** 2) - ((Ry - y) * q) ** 2);
          const bl = spot(0.055, 0.032, 30, 46) * max(0, X[0]!);
          tint(c, 1, 1 - 0.45 * bl, 1 - 0.44 * bl);
          if (Rz > 0.04) { const q = 0.8 + 0.3 * tg; mix(c, [C2[0]! * q, C2[1]! * q, C2[2]! * q], spot(0, X[1]!, 70, 210) * X[2]!); }
          mix(c, C3, spot(0.041, 0.073, 36, 85) * X[3]!);
          if (Y[3]! > 0.5 && Rz > 0.02) {
            const [kx, ky] = Y[3]! < 1.5 ? [0.04, 0.034] : Y[3]! < 2.5 ? [-0.026, 0.01] : [0.047, 0.042];
            mix(c, [0.3, 0.18, 0.16], 1 - smooth(0.0011, 0.0018, hypot(Rx - kx!, Ry - ky!)));
          }
          if (L[1]! > 0.5) {
            const [kx, ky] = [ax - 0.05, Ry - 0.038];
            mix(c, [1, 0.96, 0.99], 1 - smooth(0, 0.08, L[1]! < 1.5 ? star(kx * 150, ky * 150) : L[1]! < 2.5 ? hypot(kx * 150, ky * 90) - 0.35 : heart(kx * 130, ky * 130)));
          }
        }
        const s1 = smooth(0.13, 0.1, Ry);
        tint(c, 0.93 + 0.07 * s1, 0.86 + 0.14 * s1, 0.86 + 0.14 * s1);
        const s2 = smooth(-0.045, -0.012, Ry + L[2]! + max(0, 0.05 - Rz) * 0.4 - 0.01);
        tint(c, 0.84 + 0.16 * s2, 0.68 + 0.32 * s2, 0.67 + 0.33 * s2);
        for (let k = 0; k < 3; k++) c[k]! += rim * 0.06;
      } else if (K < 6) {
        c[3] = ta * alpha;
        if (c[3] < 0.02) return false;
        const f = 1 + (tr * 0.5 - 0.4) * X[0]!;
        for (let k = 0; k < 3; k++) c[k] = C1[k]! * f;
      } else if (K < 7) {
        if (ta < 0.4) return false;
        const lo = smooth(0.078, 0.044, Ry);
        const f = 0.28 + 0.97 * smooth(0.12, 0.95, tr * 0.8 + lo * 0.35) + lo * 0.12;
        for (let k = 0; k < 3; k++) c[k] = C1[k]! * f;
        mix(c, [0.05, 0.03, 0.05], smooth(0.2, 0.02, tr) * 0.7);
      } else {
        for (let k = 0; k < 3; k++) c[k] = tx[k]!;
        if (K > 7.5) { const f = smooth(0.08, 0.06, Ry); c[0] = 0.8 + 0.185 * f; c[1] = 0.74 + 0.235 * f; c[2] = 0.8 + 0.18 * f; }
      }
      return true;
    };
  }
}
