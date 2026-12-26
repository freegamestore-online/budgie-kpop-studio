// The 3D cast: loads the parts made by scripts/make-cast.mjs and draws posed, dressed people.
import { rgb } from "./kit.ts";

export type V3 = [number, number, number];
type Run = [string, number, number];
type Entry = { n: number; t: number; runs: Run[]; p: number; o: number; u: number; i: number; j?: number; w?: number; shapes?: [string, number][] };
type Head = { sex: "girl" | "boy"; bones: string[]; joints: V3[]; lift: number; parts: Record<string, Entry> };
type Mesh = { pos: WebGLBuffer; nor: WebGLBuffer; uv: WebGLBuffer; jnt?: WebGLBuffer; wgt?: WebGLBuffer; idx: WebGLBuffer; runs: Map<string, [number, number]>; base?: Float32Array; brow?: Set<number>; shapes?: Map<string, Float32Array>; now?: string };
export type Body = Head & { mesh: Map<string, Mesh> };

const VERT = `
attribute vec3 p; attribute vec3 n; attribute vec2 u;
uniform vec4 V; uniform vec4 D; uniform float fat; uniform vec2 bulk; uniform vec2 len; uniform float ink;
varying vec3 R; varying vec3 N; varying vec2 U; varying vec3 W;
#ifdef SKIN
attribute vec4 j; attribute vec4 w; uniform vec4 B[162];
vec3 at(vec3 v,float o){vec4 q=vec4(v,o);vec3 r=vec3(0.);
 for(int k=0;k<4;k++){float f=k==0?w.x:k==1?w.y:k==2?w.z:w.w;int i=int((k==0?j.x:k==1?j.y:k==2?j.z:j.w)+.5)*3;r+=f*vec3(dot(B[i],q),dot(B[i+1],q),dot(B[i+2],q));}return r;}
#else
uniform vec4 B[6]; uniform vec4 S; uniform vec4 G;
#endif
void main(){
 vec3 q=p; vec3 m=normalize(n);
#ifdef SKIN
 q.y=len.x-(len.x-q.y)*(q.y<len.x?len.y:1.);
 R=q; q+=m*(fat+bulk.x*smoothstep(bulk.y,bulk.y-.28,q.y)+ink); W=at(q,1.); N=at(m,0.);
#else
 // S sways the ends of long hair, G is wave size, tightness, where long hair starts, and length
 float l=max(0.,G.z-q.y); q.y=G.z-q.y>0.?G.z-l*G.w:q.y;
 q.xz+=vec2(sin(l*G.y+q.z*9.),cos(l*G.y+q.x*9.))*G.x*smoothstep(0.,.12,l);
 R=q; q+=m*(fat+ink); vec4 v=vec4(q,1.);
 vec3 a=vec3(dot(B[0],v),dot(B[1],v),dot(B[2],v)); vec3 b=vec3(dot(B[3],v),dot(B[4],v),dot(B[5],v));
 float f=smoothstep(-.02,-.24,q.y)*S.w; W=mix(a,b,f)+S.xyz*smoothstep(.02,-.45,q.y);
 N=vec3(dot(B[0].xyz,m),dot(B[1].xyz,m),dot(B[2].xyz,m));
#endif
 U=u; float k=1./(1.-W.z*V.w);
 vec2 s=vec2(W.x*k,(W.y-V.z)*k+V.z)*V.xy;
 gl_Position=vec4(D.xy+s,D.z-W.z*D.w,1.);
}`;
const FRAG = `
precision highp float;
varying vec3 R; varying vec3 N; varying vec2 U; varying vec3 W;
uniform sampler2D T; uniform float K; uniform vec3 C1; uniform vec3 C2; uniform vec3 C3; uniform vec4 X; uniform vec4 Y; uniform vec4 P; uniform vec4 L; uniform float A; uniform float ink; uniform vec4 O;
float heart(vec2 q){vec2 p=vec2(abs(q.x),q.y)*.95+vec2(0.,.52);if(p.y+p.x>1.)return length(p-vec2(.25,.75))-.3536;vec2 a=p-vec2(0.,1.),b=p-.5*max(p.x+p.y,0.);return sqrt(min(dot(a,a),dot(b,b)))*sign(p.x-p.y);}
float star(vec2 q){float a=atan(q.x,q.y),r=length(q);float b=abs(mod(a+.6283,1.2566)-.6283);vec2 k=r*vec2(cos(b),sin(b))-vec2(.5,0.);return dot(k,normalize(vec2(.118,.338)));}
float h2(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
void main(){
 float ax=abs(R.x);
 // X: sleeve end, hem, top edge, front opening. Y: hair and hem tones, second sleeve colour
 if(K>=1.&&K<3.){ if(ax>X.x||R.y<X.y||R.y>X.z+(X.z>1.05?.3*step(X.z>1.36?.142:.124,ax):0.)) discard; if(X.w>0.&&R.z>0.&&ax<X.w*(.35+.65*smoothstep(X.z-.02,X.z-.25,R.y))+Y.w*max(0.,.95-R.y)) discard;
  // O: a jacket is worn on top, so only what shows through its front is drawn
  if(O.w>0.5&&ax>.13&&R.y<O.z+.07&&R.y>O.y) discard;
  if(O.w>0.5&&R.y<O.z&&R.y>O.y&&!(R.z>0.&&ax<O.x*(.35+.65*smoothstep(O.z-.02,O.z-.25,R.y))+.018)) discard; }
 vec4 t=texture2D(T,U); vec3 M=normalize(N); if(!gl_FrontFacing&&K<3.) M=-M;
 vec3 key=normalize(vec3(-.42,.62,.72)); float d=dot(M,key)*.5+.5; float rim=pow(1.-clamp(M.z,0.,1.),3.);
 vec3 c; float a=1.;
 if(K<1.){ // skin, with socks and boots by height
  c=t.rgb/vec3(.965,.835,.745)*C1; if(R.y<X.y||ax>X.x) discard; if(ax<Y.x&&R.y>.9&&(R.y<X.w||ax>.15)) discard;
  if(R.y>X.z&&R.y<.8) discard;
  if(R.y<Y.y){ c=C2*(.93+.07*sin(R.x*900.)); if(R.y>Y.y-.012) c*=.9; }
  c=mix(c*vec3(.86,.68,.68),c,smoothstep(.3,.62,d))+rim*.1;
 } else if(K<3.){ // cloth and shoes
  float s=t.r*1.5; vec3 b=mix(C1,C2,t.g*Y.z);
  vec2 q=vec2(ax>.17&&R.y>.95?R.y*1.6+3.:R.x,ax>.17&&R.y>.95?ax:R.y); float o=0.; vec2 g;
  if(P.x>0.5){
   if(P.x<1.5) o=step(.5,fract(q.y*17.));
   else if(P.x<2.5){o=.45*step(.55,fract(q.x*14.))+.45*step(.55,fract(q.y*14.));}
   else if(P.x<3.5){g=fract(q*20.+vec2(0.,.5*floor(mod(q.x*20.,2.))))-.5;o=1.-smoothstep(.2,.26,length(g));}
   else if(P.x<4.5){g=fract(q*13.+vec2(0.,.5*floor(mod(q.x*13.,2.))))-.5;o=1.-smoothstep(-.02,.03,star(g*1.25));}
   else if(P.x<5.5){g=fract(q*13.+vec2(0.,.5*floor(mod(q.x*13.,2.))))-.5;o=1.-smoothstep(0.,.05,heart(g*1.7));}
   else if(P.x<6.5){g=floor(q*150.);o=step(.8,h2(g))*(.6+.4*sin(h2(g+3.)*40.+L.w*3.));}
   else if(P.x<7.5) o=smoothstep(1.25,.9,R.y);
   else o=smoothstep(.45,.6,sin(q.x*30.+sin(q.y*21.)*2.)*.5+.5);
   b=mix(b,C3,o*(1.-t.g*Y.z));
  }
  if(P.y>0.5){ // a badge on the chest
   vec2 e=(R.xy-vec2(0.,P.z))*vec2(9.5,9.5); float z=P.y<1.5?1.-smoothstep(0.,.05,star(e)):P.y<2.5?1.-smoothstep(0.,.04,heart(e)):0.;
   if(P.y>2.5&&P.y<3.5) z=step(abs(fract(R.y*16.)-.5),.2)*step(ax,.085)*step(P.z-.13,R.y)*step(R.y,P.z+.06);
   if(P.y>3.5&&P.y<4.5) z=step(.5,1.-smoothstep(.3,.34,abs(e.x)))*step(abs(e.y),.62)*(1.-step(abs(e.x),.16)*step(abs(abs(e.y)-.27),.17));
   if(R.z>0.) b=mix(b,C3,z);
  }
  if(P.w>0.) b=mix(b,C3,step(P.w,ax)*step(R.y,.86)); // stripe down the leg
  if(Y.x>0.) b=mix(b,C2,step(Y.x,ax)*step(1.02,R.y)); // sleeves in another colour
  float e=min(min(X.x-ax,R.y-X.y),1.); b*=mix(.86,1.,smoothstep(.0,.014,e));
  if(Y.y>0.) b=mix(b,C2,step(min(R.y-X.y,X.x-ax),Y.y));
  if(L.x>0.5){float f=step(R.y,L.y); b=mix(b,vec3(.97),f);} // soles
  vec3 sh=mix(b*vec3(.6,.55,.72),b*.8+.02,.3); c=mix(sh,b,smoothstep(.28,.66,d*mix(.65,1.12,clamp(s,0.,1.2))));
  c*=mix(.8,1.04,smoothstep(.35,1.05,s));
  if(!gl_FrontFacing) c*=.62;
  c+=rim*.13*(b*.5+.5); vec3 H=normalize(key+vec3(0.,0.,1.)); c+=pow(max(0.,dot(M,H)),40.)*L.z;
 } else if(K<4.){ // hair
  float s=t.r; vec3 b=mix(C1,C2,Y.y>0.?smoothstep(Y.x,Y.x-Y.y,R.y):0.);
  vec3 f=normalize(vec3(M.x,M.y,M.z)); vec3 g=normalize(vec3(0.,-1.,0.)-f*dot(vec3(0.,-1.,0.),f)+1e-4); vec3 H=normalize(key+vec3(0.,.25,1.));
  float th=dot(g,H); float sp=pow(max(0.,1.-th*th),70.);
  c=b*mix(.55,1.1,smoothstep(.15,.95,s)); c=mix(c*vec3(.6,.55,.66),c,smoothstep(.22,.62,d));
  float lu=dot(b,vec3(.3,.59,.11)); c+=sp*(.10+.5*s*s)*mix(vec3(.42,.38,.46),vec3(.5),lu)*smoothstep(-.35,.12,R.y); c+=rim*.12*(b+.12);
 } else if(K<5.){ // face
  c=t.rgb/vec3(.975,.86,.78)*C1; if(X.x<0.) c=mix(c,C1*(t.r/.975),-X.x); vec3 m=normalize(mix(M,vec3(0.,0.,1.),.62)); float e=dot(m,key)*.5+.5;
  c=mix(c*vec3(.88,.71,.70),c,smoothstep(.36,.64,e));
  vec2 q=vec2(ax,R.y); float bl=exp(-dot((q-vec2(.055,.032))*vec2(30.,46.),(q-vec2(.055,.032))*vec2(30.,46.)))*step(0.,R.z); c=mix(c,vec3(1.,.55,.56)*c,bl*max(0.,X.x));
  float lp=exp(-dot((q-vec2(0.,X.y))*vec2(70.,210.),(q-vec2(0.,X.y))*vec2(70.,210.)))*step(.04,R.z); c=mix(c,C2*mix(.8,1.1,t.g),lp*X.z);
  float sd=exp(-dot((q-vec2(.041,.073))*vec2(36.,85.),(q-vec2(.041,.073))*vec2(36.,85.)))*step(0.,R.z); c=mix(c,C3,sd*X.w);
  if(Y.w>0.5){vec2 k=Y.w<1.5?vec2(.040,.034):Y.w<2.5?vec2(-.026,.010):vec2(.047,.042); c=mix(c,vec3(.3,.18,.16),(1.-smoothstep(.0011,.0018,length(R.xy-k)))*step(.02,R.z));}
  if(L.y>0.5&&R.z>0.){vec2 k=vec2(ax,R.y)-vec2(.05,.038);float z=L.y<1.5?star(k*150.):L.y<2.5?length(k*vec2(150.,90.))-.35:heart(k*130.);c=mix(c,vec3(1.,.96,.99),1.-smoothstep(0.,.08,z));}
  // The fringe and jaw leave a soft shadow
  c*=mix(vec3(.93,.86,.86),vec3(1.),smoothstep(.13,.10,R.y)); c*=mix(vec3(.84,.68,.67),vec3(1.),smoothstep(-.045,-.012,R.y+L.z+max(0.,.05-R.z)*.4-.01));
  c+=rim*.06;
 } else if(K<6.){ a=t.a*A; c=C1*mix(1.,.6+t.r*.5,X.x); if(a<.02) discard; // lines
 } else if(K<7.){ // iris: dark rim and pupil, light pooling below
  a=t.a; if(a<.4) discard; float s=t.r; float lo=smoothstep(.078,.044,R.y); c=mix(C1*.28,C1*1.25,smoothstep(.12,.95,s*.8+lo*.35))+C1*lo*.12; c=mix(c,vec3(.05,.03,.05),smoothstep(.2,.02,s)*.7); a=1.;
 } else { c=t.rgb; if(K>7.5) c=mix(vec3(.80,.74,.80),vec3(.985,.975,.98),smoothstep(.080,.060,R.y)); } // whites and mouth
 if(ink>0.){ c=mix(c*c*.5,vec3(.20,.10,.17),.5); }
 gl_FragColor=vec4(c*a,a);
}`;

