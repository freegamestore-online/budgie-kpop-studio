import { useEffect, useState } from "react";
import { advert, tvset } from "../art/ads.ts";
import { STATS } from "../game/data.ts";
import { type Ad, attemptTv, big, BRANDS, crew, film, front, goOn, type Group, PATIENCE, PLACES_AD, refuse, rival, signDeal, type State, toneOf, TV, won, work } from "../game/engine.ts";
import { Art, Btn, cast, Pick, Screen, step, Tabs, useGame, useGroup } from "./kit.tsx";
import { Row } from "./Make.tsx";

const weeks = (n: number) => (n === 1 ? "1 week" : `${n} weeks`);
const Facts = ({ list }: { list: [string, string][] }) => (
  <div className="grid grid-cols-3 gap-1 rounded-2xl bg-panel p-2 text-center text-xs leading-tight text-muted">
    {list.map(([v, n]) => <span key={n}><b className="block text-base text-ink">{v}</b>{n}</span>)}
  </div>
);

/** Brand contracts, ads and guest shows for one group. */
export function Work({ id }: { id: number }) {
  const { s, act, back } = useGame();
  const g = useGroup(id);
  const [tab, setTab] = useState(0);
  const [at, setAt] = useState(0);
  const [shoot, setShoot] = useState<number>();
  const [show, setShow] = useState<number>();
  const fresh = !!g && !g.work;
  useEffect(() => {
    if (fresh) act((d) => work(d, d.groups.find((q) => q.id === id)!));
  });
  if (!g?.work) return null;
  const mine = <T,>(fn: (d: State, q: Group) => T) => act((d) => fn(d, d.groups.find((q) => q.id === id)!));
  const m = crew(s, g.members);
  const people = cast(front(m, g.leader), g.era.fits);
  if (shoot !== undefined) return <Shoot id={id} b={shoot} onBack={() => setShoot(undefined)} />;
  if (show !== undefined) return <OnAir id={id} k={show} onBack={() => setShow(undefined)} />;
  const w = g.work;
  const tabs = <Tabs list={["Brands", `TV and radio${w.tv.length ? ` (${w.tv.length})` : ""}`]} value={tab} onPick={(v) => { setTab(v); setAt(0); }} />;
  if (tab) {
    const v = w.tv[at % Math.max(1, w.tv.length)];
    return (
      <Screen title={`${g.name}: shows`} sub="Three tasks, and you choose who steps forward" onBack={back} art={v ? <Art live label={TV[v.k]!.n} draw={(x, a, h, dpr, t) => tvset(x, a, h, dpr, t, { k: v.k, cast: people, star: g.leader, mood: "smile" })} /> : undefined}>
        {tabs}
        {v ? (
          <>
            <Pick label={`Invitation ${(at % w.tv.length) + 1} of ${w.tv.length}`} value={TV[v.k]!.n} note={TV[v.k]!.d} onStep={(d) => setAt(step(at % w.tv.length, d, w.tv.length))} />
            <p className="rounded-2xl bg-panel p-2 text-center text-sm">{TV[v.k]!.tasks.map((q) => STATS[q.k]).filter((q, i, l) => l.indexOf(q) === i).join(" and ")} will help here. Open until week {v.until}.</p>
            <Btn kind="main" onClick={() => { if (mine((d, q) => goOn(d, q, v.k))) setShow(v.k); }}>Go on the show</Btn>
          </>
        ) : <p className="rounded-2xl bg-panel p-3 text-sm">No invitations right now. A new one often comes when the next week starts.</p>}
      </Screen>
    );
  }
  const list = [...w.offers.map((o) => ({ b: o.b, o, d: undefined })), ...w.deals.map((d) => ({ b: d.b, o: undefined, d }))];
  const it = list[at % Math.max(1, list.length)];
  const B = it && BRANDS[it.b]!;
  const other = it?.o && rival(w, it.b);
  const full = w.deals.length >= 3;
  return (
    <Screen title={`${g.name}: brands`} sub={`${w.deals.length} of 3 contracts, ${won(w.deals.reduce((n, d) => n + (d.ad ? d.pay : 0), 0))} a week`} onBack={back} art={it ? <Art live label={`${g.name} with ${B!.n}`} draw={(x, a, h, dpr, t) => advert(x, a, h, dpr, t, { b: it.b, place: it.d?.ad?.place ?? 0, cast: dressed(people, it.b), star: it.d?.ad?.star ?? g.leader })} /> : undefined}>
      {tabs}
      {it && B ? (
        <>
          <Pick label={`${it.o ? "New offer" : it.d.ad ? "On air" : "Signed, no ad yet"}, ${(at % list.length) + 1} of ${list.length}`} value={`${B.n}, ${B.kind.toLowerCase()}`} note={B.d} onStep={(d) => setAt(step(at % list.length, d, list.length))} />
          {it.o ? <Facts list={[[won(it.o.sign), "for the ad"], [won(it.o.pay), "a week"], [weeks(it.o.weeks), "on air"]]} /> : <Facts list={it.d.ad ? [[`${it.d.ad.score}`, "ad score"], [won(it.d.pay), "a week"], [weeks(it.d.left), "to go"]] : [[won(it.d.sign), "for the ad"], [won(it.d.pay), "a week"], [weeks(Math.max(1, PATIENCE - (s.week - it.d.since))), "to film it"]]} />}
          <p className="px-2 text-center text-xs leading-tight text-muted">
            {it.d?.ad ? `“${B.lines[it.d.ad.line]}”` : `They want a ${toneOf((it.o ?? it.d).tone)} ad, with ${B.ask} in front.`}
            {other ? ` Signing turns down ${BRANDS[other.b]!.n}, their rival.` : ""}
            {it.o && w.deals.length === 2 ? " With three contracts, fans see the group in too many ads." : ""}
          </p>
          {it.o ? (
            <div className="grid grid-cols-2 gap-1.5">
              <Btn onClick={() => { mine((d, q) => refuse(d, q, it.b)); setAt(0); }}>No, thank you</Btn>
              <Btn kind="main" off={full} onClick={() => { if (mine((d, q) => signDeal(d, q, it.b))) setShoot(it.b); }}>{full ? "Three is enough" : "Sign the contract"}</Btn>
            </div>
          ) : it.d.ad ? null : <Btn kind="main" onClick={() => setShoot(it.b)}>Film the ad</Btn>}
        </>
      ) : <p className="rounded-2xl bg-panel p-3 text-sm">No offers right now. Brands look for groups when a new week starts, and more fans bring more money.</p>}
    </Screen>
  );
}

