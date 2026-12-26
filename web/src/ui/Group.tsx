import { useEffect, useRef, useState } from "react";
import { type Cover, COVER_ART, COVERS, backdrop, inkOn, logo, mark, robot, type Stick, stick, STICKS } from "../art/goods.ts";
import { PATS } from "../art/look.ts";
import { type C2, dark, light, lin, puff } from "../art/kit.ts";
import { lineup, portrait, type Show as Stage } from "../art/stage.ts";
import { CONCEPTS, GENRES, LETTERS, PLANS, STATS } from "../game/data.ts";
import { balance, big, chem, crew, danceScore, drop, FLOP, front, GOODS, goodsCost, goodsWeek, type Group, invest, judge, known, launch, letter, letterText, nextEra, type Result, releaseCost, type Song, songScore, styleScore, upkeep, wait, won } from "../game/engine.ts";
import { posed } from "../art/pose.ts";
import { LogoEdit, Performance } from "./Cast.tsx";
import { Art, Bar, Btn, cast, Colour, Field, Parts, Pick, room, Screen, StageName, step, Tabs, useGame, useGroup } from "./kit.tsx";
import { mark3, Row, useEra } from "./Make.tsx";

const stageOf = (g: Group, m: Parameters<typeof cast>[0]): Stage => ({ cast: cast(front(m, g.leader), g.era.fits), moves: g.era.moves, form: g.era.form, c1: g.c1, c2: g.c2, cover: g.era.cover, logo: g.logo, name: g.name, stick: g.stick, fans: Math.min(1, 0.35 + Math.log10(Math.max(10, g.fans)) / 8) });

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
      title={`${i.n}${g.leader === i.id ? ", leader" : ""}`}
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

function sleeve(x: C2, g: Group, m: Parameters<typeof cast>[0], c: Cover, title: string, cx: number, cy: number, r: number, dpr: number) {
  x.save();
  x.translate(cx - r, cy - r);
  x.shadowColor = "rgba(20,10,40,0.45)";
  x.shadowBlur = r * 0.14;
  x.shadowOffsetY = r * 0.05;
  x.fillStyle = c.c1;
  x.fillRect(0, 0, r * 2, r * 2);
  x.shadowColor = "transparent";
  x.beginPath();
  x.rect(0, 0, r * 2, r * 2);
  x.clip();
  backdrop(x, c, r * 2, r * 2);
  const people = cast(front(m, g.leader), g.era.fits);
  const ink = c.bg === 2 || c.bg === 4 ? "#ffffff" : inkOn(c.c1);
  if (c.art === 0) lineup(x, people, r * 2, r * 2.05, dpr, 0, g.era.form, "calm", 1, r * 0.34);
  else if (c.art === 1) logo(x, g.logo, g.name, r, r * 0.98, r * 1.7, r * 1.2, ink);
  else if (c.art === 2) {
    const n = Math.min(4, people.length);
    const cols = n > 2 ? 2 : n;
    for (let i = 0; i < n; i++) {
      const [bw, bh] = [(r * 1.7) / cols, (r * 1.45) / Math.ceil(n / cols)];
      x.save();
      x.beginPath();
      x.rect(r * 0.15 + (i % cols) * bw + 2, r * 0.36 + Math.floor(i / cols) * bh + 2, bw - 4, bh - 4);
      x.fillStyle = i % 2 ? light(c.c2, 0.4) : light(c.c1, 0.5);
      x.fill();
      x.clip();
      x.translate(r * 0.15 + (i % cols) * bw, r * 0.36 + Math.floor(i / cols) * bh);
      portrait(x, people[i]!, bw, bh, dpr, i % 2 ? "smile" : "calm", 0.8, posed(people[i]!.id, i));
      x.restore();
    }
  } else {
    x.fillStyle = ink;
    mark(x, g.logo.mark, r, r * 1.02, r * 0.55);
  }
  x.fillStyle = ink;
  if (c.art === 0) {
    x.shadowColor = ink === "#ffffff" ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.6)";
    x.shadowBlur = r * 0.05;
  }
  x.textAlign = "center";
  let z = r * 0.2;
  x.font = `700 ${z}px Fraunces, Georgia, serif`;
  z = Math.min(z, (z * r * 1.8) / x.measureText(title).width);
  x.font = `700 ${z}px Fraunces, Georgia, serif`;
  x.fillText(title, r, r * 0.26);
  x.restore();
}
export function Album({ id }: { id: number }) {
  const { g, set, m, back } = useEra(id);
  if (!g) return null;
  const c = g.era.cover;
  return (
    <Screen title="Album cover" sub={g.era.song.title} onBack={back} art={<Art label="Album cover" draw={(x, w, h, dpr) => { room(x, w, h, light(g.c1, 0.6), "#fdeaf4"); sleeve(x, g, m, c, g.era.song.title, w / 2, h / 2, Math.min(w, h) * 0.45, dpr); }} />}>
      <Field label="Title" value={g.era.song.title} max={24} onChange={(v) => set((e) => { e.song.title = v; })} />
      <Pick label="Background" value={COVERS[c.bg]} onStep={(k) => set((e) => { e.cover.bg = step(c.bg, k, COVERS.length); })} />
      <Pick label="Picture" value={COVER_ART[c.art]} onStep={(k) => set((e) => { e.cover.art = step(c.art, k, COVER_ART.length); })} />
      <div className="flex gap-1.5">
        <Colour label="Colour 1" value={c.c1} onPick={(v) => set((e) => { e.cover.c1 = v; })} />
        <Colour label="Colour 2" value={c.c2} onPick={(v) => set((e) => { e.cover.c2 = v; })} />
      </div>
    </Screen>
  );
}

