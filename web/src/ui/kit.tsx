import { createContext, type ReactNode, useContext, useEffect, useRef } from "react";
export { studio as room } from "../art/room.ts";
import { type Dancer, portrait } from "../art/stage.ts";
import type { Mood } from "../art/head.ts";
import { type C2, lin } from "../art/kit.ts";
import { type Group, type Idol, type Part, type State } from "../game/engine.ts";

export type View = { k: "audition" | "show" | "form" | "rooms" | "past" | "goals" } | { k: "person" | "group" | "song" | "dance" | "style" | "album" | "goods" | "fans" | "money" | "members" | "release" | "era"; id: number };
export type Game = { s: State; act: <T>(fn: (s: State) => T) => T; go: (v: View) => void; back: () => void; home: (tab?: number) => void; muted: boolean; say: (t: string) => void };
export const Ctx = createContext<Game>(null!);
export const useGame = () => useContext(Ctx);
export function useGroup(id: number): Group | undefined {
  return useGame().s.groups.find((g) => g.id === id);
}

export type Draw = (x: C2, w: number, h: number, dpr: number, t: number) => void;
/** A canvas that fills its box. A live one repaints every frame. */
export function Art({ draw, live = false, className = "", label, on }: { draw: Draw; live?: boolean; className?: string; label: string; on?: (x: number, y: number, first: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fn = useRef(draw);
  fn.current = draw;
  const paint = useRef(() => {});
  useEffect(() => {
    const c = ref.current!;
    const x = c.getContext("2d");
    if (!x) return;
    const t0 = performance.now();
    paint.current = () => {
      const [w, h] = [c.clientWidth, c.clientHeight];
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const [pw, ph] = [Math.round(w * dpr), Math.round(h * dpr)];
      if (c.width !== pw || c.height !== ph) {
        c.width = pw;
        c.height = ph;
      }
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      fn.current(x, w, h, dpr, (performance.now() - t0) / 1000);
    };
    const size = new ResizeObserver(() => paint.current());
    size.observe(c);
    let raf = 0;
    const loop = () => {
      paint.current();
      raf = requestAnimationFrame(loop);
    };
    if (live) loop();
    void document.fonts?.ready.then(() => paint.current());
    return () => {
      size.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [live]);
  useEffect(() => {
    if (!live) paint.current();
  });
  const at = (e: React.PointerEvent, first: boolean) => {
    if (!on || (!first && !e.buttons)) return;
    if (first) e.currentTarget.setPointerCapture?.(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    on((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, first);
  };
  return <canvas ref={ref} role="img" aria-label={label} className={`block size-full ${on ? "touch-none" : ""} ${className}`} onPointerDown={(e) => at(e, true)} onPointerMove={(e) => at(e, false)} />;
}
export const cast = (m: Idol[], fits?: Record<number, Idol["fit"]>): Dancer[] => m.map((i) => ({ id: i.id, look: i.look, fit: fits?.[i.id] ?? i.fit }));

export function Face({ d, c = "#ffd3e6", mood = "calm", className = "" }: { d: Dancer; c?: string; mood?: Mood; className?: string }) {
  return (
    <span className={`pointer-events-none block overflow-hidden ${className}`}>
      <Art
        label=""
        draw={(x, w, h, dpr) => {
          x.fillStyle = lin(x, 0, 0, 0, h, [[0, "#ffffff"], [1, c]]);
          x.fillRect(0, 0, w, h);
          portrait(x, d, w, h, dpr, mood, 1.12);
        }}
      />
    </span>
  );
}

type BtnProps = { children: ReactNode; onClick: () => void; kind?: "main" | "soft" | "line"; off?: boolean; className?: string; label?: string; on?: boolean };
export function Btn({ children, onClick, kind = "soft", off, className = "", label, on }: BtnProps) {
  const look = on || kind === "main" ? "bg-btn text-btnink shadow-sm" : kind === "soft" ? "bg-tint text-ink" : "border border-line bg-paper text-ink";
  return (
    <button type="button" aria-label={label} aria-pressed={on} disabled={off} onClick={onClick} className={`flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-2xl px-2 text-center text-sm leading-tight font-bold transition active:scale-95 disabled:opacity-40 ${look} ${className}`}>
      {children}
    </button>
  );
}
/** Step through a list of choices. */
export function Pick({ label, value, onStep, note, className = "" }: { label: string; value: ReactNode; onStep: (d: 1 | -1) => void; note?: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-1 rounded-2xl bg-panel ${className}`}>
      <Btn onClick={() => onStep(-1)} label={`${label}: previous`} className="text-lg">‹</Btn>
      <div className="min-w-0 flex-1 text-center">
        <div className="text-[11px] leading-tight text-muted">{label}</div>
        <div className="truncate text-sm leading-tight font-bold">{value}</div>
        {note ? <div className="truncate text-[11px] leading-tight text-muted">{note}</div> : null}
      </div>
      <Btn onClick={() => onStep(1)} label={`${label}: next`} className="text-lg">›</Btn>
    </div>
  );
}
export const step = (v: number, d: number, n: number) => (v + d + n) % n;

export function Colour({ label, value, onPick }: { label: string; value: string; onPick: (c: string) => void }) {
  return (
    <label className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-2xl bg-panel px-2 text-xs font-bold">
      <input type="color" value={value || "#ffffff"} onChange={(e) => onPick(e.target.value)} className="h-9 w-9 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent p-0.5" />
      {label}
    </label>
  );
}
export function Dots({ list, value, onPick, label }: { list: readonly string[]; value: string; onPick: (c: string) => void; label: string }) {
  return (
    <div className="flex h-11 items-stretch gap-1" role="group" aria-label={label}>
      {list.map((c, i) => (
        <button key={c || "none"} type="button" aria-label={`${label} ${i + 1}`} aria-pressed={c === value} onClick={() => onPick(c)} className={`grid min-w-0 flex-1 place-items-center rounded-lg text-xs ${c === value ? "ring-2 ring-accent ring-inset" : ""}`}>
          {/* dynamic: the colour is the choice itself */}
          <span className="grid size-6 max-w-full place-items-center rounded-full border border-line" style={{ background: c || "transparent" }}>{c ? "" : "×"}</span>
        </button>
      ))}
    </div>
  );
}
export function Bar({ n, v, tone = "bg-accent" }: { n: string; v: number | null; tone?: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="w-12 shrink-0 text-muted">{n}</span>
      <span className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-line">
        {/* dynamic: the length shows the value */}
        <span className={`block h-full rounded-full ${tone}`} style={{ width: `${v ?? 0}%` }} />
      </span>
      <span className="w-6 text-right font-bold tabular-nums">{v === null ? "?" : Math.round(v)}</span>
    </div>
  );
}
export function Parts({ parts }: { parts: Part[] }) {
  return (
    <ul className="space-y-1">
      {parts.map((p) => (
        <li key={p.n} className="leading-tight">
          <div className="flex justify-between text-sm font-bold">
            <span>{p.n}</span>
            <span className="tabular-nums">{p.max ? `${p.got}/${p.max}` : `${p.got > 0 ? "+" : ""}${p.got}`}</span>
          </div>
          <div className="text-xs text-muted">{p.why}</div>
        </li>
      ))}
    </ul>
  );
}
/** Title, picture, controls. On its side the picture moves to the left. */
export function Screen({ title, sub, onBack, art, children, right }: { title: string; sub?: ReactNode; onBack?: () => void; art?: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <div className={`absolute inset-0 grid grid-cols-1 bg-paper ${art ? "grid-rows-[auto_minmax(0,1fr)_auto] side:grid-cols-2 side:grid-rows-[auto_minmax(0,1fr)]" : "grid-rows-[auto_minmax(0,1fr)]"}`}>
      <div className={`flex h-12 items-center gap-2 px-2 side:h-11 ${art ? "side:col-start-2" : ""}`}>
        {onBack ? <Btn kind="line" onClick={onBack} label="Back" className="text-lg">‹</Btn> : null}
        <div className="min-w-0 flex-1 px-1">
          <h2 className="truncate font-display text-lg leading-tight font-bold">{title} <span aria-hidden="true" className="text-sm text-btn">♥</span></h2>
          {sub ? <div className="line-clamp-2 text-xs leading-tight text-muted">{sub}</div> : null}
        </div>
        {right}
      </div>
      {art ? <div className="relative min-h-0 overflow-hidden side:col-start-1 side:row-span-2 side:row-start-1">{art}</div> : null}
      <div className={`mx-auto flex min-h-0 w-full max-w-2xl flex-col gap-1.5 p-2 side:pt-0 ${art ? "side:col-start-2 side:justify-center" : ""}`}>{children}</div>
    </div>
  );
}
export function Tabs({ list, value, onPick }: { list: readonly string[]; value: number; onPick: (i: number) => void }) {
  return (
    <div className="flex gap-1">
      {list.map((t, i) => <Btn key={t} on={i === value} onClick={() => onPick(i)} className="flex-1 px-1 text-xs">{t}</Btn>)}
    </div>
  );
}
export function Field({ label, value, onChange, onDice, max = 20 }: { label: string; value: string; onChange: (v: string) => void; onDice?: () => void; max?: number }) {
  return (
    <div className="flex gap-1">
      <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-2xl border border-line bg-panel px-3">
        <span className="shrink-0 text-xs text-muted">{label}</span>
        <input value={value} maxLength={max} onChange={(e) => onChange(e.target.value)} className="h-11 min-w-0 flex-1 bg-transparent text-base font-bold outline-none" />
      </label>
      {onDice ? <Btn onClick={onDice} label={`${label}: suggest another`}>Mix</Btn> : null}
    </div>
  );
}
/** Hearts to press: a girl group or a boy group. */
export function GroupPick({ off, onPick }: { off?: boolean; onPick: (boys: boolean) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {[false, true].map((b) => (
        <button key={String(b)} type="button" disabled={off} onClick={() => onPick(b)} className={`flex min-h-18 flex-col items-center justify-center rounded-3xl border-2 border-paper px-2 text-center font-display text-lg leading-tight font-bold text-btnink shadow-md transition active:scale-95 disabled:opacity-40 ${b ? "bg-boy" : "bg-btn"}`}>
          <span aria-hidden="true" className="text-xl leading-none">♥</span>
          {b ? "Boy group" : "Girl group"}
        </button>
      ))}
    </div>
  );
}
