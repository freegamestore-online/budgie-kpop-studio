import { useEffect, useRef, useState } from "react";
import { LOGO_FONTS, LOGO_LAYOUTS, LOGO_MARKS, logo } from "../art/goods.ts";
import { dance, MOVES } from "../art/pose.ts";
import { doll, lineup, perform, type Show as Stage } from "../art/stage.ts";
import { type Player, play, stop } from "../audio/synth.ts";
import { COACHES, CONCEPTS, COVER_SONGS, FANDOMS, GENRES, GROUP_NAMES, STATS, TRAITS } from "../game/data.ts";
import { balance, coachDay, cover, crew, type Draft, draft, endRound, form, lookOf, MAX_TRAINEES, mixTeams, openShow, pick, rnd, shift, sign, SIGN, SIZE, startPractice, suggest, type Song, type Team, who, won } from "../game/engine.ts";
import { Art, Bar, Btn, cast, Colour, Face, Field, Parts, Pick, room, Screen, step, Tabs, useGame } from "./kit.tsx";

/** Stop the music whenever a screen closes. */
export const useQuiet = () => useEffect(() => stop, []);

export function Audition() {
  const { s, act, back, go, muted } = useGame();
  const [at, setAt] = useState(0);
  const [doing, setDoing] = useState(-1);
  const since = useRef(0);
  useQuiet();
  const list = s.audition;
  const i = list[at % Math.max(1, list.length)];
  if (!i) return (
    <Screen title="Auditions" onBack={back}>
      <p className="m-auto text-center text-muted">Everyone has been seen.</p>
      <Btn kind="main" onClick={back}>Back to the studio</Btn>
    </Screen>
  );
  const seen = (k: number) => !!s.seen[`t${i.id}-${k}`];
  const test = (k: number) => {
    if (!seen(k)) act((d) => { d.seen[`t${i.id}-${k}`] = true; d.tests--; });
    setDoing(k);
    since.current = performance.now();
    const p = play(cover([5, 3, 4][k]!), { muted, what: (["verse", "chorus", "rap"] as const)[k]!, low: i.man });
    window.setTimeout(() => setDoing((x) => (p.beat() >= 8 ? -1 : x)), 5200);
  };
  const move = (d: number) => {
    stop();
    setDoing(-1);
    setAt(step(at % list.length, d, list.length));
  };
  const full = s.trainees.length >= MAX_TRAINEES;
  return (
    <Screen
      title={`${i.n} ${i.h}`}
      sub={`${i.age}, ${i.from}`}
      onBack={back}
      right={<span className="pr-1 text-right text-xs text-muted">{(at % list.length) + 1} of {list.length}<br />{s.tests} tests left</span>}
      art={
        <>
          <Art
            live
            label={`${i.n} at the audition`}
            draw={(x, w, h, dpr, t) => {
              room(x, w, h, "#8ecab0", "#f4efe4");
              const b = (performance.now() - since.current) / 480;
              if (doing === 1) {
                const z = Math.min(w / 330, (h * 0.93) / 700);
                x.save();
                x.translate(w / 2, h * 0.95);
                x.scale(z, z);
                doll(lookOf(i), z * dpr).draw(x, dance(MOVES[(i.id * 3 + Math.floor(b / 8)) % MOVES.length]!, b), "smile");
                x.restore();
              } else lineup(x, [lookOf(i)], w, h, dpr, t, 0, doing >= 0 && b % 1 < 0.65 ? "sing" : "smile", 0.95);
            }}
          />
          <Btn onClick={() => move(-1)} label="Previous person" className="absolute top-1/2 left-2 text-xl">‹</Btn>
          <Btn onClick={() => move(1)} label="Next person" className="absolute top-1/2 right-2 text-xl">›</Btn>
        </>
      }
    >
      <div className="grid grid-cols-3 gap-1.5">
        {["Sing", "Dance", "Rap"].map((n, k) => <Btn key={n} on={doing === k} off={!seen(k) && s.tests < 1} onClick={() => test(k)}>{n}</Btn>)}
      </div>
      <div className="space-y-1 rounded-xl bg-panel p-2">
        {STATS.map((n, k) => <Bar key={n} n={n} v={k === 3 || seen(k) ? i.s[k as 0] : null} />)}
        <p className="truncate text-xs text-muted"><b>{TRAITS[i.trait]!.n}.</b> {TRAITS[i.trait]!.d}</p>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <Btn onClick={() => { back(); if (s.trainees.length >= 4 && !s.show && !s.groups.length) go({ k: "show" }); }}>Done, {s.trainees.length} signed</Btn>
        <Btn kind="main" off={full || s.cash < SIGN} onClick={() => { stop(); setDoing(-1); act((d) => sign(d, i.id)); }}>{full ? "No places left" : `Sign for ${won(SIGN)}`}</Btn>
      </div>
    </Screen>
  );
}