const COLOUR = new Map<string, V3>();
export function tone(hex: string): V3 {
  let v = COLOUR.get(hex);
  if (!v) COLOUR.set(hex, (v = rgb(hex || "#000000").map((k) => k / 255) as V3));
  return v;
}

type Prog = { p: WebGLProgram; u: Map<string, WebGLUniformLocation | null> };
/** Clothes hang straight down from the shoulders: these are young teenagers. */
const straight = (pos: Float32Array, nor: { [i: number]: number }) => {
  for (let i = 0; i < pos.length; i += 3) {
    const y = pos[i + 1]!, z = pos[i + 2]!;
    if (Math.abs(pos[i]!) > 0.17 || z < 0 || y < 1 || y > 1.32) continue;
    const cap = y < 1.19 ? 0.125 - (y - 1) * 0.13 : 0.1 - (y - 1.19) * 0.33;
    if (z <= cap) continue;
    pos[i + 2] = cap + (z - cap) * 0.2;
    nor[i + 1] = nor[i + 1]! * 0.35;
  }
};

export class Stage3 {
  readonly body = new Map<string, Body>();
  private readonly tex = new Map<string, WebGLTexture>();
  private readonly skinned: Prog;
  private readonly solid: Prog;
  private on!: Prog;
  constructor(readonly gl: WebGLRenderingContext) {
    this.skinned = this.program(true);
    this.solid = this.program(false);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  private program(skin: boolean): Prog {
    const { gl } = this;
    const p = gl.createProgram()!;
    for (const [kind, src] of [[gl.VERTEX_SHADER, (skin ? "#define SKIN\n" : "") + VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s);
    }
    ["p", "n", "u", "j", "w"].forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    return { p, u: new Map() };
  }
  /** Unpack one of the .bin files. */
  add(raw: ArrayBuffer) {
    const { gl } = this;
    const n = new DataView(raw).getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, n))) as Head;
    const at = 4 + n;
    const mesh = new Map<string, Mesh>();
    const undo = (C: Int16ArrayConstructor | Int8ArrayConstructor | Uint16ArrayConstructor | Uint8ArrayConstructor, off: number, count: number, k: number) => {
      const s = new C(raw, at + off, count * k);
      const o = new C(count * k);
      for (let c = 0; c < k; c++) for (let i = 0, was = 0; i < count; i++) o[i * k + c] = was = (was + s[c * count + i]!) | 0;
      return o;
    };
    const buf = (d: ArrayBufferView<ArrayBuffer>, kind: number = gl.ARRAY_BUFFER, use: number = gl.STATIC_DRAW) => {
      const b = gl.createBuffer()!;
      gl.bindBuffer(kind, b);
      gl.bufferData(kind, d, use);
      return b;
    };
    for (const [name, e] of Object.entries(head.parts)) {
      const pos = Float32Array.from(undo(Int16Array, e.p, e.n, 3), (v) => v / 16000);
      const nor = undo(Int8Array, e.o, e.n, 3);
      if (head.sex === "girl" && e.j !== undefined) straight(pos, nor);
      const m: Mesh = {
        pos: buf(pos, gl.ARRAY_BUFFER, e.shapes ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW), nor: buf(nor), uv: buf(Float32Array.from(undo(Uint16Array, e.u, e.n, 2), (v) => (v & 65535) / 16383 - 1)),
        idx: buf(Uint16Array.from(undo(Int16Array, e.i, e.t, 1)), gl.ELEMENT_ARRAY_BUFFER), runs: new Map(e.runs.map(([g, a, b]) => [g, [a, b]])),
      };
      if (e.j !== undefined) {
        m.jnt = buf(undo(Uint8Array, e.j, e.n, 4));
        m.wgt = buf(undo(Uint8Array, e.w!, e.n, 4));
      }
      if (e.shapes) {
        m.base = pos;
        const [from, many] = m.runs.get("brow") ?? [0, 0];
        m.brow = new Set(undo(Int16Array, e.i, e.t, 1).slice(from, from + many).map((v) => v & 65535));
        m.shapes = new Map(e.shapes.map(([k, o]) => [k, Float32Array.from(undo(Int16Array, o, e.n, 3), (v) => v / 100000)]));
      }
      mesh.set(name, m);
    }
    this.body.set(head.sex, { ...head, mesh });
  }
  /** Extra pieces made in code, such as hats. */
  make(sex: string, name: string, pos: number[], nor: number[], idx: number[]) {
    const { gl } = this;
    const buf = (d: ArrayBufferView<ArrayBuffer>, kind: number = gl.ARRAY_BUFFER) => { const b = gl.createBuffer()!; gl.bindBuffer(kind, b); gl.bufferData(kind, d, gl.STATIC_DRAW); return b; };
    this.body.get(sex)!.mesh.set(name, { pos: buf(new Float32Array(pos)), nor: buf(Int8Array.from(nor, (v) => v * 127)), uv: buf(new Float32Array((pos.length / 3) * 2).fill(0.5)), idx: buf(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER), runs: new Map([["all", [0, idx.length]]]) });
  }
  picture(name: string, img: TexImageSource | { w: number; h: number; d: Uint8Array }) {
    const { gl } = this;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    if ("d" in img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, img.w, img.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, img.d);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    this.tex.set(name, t);
  }
  use(skin: boolean) {
    this.on = skin ? this.skinned : this.solid;
    this.gl.useProgram(this.on.p);
  }
  set(name: string, ...v: number[]) {
    const { gl, on } = this;
    if (!on.u.has(name)) on.u.set(name, gl.getUniformLocation(on.p, name));
    const l = on.u.get(name)!;
    if (!l) return;
    if (v.length === 1) gl.uniform1f(l, v[0]!);
    else if (v.length === 2) gl.uniform2f(l, v[0]!, v[1]!);
    else if (v.length === 3) gl.uniform3f(l, v[0]!, v[1]!, v[2]!);
    else gl.uniform4f(l, v[0]!, v[1]!, v[2]!, v[3]!);
  }
  bones(m: Float32Array) {
    const { gl, on } = this;
    if (!on.u.has("B")) on.u.set("B", gl.getUniformLocation(on.p, "B[0]"));
    gl.uniform4fv(on.u.get("B")!, m);
  }
  /** Shape a face: how much of each expression and feature. */
  shape(b: Body, want: Record<string, number>) {
    const { gl } = this;
    const m = b.mesh.get("face")!;
    const key = JSON.stringify(want);
    if (m.now === key) return;
    m.now = key;
    const o = m.base!.slice();
    for (const [k, v] of Object.entries(want)) {
      const d = m.shapes!.get(k);
      if (d && v) for (let i = 0; i < o.length; i++) o[i]! += d[i]! * v;
    }
    const [wide, eye, long, tilt, gap, tall] = ["_wide", "_eye", "_long", "_tilt", "_gap", "_tall"].map((k) => want[k] ?? 0) as [number, number, number, number, number, number];
    // Gentle changes to jaw, eyes and chin make every face its own
    for (let i = 0; i < o.length; i += 3) {
      const [x, y, z] = [o[i]!, o[i + 1]!, o[i + 2]!];
      const jaw = Math.exp(-(((y + 0.005) / 0.04) ** 2));
      o[i] = x * (1 + wide * jaw);
      const e = Math.exp(-(((Math.abs(x) - 0.04) / 0.026) ** 2) - ((y - 0.06) / 0.022) ** 2) * (z > 0 ? 1 : 0);
      o[i]! += ((x - Math.sign(x) * 0.04) * eye + Math.sign(x) * gap) * e;
      o[i + 1]! += ((y - 0.06) * (eye + tall) + (Math.abs(x) - 0.04) * tilt) * e + Math.min(0, y - 0.03) * long * (z > -0.02 ? 1 : 0.4);
    }
    // Thicker brows: spread the strip about its own middle line
    const thick = want._brow ?? 0;
    if (thick && m.brow) {
      const mid = new Map<number, [number, number]>();
      const slot = (x: number) => Math.round(x / 0.006);
      for (const i of m.brow) {
        const g = mid.get(slot(o[i * 3]!)) ?? [9, -9];
        mid.set(slot(o[i * 3]!), [Math.min(g[0], o[i * 3 + 1]!), Math.max(g[1], o[i * 3 + 1]!)]);
      }
      for (const i of m.brow) {
        const g = mid.get(slot(o[i * 3]!))!;
        const c = (g[0] + g[1]) / 2;
        o[i * 3 + 1] = c + (o[i * 3 + 1]! - c) * (1 + thick) - 0.002 * thick;
        o[i * 3 + 2]! += 0.0006;
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, m.pos);
    gl.bufferData(gl.ARRAY_BUFFER, o, gl.DYNAMIC_DRAW);
  }
  draw(b: Body, name: string, runs: string[] | null, tex: string) {
    const { gl } = this;
    const m = b.mesh.get(name);
    if (!m) return;
    const bind = (i: number, buf: WebGLBuffer | undefined, k: number, type: number, norm: boolean) => {
      if (!buf) return gl.disableVertexAttribArray(i);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, k, type, norm, 0, 0);
    };
    bind(0, m.pos, 3, gl.FLOAT, false);
    bind(1, m.nor, 3, gl.BYTE, true);
    bind(2, m.uv, 2, gl.FLOAT, false);
    bind(3, m.jnt, 4, gl.UNSIGNED_BYTE, false);
    bind(4, m.wgt, 4, gl.UNSIGNED_BYTE, true);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.idx);
    gl.bindTexture(gl.TEXTURE_2D, this.tex.get(tex) ?? this.tex.get("skin")!);
    for (const [g, [a, n]] of m.runs) if (!runs || runs.includes(g)) gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, a * 2);
  }
}
