import { useState } from "react";
import { light } from "../art/kit.ts";
import { logo } from "../art/goods.ts";
import { lineup, portrait } from "../art/stage.ts";
import { CONCEPTS, GENRES, PLANS, STATS } from "../game/data.ts";
import { balance, big, calls, chem, crew, danceScore, front, goodsWeek, invest, isOut, known, nextEra, releaseCost, songScore, styleScore, upkeep, wait, won } from "../game/engine.ts";
import { Art, Bar, Btn, cast, Pick, room, Screen, StageName, step, useGame, useGroup } from "./kit.tsx";
import { mark3, Row, useEra } from "./Make.tsx";

export { Album, Fans, GoodsRoom } from "./Goods.tsx";
export { Release } from "./Release.tsx";

export function Hub({ id }: { id: number }) {
  const { s, act, go, back, home } = useGame();
  const g = useGroup(id);
  if (!g) return null;
  const left = wait(s, g);
  const m = crew(s, g.members);
  const e = g.era;
  const out = !!e.result;
  const c = CONCEPTS[e.concept]!;
  const plan = PLANS[g.plan]!;
  const tile = (n: string, d: string, k: "song" | "dance" | "style" | "album" | "goods" | "fans" | "members" | "money") => (
    <Btn key={k} onClick={() => go({ k, id })} className="flex-col gap-0! px-0.5!"><span>{n}</span><span className="text-[11px] font-normal text-muted">{d}</span></Btn>
  );
  return (
    <Screen
      title={g.name}
      sub={`${big(g.fans)} ${g.fandom}, ${won(g.purse)}`}
      onBack={back}
      right={<span className="rounded-lg bg-panel px-2 py-1 text-xs font-bold">{c.n} era</span>}
      art={<Art live label={`${g.name}`} draw={(x, w, h, dpr, t) => { room(x, w, h, g.c1, light(g.c2, 0.4)); logo(x, g.logo, g.name, w / 2, h * 0.14, w * 0.6, h * 0.2, "#ffffff"); lineup(x, cast(front(m, g.leader), e.fits), w, h, dpr, t, e.form, "smile", 0.96, h * 0.25); }} />}
    >
      <div className="grid grid-cols-4 gap-1">
        {out ? null : [
          tile("Song", mark3(songScore(e.song, e.concept, m, s.trend).v), "song"),
          tile("Dance", mark3(danceScore(e.moves, e.form, e.concept, e.song, m).v), "dance"),
          tile("Style", mark3(styleScore(g, e, m).v), "style"),
          tile("Album", "Cover", "album"),
        ]}
        {tile("Goods", `${g.goods.filter((x) => x.on).length} on sale`, "goods")}
        {tile("Fans", g.promise ? `Album week ${g.promise.week}` : `Love ${Math.round(g.love)}`, "fans")}
        {tile("Members", `Balance ${balance(s, m).total}`, "members")}
        {tile("Money", won(g.purse), "money")}
        {isOut(g) ? <Btn onClick={() => go({ k: "work", id })} className="col-span-4">Brands, ads and TV shows{calls(g) ? <span className="rounded-full bg-accent px-2 text-xs text-white">{calls(g)} new</span> : null}</Btn> : null}
      </div>
      <Pick label="Plan for this week" value={`${plan.n}, ${won(plan.cost)}`} note={g.plan === 5 && g.fans < 20000 ? "Too few fans for a concert yet" : plan.d} onStep={(k) => act((d) => { const x = d.groups.find((q) => q.id === id)!; x.plan = step(x.plan, k, PLANS.length); })} />
      {out ? (
        <Btn kind="main" onClick={() => go({ k: "era", id })}>{"Start a new era"}</Btn>
      ) : left ? <Btn kind="line" onClick={() => { act((d) => { d.groups.find((q) => q.id === id)!.era.done.fill(true); }); home(0); }}>Rehearsing. Release opens in week {s.week + left}.</Btn> : <Btn kind="main" onClick={() => go({ k: "release", id })}>Release {e.song.title}</Btn>}
    </Screen>
  );
}

