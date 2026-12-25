import { useSound } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { hall } from "../art/hall.ts";
import { dance, idle, MOVES } from "../art/pose.ts";
import { beats, damaged, place, singer, solo, TUNES } from "../audio/sing.ts";
import { play, stop, wake } from "../audio/synth.ts";
import { answer, ASK, HELLO, TRAITS } from "../game/data.ts";
import { AUDITION, callNext, cover, finish, hold, type Idol, LINE, lookOf, MAX_TRAINEES, rate, rated, side, SIGN, won } from "../game/engine.ts";
import { Art, Btn, Face, Screen, useGame } from "./kit.tsx";

const PARTS = ["Hello", "Singing", "Dance", "Choose"];
const MARKS = ["Singing", "Emotion", "Dance", "Visuals"];
const WALK = 900;

/** What Kiwi noticed, to help you decide. */
function hint(i: Idol, step: number): string {
  const [v, d, , c] = i.s;
  if (step === 1) return `${v >= 50 ? "On the tune all the way." : v >= 34 ? "A few notes slipped." : "Often off the tune."} ${c >= 50 ? "You could feel the words." : "Looked a little nervous."}`;
  return `${d >= 50 ? "Sharp and right on the beat." : d >= 34 ? "Nice, but a bit late at times." : "Still learning to keep time."} ${c >= 50 ? "Lights up the room." : "Quiet on stage so far."}`;
}

function Stars({ label, value, onPick }: { label: string; value: number; onPick: (v: number) => void }) {
  return (
    <div className="flex items-center rounded-xl bg-panel pl-2" role="group" aria-label={label}>
      <span className="w-14 shrink-0 text-xs font-bold">{label}</span>
      {[1, 2, 3, 4, 5].map((v) => (
        <button key={v} type="button" aria-label={`${label}: ${v} of 5`} aria-pressed={v === value} onClick={() => onPick(v)} className={`h-11 min-w-0 flex-1 text-2xl leading-none active:scale-90 side:h-10 ${v <= value ? "text-warning" : "text-line"}`}>★</button>
      ))}
    </div>
  );
}

export function Audition() {
  const { s } = useGame();
  const h = s.hall;
  if (!h || !s.audition.length) return <Invite />;
  return h.step === 3 ? <Choose /> : <Room key={h.step} />;
}

function Invite() {
  const { s, act, back } = useGame();
  const full = s.trainees.length >= MAX_TRAINEES;
  const poor = s.cash < AUDITION;
  return (
    <Screen
      title="New audition"
      sub={`${LINE} people come to your room for ${won(AUDITION)}`}
      onBack={back}
      art={<Art live label="The empty audition room" draw={(x, w, h, dpr, t) => hall(x, w, h, dpr, t, { line: [], walk: 1, c: "#2f7d5f" })} />}
    >
      <p className="rounded-xl bg-panel p-3 text-sm">{full ? "All your trainee places are taken. Form a group or let someone go first." : poor ? "The company cannot afford an audition right now." : "Is this for a girl group or a boy group? Only girls or only boys will come."}</p>
      <div className="grid grid-cols-2 gap-1.5">
        {[false, true].map((b) => <Btn key={String(b)} kind="main" className="min-h-14!" off={full || poor} onClick={() => act((d) => hold(d, false, b))}>{b ? "Boy group" : "Girl group"}</Btn>)}
      </div>
    </Screen>
  );
}

