import { useState } from "react";
import { logo } from "../art/goods.ts";
import { lineup } from "../art/stage.ts";
import { wake } from "../audio/synth.ts";
import { GENRES, PLANS, ROOMS, STATS, TRAITS } from "../game/data.ts";
import { big, BRANDS, build, calls, canForm, line, type Digest, FLOP, front, GOALS, type Group, LINE, MAX_GROUPS, MAX_TRAINEES, release, roomCost, side, type State, trending, TV, upkeep, wait, week, who, won, crew, lookOf } from "../game/engine.ts";
import { Age, Art, Bar, Btn, cast, Face, room, Screen, StageName, useGame, type View } from "./kit.tsx";
import { birthday } from "../game/time.ts";
import { Watch } from "./Turn.tsx";

/** How many trainees could stand in one group: girls or boys, whichever is more. */
const ready = (s: State) => Math.max(side(s, true).length, side(s, false).length);
/** Where "New group" leads: to the line-up, or first to an audition with all new people. */
export const newGroup = (s: State): View => ({ k: canForm(s) ? "form" : "audition" });
/** What to do next, so nobody has to guess. */
function advice(s: State): { t: string; d: string; v?: View } {
  const g = s.groups.find((x) => !x.era.result);
  const most = ready(s);
  if (s.hall) return { t: "Back to the audition room", d: `${["Meeting everyone", "Singing", "Dancing", "Your audition board"][s.hall.step]}${s.hall.step < 3 ? `, ${s.audition.length - s.hall.at} to go` : ""}`, v: { k: "audition" } };
  const next = newGroup(s);
  if (s.show && s.show.phase !== "wait" && s.show.phase !== "done") return { t: "Continue the survival show", d: `Round ${s.show.round} of 3`, v: { k: "show" } };
  if (!s.groups.length) {
    if (s.show?.phase === "done") return { t: "Pick your line-up", d: "You have seen them all on stage", v: { k: "form" } };
    if (s.show?.phase === "wait") return { t: "Go to next week", d: `Round ${s.show.round} of the show starts then` };
    if (!canForm(s)) return { t: "Hold auditions", d: s.past.length ? "All new people, for a new group" : "Meet people for your first group", v: { k: "audition" } };
    if (most < 5) return { t: "Hold auditions", d: `${most} trainees so far. Let in at least 5.`, v: { k: "audition" } };
    return { t: "Run a survival show", d: "Find out who works well together", v: { k: "show" } };
  }
  if (g && wait(s, g) && g.era.done.every(Boolean)) return { t: "Go to next week", d: `${g.name} can release in week ${s.week + wait(s, g)}` };
  if (g) return { t: `Get ${g.name} ready`, d: "Song, dance, style, then release", v: { k: "group", id: g.id } };
  const film = s.groups.flatMap((x) => (x.work?.deals ?? []).filter((d) => !d.ad).map((d) => ({ x, d })))[0];
  if (film) return { t: `Film the ${BRANDS[film.d.b]!.n} ad`, d: `${film.x.name} has signed, now the brand waits`, v: { k: "work", id: film.x.id } };
  const old = s.groups.find((x) => s.week - (x.era.result?.week ?? 0) >= 4);
  if (old) return { t: `Start a new era for ${old.name}`, d: "Fans are ready for something new", v: { k: "era", id: old.id } };
  const busy = s.groups.find((x) => calls(x));
  if (busy) {
    const offer = busy.work!.offers[0];
    return { t: offer ? `${BRANDS[offer.b]!.n} wants an ad` : `${busy.name} on TV?`, d: offer ? `They would like to work with ${busy.name}` : `${TV[busy.work!.tv[0]!.k]!.n} sent an invitation`, v: { k: "work", id: busy.id } };
  }
  if (s.show?.phase === "wait") return { t: "Go to next week", d: `Round ${s.show.round} of the show starts then` };
  if (s.show?.phase === "done") return { t: "Pick your line-up", d: "You have seen them all on stage", v: { k: "form" } };
  if (next.k === "form" && !s.show) return Math.max(line(s, true).length, line(s, false).length) < 4 ? { t: "Hold auditions", d: "You need at least 4 people for a show", v: { k: "audition" } } : { t: "Run a survival show", d: "Find out which new trainees fit together", v: { k: "show" } };
  if (s.groups.length < 2) return { t: "Audition for a second group", d: "All new people. A company can run several groups", v: next };
  return { t: "Go to next week", d: "Plans run and money comes in" };
}

