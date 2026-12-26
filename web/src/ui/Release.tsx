import { useRef, useState } from "react";
import { light } from "../art/kit.ts";
import { lineup, type Show as Stage } from "../art/stage.ts";
import { big, crew, drop, FLOP, front, type Group, judge, releaseCost, type Result, type Song, who, won } from "../game/engine.ts";
import { Performance } from "./Cast.tsx";
import { Art, Btn, cast, Parts, room, Screen, useGame, useGroup } from "./kit.tsx";
import { mark3 } from "./Make.tsx";

/** Everything the stage needs to show this group and its era. */
export const stageOf = (g: Group, m: Parameters<typeof cast>[0]): Stage => ({ cast: cast(front(m, g.leader), g.era.fits), moves: g.era.moves, form: g.era.form, c1: g.c1, c2: g.c2, cover: g.era.cover, logo: g.logo, name: g.name, stick: g.stick, fans: Math.min(1, 0.35 + Math.log10(Math.max(10, g.fans)) / 8) });

const WORDS = { loved: "The public loves it", liked: "The public likes it", shaky: "The public is not sure", flop: "The public did not like it" };
export function Release({ id }: { id: number }) {
  const { s, act, home, back, go } = useGame();
  const g = useGroup(id);
  const [run, setRun] = useState<{ g: Group; show: Stage; song: Song; res: Result }>();
  const [ended, setEnded] = useState(false);
  const shown = useRef(0);
  if (!run) {
    if (!g || g.era.result) return null;
    const m = crew(s, g.members);
    const j = judge(s, g);
    const cost = releaseCost(g);
    return (
      <Screen title={`Release ${g.era.song.title}?`} sub={`Costs ${won(cost)}. ${g.name} has ${won(g.purse)}.`} onBack={back}>
        <p className="text-sm">What your team thinks before the big day:</p>
        <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
          {j.parts.map((p) => (
            <li key={p.n} className="rounded-2xl bg-panel px-3 py-1.5">
              <div className="flex justify-between text-sm font-bold"><span>{p.n}</span><span className={p.max && p.got / p.max < 0.45 ? "text-danger" : ""}>{p.max ? mark3((p.got / p.max) * 115) : p.got > 0 ? "Helps" : "Hurts"}</span></div>
              <div className="text-xs leading-tight text-muted">{p.why}</div>
            </li>
          ))}
        </ul>
        <p className={`rounded-2xl p-2 text-sm font-bold ${j.total < FLOP + 4 ? "border-2 border-danger" : "bg-panel"}`}>{j.total < FLOP + 4 ? "This could flop. A flop bankrupts the group." : j.total < 55 ? "Risky, but it may work." : j.total < 72 ? "This has a good chance." : "This could be a hit."}</p>
        <Btn kind="main" off={g.purse < cost} onClick={() => { const copy = structuredClone(g); const res = act((d) => drop(d, d.groups.find((q) => q.id === id)!)); if (res) setRun({ g: copy, show: stageOf(copy, structuredClone(m)), song: copy.era.song, res }); }}>{g.purse < cost ? "Not enough money. Invest first." : "Release it and go on stage"}</Btn>
      </Screen>
    );
  }
  const { res } = run;
  if (!ended) return <Performance title={run.g.name} show={run.show} song={run.song} long names={(id) => who(s, id)?.n ?? ""} onEnd={() => { shown.current = 1; setEnded(true); }} />;
  const flop = res.verdict === "flop";
  return (
    <Screen
      title={flop ? `${run.g.name} is bankrupt` : `${res.total} out of 100`}
      sub={flop ? `${res.total} out of 100. ${WORDS.flop}.` : WORDS[res.verdict]}
      art={
        <Art
          live
          label={WORDS[res.verdict]}
          draw={(x, w, h, dpr, t) => {
            room(x, w, h, flop ? "#6a7080" : run.g.c1, flop ? "#b9bcc6" : light(run.g.c2, 0.4));
            lineup(x, run.show.cast, w, h, dpr, t, 0, flop ? "sad" : "smile", 0.96);
            if (res.total >= 75) for (let i = 0; i < 24; i++) {
              x.fillStyle = [run.g.c1, run.g.c2, "#ffffff"][i % 3]!;
              x.fillRect((i * 83 + Math.sin(t + i) * 18) % w, (t * (40 + (i % 5) * 12) + i * 57) % h, 5, 4);
            }
          }}
        />
      }
    >
      <Parts parts={res.parts} />
      {flop ? <p className="rounded-2xl bg-panel p-2 text-sm">The money ran out and the group broke up. The members are trainees again, so you can start over with what you learned.</p> : (
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-panel p-2 text-center text-xs text-muted">
          <span><b className="block text-base text-ink">{won(res.money)}</b>earned</span>
          <span><b className="block text-base text-ink">+{big(res.fans)}</b>new fans</span>
          <span><b className="block text-base text-ink">{res.rank ? `No. ${res.rank}` : "None"}</b>on the chart</span>
        </div>
      )}
      <Btn kind="main" onClick={() => { home(flop ? 1 : 0); if (!flop) go({ k: "group", id }); }}>{flop ? "Back to the trainees" : "Continue"}</Btn>
    </Screen>
  );
}