function Room() {
  const { s, act, back } = useGame();
  const { muted, toggle } = useSound();
  const h = s.hall!;
  const i = s.audition[h.at]!;
  const [said, setSaid] = useState(-1);
  const [word, setWord] = useState({ line: 0, at: -1 });
  const [again, setAgain] = useState(0);
  const [on, setOn] = useState(false);
  const since = useRef(performance.now());
  const tick = useRef<() => number>(() => -1);
  const at = useRef(h.at);
  if (at.current !== h.at) {
    at.current = h.at;
    since.current = performance.now();
  }
  const tune = TUNES[h.song]!;
  useEffect(() => {
    setSaid(-1);
    setWord({ line: 0, at: -1 });
    tick.current = () => -1;
    if (!h.step) return;
    let timer = 0;
    let off = stop;
    const start = window.setTimeout(() => {
      const p = h.step === 1 ? solo(h.song, singer(i), muted) : play(cover((i.id * 5) % 6), { muted, what: "chorus", low: i.man });
      const end = h.step === 1 ? beats(h.song) : 16;
      off = () => { p.stop(); stop(); };
      tick.current = p.beat;
      setOn(true);
      timer = window.setInterval(() => {
        const b = p.beat();
        if (h.step === 1) setWord((w) => { const n = place(h.song, b); return n.line === w.line && n.at === w.at ? w : n; });
        if (b < end) return;
        window.clearInterval(timer);
        off();
        tick.current = () => -1;
        setOn(false);
      }, 60);
    }, Math.max(60, WALK - (performance.now() - since.current)));
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
      off();
      setOn(false);
    };
    // One turn per person, song and replay
  }, [h.at, h.step, h.song, again, muted]);
  const move = (all: boolean) => {
    if (!muted) wake();
    act((d) => { if (all) d.hall!.at = d.audition.length - 1; callNext(d); });
  };
  const last = h.at === s.audition.length - 1;
  const then = ["Now they sing", "Now they dance", "Choose who gets in"][h.step]!;
  const marks = h.rate[i.id] ?? [0, 0, 0, 0];
  const ask = (q: number) => {
    setSaid(q);
    act((d) => { const l = (d.hall!.asked[i.id] ??= []); if (!l.includes(q)) l.push(q); });
  };
  const skill = i.s[1] / 100;
  return (
    <Screen
      title={`${i.n} ${i.h}`}
      sub={`${h.at + 1} of ${s.audition.length}. ${PARTS[h.step]}${h.step ? `. ${i.age}, ${i.from}` : ""}`}
      onBack={back}
      right={last ? null : <Btn kind="line" className="text-xs!" label={`Skip ahead: ${then}`} onClick={() => move(true)}>Skip part</Btn>}
      art={
        <>
          <Art
            live
            label={`The audition room from your desk. ${i.n} stands in front of you, ${s.audition.length - 1 - h.at} more wait in line.${damaged.length ? ` Voice lines damaged: ${damaged.join(" ")}` : ""}`}
            draw={(x, w, hh, dpr, t) => {
              const b = tick.current();
              let pose = idle(t, 0);
              if (h.step === 2 && b >= 0) {
                const p = dance(MOVES[(i.id * 3 + Math.floor(b / 8)) % MOVES.length]!, Math.max(0, b - (1 - skill) * 0.3));
                const k = 0.55 + skill * 0.45;
                const q = { ...p };
                for (const n of ["la", "lf", "ra", "rf", "lx", "ly", "rx", "ry", "x", "y", "lean", "nod"] as const) q[n] = pose[n] + (p[n] - pose[n]) * k;
                pose = q;
              } else if (h.step === 1 && b >= 0) pose = { ...pose, x: Math.sin((b * Math.PI) / 2) * 7, lean: Math.sin((b * Math.PI) / 2) * 2 };
              const open = h.step === 1 && b > 1 && b < beats(h.song) - 0.4 && b % 1 < 0.7;
              hall(x, w, hh, dpr, t, { now: lookOf(i), line: s.audition.slice(h.at + 1).map((p) => lookOf(p)), walk: Math.min(1, (performance.now() - since.current) / WALK), pose, mood: open ? "sing" : "smile", c: "#2f7d5f" });
            }}
          />
          {h.step && muted ? <Btn kind="main" className="absolute! top-2 left-1/2 -translate-x-1/2 px-4 shadow-lg" onClick={() => { wake(); toggle(); }}>{h.step === 1 ? "Turn sound on to hear them sing" : "Turn sound on"}</Btn> : null}
        </>
      }
    >
      {h.step === 0 ? (
        <>
          <p className="flex min-h-12 items-center rounded-xl bg-panel px-3 py-1 text-sm leading-tight font-bold" aria-live="polite">{said < 0 ? HELLO[i.id % HELLO.length]!.replace("{n}", i.n).replace("{a}", String(i.age)) : answer(i, said)}</p>
          <div className="grid grid-cols-3 gap-1.5">
            {ASK.map((a, q) => <Btn key={a.q} on={said === q} className="text-xs!" onClick={() => ask(q)}>{a.q}</Btn>)}
          </div>
          <Btn kind="main" onClick={() => move(false)}>{last ? then : "Thank you. Next, please"}</Btn>
        </>
      ) : (
        <>
          {h.step === 1 ? (
            <p className="rounded-xl bg-panel px-2 py-1 text-center text-base leading-tight font-bold" aria-label={tune.lines[word.line]!.w.join(" ").replace(/- /g, "")}>
              {tune.lines[word.line]!.w.map((w, k) => <span key={k} className={k === word.at && on ? "text-accent underline" : k < word.at || !on ? "" : "text-muted"}>{w.endsWith("-") ? w.slice(0, -1) : `${w} `}</span>)}
            </p>
          ) : null}
          <p className="px-1 text-center text-xs leading-tight text-muted"><b>Kiwi:</b> {hint(i, h.step)}</p>
          {(h.step === 1 ? [0, 1] : [2, 3]).map((k) => <Stars key={k} label={MARKS[k]!} value={marks[k as 0]} onPick={(v) => act((d) => rate(d, i.id, k, v))} />)}
          {h.step === 2 ? <p className="px-1 text-center text-[11px] leading-tight text-muted">Visuals means style and stage presence.</p> : null}
          <div className={`grid gap-1.5 ${h.step === 1 ? "grid-cols-3" : "grid-cols-2"}`}>
            {h.step === 1 ? <Btn className="text-xs!" label={`Song: ${tune.t}. Change song`} onClick={() => act((d) => { d.hall!.song = (h.song + 1) % TUNES.length; })}>Other song</Btn> : null}
            <Btn className="text-xs!" onClick={() => setAgain(again + 1)}>{h.step === 1 ? "Sing again" : "Dance again"}</Btn>
            <Btn kind="main" className={last ? "text-xs!" : ""} onClick={() => move(false)}>{last ? then : "Next"}</Btn>
          </div>
        </>
      )}
    </Screen>
  );
}