export function Home() {
  const { s, act, go } = useGame();
  const [digest, setDigest] = useState<Digest>();
  const [at, setAt] = useState(0);
  const g = s.groups[at % Math.max(1, s.groups.length)];
  const people = g ? crew(s, g.members) : s.trainees.slice(0, 7);
  const tip = advice(s);
  if (digest) return (
    <Screen title={`Week ${s.week}`} sub={`Company money ${won(s.cash)}`}>
      <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto">
        {digest.folded.map((p) => <li key={p.name} className="rounded-2xl border-2 border-danger p-3 text-sm font-bold">{p.name} went bankrupt. {p.why} The members are trainees again.</li>)}
        {digest.lines.length ? digest.lines.map((l) => <li key={l} className="rounded-2xl bg-panel p-2.5 text-sm">{l}</li>) : <li className="rounded-2xl bg-panel p-3 text-sm">A quiet week. The trainees practised.</li>}
        <li className="px-1 text-sm text-muted">Company: {digest.money >= 0 ? "up" : "down"} {won(Math.abs(digest.money))}</li>
      </ul>
      <Btn kind="main" onClick={() => setDigest(undefined)}>Continue</Btn>
    </Screen>
  );
  return (
    <Screen
      title={s.company}
      sub={`Week ${s.week}, trend: ${GENRES[s.trend]!.n}`}
      right={<Btn kind="line" onClick={() => go({ k: "goals" })}>Goals {s.goals.length}/{GOALS.length}</Btn>}
      art={
        <>
          <Art
            live
            label={g ? `${g.name} in the studio` : "Your studio"}
            draw={(x, w, h, dpr, t) => {
              room(x, w, h, g ? g.c1 : "#ffb9d8", "#e3d8ff");
              if (g) logo(x, g.logo, g.name, w / 2, h * 0.13, w * 0.6, h * 0.2, "#ffffff");
              lineup(x, cast(g ? front(people, g.leader) : people, g?.era.fits), w, h, dpr, t, 0, "smile", g ? 0.96 : 0.92, g ? h * 0.25 : 0);
            }}
          />
          {people.length ? null : <p className="absolute inset-x-6 top-1/3 rounded-2xl bg-paper p-4 text-center text-sm font-bold">The studio is quiet. {s.hall ? `${s.audition.length} people are in the audition room.` : `Hold an audition and up to ${LINE} people will come.`}</p>}
          {s.groups.length > 1 ? <Btn onClick={() => setAt(at + 1)} className="absolute right-2 bottom-2" label="Show next group">Next group ›</Btn> : null}
        </>
      }
    >
      <button type="button" onClick={() => (tip.v ? go(tip.v) : setDigest(act(week)))} className="flex min-h-14 items-center gap-3 rounded-2xl bg-btn px-4 text-left text-btnink active:scale-[.98]">
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{tip.t}</span>
          <span className="block truncate text-xs">{tip.d}</span>
        </span>
        <span className="text-2xl">›</span>
      </button>
      <div className="grid grid-cols-3 gap-1.5">
        <Btn onClick={() => go({ k: "rooms" })}>Upgrades</Btn>
        <Btn onClick={() => go({ k: "past" })}>Past groups</Btn>
        <Btn kind="line" onClick={() => setDigest(act(week))}>Next week</Btn>
      </div>
      <p className="truncate px-1 text-xs text-muted">{s.news[0]}</p>
    </Screen>
  );
}

