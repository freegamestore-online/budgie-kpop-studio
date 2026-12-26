import { useMemo, useState } from "react";
import { place } from "../art/sets.ts";
import { lineup } from "../art/stage.ts";
import { CONCEPTS, GENRES, TASTES } from "../game/data.ts";
import { front, nextEra, reconcept, styled, styleScore } from "../game/engine.ts";
import { Art, Btn, cast, Screen, Tabs } from "./kit.tsx";
import { mark3, useEra } from "./Make.tsx";

const Swatch = ({ cols }: { cols: readonly string[] }) => (
  // dynamic: the colours belong to the concept
  <span className="flex" aria-hidden="true">{cols.map((c) => <span key={c} className="-ml-1 size-4 rounded-full border border-line first:ml-0" style={{ background: c }} />)}</span>
);
/** Where a group's concept is chosen and changed, and where the stylist takes orders. */
export function ConceptRoom({ id, start = 0 }: { id: number; start?: number }) {
  const { g, act, m, s, back, go } = useEra(id);
  const out = !!g?.era.result;
  const [tab, setTab] = useState(out ? 0 : start);
  const [c, setC] = useState(() => (g ? (g.era.concept + Number(out)) % CONCEPTS.length : 0));
  const [taste, setTaste] = useState(1);
  const [cols, setCols] = useState(0);
  const [dye, setDye] = useState(false);
  const [seed, setSeed] = useState(() => 1 + s.week * 977 + id * 31);
  const [worn, setWorn] = useState("");
  const plan = [tab ? g?.era.concept : c, taste, cols, dye, seed].join();
  const idea = useMemo(() => {
    const [concept, t, k, d, r] = plan.split(",");
    return styled(+r!, m, g?.era.fits ?? {}, { concept: +concept!, taste: +t!, cols: +k!, dye: d === "true" });
    // The idea only changes when the order does, also while the clothes are being saved
  }, [plan, m.length]);
  if (!g) return null;
  const e = g.era;
  const same = !out && c === e.concept;
  const show = tab ? e.concept : c;
  const k = CONCEPTS[show]!;
  const fits = (!tab && same) || worn === plan ? e.fits : idea;
  const mine = (d: typeof s) => d.groups.find((q) => q.id === id)!;
  const choose = () => {
    if (!same) act((d) => { const x = mine(d); if (out) nextEra(d, x, c); else reconcept(x, c); x.era.fits = { ...x.era.fits, ...idea }; });
    setTab(1);
    setWorn(same ? "" : plan);
  };
  return (
    <Screen
      title={tab ? "The stylist" : out ? "Pick the next concept" : "Concept area"}
      sub={`${k.n}: ${k.d}`}
      onBack={back}
      art={<Art live label={`${g.name}, ${k.n} concept`} draw={(x, w, h, dpr, t) => { place(x, w, h, show, k.cols[tab ? cols : 0] ?? k.cols[0]!); lineup(x, cast(front(m, g.leader), fits), w, h, dpr, t, e.form, "smile", 0.96); }} />}
    >
      {out ? null : <Tabs list={["Concept", "Stylist"]} value={tab} onPick={setTab} />}
      {tab ? (
        <>
          <div className="grid grid-cols-3 gap-1">{TASTES.map((t, i) => <Btn key={t.n} on={i === taste} onClick={() => setTaste(i)} className="px-1! text-xs!">{t.n}</Btn>)}</div>
          <p className="px-1 text-xs leading-tight text-muted">{TASTES[taste]!.d}. This look scores: {mark3(styleScore(g, { concept: e.concept, fits }, m).v)}.</p>
          <div className="grid grid-cols-3 gap-1">
            {k.cols.map((q, i) => <Btn key={q[0]} on={i === cols} onClick={() => setCols(i)} label={`Colours ${i + 1}`}><Swatch cols={q} /></Btn>)}
            <Btn on={dye} onClick={() => setDye(!dye)} className="px-1! text-xs!">{dye ? "New hair" : "Same hair"}</Btn>
          </div>
          {worn === plan ? (
            <div className="grid grid-cols-2 gap-1">
              <Btn onClick={() => setSeed(seed + 1)}>Another idea</Btn>
              <Btn kind="main" onClick={() => go({ k: "style", id })}>Change details</Btn>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-1">
              <Btn onClick={() => setSeed(seed + 1)}>Another idea</Btn>
              <Btn kind="main" onClick={() => { act((d) => { const x = mine(d); x.era.fits = { ...x.era.fits, ...idea }; }); setWorn(plan); }}>Wear this</Btn>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-1">{CONCEPTS.map((q, i) => <Btn key={q.n} on={i === c} onClick={() => { setC(i); setCols(0); }} className="flex-col gap-0.5! px-0.5! text-[11px]!"><Swatch cols={q.cols[0]!} />{q.n}</Btn>)}</div>
          <p className="px-1 text-xs leading-tight text-muted">Suits {k.genres.map((q) => GENRES[q]!.n).join(", ")}. {k.genres.includes(s.trend) ? "One is in fashion now. " : ""}{out ? "A new song, dance and looks to shape." : same ? "" : "New clothes for everyone. Your song and dance stay."}</p>
          <Btn kind="main" onClick={choose}>{same ? "Talk to the stylist" : out ? `Begin the ${k.n} era` : `Change to ${k.n}`}</Btn>
        </>
      )}
    </Screen>
  );
}
export const Stylist = ({ id }: { id: number }) => <ConceptRoom id={id} start={1} />;