/** A song played by dancers. Calls back when it ends or is skipped. */
export function Performance({ show, song, long, title, onEnd }: { show: Stage; song: Song; long: boolean; title: string; onEnd: () => void }) {
  const { muted } = useGame();
  const player = useRef<Player>(null);
  const done = useRef(false);
  const [words, setWords] = useState("");
  const [go, setGo] = useState(false);
  const start = () => {
    player.current = play(song, { muted, what: long, low: show.cast.filter((d) => d.look.man).length * 2 > show.cast.length });
    setGo(true);
  };
  const end = () => {
    if (done.current) return;
    done.current = true;
    stop();
    onEnd();
  };
  useQuiet();
  useEffect(() => {
    if (!go) return;
    const timer = window.setInterval(() => {
      const p = player.current!;
      const b = p.beat();
      if (b >= p.length) return end();
      const k = p.at(b).kind;
      setWords(k === "verse" ? song.words[0] : k === "chorus" ? song.words[1] : k === "rap" ? song.words[2] : "");
    }, 200);
    return () => window.clearInterval(timer);
  });
  return (
    <div className="absolute inset-0 bg-black">
      <Art
        live
        label={`${title} on stage`}
        draw={(x, w, h, dpr, t) => {
          const p = player.current;
          const b = p ? p.beat() : -1;
          const k = p && b >= 0 ? p.at(b).kind : "intro";
          const lead = k === "verse" ? song.parts[0] : k === "rap" ? song.parts[2] : k === "chorus" ? song.parts[1].slice(0, 3) : [];
          perform(x, show, w, h, dpr, t, b, lead, k === "chorus" ? 1 : 0.35);
        }}
      />
      <p className="pointer-events-none absolute inset-x-4 bottom-20 text-center text-base font-bold text-white [text-shadow:0_1px_6px_#000]">{words}</p>
      <div className="absolute inset-x-3 bottom-3 mx-auto flex max-w-md gap-2">
        {go ? null : <Btn kind="main" className="flex-1" onClick={start}>Start {song.title}</Btn>}
        <Btn className={go ? "ml-auto" : ""} onClick={end}>Skip</Btn>
      </div>
    </div>
  );
}