export function Trainees() {
  const { s, go } = useGame();
  const show = s.show;
  const label = !show ? "Survival show" : show.phase === "wait" ? "Show: next week" : show.phase === "done" ? "Show is over" : "Continue show";
  return (
    <Screen title="Trainees" sub={`${s.trainees.length} of ${MAX_TRAINEES} places used`}>
      <div className="grid grid-cols-3 gap-1.5">
        <Btn kind="main" onClick={() => go({ k: "audition" })}>Auditions</Btn>
        <Btn kind="main" off={!!show && (show.phase === "wait" || show.phase === "done") ? true : !show && !canForm(s)} onClick={() => go({ k: "show" })}>{label}</Btn>
        <Btn kind="main" off={s.groups.length >= MAX_GROUPS} onClick={() => go(newGroup(s))}>New group</Btn>
      </div>
      {s.trainees.length ? (
        <div className={`grid min-h-0 flex-1 auto-rows-fr ${s.trainees.length > 24 ? "grid-cols-6" : s.trainees.length > 16 ? "grid-cols-5" : "grid-cols-4"} gap-1.5 side:grid-cols-8`}>
          {[...s.trainees].reverse().map((i) => (
            <button key={i.id} type="button" onClick={() => go({ k: "person", id: i.id })} className="relative flex min-h-0 flex-col overflow-hidden rounded-2xl bg-panel active:scale-95">
              <Age i={i} />
              <Face d={lookOf(i)} className="min-h-0 w-full flex-1" />
              <span className="truncate px-1 py-0.5 text-xs font-bold">{i.n}</span>
            </button>
          ))}
        </div>
      ) : <p className="m-auto max-w-xs text-center text-muted">Nobody has signed yet. Hold an audition and choose who goes into your survival show.</p>}
    </Screen>
  );
}

export function Person({ id }: { id: number }) {
  const { s, act, go, back } = useGame();
  const [sure, setSure] = useState(false);
  const [watch, setWatch] = useState(false);
  const i = who(s, id);
  if (!i) return null;
  if (watch) return <Watch i={i} onBack={() => setWatch(false)} />;
  const pals = s.trainees.concat(s.signed).filter((o) => s.bonds[`${Math.min(o.id, id)}-${Math.max(o.id, id)}`]);
  return (
    <Screen title={i.n} sub={`${i.real ? `${i.real} ` : ""}${i.h}. ${i.age}, ${i.from}`} onBack={back} art={<Art live label={i.n} draw={(x, w, h, dpr, t) => { room(x, w, h, "#d5c4fb", "#ffd9ea"); lineup(x, [lookOf(i)], w, h, dpr, t, 0, "smile"); }} />}>
      <p className="rounded-2xl bg-panel p-2 text-sm"><b>{TRAITS[i.trait]!.n}.</b> {TRAITS[i.trait]!.d}. Birthday: {birthday(i)}.</p>
      <StageName i={i} />
      <Btn onClick={() => { wake(); setWatch(true); }}>Watch their song and dance</Btn>
      {STATS.map((n, k) => <Bar key={n} n={n} v={i.s[k as 0]} />)}
      <Bar n="Energy" v={i.en} tone="bg-warning" />
      <p className="px-1 text-xs text-muted">{pals.length ? `Has worked with ${pals.slice(0, 4).map((p) => p.n).join(", ")}.` : "Has not worked with anyone yet."}</p>
      {s.trainees.some((t) => t.id === id) ? (sure ? (
        <div className="grid grid-cols-2 gap-1.5"><Btn onClick={() => setSure(false)}>Keep {i.n}</Btn><Btn kind="line" className="text-danger" onClick={() => { act((d) => release(d, id)); back(); }}>Say goodbye</Btn></div>
      ) : <Btn kind="line" onClick={() => setSure(true)}>Let them go</Btn>) : <Btn onClick={() => go({ k: "group", id: s.groups.find((g) => g.members.includes(id))!.id })}>Open their group</Btn>}
    </Screen>
  );
}

const state = (g: Group) => (!g.era.result ? (g.past.length ? "New era in the works" : "Waiting to debut") : g.purse < upkeep(g) * 2 ? "Almost out of money" : `Last album scored ${g.era.result.total}`);
export function Groups() {
  const { s, go } = useGame();
  return (
    <Screen title="Groups" sub={`${s.groups.length} of ${MAX_GROUPS} running`}>
      {s.groups.length ? (
        <div className="grid min-h-0 flex-1 auto-rows-[minmax(0,7.5rem)] gap-1.5 side:grid-cols-2">
          {s.groups.map((g) => (
            <button key={g.id} type="button" onClick={() => go({ k: "group", id: g.id })} className="flex min-h-0 overflow-hidden rounded-2xl bg-panel text-left active:scale-[.98]">
              <span className="pointer-events-none h-full w-2/5 shrink-0">
                <Art label="" draw={(x, w, h, dpr) => { room(x, w, h, g.c1, g.c2); lineup(x, cast(front(crew(s, g.members), g.leader), g.era.fits), w, h, dpr, 0, 0, "smile", 0.97); }} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col justify-center px-3 py-1">
                <span className="truncate font-display text-base font-bold">{g.name}</span>
                <span className="truncate text-xs text-muted">{state(g)}</span>
                <span className="truncate text-xs"><b>{big(g.fans)}</b> fans, <b>{won(g.purse)}</b></span>
                <span className="truncate text-xs text-muted">{PLANS[g.plan]!.n} this week</span>
              </span>
            </button>
          ))}
        </div>
      ) : <p className="m-auto max-w-xs text-center text-muted">No groups yet. Sign some trainees, then form your first one. You can run up to {MAX_GROUPS} at the same time.</p>}
      <Btn kind="main" off={s.groups.length >= MAX_GROUPS} onClick={() => go(newGroup(s))}>New group</Btn>
    </Screen>
  );
}

