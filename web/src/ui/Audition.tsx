import { useSound } from "@freegamestore/games";
import { useEffect, useRef, useState } from "react";
import { hall } from "../art/hall.ts";
import type { Mood, Pose } from "../art/look.ts";
import { attempt, bow, idle, MOVES } from "../art/pose.ts";
import type { Dancer } from "../art/stage.ts";
import { beats, damaged, place, singer, solo, TUNES } from "../audio/sing.ts";
import { play, stop, wake } from "../audio/synth.ts";
import { HELLO, TRAITS } from "../game/data.ts";
import { auditionFee, callBack, callNext, cover, earlier, finish, hold, type Idol, LINE, type Line, lookOf, MAX_TRAINEES, pass, places, rate, rated, said, side, SIGN, swapKind, won } from "../game/engine.ts";
import { weigh } from "../game/closer.ts";
import { intro } from "../game/past.ts";
import { answer, reply as exact } from "../game/reply.ts";
import { ASK, notice } from "../game/talk.ts";
import { Art, Btn, Face, GroupPick, Screen, Stars, Tabs, useGame } from "./kit.tsx";

const PARTS = ["Meeting", "Singing", "Dance", "Choose"];
/** Which stars belong to each part: the talk, then singing and emotion, then dance and visuals. */
const MARKS: [string, number][][] = [[["Your stars", 4]], [["Singing", 0], ["Emotion", 1]], [["Dance", 2], ["Visuals", 3]]];
const WALK = 2300;
/** The colour of the audition room's door and sign. */
export const HALL = "#ef7fb4";

/** What Kiwi noticed, to help you decide. */
function hint(i: Idol, step: number): string {
  const [v, d, , c] = i.s;
  if (step === 1) return `${v >= 50 ? "On the tune all the way." : v >= 32 ? "A few notes slipped." : "Missed a lot of notes."} ${c >= 50 ? "You could feel the words." : "Looked a little nervous."}`;
  return `${d >= 50 ? "Sharp and right on the beat." : d >= 32 ? "Nice, but a bit late at times." : "Late, and forgot some moves."} ${c >= 50 ? "Lights up the room." : "Quiet on stage so far."}`;
}

export function Audition() {
  const { s } = useGame();
  const h = s.hall;
  // Kept here, so talking to someone again doesn't undo your choices
  const [ids, setIds] = useState<number[]>([]);
  if (!h || !s.audition.length) return <Invite />;
  if (h.step === 3) return h.see === undefined ? <Board ids={ids} setIds={setIds} /> : <Room key={`again${h.see}`} who={h.see} />;
  return <Room key={h.step} />;
}

function Invite() {
  const { s, act, back } = useGame();
  const full = s.trainees.length >= MAX_TRAINEES;
  const fee = auditionFee(s);
  const later = s.groups.length + s.past.length > 0;
  return (
    <Screen
      title="New audition"
      sub={`Up to ${LINE} people come in one by one, ${fee ? `for ${won(fee)}` : "for free this time"}`}
      onBack={back}
      art={<Art live label="The empty audition room" draw={(x, w, h, dpr, t) => hall(x, w, h, dpr, t, { walk: 1, c: HALL })} />}
    >
      <p className="rounded-2xl border-2 border-line bg-panel p-3 text-sm">{full ? "All your trainee places are taken. Form a group or let someone go first." : later ? "A new group starts with its own audition. Everyone who comes is new, nobody from an earlier one. Girl group or boy group?" : "Girl group or boy group? Press one and the audition starts."}</p>
      <GroupPick off={full} onPick={(b) => act((d) => hold(d, false, b))} />
    </Screen>
  );
}