const TEAM = [["#e8505b", "#ffb0a0"], ["#3a6fd8", "#9fd0ff"], ["#e0a030", "#ffe39a"]] as const;
const LETTER = ["A", "B", "C"];
export function ShowFlow() {
  const { s, act, back, home, go } = useGame();
  const [turn, setTurn] = useState(0);
  const [stage, setStage] = useState<"walk" | "marks" | "table">("walk");
  const [coach, setCoach] = useState([0, 1, 2]);
  const show = s.show;
  if (!show) return (
    <Screen
      title="Survival show"
      sub="Private, just for your company"
      onBack={back}
      art={<Art live label="Your trainees" draw={(x, w, h, dpr, t) => { room(x, w, h, "#4a3a78", "#c9b8e8"); lineup(x, cast(s.trainees.slice(0, 9)), w, h, dpr, t, 0, "smile"); }} />}
    >
      <ul className="list-disc space-y-1 rounded-xl bg-panel p-3 pl-7 text-sm">
        <li>Split your trainees into teams and pick a hit song for each.</li>
        <li>Send them to coaches for three days.</li>
        <li>Watch them perform, see who works well together, give a heart.</li>
        <li>After three rounds, choose your line-up.</li>
      </ul>
      <Btn kind="main" off={s.trainees.length < 4} onClick={() => act(openShow)}>{s.trainees.length < 4 ? "You need 4 trainees" : "Start round 1"}</Btn>
    </Screen>
  );
  const teams = show.teams;
  if (show.phase === "teams") return (
    <Screen title={`Round ${show.round}: teams`} sub="Tap someone to move them to the next team" onBack={back}>
      <div className={`grid min-h-0 flex-1 gap-1.5 ${teams.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {teams.map((t, k) => (
          <div key={LETTER[k]} className="flex min-h-0 flex-col gap-1 rounded-2xl bg-panel p-1.5">
            <Btn onClick={() => act((d) => { d.show!.teams[k]!.song = step(t.song, 1, COVER_SONGS.length); })} label={`Team ${LETTER[k]}: change song`} className="flex-col">
              <span>Team {LETTER[k]}</span>
              <span className="text-[11px] font-normal">{COVER_SONGS[t.song]!.t}, {GENRES[COVER_SONGS[t.song]!.g]!.n}</span>
            </Btn>
            <div className="grid min-h-0 flex-1 auto-rows-[minmax(0,6rem)] grid-cols-2 gap-1 side:auto-rows-[minmax(0,1fr)] side:grid-cols-4">
              {crew(s, t.ids).map((i) => (
                <button key={i.id} type="button" onClick={() => act((d) => shift(d, i.id))} className="flex min-h-0 flex-col overflow-hidden rounded-lg bg-paper active:scale-95">
                  <Face d={lookOf(i)} c={TEAM[k]![1]} className="min-h-0 w-full flex-1" />
                  <span className="w-full truncate text-center text-[11px] font-bold">{i.n}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-1.5">
        <Btn onClick={() => act((d) => mixTeams(d, teams.length))}>Mix them</Btn>
        <Btn off={s.trainees.length < 6} onClick={() => act((d) => mixTeams(d, teams.length === 3 ? 2 : 3))}>{teams.length === 3 ? "2 teams" : "3 teams"}</Btn>
        <Btn kind="main" off={teams.some((t) => t.ids.length < 2)} onClick={() => act(startPractice)}>Practise</Btn>
      </div>
    </Screen>
  );
  if (show.phase === "practice") return (
    <Screen title={`Practice day ${show.day} of 3`} sub="Choose a coach for each team" onBack={back}>
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-1.5 side:flex-row">
        {teams.map((t, k) => {
          const g = GENRES[COVER_SONGS[t.song]!.g]!;
          const need = STATS.slice(0, 3).filter((_, j) => g.w[j as 0] >= 4).join(" and ");
          return (
            <div key={LETTER[k]} className="min-h-0 flex-1 overflow-hidden rounded-2xl bg-panel p-2 side:flex side:flex-col side:justify-center">
              <div className="mb-1 flex items-center gap-2">
                <span className="min-w-0 flex-1 text-sm leading-tight"><b>Team {LETTER[k]}</b>, {COVER_SONGS[t.song]!.t}<span className="block text-xs text-muted">Needs {need.toLowerCase()}. Energy {Math.round(crew(s, t.ids).reduce((a, i) => a + i.en, 0) / Math.max(1, t.ids.length))}, mood {Math.round(t.mood)}.</span></span>
              </div>
              <div className="mb-1 grid grid-cols-4 gap-1 text-center text-[11px] leading-tight text-muted">
                {t.learn.map((v, j) => <span key={COACHES[j]!.n}><b className="text-ink">{Math.round(v)}</b> {COACHES[j]!.n}</span>)}
              </div>
              <Pick label={COACHES[coach[k]!]!.d} value={`${COACHES[coach[k]!]!.n}${coach[k]! < 4 ? " coach" : ""}`} onStep={(d) => setCoach(coach.map((c, j) => (j === k ? step(c, d, COACHES.length) : c)))} className="bg-paper!" />
              <p className="mt-1 line-clamp-2 min-h-4 text-xs text-muted">{t.log}</p>
            </div>
          );
        })}
      </div>
      <Btn kind="main" onClick={() => { act((d) => coachDay(d, coach)); setTurn(0); setStage("walk"); }}>{show.day === 3 ? "Last practice, then the stage" : "Practise today"}</Btn>
    </Screen>
  );
  if (show.phase === "perform") {
    const t: Team = teams[turn] ?? teams[0]!;
    const m = crew(s, t.ids);
    if (stage === "walk") {
      const song = cover(t.song);
      song.parts = [m.slice(0, 2).map((i) => i.id), m.map((i) => i.id), m.slice(-1).map((i) => i.id)];
      const feel = GENRES[song.genre]!.feel;
      const moves = MOVES.flatMap((v, i) => (v.feel === feel ? [i] : []));
      return <Performance key={`${show.round}-${turn}`} title={`Team ${LETTER[turn]}`} song={song} long={false} onEnd={() => setStage("marks")} show={{ cast: cast(m), moves, form: m.length < 4 ? 1 : 0, c1: TEAM[turn]![0], c2: TEAM[turn]![1], fans: 0 }} />;
    }
    if (stage === "marks") return (
      <Screen title={`Team ${LETTER[turn]}: ${t.score} points`} sub={`${COVER_SONGS[t.song]!.t}, best on stage: ${who(s, t.mvp!)?.n ?? ""}`}>
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 side:grid side:grid-cols-2">
          <Parts parts={t.parts!} />
          <div className="space-y-1.5">
            <div className="rounded-xl bg-panel p-2 text-sm">
              {t.sparks.map((p) => <div key={`${p.a}${p.b}`} className="flex justify-between"><span>{who(s, p.a)?.n} and {who(s, p.b)?.n}</span><b className={p.v < 42 ? "text-danger" : p.v >= 60 ? "text-success" : ""}>{p.v >= 60 ? "great" : p.v >= 42 ? "fine" : "clash"} {p.v}</b></div>)}
            </div>
            <p className="text-xs font-bold">Give your heart to one of them</p>
            <div className="grid grid-cols-4 gap-1">
              {m.slice(0, 8).map((i) => (
                <button key={i.id} type="button" aria-pressed={t.heart === i.id} onClick={() => act((d) => { d.show!.teams[turn]!.heart = i.id; })} className={`relative flex h-19 flex-col overflow-hidden rounded-lg bg-panel ${t.heart === i.id ? "ring-3 ring-accent" : ""} side:h-14`}>
                  <Face d={lookOf(i)} mood="smile" c={TEAM[turn]![1]} className="min-h-0 w-full flex-1" />
                  <span className="w-full truncate text-center text-[11px] font-bold">{t.heart === i.id ? "♥ " : ""}{i.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <Btn kind="main" onClick={() => { if (turn + 1 < teams.length) { setTurn(turn + 1); setStage("walk"); } else setStage("table"); }}>{turn + 1 < teams.length ? `Next: team ${LETTER[turn + 1]}` : "See the round result"}</Btn>
      </Screen>
    );
    const best = [...teams].sort((a, b) => b.score! - a.score!);
    return (
      <Screen
        title={`Team ${LETTER[teams.indexOf(best[0]!)]} wins round ${show.round}`}
        sub={best.map((b) => `Team ${LETTER[teams.indexOf(b)]} ${b.score}`).join(", ")}
        art={<Art live label="The winning team" draw={(x, w, h, dpr, time) => { room(x, w, h, TEAM[teams.indexOf(best[0]!)]![0], TEAM[teams.indexOf(best[0]!)]![1]); lineup(x, cast(crew(s, best[0]!.ids)), w, h, dpr, time, 0, "smile"); }} />}
      >
        <p className="rounded-xl bg-panel p-3 text-sm">{show.round < 3 ? "Next round is next week. Mix the teams again to learn who else fits." : "That was the final round. You have seen everyone. Now choose who debuts."}</p>
        {show.round < 3 ? (
          <div className="grid grid-cols-2 gap-1.5">
            <Btn onClick={() => { act((d) => { endRound(d); d.show!.phase = "done"; d.helped |= 1; }); go({ k: "form" }); }}>Finish early</Btn>
            <Btn kind="main" onClick={() => { act(endRound); home(0); }}>Back to the studio</Btn>
          </div>
        ) : <Btn kind="main" onClick={() => { act(endRound); go({ k: "form" }); }}>Choose the line-up</Btn>}
      </Screen>
    );
  }
  return (
    <Screen title="Survival show" onBack={back}>
      <p className="m-auto text-center text-muted">{show.phase === "wait" ? `Round ${show.round} starts next week.` : "The show is over. Form a group with the people you liked."}</p>
      {show.phase === "done" ? <Btn kind="main" onClick={() => go({ k: "form" })}>Choose the line-up</Btn> : null}
      {show.phase === "done" ? <Btn onClick={() => { act((d) => { d.show = undefined; }); back(); }}>Close the show</Btn> : null}
    </Screen>
  );
}

export function Form() {
  const { s, act, back, home, go } = useGame();
  const [d, setD] = useState<Draft>(() => draft(structuredClone(s)));
  const [size, setSize] = useState(Math.min(5, s.trainees.length));
  const [page, setPage] = useState(0);
  const m = crew(s, d.ids);
  const b = balance(s, m);
  const points = s.show?.points ?? {};
  const list = [...s.trainees].sort((a, z) => (points[z.id] ?? 0) - (points[a.id] ?? 0));
  const flip = (id: number) => setD({ ...d, ids: d.ids.includes(id) ? d.ids.filter((x) => x !== id) : d.ids.length < size ? [...d.ids, id] : d.ids });
  const max = Math.min(SIZE[1], s.trainees.length);
  const c = CONCEPTS[d.concept]!;
  const tone = (c1: string, c2: string) => setD({ ...d, c1, c2, logo: { ...d.logo, c: c1, c2 } });
  const picked = d.ids.length === size;
  return page === 0 ? (
    <Screen title="Choose the line-up" sub={Object.keys(points).length ? "Best of the survival show first" : `${d.ids.length} of ${size} picked`} onBack={back}>
      <div className="flex gap-1.5">
        <Pick label="Members" value={size} className="flex-1" onStep={(k) => { const n = Math.max(SIZE[0], Math.min(max, size + k)); setSize(n); setD({ ...d, ids: d.ids.slice(0, n) }); }} />
        <Btn onClick={() => setD({ ...d, ids: suggest(s, size) })}>Suggest</Btn>
      </div>
      <div className="grid min-h-0 flex-1 auto-rows-fr grid-cols-4 gap-1 side:grid-cols-8">
        {list.map((i) => {
          const on = d.ids.includes(i.id);
          const k = i.s.indexOf(Math.max(...i.s));
          return (
            <button key={i.id} type="button" aria-pressed={on} onClick={() => flip(i.id)} className={`flex min-h-0 flex-col overflow-hidden rounded-lg bg-panel ${on ? "ring-3 ring-accent" : ""}`}>
              <Face d={lookOf(i)} c={on ? "#8ee0a8" : "#d8e6de"} className="min-h-0 w-full flex-1" />
              <span className="w-full truncate text-center text-[11px] leading-tight font-bold">{i.n}</span>
              <span className="w-full truncate text-center text-[10px] leading-tight text-muted">{STATS[k]} {Math.round(i.s[k]!)}</span>
            </button>
          );
        })}
      </div>
      <div className="rounded-xl bg-panel p-2">
        <Bar n="Balance" v={b.total} tone={b.total < 45 ? "bg-danger" : b.total < 62 ? "bg-warning" : "bg-success"} />
        <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-tight text-muted">{b.notes[0]}</p>
      </div>
      <Btn kind="main" off={!picked || size < 2} onClick={() => setPage(1)}>{picked ? "These are the members" : `Pick ${size - d.ids.length} more`}</Btn>
    </Screen>
  ) : page === 1 ? (
    <Screen
      title="Name and logo"
      onBack={() => setPage(0)}
      art={<Art label="Logo and members" draw={(x, w, h, dpr) => { room(x, w, h, "#ffffff", "#f1eef6"); logo(x, d.logo, d.name || "Your group", w / 2, h * 0.2, w * 0.7, h * 0.32); lineup(x, cast(m), w, h, dpr, 0, 0, "smile", 0.97, h * 0.37); }} />}
    >
      <Field label="Group" value={d.name} onChange={(name) => setD({ ...d, name })} onDice={() => setD({ ...d, name: act((x) => pick(x, GROUP_NAMES)) })} max={16} />
      <Field label="Fandom" value={d.fandom} onChange={(fandom) => setD({ ...d, fandom })} onDice={() => setD({ ...d, fandom: act((x) => pick(x, FANDOMS)) })} max={16} />
      <LogoEdit value={d.logo} onChange={(l) => setD({ ...d, logo: l })} />
      <div className="flex gap-1.5">
        <Colour label="Colour 1" value={d.c1} onPick={(x) => tone(x, d.c2)} />
        <Colour label="Colour 2" value={d.c2} onPick={(x) => tone(d.c1, x)} />
        <Btn kind="main" off={!d.name.trim() || !d.fandom.trim()} onClick={() => setPage(2)}>Next</Btn>
      </div>
    </Screen>
  ) : (
    <Screen
      title={`Launch ${d.name}`}
      sub={`Company money ${won(s.cash)}`}
      onBack={() => setPage(1)}
      art={<Art live label="The new group" draw={(x, w, h, dpr, t) => { room(x, w, h, c.cols[0]![0], c.cols[0]![2]); logo(x, d.logo, d.name, w / 2, h * 0.14, w * 0.6, h * 0.2, "#ffffff"); lineup(x, cast(m), w, h, dpr, t, 0, "smile", 0.97, h * 0.25); }} />}
    >
      <Pick label="First concept" value={c.n} note={c.d} onStep={(k) => setD({ ...d, concept: step(d.concept, k, CONCEPTS.length) })} />
      <p className="px-1 text-xs text-muted">Suits {c.genres.map((g) => GENRES[g]!.n).join(", ")}.</p>
      <p className="px-1 text-xs font-bold">How much money does the group start with?</p>
      <Tabs list={["₩25M", "₩40M", "₩60M"]} value={[25, 40, 60].indexOf(d.purse)} onPick={(i) => setD({ ...d, purse: [25, 40, 60][i]! })} />
      <Btn kind="main" off={s.cash < d.purse} onClick={() => { const g = act((x) => form(x, d)); if (g) { home(2); go({ k: "group", id: g.id }); } }}>{s.cash < d.purse ? "The company cannot afford this" : `Form ${d.name}`}</Btn>
    </Screen>
  );
}

export function LogoEdit({ value: l, onChange }: { value: Draft["logo"]; onChange: (l: Draft["logo"]) => void }) {
  const r = useRef({ r: Date.now() | 0 });
  return (
    <div className="grid grid-cols-2 gap-1.5">
      <Pick label="Mark" value={LOGO_MARKS[l.mark]} onStep={(k) => onChange({ ...l, mark: step(l.mark, k, LOGO_MARKS.length) })} />
      <Pick label="Letters" value={LOGO_FONTS[l.font]} onStep={(k) => onChange({ ...l, font: step(l.font, k, LOGO_FONTS.length) })} />
      <Pick label="Layout" value={LOGO_LAYOUTS[l.layout]} onStep={(k) => onChange({ ...l, layout: step(l.layout, k, LOGO_LAYOUTS.length) })} />
      <Btn onClick={() => onChange({ ...l, mark: Math.floor(rnd(r.current) * 10), font: Math.floor(rnd(r.current) * 5), layout: Math.floor(rnd(r.current) * 4) })}>Surprise me</Btn>
    </div>
  );
}