/** What the members wear from the brand, over their own era clothes. */
const dressed = (list: ReturnType<typeof cast>, b: number) => list.map((d) => ({ ...d, fit: { ...d.fit, ...BRANDS[b]!.wear } }));

function Shoot({ id, b, onBack }: { id: number; b: number; onBack: () => void }) {
  const { s, act } = useGame();
  const g = useGroup(id)!;
  const m = crew(s, g.members);
  const [star, setStar] = useState(g.leader);
  const [line, setLine] = useState(0);
  const [place, setPlace] = useState(0);
  const [res, setRes] = useState<Ad & { fans: number }>();
  const [done, setDone] = useState(false);
  const B = BRANDS[b]!;
  const deal = g.work!.deals.find((d) => d.b === b);
  useEffect(() => {
    if (!res) return;
    const timer = window.setTimeout(() => setDone(true), 6000);
    return () => window.clearTimeout(timer);
  }, [res]);
  const who = m.find((i) => i.id === star) ?? m[0]!;
  const people = dressed(cast(front(m, g.leader), g.era.fits), b);
  const art = <Art live label={`${g.name} filming for ${B.n}`} draw={(x, w, h, dpr, t) => advert(x, w, h, dpr, t, { b, place, cast: people, star: who.id, rolling: !!res && !done })} />;
  if (res && !done) return (
    <Screen title="Rolling!" sub={`${who.n} for ${B.n}`} art={art}>
      <p className="rounded-2xl bg-panel p-3 text-center text-lg font-bold">“{B.lines[line]}”</p>
      <Btn onClick={() => setDone(true)}>Skip</Btn>
    </Screen>
  );
  if (res) return (
    <Screen title={res.score >= 75 ? "Everyone is talking about it" : res.score >= 55 ? "A nice ad" : "A bit stiff, but it is done"} sub={`${who.n} for ${B.n}`} art={art}>
      <Facts list={[[`${res.score}`, "ad score"], [won(deal?.sign ?? 0), "paid now"], [`+${big(res.fans)}`, "new fans"]]} />
      <p className="px-2 text-center text-sm">{B.n} pays {won(deal?.pay ?? 0)} a week for {weeks(deal?.left ?? 0)}. {line === deal?.tone ? "The words were just what they wanted." : `They had hoped for something more ${toneOf(deal?.tone ?? 0)}.`}</p>
      <Btn kind="main" onClick={onBack}>Continue</Btn>
    </Screen>
  );
  return (
    <Screen title={`Film the ${B.n} ad`} sub={`They want it ${toneOf(deal?.tone ?? 0)}, with ${B.ask} in front`} onBack={onBack} art={art}>
      <Row m={m} fits={g.era.fits} value={who.id} onPick={setStar} />
      <p className="text-center text-xs text-muted">{who.n}, {who.age}: {STATS[B.need]} {Math.round(who.s[B.need])}, energy {Math.round(who.en)}</p>
      <Pick label="Words" value={`“${B.lines[line]}”`} onStep={(d) => setLine(step(line, d, 3))} />
      <Pick label="Place" value={PLACES_AD[place]!} onStep={(d) => setPlace(step(place, d, 3))} />
      <Btn kind="main" onClick={() => setRes(act((d) => film(d, d.groups.find((q) => q.id === id)!, b, who.id, line, place)))}>Action!</Btn>
    </Screen>
  );
}

