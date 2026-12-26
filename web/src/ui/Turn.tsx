import { useSound } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { hall } from "../art/hall.ts";
import type { Mood, Pose } from "../art/look.ts";
import { attempt, idle, naming, routine, singing } from "../art/pose.ts";
import { beats, damaged, place, singer, solo, TUNES } from "../audio/sing.ts";
import { play, stop, wake } from "../audio/synth.ts";
import { cover, type Idol, lookOf } from "../game/engine.ts";
import { COVER_SONGS } from "../game/data.ts";
import { Art, Btn, Screen, Tabs } from "./kit.tsx";

/** The colour of the audition room's door and sign. */
export const HALL = "#ef7fb4";
/** How long a dance goes on for: every part of it once. */
const DANCE = 33;
/** The song and the music for a dance that someone prepared. Spread out by chance, and always the same for the same person. */
export const own = (id: number) => ({ song: ((id * 2654435761) >>> 13) % TUNES.length, hit: ((id * 1597334677) >>> 11) % COVER_SONGS.length });

/** One turn of singing (1) or dancing (2), starting after `wait`. */
export function useTurn(i: Idol, step: number, pick: number, round: number, wait: () => number) {
  const { muted } = useSound();
  const [word, setWord] = useState({ line: 0, at: -1 });
  const [on, setOn] = useState(false);
  const [name, setName] = useState("");
  const tick = useRef<() => number>(() => -1);
  useEffect(() => {
    setWord({ line: 0, at: -1 });
    setName("");
    tick.current = () => -1;
    if (!step) return;
    let timer = 0;
    let off = stop;
    const start = window.setTimeout(() => {
      const p = step === 1 ? solo(pick, singer(i), muted) : play(cover(own(i.id).hit), { muted, what: false, low: i.man });
      const end = step === 1 ? beats(pick) : DANCE;
      off = () => { p.stop(); stop(); };
      tick.current = p.beat;
      setOn(true);
      timer = window.setInterval(() => {
        const b = p.beat();
        if (step === 1) setWord((w) => { const n = place(pick, b); return n.line === w.line && n.at === w.at ? w : n; });
        else setName(naming(i.id, b));
        if (b < end) return;
        window.clearInterval(timer);
        off();
        tick.current = () => -1;
        setOn(false);
      }, 60);
    }, Math.max(60, wait()));
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
      off();
      setOn(false);
    };
    // One turn per person, song and replay
  }, [i.id, step, pick, round, muted]);
  return { word, on, name, tick };
}

/** What their body and face do at this beat of their song or dance. */
export function acting(i: Idol, step: number, pick: number, b: number, t: number): { pose: Pose; mood?: Mood } | undefined {
  if (!step || b < 0) return;
  if (step === 1) return { pose: singing(i.id, b, i.s[3] / 100, t), mood: b > 1 && b < beats(pick) - 0.4 ? "sing" : undefined };
  const v = attempt(routine(i.id), b, i.s[1] / 100, i.id, t);
  return { pose: { ...v.pose, x: v.pose.x + v.step * 0.5 }, mood: v.oops ? "sad" : undefined };
}

/** The words of the song, or what they are dancing. */
export function Words({ i, step, pick, turn }: { i: Idol; step: number; pick: number; turn: ReturnType<typeof useTurn> }) {
  const tune = TUNES[pick]!;
  const { word, on, name } = turn;
  const l = tune.lines[word.line]!;
  return (
    <div className="rounded-2xl border-2 border-line bg-panel px-2 py-1 text-center leading-tight">
      <p className="truncate text-[11px] text-muted">{step === 1 ? `${tune.t}${pick === own(i.id).song ? ", the song they prepared" : ", your pick"}` : `The dance they prepared, to ${COVER_SONGS[own(i.id).hit]!.t}`}</p>
      {step === 1 ? (
        <p className="text-base leading-tight font-bold" aria-label={l.w.join(" ").replace(/- /g, "")}>
          {l.w.map((w, k) => <span key={k} className={k === word.at && on ? "text-accent underline" : k < word.at || !on ? "" : "text-muted"}>{w.endsWith("-") ? w.slice(0, -1) : `${w} `}</span>)}
        </p>
      ) : <p className="text-base leading-tight font-bold">{on && name ? name.charAt(0).toUpperCase() + name.slice(1) : "Ready"}</p>}
    </div>
  );
}
export const Louder = ({ step }: { step: number }) => {
  const { muted, toggle } = useSound();
  return step && muted ? <Btn kind="main" className="absolute! bottom-2 right-2 px-4 whitespace-nowrap shadow-lg" onClick={() => { wake(); toggle(); }}>{step === 1 ? "Turn sound on to hear them" : "Turn sound on"}</Btn> : null;
};
export const scratched = () => (damaged.length ? ` Voice lines damaged: ${damaged.join(" ")}` : "");

/** Watch one person's audition again, long after it. */
export function Watch({ i, onBack }: { i: Idol; onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [round, setRound] = useState(0);
  const pick = own(i.id).song;
  const turn = useTurn(i, step, pick, round, () => 700);
  return (
    <Screen
      title={i.n}
      sub={`${i.age}, ${i.from}. Their audition again`}
      onBack={onBack}
      art={
        <>
          <Art
            live
            label={`${i.n} in the audition room.${scratched()}`}
            draw={(x, w, h, dpr, t) => {
              const a = acting(i, step, pick, turn.tick.current(), t);
              hall(x, w, h, dpr, t, { now: lookOf(i), walk: 1, pose: a?.pose ?? idle(t, i.id % 5), mood: a?.mood ?? "smile", c: HALL });
            }}
          />
          <Louder step={step} />
        </>
      }
    >
      <Tabs list={["Their song", "Their dance"]} value={step - 1} onPick={(v) => { wake(); setStep(v + 1); setRound(round + 1); }} />
      <Words i={i} step={step} pick={pick} turn={turn} />
      <Btn onClick={() => setRound(round + 1)}>{step === 1 ? "Sing again" : "Dance again"}</Btn>
    </Screen>
  );
}
