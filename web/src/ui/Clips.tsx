import { useEffect, useMemo, useRef, useState } from "react";
import { type Film, film, likes } from "../art/clip.ts";
import { lines } from "../art/troupe.ts";
import { type Player, play, sections, stop } from "../audio/synth.ts";
import { CONCEPTS } from "../game/data.ts";
import { APP, big, caption, chartPlace, type Clip, crew, feed, fresh, front, type Group, KINDS, post, posted, POSTS, type Song, songs, trending } from "../game/engine.ts";
import { useQuiet } from "./Cast.tsx";
import { Art, Btn, cast, Pick, Screen, step, Tabs, useGame, useGroup } from "./kit.tsx";
import { Row } from "./Make.tsx";

type Crew = ReturnType<typeof crew>;
/** A video that plays on its own, with sound when you ask for it. */
function Video({ g, m, c, song, burst }: { g: Group; m: Crew; c: Pick<Clip, "kind" | "star" | "line" | "song">; song?: Song; burst: number }) {
  const { muted } = useGame();
  const [on, setOn] = useState(false);
  const sound = useRef<Player>(null);
  const era = [g.era, ...g.past].find((e) => e.song.title === c.song) ?? g.era;
  const who = m.find((i) => i.id === c.star) ?? m[0]!;
  const solo = KINDS[c.kind]!.solo;
  const own = song ?? era.song;
  const key = `${c.kind} ${c.star} ${c.song}`;
  const o = useMemo<Film>(() => {
    const people = cast(front(m, g.leader), era.fits);
    return { kind: c.kind, cast: people, star: who.id, moves: era.moves, form: era.form, concept: era.concept, cols: CONCEPTS[era.concept]!.cols[0]!, lines: solo ? [] : lines(own.parts, sections(false), people.length), c1: g.c1, c2: g.c2 };
  }, [key, m.length]);
  useEffect(() => { stop(); sound.current = null; setOn(false); }, [key]);
  useQuiet();
  useEffect(() => {
    if (!on) return;
    const timer = window.setInterval(() => {
      const p = sound.current;
      if (p && p.beat() >= p.length) { stop(); sound.current = null; setOn(false); }
    }, 300);
    return () => window.clearInterval(timer);
  }, [on]);
  const toggle = () => {
    stop();
    sound.current = on ? null : play(own, { muted, what: false, low: (solo ? [who] : m).filter((i) => i.man).length > 0 });
    setOn(!on);
  };
  return (
    <>
      <Art live label={`${g.name}: ${KINDS[c.kind]!.n}`} draw={(x, w, h, dpr, t) => { film(x, w, h, dpr, t, sound.current ? sound.current.beat() : (t * 1.9) % 36, o); likes(x, w, h, t, burst); }} />
      <Btn className="absolute! top-2 left-2" onClick={toggle}>{on ? "Sound off" : "Play with music"}</Btn>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 pt-8 pb-2 text-white">
        <b className="block text-sm">{g.name}</b>
        <span className="block text-xs">{caption(g, c, who.n)}</span>
      </div>
    </>
  );
}
const Heart = ({ n }: { n: string }) => <span className="font-bold tabular-nums"><span aria-hidden="true" className="text-accent">♥</span> {n} likes</span>;