const hello = (i: Idol) => HELLO[i.id % HELLO.length]!.replace("{n}", i.n).replace("{a}", String(i.age)) + " " + intro(i);
/** Everything said so far, newest at the bottom, like a script. */
function Script({ i, lines }: { i: Idol; lines: Line[] }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [lines.length, i.id]);
  return (
    <div ref={box} className="h-19 shrink-0 overflow-y-auto rounded-2xl border-2 border-line bg-panel px-3 py-1.5 text-sm leading-snug" aria-live="polite" aria-label="What was said">
      {lines.map(([who, text], k) => (
        <p key={k} className={who === 2 ? "text-xs text-muted" : k === lines.length - 1 ? "font-bold" : ""}>{who === 2 ? null : <b className={who ? "text-accent" : "text-ink"}>{who ? i.n : "You"}: </b>}{text}</p>
      ))}
    </div>
  );
}

/** Someone in front of your desk. With `who`, they were called back in from the board. */
function Room({ who }: { who?: number }) {
  const { s, act, back } = useGame();
  const { muted, toggle } = useSound();
  const h = s.hall!;
  const again = who !== undefined;
  const i = (again ? s.audition.find((p) => p.id === who) : s.audition[h.at]) ?? s.audition[0]!;
  const [tab, setTab] = useState(0);
  const step = again ? tab : h.step;
  const [word, setWord] = useState({ line: 0, at: -1 });
  const [round, setRound] = useState(0);
  const [on, setOn] = useState(false);
  const [page, setPage] = useState(0);
  const [text, setText] = useState("");
  // Who you leaned in to look at. A new person always starts from your chair
  const [close, setClose] = useState<number>();
  const near = useRef({ v: 0, at: 0 });
  const since = useRef(performance.now());
  const spoke = useRef(0);
  const tick = useRef<() => number>(() => -1);
  const now = useRef(i.id);
  const gone = useRef<Dancer>(undefined);
  const seen = useRef<Dancer>(lookOf(i));
  if (now.current !== i.id) {
    now.current = i.id;
    gone.current = seen.current;
    seen.current = lookOf(i);
    since.current = performance.now();
  }
  // Songs are spread out by chance, so only now and then do two people sing the same one
  const pick = (h.song + ((i.id * 2654435761) >>> 13)) % TUNES.length;
  const tune = TUNES[pick]!;
  useEffect(() => {
    setWord({ line: 0, at: -1 });
    tick.current = () => -1;
    const wait = Math.max(60, WALK - (performance.now() - since.current));
    if (!step) {
      const k = window.setTimeout(() => { spoke.current = performance.now(); }, wait + 900);
      return () => window.clearTimeout(k);
    }
    let timer = 0;
    let off = stop;
    const start = window.setTimeout(() => {
      const p = step === 1 ? solo(pick, singer(i), muted) : play(cover((i.id * 5) % 6), { muted, what: "chorus", low: i.man });
      const end = step === 1 ? beats(pick) : 16;
      off = () => { p.stop(); stop(); };
      tick.current = p.beat;
      setOn(true);
      timer = window.setInterval(() => {
        const b = p.beat();
        if (step === 1) setWord((w) => { const n = place(pick, b); return n.line === w.line && n.at === w.at ? w : n; });
        if (b < end) return;
        window.clearInterval(timer);
        off();
        tick.current = () => -1;
        setOn(false);
      }, 60);
    }, wait);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
      off();
      setOn(false);
    };
    // One turn per person, song and replay
  }, [i.id, step, pick, round, muted]);
  const move = (all: boolean) => {
    if (!muted) wake();
    setText("");
    act((d) => { if (all) d.hall!.at = d.audition.length - 1; callNext(d); });
  };
  const leave = () => act((d) => { d.hall!.see = undefined; });
  const last = !again && h.at === s.audition.length - 1;
  const then = ["Now they sing", "Now they dance", "See the board"][h.step] ?? "";
  const marks = h.rate[i.id] ?? [];
  const lines: Line[] = [[1, hello(i)], ...(h.talk[i.id] ?? [])];
  const reply = (you: Line, back: Line) => {
    spoke.current = performance.now();
    act((d) => said(d, i.id, you, back));
  };
  const turn = lines.filter((l) => l[0] === 1).length;
  const send = () => {
    if (!text.trim()) return;
    const w = weigh(text);
    setText("");
    if (w.how === "held") return act((d) => said(d, i.id, [2, notice(w.why!)]));
    const typed = text.trim().slice(0, 80);
    const own = exact(i, text, turn);
    reply(w.how === "sent" || own?.show ? [0, typed.charAt(0).toUpperCase() + typed.slice(1)] : [2, "You asked about something else."], [1, own?.say ?? answer(i, w.topic, turn)]);
  };
  const skill = i.s[1] / 100;
  const stars = MARKS[step]!.map(([label, k]) => <Stars key={label} label={label} value={marks[k] ?? 0} onPick={(v) => act((d) => rate(d, i.id, k, v))} />);
  const some = ASK.slice(page * 3, page * 3 + 3);
  return (
    <Screen
      title={i.n}
      sub={again ? `${i.age}, ${i.from}. Back in the room` : `${h.at + 1} of ${s.audition.length}. ${PARTS[h.step]}. ${i.age}, ${i.from}`}
      onBack={again ? leave : back}
      right={again ? <Btn kind="main" className="text-xs!" onClick={leave}>To the board</Btn> : last ? null : <Btn kind="line" className="text-xs!" label={`Skip ahead: ${then}`} onClick={() => move(true)}>Skip part</Btn>}
      art={
        <>
          <Art
            live
            label={`The audition room from your desk. ${i.n} stands in front of you.${damaged.length ? ` Voice lines damaged: ${damaged.join(" ")}` : ""}`}
            draw={(x, w, hh, dpr, t) => {
              const b = tick.current();
              const here = performance.now() - since.current;
              const talking = performance.now() - spoke.current < 1900 && spoke.current > 0;
              let pose: Pose = idle(t, i.id % 5);
              let mood: Mood = talking ? "talk" : "smile";
              const hi = (here - WALK) / 1500;
              if (!step && !again && hi > 0 && hi < 1) pose = bow(hi);
              if (step === 2 && b >= 0) {
                const first = i.id * 3;
                const v = attempt([first % MOVES.length, (first + 1) % MOVES.length], b, skill, i.id, t);
                pose = { ...v.pose, x: v.pose.x + v.step * 0.5 };
                if (v.oops) mood = "sad";
              } else if (step === 1 && b >= 0) {
                const g = Math.sin((b * Math.PI) / 2);
                // Arms loose, opening a little with the song
                pose = { ...idle(t, 0), x: g * 7, hip: g * 3, lean: g * 2, look: g * 6, nod: g * 3, yaw: 0, la: 15 + Math.max(0, g) * 15, lf: 12 + Math.max(0, g) * 30, ra: 15 + Math.max(0, -g) * 15, rf: 12 + Math.max(0, -g) * 30 };
                if (b > 1 && b < beats(pick) - 0.4) mood = "sing";
              }
              const zoom = near.current;
              const move = Math.min(0.1, (performance.now() - zoom.at) / 1000) * 1.8;
              zoom.at = performance.now();
              zoom.v = here < WALK ? 0 : Math.max(0, Math.min(1, zoom.v + (close === i.id && step < 2 ? move : -move)));
              hall(x, w, hh, dpr, t, { near: zoom.v, now: lookOf(i), gone: gone.current, walk: Math.min(1, here / WALK), pose, mood, c: HALL });
            }}
          />
          {again ? null : <SwitchKind className="absolute! top-2 left-2" />}
          {step < 2 ? <Btn kind="line" className="absolute! top-2 right-2 text-xs! shadow-lg" label={close === i.id ? "Back to your desk" : `Look closer at ${i.n}'s face and hair`} onClick={() => setClose(close === i.id ? undefined : i.id)}>{close === i.id ? "− Back" : "+ Closer"}</Btn> : null}
          {!again && earlier(s) ? <Btn className="absolute! bottom-2 left-2 text-xs! shadow-lg" label={`Go back to ${earlier(s)!.n}`} onClick={() => { setText(""); act(callBack); }}>‹ Back to {earlier(s)!.n}</Btn> : null}
          {step && muted ? <Btn kind="main" className="absolute! bottom-2 right-2 px-4 whitespace-nowrap shadow-lg" onClick={() => { wake(); toggle(); }}>{step === 1 ? "Turn sound on to hear them" : "Turn sound on"}</Btn> : null}
        </>
      }
    >
      {again ? <Tabs list={["Talk", "Sing", "Dance"]} value={tab} onPick={(v) => { if (!muted) wake(); setTab(v); setRound(round + 1); }} /> : null}
      {step === 0 ? <Script i={i} lines={lines} /> : step === 1 ? (
        <p className="rounded-2xl border-2 border-line bg-panel px-2 py-1 text-center text-base leading-tight font-bold" aria-label={tune.lines[word.line]!.w.join(" ").replace(/- /g, "")}>
          {tune.lines[word.line]!.w.map((w, k) => <span key={k} className={k === word.at && on ? "text-accent underline" : k < word.at || !on ? "" : "text-muted"}>{w.endsWith("-") ? w.slice(0, -1) : `${w} `}</span>)}
        </p>
      ) : null}
      {step ? <p className="px-1 text-center text-xs leading-tight text-muted"><b>Kiwi:</b> {hint(i, step)}</p> : null}
      {stars}
      {step === 2 ? <p className="px-1 text-center text-[11px] leading-tight text-muted">Visuals means style and stage presence.</p> : null}
      {step === 0 ? (
        <>
          <div className="grid grid-cols-4 gap-1.5">
            {some.map((a) => <Btn key={a.q} className="px-1! text-xs!" label={a.say} onClick={() => reply([0, a.say], [1, answer(i, a.t)])}>{a.q}</Btn>)}
            <Btn kind="line" className="px-1! text-xs!" label="More questions" onClick={() => setPage((page + 1) % Math.ceil(ASK.length / 3))}>More ›</Btn>
          </div>
          <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={text} maxLength={80} aria-label={`Type a message to ${i.n}`} placeholder={`Say something to ${i.n}`} autoComplete="off" enterKeyHint="send" onChange={(e) => setText(e.target.value)} className="h-11 min-w-0 flex-1 rounded-2xl border-2 border-line bg-panel px-3 text-base outline-none placeholder:text-muted focus:border-accent" />
            <Btn off={!text.trim()} onClick={send}>Send</Btn>
          </form>
        </>
      ) : null}
      <div className={`grid gap-1.5 ${step === 1 && !again ? "grid-cols-4" : again ? (step === 1 ? "grid-cols-2" : "grid-cols-1") : step ? "grid-cols-3" : "grid-cols-[1fr_2fr]"} ${again && !step ? "hidden" : ""}`}>
        {step === 1 ? <Btn className="text-xs!" label={`Song: ${tune.t}. Change song`} onClick={() => act((d) => { d.hall!.song = (h.song + 1) % TUNES.length; })}>Other song</Btn> : null}
        {again ? null : <Btn kind="line" className="text-xs!" off={s.audition.length < 5} label={`Send ${i.n} home`} onClick={() => act((d) => pass(d, i.id))}>Send home</Btn>}
        {step ? <Btn className="text-xs!" onClick={() => setRound(round + 1)}>{step === 1 ? "Sing again" : "Dance again"}</Btn> : null}
        {again ? null : <Btn kind="main" className={last ? "text-xs!" : ""} onClick={() => move(false)}>{last ? then : step ? "Next" : "Thank you. Next, please"}</Btn>}
      </div>
    </Screen>
  );
}