export function Members({ id }: { id: number }) {
  const { g, m, s, act, back } = useEra(id);
  const [at, setAt] = useState(0);
  if (!g) return null;
  const i = m.find((x) => x.id === at) ?? m[0]!;
  const b = balance(s, m);
  const pals = m.filter((o) => o !== i).map((o) => ({ o, v: chem(s, i, o) })).sort((a, z) => z.v - a.v);
  return (
    <Screen
      title={`${i.n}, ${i.age}${g.leader === i.id ? ", leader" : ""}`}
      sub={`${b.roles.filter((r) => r.best === i).map((r) => `Main ${r.n.toLowerCase()}`).join(", ") || "All-rounder"}, energy ${Math.round(i.en)}`}
      onBack={back}
      right={g.leader === i.id ? null : <Btn kind="line" onClick={() => act((d) => { d.groups.find((q) => q.id === id)!.leader = i.id; })}>Make leader</Btn>}
      art={<Art label={i.n} draw={(x, w, h, dpr) => { room(x, w, h, g.c1, light(g.c2, 0.5)); portrait(x, { id: i.id, look: i.look, fit: g.era.fits[i.id] ?? i.fit }, w, h, dpr, "smile", 0.95); }} />}
    >
      <Row m={m} fits={g.era.fits} value={i.id} onPick={setAt} />
      <StageName i={i} />
      <div className="rounded-2xl bg-panel p-2">{STATS.map((n, k) => <Bar key={n} n={n} v={i.s[k as 0]} />)}</div>
      <p className="px-1 text-xs leading-tight">
        {pals[0] ? <>Closest to <b>{pals[0].o.n}</b>. </> : null}
        {pals.at(-1) && pals.at(-1)!.v < 42 && known(s, i.id, pals.at(-1)!.o.id) ? <>Clashes with <b>{pals.at(-1)!.o.n}</b>. </> : null}
        <span className="text-muted">Group balance {b.total}. {b.notes[0]}</span>
      </p>
    </Screen>
  );
}

export function Money({ id }: { id: number }) {
  const { s, act, back } = useGame();
  const g = useGroup(id);
  if (!g) return null;
  const lines: [string, number][] = [["Members and staff", -upkeep(g)], [`Plan: ${PLANS[g.plan]!.n}`, -PLANS[g.plan]!.cost], ["Goods sales", goodsWeek(s, g)]];
  const give = (n: number) => act((d) => invest(d, d.groups.find((q) => q.id === id)!, n));
  return (
    <Screen title={`${g.name}: money`} sub={`Company money ${won(s.cash)}`} onBack={back}>
      <div className="rounded-2xl bg-panel p-4 text-center"><div className="text-xs text-muted">In the group's purse</div><div className="font-display text-4xl font-bold">{won(g.purse)}</div></div>
      {lines.map(([n, v]) => <div key={n} className="flex justify-between px-2 text-sm"><span>{n}</span><b>{won(v)} a week</b></div>)}
      <p className="px-2 text-xs text-muted">Below zero, the group goes bankrupt. Above ₩45M it pays the company a share every week. The next release costs {won(releaseCost(g))}.</p>
      <div className="grid grid-cols-2 gap-1.5">
        <Btn off={g.purse < 10} onClick={() => give(-10)}>Take ₩10M</Btn>
        <Btn kind="main" off={s.cash < 10} onClick={() => give(10)}>Invest ₩10M</Btn>
      </div>
      <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 text-xs text-muted">{g.log.map((l, i) => <li key={i}>{l}</li>)}</ul>
    </Screen>
  );
}

export function EraPick({ id }: { id: number }) {
  const { g, act, m, s, back, go } = useEra(id);
  const [c, setC] = useState(() => (g ? step(g.era.concept, 1, CONCEPTS.length) : 0));
  if (!g) return null;
  const k = CONCEPTS[c]!;
  return (
    <Screen title="A new era" sub={`Era ${g.past.length + 2} for ${g.name}`} onBack={back} art={<Art live label={`${g.name}`} draw={(x, w, h, dpr, t) => { room(x, w, h, k.cols[0]![0], k.cols[0]![2]); lineup(x, cast(front(m, g.leader), g.era.fits), w, h, dpr, t, g.era.form, "smile", 0.96); }} />}>
      <Pick label="Concept" value={k.n} note={k.d} onStep={(d) => setC(step(c, d, CONCEPTS.length))} />
      <p className="px-1 text-xs text-muted">Suits {k.genres.map((q) => GENRES[q]!.n).join(", ")}. {k.genres.includes(s.trend) ? "One of them is in fashion now." : ""} You get a new song, dance and looks to shape.</p>
      <Btn kind="main" onClick={() => { act((d) => nextEra(d, d.groups.find((q) => q.id === id)!, c)); back(); go({ k: "style", id }); }}>Begin the {k.n} era</Btn>
    </Screen>
  );
}
