import { useEffect, useRef, useState } from "react";
import { LOGO_FONTS, LOGO_LAYOUTS, LOGO_MARKS, logo } from "../art/goods.ts";
import { MOVES } from "../art/pose.ts";
import { eye, lineup, perform, type Show as Stage } from "../art/stage.ts";
import { lines, SLIPS, slips } from "../art/troupe.ts";
import { type Player, play, sections, stop } from "../audio/synth.ts";
import { COACHES, CONCEPTS, COVER_SONGS, FANDOMS, GENRES, GROUP_NAMES, STATS } from "../game/data.ts";
import { balance, canReopen, coachDay, cover, crew, type Draft, draft, type Idol, endRound, form, front, isFresh, launchCost, line, lookOf, mixTeams, mostly, openShow, pick, reopen, rnd, shift, side, SIZE, startPractice, suggest, swapKind, type Song, type Team, who, won } from "../game/engine.ts";
import { Age, Art, Bar, Btn, cast, Colour, Face, Field, Parts, Pick, room, Screen, step, Tabs, useGame } from "./kit.tsx";

/** Stop the music whenever a screen closes. */
export const useQuiet = () => useEffect(() => stop, []);

/** A song played by dancers. Calls back when it ends or is skipped. */
export function Performance({ show, song, long, title, names, onEnd }: { show: Stage; song: Song; long: boolean; title: string; names?: (id: number) => string; onEnd: () => void }) {
  const { muted } = useGame();
  const player = useRef<Player>(null);
  const done = useRef(false);
  const [words, setWords] = useState("");
  const [note, setNote] = useState("");
  const [go, setGo] = useState(false);
  // 0 is everyone, then each member alone
  const [one, setOne] = useState(0);
  const cam = useRef(eye());
  const [stage] = useState<Stage>(() => ({ ...show, lines: lines(song.parts, sections(long), show.cast.length) }));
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
      if (!names || !stage.skill) return;
      const now = slips(stage.lines!, stage.cast.map((d) => d.id), stage.skill, b, stage.take).filter((v) => b < v.block * 8 + 7);
      setNote(now.length ? ((v) => `${names(v.id)} ${SLIPS[v.kind]}`)(now[Math.floor(((b % 8) - 1.5) / 5.5 * now.length)] ?? now[0]!) : "");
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
          cam.current.id = one ? stage.cast[one - 1]?.id : undefined;
          perform(x, stage, w, h, dpr, t, b, k === "chorus" ? 1 : 0.35, cam.current);
        }}
      />
      <p className="pointer-events-none absolute inset-x-4 bottom-20 text-center text-base font-bold text-white [text-shadow:0_1px_6px_#000]">{words}</p>
      {note ? <p className="pointer-events-none absolute inset-x-0 top-2 mx-auto w-fit max-w-[92%] rounded-full bg-white/90 px-3 py-1 text-center text-sm font-bold text-[#5d3a6e]">{note}</p> : null}
      <div className="absolute inset-x-3 bottom-3 mx-auto flex max-w-md gap-2">
        {go ? null : <Btn kind="main" className="flex-1" onClick={start}>Start {song.title}</Btn>}
        {go && names && stage.cast.length > 1 ? <Pick label="Watch" value={one ? names(stage.cast[one - 1]!.id) : "Everyone"} className="min-w-0 flex-1" onStep={(d) => setOne(step(one, d, stage.cast.length + 1))} /> : null}
        <Btn className={go ? "ml-auto" : ""} onClick={end}>Skip</Btn>
      </div>
    </div>
  );
}