export function Charts() {
  const { s } = useGame();
  const hot = new Set(trending(s).filter((r) => r.mine).map((r) => r.t));
  return (
    <Screen title="Song chart" sub={`${GENRES[s.trend]!.n} is in fashion`}>
      <ol className="grid min-h-0 flex-1 auto-rows-fr gap-1 side:grid-flow-col side:grid-cols-2 side:grid-rows-5">
        {s.chart.slice(0, 10).map((r, i) => (
          <li key={`${r.t}${r.by}`} className={`flex min-h-0 items-center gap-3 rounded-2xl px-3 ${r.mine ? "bg-btn text-btnink" : "bg-panel"}`}>
            <span className="w-5 text-right font-display text-lg font-bold">{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm"><b>{r.t}</b> {r.by}</span>
            {hot.has(r.t) ? <span className="shrink-0 rounded-full bg-accent px-2 text-xs font-bold text-white">Trending</span> : null}
          </li>
        ))}
      </ol>
    </Screen>
  );
}

export function Rooms() {
  const { s, act, back } = useGame();
  return (
    <Screen title="Upgrades" sub={`Company money ${won(s.cash)}`} onBack={back}>
      {ROOMS.map((r, k) => (
        <div key={r.n} className="flex items-center gap-2 rounded-2xl bg-panel p-2">
          <div className="min-w-0 flex-1">
            <div className="text-sm font-bold">{r.n}, level {s.rooms[k]}</div>
            <div className="text-xs text-muted">{r.d}</div>
          </div>
          <Btn kind="main" off={s.rooms[k]! >= 3 || s.cash < roomCost(s, k)} onClick={() => act((d) => build(d, k))}>{s.rooms[k]! >= 3 ? "Full" : won(roomCost(s, k))}</Btn>
        </div>
      ))}
      <p className="px-1 text-xs text-muted">Every group in the company uses these.</p>
    </Screen>
  );
}
export function Goals() {
  const { s, back } = useGame();
  return (
    <Screen title="Goals" sub="Each one pays the company once" onBack={back}>
      <ul className="grid min-h-0 flex-1 auto-rows-fr gap-1 side:grid-flow-col side:grid-cols-2 side:grid-rows-8">
        {GOALS.map((g, i) => (
          <li key={g.t} className="flex min-h-0 items-center gap-2 rounded-lg bg-panel px-3 text-sm leading-tight">
            <span className={`grid size-5 shrink-0 place-items-center rounded-full text-xs ${s.goals.includes(i) ? "bg-btn text-btnink" : "border border-line"}`}>{s.goals.includes(i) ? "✓" : ""}</span>
            <span className="min-w-0 flex-1">{g.t}</span>
            <span className="text-xs text-muted">{won(g.pay)}</span>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
export function Wall() {
  const { s, back } = useGame();
  return (
    <Screen title="Past groups" sub="The ones that did not make it" onBack={back}>
      {s.past.length ? (
        <ul className="min-h-0 flex-1 space-y-1.5 overflow-y-auto">
          {s.past.map((p, i) => (
            <li key={`${p.name}${i}`} className="flex gap-3 rounded-2xl bg-panel p-2">
              <span className="h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-white"><Art label="" draw={(x, w, h) => logo(x, p.logo, p.name, w / 2, h / 2, w * 0.9, h * 0.85)} /></span>
              <span className="min-w-0 text-xs">
                <b className="block text-sm">{p.name}</b>
                {p.weeks} weeks, best score {p.best}, {big(p.fans)} {p.fandom}. {p.why}
              </span>
            </li>
          ))}
        </ul>
      ) : <p className="m-auto max-w-xs text-center text-muted">None yet. A group breaks up when an album scores under {FLOP} or its money runs out.</p>}
    </Screen>
  );
}