/** The pretend video app: post, watch the likes come in, and see what is trending. */
export function Clips({ id }: { id: number }) {
  const { s, back } = useGame();
  const g = useGroup(id);
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState(0);
  const [make, setMake] = useState(false);
  if (!g) return null;
  const m = crew(s, g.members);
  const list = feed(g);
  if (make) return <NewClip id={id} onBack={() => { setMake(false); setAt(0); }} />;
  const c = list[at % Math.max(1, list.length)];
  const tabs = <Tabs list={["Our videos", "Trending songs"]} value={tab} onPick={setTab} />;
  if (tab) return (
    <Screen title={`${APP}: trending`} sub="The songs in the most videos this week" onBack={back}>
      {tabs}
      <ol className="grid min-h-0 flex-1 auto-rows-fr gap-1">
        {trending(s).map((r, i) => (
          <li key={`${r.t}${r.by}`} className={`flex max-h-20 min-h-0 items-center gap-3 rounded-2xl px-3 ${r.mine ? "bg-btn text-btnink" : "bg-panel"}`}>
            <span className="w-5 text-right font-display text-lg font-bold">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm leading-tight"><b className="block truncate">{r.t}</b>{r.by}</span>
            <span className="text-xs font-bold tabular-nums">♥ {big(r.likes)}</span>
          </li>
        ))}
      </ol>
      <p className="px-2 text-center text-xs text-muted">When a video of yours takes off, its song shows up here and climbs the song chart.</p>
    </Screen>
  );
  const left = POSTS - posted(s, g);
  const spot = c ? chartPlace(s, g, c.song) : 0;
  return (
    <Screen title={`${APP}: ${g.name}`} sub={list.length ? `${big(list.reduce((n, q) => n + q.likes, 0))} likes, ${list.length} ${list.length === 1 ? "video" : "videos"}` : "No videos yet"} onBack={back} art={c ? <Video g={g} m={m} c={c} burst={fresh(s, c) ? 12 : 4} /> : undefined}>
      {tabs}
      {c ? (
        <>
          <Pick label={`${KINDS[c.kind]!.n}, week ${c.week}${list.length > 1 ? `, ${(at % list.length) + 1} of ${list.length}` : ""}`} value={<Heart n={c.likes.toLocaleString("en")} />} note={`${fresh(s, c) ? `${c.song} is trending` : c.song}${c.soon ? ", a first look" : spot ? `, number ${spot} on the song chart` : ""}`} onStep={(d) => setAt(step(at % list.length, d, list.length))} />
          <Notes c={c} />
        </>
      ) : <p className="rounded-2xl bg-panel p-3 text-sm">Film the group and post it here. Fans in the game like it and write under it, and if it takes off, the song trends.</p>}
      <Btn kind="main" off={!left} onClick={() => setMake(true)}>{left ? "Post a new video" : "Next video next week"}</Btn>
    </Screen>
  );
}
const Notes = ({ c }: { c: Clip }) => (
  <ul className="space-y-0.5 rounded-2xl bg-panel px-3 py-1.5 text-xs leading-snug">
    {c.notes.map(([n, t]) => <li key={n}><b>{n}</b> {t}</li>)}
  </ul>
);

function NewClip({ id, onBack }: { id: number; onBack: () => void }) {
  const { s, act } = useGame();
  const g = useGroup(id)!;
  const m = crew(s, g.members);
  const [kind, setKind] = useState(0);
  const [star, setStar] = useState(g.leader);
  const [line, setLine] = useState(0);
  const [which, setWhich] = useState(0);
  const [res, setRes] = useState<Clip>();
  const [seen, setSeen] = useState(0);
  useEffect(() => {
    if (!res) return;
    const t0 = performance.now();
    const timer = window.setInterval(() => {
      const u = Math.min(1, (performance.now() - t0) / 4500);
      setSeen(u);
      if (u === 1) window.clearInterval(timer);
    }, 60);
    return () => window.clearInterval(timer);
  }, [res]);
  const all = songs(g);
  const it = all[which % all.length]!;
  const K = KINDS[kind]!;
  const who = m.find((i) => i.id === star) ?? m[0]!;
  if (res) {
    const done = seen >= 1;
    const spot = chartPlace(s, g, res.song);
    return (
      <Screen title={done ? (res.hot ? `${res.song} is trending!` : res.score >= 50 ? "Fans like it" : "Only a few people saw it") : "Posted"} sub={done && res.hot ? (res.soon ? "Everyone waits for the song now" : spot ? `Number ${spot} on the song chart` : "People post it everywhere") : `on ${APP}`} art={<Video g={g} m={m} c={res} burst={done ? (res.hot ? 16 : 5) : 8 + Math.round(seen * (res.hot ? 22 : 4))} />}>
        <p className="rounded-2xl bg-panel p-2 text-center text-2xl"><Heart n={Math.round(res.likes * seen ** 2).toLocaleString("en")} /></p>
        {done ? <Notes c={res} /> : null}
        {done && !res.hot ? <p className="px-2 text-center text-xs text-muted">{res.score >= 50 ? "Try another kind of video, or a song in this season's style." : "Rested members with more practice get more likes."}</p> : null}
        <Btn kind="main" onClick={onBack}>{done ? "Continue" : "Skip"}</Btn>
      </Screen>
    );
  }
  const c = { kind, star: who.id, line, song: it.era.song.title };
  return (
    <Screen title="New video" sub={it.soon ? `A first look at ${c.song}` : c.song} onBack={onBack} art={<Video g={g} m={m} c={c} burst={0} />}>
      <Pick label="Film" value={K.n} note={K.d} onStep={(d) => { setKind(step(kind, d, KINDS.length)); setLine(0); }} />
      {K.solo ? <Row m={m} fits={it.era.fits} value={who.id} onPick={setStar} /> : null}
      <Pick label="Words under it" value={caption(g, c, who.n)} onStep={(d) => setLine(step(line, d, 3))} />
      {all.length > 1 ? <Pick label="Song" value={it.soon ? `${c.song}, a first look` : c.song} onStep={(d) => setWhich(step(which, d, all.length))} /> : null}
      <Btn kind="main" onClick={() => setRes(act((d) => post(d, d.groups.find((q) => q.id === id)!, kind, who.id, line, which % all.length)))}>Post it</Btn>
    </Screen>
  );
}