/** Groups are all girls or all boys. */
const Sides = ({ boys, onPick }: { boys: boolean; onPick: (b: boolean) => void }) => <Tabs list={["Girl group", "Boy group"]} value={boys ? 1 : 0} onPick={(i) => onPick(i === 1)} />;
const TEAM = [["#f07aa8", "#ffc3da"], ["#6f9be8", "#bfdcff"], ["#e8b04a", "#ffe9ae"]] as const;
const LETTER = ["A", "B", "C"];
const partsOf = (m: Idol[]) => [m.slice(0, 2).map((i) => i.id), m.map((i) => i.id), m.slice(-1).map((i) => i.id)] as Song["parts"];
/** Who made mistakes on stage, for the marks. */
const slipped = (m: Idol[], round: number) => {
  const all = slips(lines(partsOf(m), sections(false), m.length), m.map((i) => i.id), m.map((i) => i.s[1] / 100), 32, round);
  const n = m.map((i) => ({ n: i.n, k: all.filter((v) => v.id === i.id).length })).filter((v) => v.k).sort((a, b) => b.k - a.k);
  return n.length ? `Mistakes on stage: ${n.map((v) => `${v.n} ${v.k}`).join(", ")}.` : "Nobody made a mistake on stage.";
};
export function ShowFlow() {
  const { s, act, back, go } = useGame();
  const [turn, setTurn] = useState(0);
  const [stage, setStage] = useState<"walk" | "marks" | "table">("walk");
  const [coach, setCoach] = useState([0, 1, 2]);
  const [boys, setBoys] = useState(() => (s.last !== undefined && isFresh(s, s.last) ? s.last : isFresh(s, true) ? true : isFresh(s, false) ? false : mostly(s.trainees)));
  const [sure, setSure] = useState(false);
  const pool = line(s, boys);
  const show = s.show;
  if (!show) return (
    <Screen
      title="Survival show"
      sub="Private, just for your company"
      onBack={back}
      art={<Art live label="Your trainees" draw={(x, w, h, dpr, t) => { room(x, w, h, "#c4b0f5", "#ffd0e6"); lineup(x, cast(pool.slice(0, 9)), w, h, dpr, t, 0, "smile"); }} />}
    >
      {isFresh(s, !boys) ? <Sides boys={boys} onPick={setBoys} /> : null}
      {canReopen(s) ? (sure
        ? <div className="flex items-center gap-1.5 rounded-2xl border-2 border-line p-2 text-xs"><span className="min-w-0 flex-1">Your {s.before!.ids.length} picks go back to the audition room and you get their money back. You can pick them again there.</span><Btn className="text-xs!" onClick={() => setSure(false)}>Keep</Btn><Btn kind="main" className="text-xs!" onClick={() => { act((d) => { reopen(d); swapKind(d); }); back(); go({ k: "audition" }); }}>Change</Btn></div>
        : <Btn kind="line" onClick={() => setSure(true)}>⇄ Change to a {s.before!.hall.boys ? "girl" : "boy"} group instead</Btn>) : null}
      <ul className="list-disc space-y-1 rounded-2xl bg-panel p-3 pl-7 text-sm">
        <li>These are the trainees who passed your audition.</li>
        <li>Split them into teams and pick a hit song for each.</li>
        <li>Send them to coaches for a few months.</li>
        <li>Watch them perform, see who works well together, give a heart.</li>
        <li>After three rounds, choose your line-up. The show takes a bit over a year, so everyone has a birthday.</li>
      </ul>
      {isFresh(s, boys) ? null : <Btn kind="main" onClick={() => { back(); go({ k: "audition" }); }}>Hold an audition with new people first</Btn>}
      <Btn kind="main" off={pool.length < 4 || !isFresh(s, boys)} onClick={() => act((d) => openShow(d, boys))}>{pool.length < 4 ? `You need 4 ${boys ? "boys" : "girls"}` : "Start round 1"}</Btn>
    </Screen>
  );
  const teams = show.teams;
  if (show.phase === "teams") return (
    <Screen title={`Round ${show.round}: teams`} sub={show.cake || "Tap someone to move them to the next team"} onBack={back}>
      <div className={`grid min-h-0 flex-1 gap-1.5 ${teams.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {teams.map((t, k) => (
          <div key={LETTER[k]} className="flex min-h-0 flex-col gap-1 rounded-2xl bg-panel p-1.5">
            <Btn onClick={() => act((d) => { d.show!.teams[k]!.song = step(t.song, 1, COVER_SONGS.length); })} label={`Team ${LETTER[k]}: change song`} className="flex-col">
              <span>Team {LETTER[k]}</span>
              <span className="text-[11px] font-normal">{COVER_SONGS[t.song]!.t}, {GENRES[COVER_SONGS[t.song]!.g]!.n}</span>
            </Btn>
            <div className="grid min-h-0 flex-1 auto-rows-[minmax(0,6rem)] grid-cols-2 gap-1 side:auto-rows-[minmax(0,1fr)] side:grid-cols-4">
              {crew(s, t.ids).map((i) => (
                <button key={i.id} type="button" onClick={() => act((d) => shift(d, i.id))} className="relative flex min-h-0 flex-col overflow-hidden rounded-lg bg-paper active:scale-95">
                  <Age i={i} />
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
        <Btn off={teams.flatMap((t) => t.ids).length < 6} onClick={() => act((d) => mixTeams(d, teams.length === 3 ? 2 : 3))}>{teams.length === 3 ? "2 teams" : "3 teams"}</Btn>
        <Btn kind="main" off={teams.some((t) => t.ids.length < 2)} onClick={() => act(startPractice)}>Practise</Btn>
      </div>
    </Screen>
  );
  if (show.phase === "practice") return (
    <Screen title={`Practice, month ${(show.round - 1) * 4 + show.day}`} sub={show.cake || "Choose a coach for each team"} onBack={back}>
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
      <Btn kind="main" onClick={() => { act((d) => coachDay(d, coach)); setTurn(0); setStage("walk"); }}>{show.day === 3 ? "Last practice, then the stage" : "Practise"}</Btn>
    </Screen>
  );
  if (show.phase === "perform") {
    const t: Team = teams[turn] ?? teams[0]!;
    const m = crew(s, t.ids);
    if (stage === "walk") {
      const song = cover(t.song);
      song.parts = partsOf(m);
      const feel = GENRES[song.genre]!.feel;
      const moves = MOVES.flatMap((v, i) => (v.feel === feel ? [i] : []));
      return <Performance key={`${show.round}-${turn}`} title={`Team ${LETTER[turn]}`} song={song} long={false} names={(id) => who(s, id)?.n ?? ""} onEnd={() => setStage("marks")} show={{ cast: cast(m), moves, form: m.length < 4 ? 1 : 0, c1: TEAM[turn]![0], c2: TEAM[turn]![1], fans: 0, skill: m.map((i) => i.s[1] / 100), take: show.round }} />;
    }
    if (stage === "marks") return (
      <Screen title={`Team ${LETTER[turn]}: ${t.score} points`} sub={`${COVER_SONGS[t.song]!.t}, best on stage: ${who(s, t.mvp!)?.n ?? ""}`}>
        <div className="flex min-h-0 flex-1 flex-col justify-between gap-1.5 side:grid side:grid-cols-2">
          <Parts parts={t.parts!} />
          <div className="space-y-1.5">
            <div className="rounded-2xl bg-panel p-2 text-sm">
              {t.sparks.map((p) => <div key={`${p.a}${p.b}`} className="flex justify-between"><span>{who(s, p.a)?.n} and {who(s, p.b)?.n}</span><b className={p.v < 42 ? "text-danger" : p.v >= 60 ? "text-success" : ""}>{p.v >= 60 ? "great" : p.v >= 42 ? "fine" : "clash"} {p.v}</b></div>)}
            </div>
            <p className="line-clamp-2 text-xs">{slipped(m, show.round)}</p>
            <p className="text-xs font-bold">Give your heart to one of them</p>
            <div className="grid grid-cols-4 gap-1">
              {m.slice(0, 8).map((i) => (
                <button key={i.id} type="button" aria-pressed={t.heart === i.id} onClick={() => act((d) => { d.show!.teams[turn]!.heart = i.id; })} className={`relative flex h-19 flex-col overflow-hidden rounded-lg bg-panel ${t.heart === i.id ? "ring-3 ring-accent" : ""} side:h-14`}>
                  <Age i={i} />
                  <Face d={lookOf(i)} mood="smile" c={TEAM[turn]![1]} className="min-h-0 w-full flex-1" />
                  <span className="w-full truncate text-center text-[11px] font-bold">{t.heart === i.id ? "♥ " : ""}{i.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <Btn onClick={() => setStage("walk")}>Watch again</Btn>
          <Btn kind="main" onClick={() => { if (turn + 1 < teams.length) { setTurn(turn + 1); setStage("walk"); } else setStage("table"); }}>{turn + 1 < teams.length ? `Next: team ${LETTER[turn + 1]}` : "Round result"}</Btn>
        </div>
      </Screen>
    );
    const best = [...teams].sort((a, b) => b.score! - a.score!);
    return (
      <Screen
        title={`Team ${LETTER[teams.indexOf(best[0]!)]} wins round ${show.round}`}
        sub={best.map((b) => `Team ${LETTER[teams.indexOf(b)]} ${b.score}`).join(", ")}
        art={<Art live label="The winning team" draw={(x, w, h, dpr, time) => { room(x, w, h, TEAM[teams.indexOf(best[0]!)]![0], TEAM[teams.indexOf(best[0]!)]![1]); lineup(x, cast(front(crew(s, best[0]!.ids))), w, h, dpr, time, 0, "smile"); }} />}
      >
        <p className="rounded-2xl bg-panel p-3 text-sm">{show.round < 3 ? `Month ${show.round * 4} of the show. Mix the teams again to learn who else fits.` : "That was the final round. You have seen everyone. Now choose who debuts."}</p>
        {show.round < 3 ? (
          <div className="grid grid-cols-2 gap-1.5">
            <Btn onClick={() => { act((d) => { endRound(d); d.show!.phase = "done"; d.helped |= 1; }); go({ k: "form" }); }}>Finish early</Btn>
            <Btn kind="main" onClick={() => { act(endRound); setTurn(0); setStage("walk"); }}>Next round</Btn>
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
  const [boys, setBoys] = useState(() => (s.show?.phase === "done" && isFresh(s, !!s.show.boys) ? !!s.show.boys : s.last !== undefined && isFresh(s, s.last) ? s.last : isFresh(s, true)));
  const pool = side(s, boys);
  const [size, setSize] = useState(Math.min(5, pool.length));
  const [page, setPage] = useState(0);
  const m = crew(s, d.ids);
  const b = balance(s, m);
  const points = s.show?.points ?? {};
  const list = [...pool].sort((a, z) => (points[z.id] ?? 0) - (points[a.id] ?? 0) || Number(!!a.old) - Number(!!z.old));
  const flip = (id: number) => setD({ ...d, ids: d.ids.includes(id) ? d.ids.filter((x) => x !== id) : d.ids.length < size ? [...d.ids, id] : d.ids });
  const max = Math.min(SIZE[1], pool.length);
  const c = CONCEPTS[d.concept]!;
  const tone = (c1: string, c2: string) => setD({ ...d, c1, c2, logo: { ...d.logo, c: c1, c2 } });
  const picked = d.ids.length === size;
  return page === 0 ? (
    <Screen title="Choose the line-up" sub={Object.keys(points).length ? "Best of the show first. Ages are on the pictures" : `${d.ids.length} of ${size} picked`} onBack={back}>
      {isFresh(s, !boys) ? <Sides boys={boys} onPick={(b) => { setBoys(b); setSize(Math.min(5, side(s, b).length)); setD({ ...d, ids: [] }); }} /> : null}
      <div className="flex gap-1.5">
        <Pick label="Members" value={size} className="flex-1" onStep={(k) => { const n = Math.max(SIZE[0], Math.min(max, size + k)); setSize(n); setD({ ...d, ids: d.ids.slice(0, n) }); }} />
        <Btn onClick={() => setD({ ...d, ids: suggest(s, size, boys) })}>Suggest</Btn>
      </div>
      <div className={`grid min-h-0 flex-1 auto-rows-fr ${list.length > 24 ? "grid-cols-6" : list.length > 16 ? "grid-cols-5" : "grid-cols-4"} gap-1 side:grid-cols-8`}>
        {list.map((i) => {
          const on = d.ids.includes(i.id);
          const k = i.s.indexOf(Math.max(...i.s));
          return (
            <button key={i.id} type="button" aria-pressed={on} onClick={() => flip(i.id)} className={`relative flex min-h-0 flex-col overflow-hidden rounded-lg bg-panel ${on ? "ring-3 ring-accent" : ""}`}>
              <Age i={i} />
              <Face d={lookOf(i)} c={on ? "#ff9cc8" : "#f3e6fb"} className="min-h-0 w-full flex-1" />
              <span className="w-full truncate text-center text-[11px] leading-tight font-bold">{i.n}</span>
              <span className="w-full truncate text-center text-[10px] leading-tight text-muted">{i.old ? "From before" : `${STATS[k]} ${Math.round(i.s[k]!)}`}</span>
            </button>
          );
        })}
      </div>
      <div className="rounded-2xl bg-panel p-2">
        <Bar n="Balance" v={b.total} tone={b.total < 45 ? "bg-danger" : b.total < 62 ? "bg-warning" : "bg-success"} />
        <p className="mt-1 line-clamp-2 min-h-8 text-xs leading-tight text-muted">{b.notes[0]}</p>
      </div>
      <Btn kind="main" off={!picked || size < 2} onClick={() => setPage(1)}>{picked ? "These are the members" : `Pick ${size - d.ids.length} more`}</Btn>
    </Screen>
  ) : page === 1 ? (
    <Screen
      title="Name and logo"
      onBack={() => setPage(0)}
      art={<Art label="Logo and members" draw={(x, w, h, dpr) => { room(x, w, h, "#ffffff", "#fbe6f3"); logo(x, d.logo, d.name || "Your group", w / 2, h * 0.2, w * 0.7, h * 0.32); lineup(x, cast(front(m)), w, h, dpr, 0, 0, "smile", 0.97, h * 0.37); }} />}
    >
      <p className="line-clamp-2 px-1 text-xs text-muted">{m.map((i) => `${i.n} ${i.age}`).join(", ")}</p>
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
      art={<Art live label="The new group" draw={(x, w, h, dpr, t) => { room(x, w, h, c.cols[0]![0], c.cols[0]![2]); logo(x, d.logo, d.name, w / 2, h * 0.14, w * 0.6, h * 0.2, "#ffffff"); lineup(x, cast(front(m)), w, h, dpr, t, 0, "smile", 0.97, h * 0.25); }} />}
    >
      <Pick label="First concept" value={c.n} note={c.d} onStep={(k) => setD({ ...d, concept: step(d.concept, k, CONCEPTS.length) })} />
      <p className="px-1 text-xs text-muted">Suits {c.genres.map((g) => GENRES[g]!.n).join(", ")}.</p>
      <p className="px-1 text-xs font-bold">How much money does the group start with?</p>
      <Tabs list={["₩25M", "₩40M", "₩60M"]} value={[25, 40, 60].indexOf(d.purse)} onPick={(i) => setD({ ...d, purse: [25, 40, 60][i]! })} />
      <Btn kind="main" off={s.cash < launchCost(s, d.purse)} onClick={() => { const g = act((x) => form(x, d)); if (g) { home(2); go({ k: "group", id: g.id }); } }}>{s.cash < launchCost(s, d.purse) ? "The company cannot afford this" : launchCost(s, d.purse) < d.purse ? `Form ${d.name} with a backer's help` : `Form ${d.name}`}</Btn>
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