function Choose() {
  const { s, act, back, go } = useGame();
  const h = s.hall!;
  const [ids, setIds] = useState<number[]>([]);
  const [last, setLast] = useState<number>();
  const list = [...s.audition].sort((a, b) => rated(s, b.id) - rated(s, a.id));
  const i = list.find((p) => p.id === last);
  const max = Math.min(MAX_TRAINEES - s.trainees.length, Math.floor(s.cash / SIGN));
  const tap = (id: number) => {
    setLast(id);
    setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < max ? [...ids, id] : ids);
  };
  const marks = i && h.rate[i.id];
  return (
    <Screen title={`Which ${h.boys ? "boys" : "girls"} get in?`} sub={ids.length >= max ? "You have no room for more" : `Your highest stars first. ${ids.length} picked`} onBack={back}>
      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-4 gap-1 side:grid-cols-7">
        {list.map((p) => {
          const on = ids.includes(p.id);
          const n = rated(s, p.id);
          return (
            <button key={p.id} type="button" aria-pressed={on} onClick={() => tap(p.id)} className={`flex min-h-0 flex-col overflow-hidden rounded-lg bg-panel ${on ? "ring-3 ring-accent" : ""}`}>
              <Face d={lookOf(p)} mood={on ? "smile" : "calm"} c={on ? "#8ee0a8" : "#d8e6de"} className="min-h-0 w-full flex-1" />
              <span className="w-full truncate text-center text-[11px] leading-tight font-bold">{p.n}</span>
              <span className="w-full truncate text-center text-[10px] leading-tight text-muted">{n ? `★ ${n} of 20` : "Not rated"}</span>
            </button>
          );
        })}
      </div>
      <p className="line-clamp-2 min-h-9 px-1 text-xs leading-tight">
        {i ? <><b>{i.n}, {i.age}.</b> {TRAITS[i.trait]!.n}, {i.from}. {marks ? MARKS.map((m, k) => `${m} ${marks[k as 0] || "no stars"}`).join(", ") : ""}</> : "Tap everyone you want to train. Five or more makes a good start."}
      </p>
      <Btn kind="main" onClick={() => { const n = act((d) => { const b = d.hall!.boys; finish(d, ids); return side(d, b).length; }); back(); if (n >= 4 && !s.show && !s.groups.length) go({ k: "show" }); }}>{ids.length ? `Sign ${ids.length} for ${won(ids.length * SIGN)}` : "Send everyone home"}</Btn>
    </Screen>
  );
}