function OnAir({ id, k, onBack }: { id: number; k: number; onBack: () => void }) {
  const { s, act } = useGame();
  const g = useGroup(id)!;
  const m = crew(s, g.members);
  const [round, setRound] = useState(0);
  const [star, setStar] = useState(g.leader);
  const [res, setRes] = useState<{ ok: boolean; text: string; fans: number }[]>([]);
  const v = TV[k]!;
  const now = res[round];
  const over = round > 2;
  const who = m.find((i) => i.id === star) ?? m[0]!;
  const people = cast(front(m, g.leader), g.era.fits);
  const wins = res.filter((r) => r.ok).length;
  const art = <Art live label={`${g.name} on ${v.n}`} draw={(x, w, h, dpr, t) => tvset(x, w, h, dpr, t, { k, cast: people, star: who.id, mood: now ? (now.ok ? "joy" : "wink") : "smile", doing: !!now?.ok || (over && wins > 0) })} />;
  if (over) return (
    <Screen title={["They still laughed a lot", "A fun evening", "The host loved them", "The best guests this year"][wins]!} sub={v.n} art={art}>
      <Facts list={[[`${wins} of 3`, "tasks done"], [`+${big(res.reduce((n, r) => n + r.fans, 0))}`, "new fans"], [`${Math.round(g.love)}`, "fan love"]]} />
      <Btn kind="main" onClick={onBack}>Continue</Btn>
    </Screen>
  );
  const task = v.tasks[round]!;
  return (
    <Screen title={task.t} sub={`${v.n}, task ${round + 1} of 3`} art={art}>
      {now ? (
        <>
          <p className="rounded-2xl bg-panel p-3 text-center text-sm font-bold">{now.text}</p>
          <p className="text-center text-xs text-muted">+{big(now.fans)} new fans</p>
          <Btn kind="main" onClick={() => setRound(round + 1)}>{round < 2 ? "Next task" : "Say goodbye"}</Btn>
        </>
      ) : (
        <>
          <Row m={m} fits={g.era.fits} value={who.id} onPick={setStar} />
          <p className="text-center text-xs text-muted">{who.n}, {who.age}: {STATS[task.k]} {Math.round(who.s[task.k])}, energy {Math.round(who.en)}</p>
          <Btn kind="main" onClick={() => setRes([...res, act((d) => attemptTv(d, d.groups.find((q) => q.id === id)!, k, round, who.id))])}>{who.n} steps forward</Btn>
        </>
      )}
    </Screen>
  );
}