const TEE = "M-34 -46 C-20 -34 20 -34 34 -46 L78 -26 L64 8 L48 2 L48 62 C20 68 -20 68 -48 62 L-48 2 L-64 8 L-78 -26Z";
function shirt(x: C2, g: Group, cx: number, cy: number, r: number) {
  x.save();
  x.translate(cx, cy - r * 0.08);
  x.scale(r / 80, r / 80);
  const p = new Path2D(TEE);
  x.shadowColor = "rgba(30,20,40,0.35)";
  x.shadowBlur = 12;
  x.fillStyle = g.tee.c;
  x.fill(p);
  x.shadowColor = "transparent";
  x.save();
  x.clip(p);
  const ink = g.tee.pat % 2 ? g.c1 : g.c2;
  x.fillStyle = ink;
  x.globalAlpha = 0.55;
  if (g.tee.pat === 1) for (let i = -5; i < 8; i++) x.fillRect(-80, i * 11, 160, 4);
  else if (g.tee.pat === 2) for (let i = -8; i < 8; i++) {
    x.fillRect(i * 12, -60, 3, 140);
    x.fillRect(-80, i * 12, 160, 3);
  } else if (g.tee.pat === 7) {
    x.fillStyle = lin(x, 0, -50, 0, 70, [[0, "rgba(255,255,255,0)"], [1, ink]]);
    x.fillRect(-80, -60, 160, 140);
  } else if (g.tee.pat > 2) for (let i = 0; i < 26; i++) {
    const [a, b] = [((i * 37) % 150) - 75, ((i * 53) % 120) - 50];
    if (g.tee.pat === 3 || g.tee.pat === 8) {
      x.beginPath();
      x.arc(a, b, 3.4, 0, 7);
      x.fill();
    } else mark(x, g.tee.pat === 5 ? 1 : 0, a, b, 5);
  }
  x.globalAlpha = 1;
  puff(x, -46, 30, 16, 60, "#1a1226", 0.14);
  puff(x, 46, 30, 16, 60, "#1a1226", 0.14);
  puff(x, 0, -4, 34, 30, "#ffffff", 0.16);
  x.restore();
  x.strokeStyle = dark(g.tee.c, 0.25);
  x.lineWidth = 1.6;
  x.stroke(p);
  logo(x, g.logo, g.name, 0, 6, 72, 46, g.tee.c === g.logo.c ? inkOn(g.tee.c) : "");
  x.restore();
}
export function GoodsRoom({ id }: { id: number }) {
  const { g, act, m, back } = useEra(id);
  const [tab, setTab] = useState(0);
  if (!g) return null;
  const edit = (fn: (x: Group) => void) => act((d) => fn(d.groups.find((q) => q.id === id)!));
  const k = tab - 1;
  const item = g.goods[k];
  const st = g.stick;
  return (
    <Screen
      title={["Logo", ...GOODS][tab]!}
      sub={item ? (item.on ? `${big(item.sold)} sold` : `Costs ${won(goodsCost(k))} to make`) : "Shown on the stage, the shirts and the light stick"}
      onBack={back}
      right={item ? <Btn kind="main" off={item.on || g.purse < goodsCost(k)} onClick={() => edit((x) => launch(x, k))}>{item.on ? "On sale" : "Sell it"}</Btn> : null}
      art={
        <Art
          live={tab === 1}
          label={["Logo", ...GOODS][tab]!}
          draw={(x, w, h, dpr, t) => {
            const r = Math.min(w, h) * 0.42;
            if (tab === 1) {
              x.fillStyle = lin(x, 0, 0, 0, h, [[0, "#8f78d6"], [1, "#e7a3d0"]]);
              x.fillRect(0, 0, w, h);
              for (let i = 0; i < 4; i++) robot(x, w * [0.1, 0.27, 0.73, 0.9][i]!, h - r * 0.12, r * 0.2, light(g.c1, 0.3), i, t);
              x.save();
              x.translate(w / 2, h * 0.46);
              x.rotate(Math.sin(t * 1.6) * 0.12);
              stick(x, st, 0, -r * 0.2, r * 0.52, 0.8 + Math.sin(t * 3) * 0.15, g.logo);
              x.restore();
              return;
            }
            room(x, w, h, light(g.c1, 0.65), "#fdeaf4");
            if (tab === 0) {
              x.fillStyle = "#ffffff";
              x.beginPath();
              x.roundRect(w / 2 - r * 1.05, h / 2 - r * 0.85, r * 2.1, r * 1.7, 14);
              x.fill();
              logo(x, g.logo, g.name, w / 2, h / 2, r * 1.9, r * 1.45);
            } else if (tab === 2) {
              const n = Math.min(4, m.length);
              const cw = Math.min(w / (n + 0.6), h * 0.6);
              for (let i = 0; i < n; i++) {
                x.save();
                x.translate(w / 2 + (i - (n - 1) / 2) * cw * 0.98, h / 2);
                x.rotate((i - (n - 1) / 2) * 0.06);
                x.fillStyle = "#ffffff";
                x.fillRect(-cw * 0.46, -cw * 0.7, cw * 0.92, cw * 1.4);
                x.beginPath();
                x.rect(-cw * 0.42, -cw * 0.66, cw * 0.84, cw * 1.16);
                x.clip();
                x.translate(-cw * 0.42, -cw * 0.66);
                backdrop(x, { bg: g.card.bg, art: 0, c1: g.c1, c2: g.c2 }, cw * 0.84, cw * 1.2);
                portrait(x, cast(front(m, g.leader), g.era.fits)[i]!, cw * 0.84, cw * 1.16, dpr, (["calm", "smile", "wink"] as const)[g.card.mood], 0.8, posed(i, i));
                x.restore();
              }
            } else if (tab === 3) shirt(x, g, w / 2, h / 2, r * 1.1);
            else sleeve(x, g, m, g.era.cover, g.era.song.title, w / 2, h / 2, r * 1.04, dpr);
          }}
        />
      }
    >
      <Tabs list={["Logo", "Light stick", "Cards", "T-shirt", "Album"]} value={tab} onPick={setTab} />
      {tab === 0 ? (
        <>
          <LogoEdit value={g.logo} onChange={(l) => edit((x) => { x.logo = l; })} />
          <div className="flex gap-1.5">
            <Colour label="Letters" value={g.logo.c} onPick={(c) => edit((x) => { x.logo.c = c; x.c1 = c; })} />
            <Colour label="Mark" value={g.logo.c2} onPick={(c) => edit((x) => { x.logo.c2 = c; x.c2 = c; })} />
          </div>
        </>
      ) : tab === 1 ? (
        <>
          <Pick label="Shape" value={STICKS[st.shape]} onStep={(d) => edit((x) => { x.stick.shape = step(st.shape, d, STICKS.length); })} />
          <div className="flex gap-1.5">
            {(["c", "grip"] as const).map((q) => <Colour key={q} label={q === "c" ? "Light" : "Handle"} value={st[q]} onPick={(c) => edit((x) => { (x.stick as Stick)[q] = c; })} />)}
          </div>
        </>
      ) : tab === 2 ? (
        <>
          <Pick label="Background" value={COVERS[g.card.bg]} onStep={(d) => edit((x) => { x.card.bg = step(x.card.bg, d, COVERS.length); })} />
          <Pick label="Face" value={["Calm", "Smile", "Wink"][g.card.mood]} onStep={(d) => edit((x) => { x.card.mood = step(x.card.mood, d, 3); })} />
        </>
      ) : tab === 3 ? (
        <div className="grid grid-cols-2 gap-1.5">
          <Pick label="Pattern" value={PATS[g.tee.pat]} onStep={(d) => edit((x) => { x.tee.pat = step(x.tee.pat, d, PATS.length); })} />
          <Colour label="Shirt" value={g.tee.c} onPick={(c) => edit((x) => { x.tee.c = c; })} />
        </div>
      ) : <p className="rounded-2xl bg-panel p-2 text-sm">Uses the cover from your latest era. {g.era.result || g.past.length ? "Fans can order it now." : "It starts selling after the first release."}</p>}
      {item ? <Tabs list={["Low price", "Fair price", "High price"]} value={item.price} onPick={(p) => edit((x) => { x.goods[k]!.price = p; })} /> : null}
    </Screen>
  );
}