/** Pressed the wrong one? This changes between girls and boys until the survival show starts. */
function SwitchKind({ className = "" }: { className?: string }) {
  const { s, act } = useGame();
  const to = s.hall!.boys ? "girl" : "boy";
  return <Btn kind="line" className={`text-xs! ${className}`} label={`Change to a ${to} group`} onClick={() => act(swapKind)}>⇄ {to === "boy" ? "Boy" : "Girl"} group</Btn>;
}

/** Everyone's picture with your stars, where you decide who goes into the show. */
function Board({ ids, setIds }: { ids: number[]; setIds: (v: number[]) => void }) {
  const { s, act, back, go } = useGame();
  const h = s.hall!;
  const [last, setLast] = useState<number>();
  const list = [...s.audition].sort((a, b) => rated(s, b.id) - rated(s, a.id));
  const i = list.find((p) => p.id === last);
  const max = places(s);
  const tap = (id: number) => {
    setLast(id);
    setIds(ids.includes(id) ? ids.filter((x) => x !== id) : ids.length < max ? [...ids, id] : ids);
  };
  const marks = i ? (h.rate[i.id] ?? []) : [];
  const words = [["Talk", 4], ["Singing", 0], ["Emotion", 1], ["Dance", 2], ["Visuals", 3]] as const;
  return (
    <Screen title="Your audition board" sub={ids.length >= max ? `All ${max} places in the show are taken` : `${list.length} ${h.boys ? "boys" : "girls"}, ${max} places in the show. ${ids.length} picked`} onBack={back} right={<SwitchKind />}>
      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-6 gap-1 rounded-2xl border-2 border-line bg-cork p-1 side:grid-cols-8 [@media(max-height:480px)]:grid-cols-12">
        {list.map((p) => {
          const on = ids.includes(p.id);
          const n = rated(s, p.id);
          return (
            <button key={p.id} type="button" aria-pressed={on} aria-label={`${p.n}, ${n ? `${n.toFixed(1)} stars` : "no stars yet"}${on ? ", picked" : ""}`} onClick={() => tap(p.id)} className={`relative flex min-h-0 flex-col overflow-hidden rounded-lg bg-panel shadow-sm ${on ? "ring-3 ring-accent" : p.id === last ? "ring-2 ring-ink" : ""}`}>
              <Face d={lookOf(p)} mood={on ? "joy" : "smile"} c={on ? "#ffb0d3" : "#dfe6fb"} className="min-h-0 w-full flex-1" />
              {on ? <span className="absolute top-0.5 right-0.5 grid size-4 place-items-center rounded-full bg-accent text-[10px] text-white">✓</span> : null}
              <span className="w-full truncate px-0.5 text-center text-[11px] leading-tight font-bold">{p.n}</span>
              <span className={`w-full truncate text-center text-[11px] leading-tight font-bold ${n ? "text-star" : "text-muted"}`}>{n ? `★ ${n.toFixed(1)}` : "No stars"}</span>
            </button>
          );
        })}
      </div>
      <div className="flex min-h-12 items-center gap-2">
        <p className="line-clamp-3 min-w-0 flex-1 px-1 text-xs leading-tight">
          {i ? <><b>{i.n}, {i.age}, {i.from}.</b> {TRAITS[i.trait]!.n}. {marks.some(Boolean) ? words.filter(([, k]) => marks[k]).map(([w, k]) => `${w} ${marks[k]}`).join(", ") : "No stars yet"}.</> : "Tap the people who go into your survival show. You can call anyone back in to talk again."}
        </p>
        {i ? <Btn className="shrink-0 text-xs!" onClick={() => act((d) => { d.hall!.see = i.id; })}>Talk again</Btn> : null}
      </div>
      <Btn kind="main" onClick={() => { const n = act((d) => { const b = d.hall!.boys; finish(d, ids); return side(d, b).length; }); back(); if (ids.length && n >= 4 && (!s.show || s.show.phase === "done")) go({ k: "show" }); }}>{ids.length ? `Send ${ids.length} to the survival show${s.cash >= ids.length * SIGN ? ` for ${won(ids.length * SIGN)}` : ""}` : "Send everyone home"}</Btn>
    </Screen>
  );
}