export function Fans({ id }: { id: number }) {
  const { g, act, m, back, s } = useEra(id);
  const [kind, setKind] = useState(0);
  const [weeks, setWeeks] = useState(3);
  const [text, setText] = useState("");
  const [read, setRead] = useState(false);
  const can = !!g && !g.era.result && !g.promise;
  const date = kind === 0 && can;
  useEffect(() => {
    if (g) setText(letterText(g, m, kind, weeks));
    // biome-ignore lint: only a new template replaces the player's words
  }, [kind, weeks]);
  if (!g) return null;
  const last = g.letters[0];
  if (read && last) return (
    <Screen title={`${g.fandom} write back`} sub="Robot fans, all of them" onBack={() => setRead(false)} art={<Art live label="Robot fans" draw={(x, w, h, _d, t) => { room(x, w, h, g.c1, light(g.c2, 0.4)); const r = Math.min(w / 11, h / 5); for (let i = 0; i < 5; i++) { stick(x, g.stick, w * (0.14 + i * 0.18) + r * 1.1, h * 0.62 - r * 1.6, r * 0.5, 0.8, g.logo); robot(x, w * (0.14 + i * 0.18), h * 0.72, r, i % 2 ? g.c1 : g.c2, i, t); } }} />}>
      <p className="line-clamp-3 rounded-2xl border border-line p-2 text-sm">{last.text}</p>
      <ul className="space-y-1">{last.replies.map((r, i) => <li key={i} className="rounded-2xl rounded-bl-none bg-tint px-3 py-1.5 text-sm">{r}</li>)}</ul>
      <Btn kind="main" onClick={() => setRead(false)}>Done</Btn>
    </Screen>
  );
  const promise = g.promise ? `You promised an album in week ${g.promise.week}. It is week ${s.week}.` : g.letters[0]?.kept ? "You kept your last promise." : "";
  return (
    <Screen title={`Letter to ${g.fandom}`} sub={`${big(g.fans)} robot fans, love ${Math.round(g.love)}`} onBack={back} right={last ? <Btn kind="line" onClick={() => setRead(true)}>Replies</Btn> : null}>
      <Tabs list={LETTERS.map((l) => l.n)} value={kind} onPick={setKind} />
      {date ? <Pick label="Album comes out" value={`In ${weeks} ${weeks === 1 ? "week" : "weeks"}, week ${s.week + weeks}`} onStep={(k) => setWeeks(Math.max(1, Math.min(6, weeks + k)))} note="Release it that week to keep the promise" /> : null}
      {promise ? <p className="rounded-2xl bg-panel p-2 text-sm font-bold">{promise}</p> : null}
      {kind === 0 && !can && !promise ? <p className="rounded-2xl bg-panel p-2 text-sm">Start a new era first, then you can announce its album.</p> : null}
      <textarea aria-label="Your letter" value={text} maxLength={280} onChange={(e) => setText(e.target.value)} className="min-h-0 flex-1 resize-none rounded-2xl border border-line bg-panel p-4 font-display text-base leading-relaxed outline-none" />
      <Btn kind="main" off={!text.trim() || (kind === 0 && !can)} onClick={() => { act((d) => letter(d, d.groups.find((q) => q.id === id)!, text.trim(), date ? weeks : 0)); setRead(true); }}>Send the letter</Btn>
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
  if (!ended) return <Performance title={run.g.name} show={run.show} song={run.song} long onEnd={() => { shown.current = 1; setEnded(true); }} />;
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
