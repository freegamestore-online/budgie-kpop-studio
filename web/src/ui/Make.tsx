import { useEffect, useRef, useState } from "react";
import { ACCS, BOTTOMS, COATS, type Fit, PATS, SHOES, TOPS } from "../art/look.ts";
import { HAIRS } from "../art/look.ts";
import { type C2, dark, light, lin } from "../art/kit.ts";
import { FORMS, MOVES } from "../art/pose.ts";
import { place } from "../art/sets.ts";
import { type Dancer, lineup, perform, portrait } from "../art/stage.ts";
import { type Kind, type Player, play, stop, tap } from "../audio/synth.ts";
import { CONCEPTS, GENRES, LINES } from "../game/data.ts";
import { crew, danceScore, dress, type Era, front, type Group, HAIR_COLOURS, hairFor, helpDance, helpSong, type Idol, LIPS, pick, SHADOWS, songName, songScore, type State, styleScore, tune, beatOf } from "../game/engine.ts";
import { useQuiet } from "./Cast.tsx";
import { Art, Btn, cast, Colour, Dots, Face, Field, Pick, room, Screen, step, Tabs, useGame, useGroup } from "./kit.tsx";

/** Change the era of one group. */
export function useEra(id: number) {
  const game = useGame();
  const g = useGroup(id);
  const set = (fn: (e: Era, s: State, g: Group) => void) =>
    game.act((d) => {
      const x = d.groups.find((q) => q.id === id)!;
      fn(x.era, d, x);
    });
  return { ...game, g, set, m: g ? crew(game.s, g.members) : ([] as Idol[]) };
}
export const mark3 = (v: number) => (v >= 80 ? "Great" : v >= 60 ? "Good" : v >= 40 ? "Okay" : "Weak");

function grid(x: C2, w: number, h: number, rows: number, on: (r: number, c: number) => string, now: number, names: string[]) {
  const [cw, ch] = [w / 16, h / rows];
  for (let r = 0; r < rows; r++) for (let c = 0; c < 16; c++) {
    const fill = on(r, c);
    x.fillStyle = fill || (Math.floor(c / 4) % 2 ? "rgba(130,140,160,0.13)" : "rgba(130,140,160,0.22)");
    x.beginPath();
    x.roundRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2, Math.min(5, cw / 4));
    x.fill();
  }
  if (now >= 0) {
    x.fillStyle = "rgba(255,190,40,0.45)";
    x.fillRect(Math.floor(now) * cw, 0, cw, h);
  }
  x.font = "700 11px Manrope, sans-serif";
  x.fillStyle = "rgba(120,125,140,0.95)";
  names.forEach((n, r) => x.fillText(n, 5, r * ch + 13));
}

export function SongRoom({ id }: { id: number }) {
  const { g, set, m, back, muted, s } = useEra(id);
  const [tab, setTab] = useState(0);
  const [part, setPart] = useState<0 | 1>(1);
  const [on, setOn] = useState(false);
  const player = useRef<Player>(null);
  const brush = useRef(0);
  useQuiet();
  const song = g?.era.song;
  const key = JSON.stringify([song?.genre, song?.verse, song?.chorus, song?.beat]);
  const what: Kind = tab === 3 ? "rap" : part ? "chorus" : "verse";
  useEffect(() => {
    if (!on || !song) return;
    player.current = play(song, { muted, what, loop: true, low: m.filter((i) => i.man).length * 2 > m.length });
    return stop;
    // biome-ignore lint: the song is compared by its content
  }, [on, key, what, muted]);
  if (!g || !song) return null;
  const score = songScore(song, g.era.concept, m, s.trend);
  const now = () => (on && player.current ? Math.max(0, player.current.beat()) : -1);
  const notes = part ? song.chorus : song.verse;
  const roles = ["Verse", "Chorus", "Rap"];
  return (
    <Screen
      title={song.title}
      sub={`Song: ${mark3(score.v)}. ${score.why}`}
      onBack={back}
      right={<Btn kind="main" onClick={() => { if (on) stop(); setOn(!on); }}>{on ? "Stop" : "Play"}</Btn>}
      art={
        tab === 0 ? (
          <div className="absolute inset-2">
            <Art
              live={on}
              label={`${part ? "Chorus" : "Verse"} tune. Draw notes: higher is a higher note.`}
              draw={(x, w, h) => grid(x, w, h, 8, (r, c) => (notes[c] === 7 - r ? (part ? g.c1 : light(g.c1, 0.25)) : ""), on ? (now() * 2) % 16 : -1, ["High", "", "", "", "", "", "", "Low"])}
              on={(px, py, first) => {
                const c = Math.max(0, Math.min(15, Math.floor(px * 16)));
                const r = 7 - Math.max(0, Math.min(7, Math.floor(py * 8)));
                if (first) brush.current = notes[c] === r ? -1 : 1;
                const v = brush.current < 0 ? -1 : r;
                if (notes[c] === v || (brush.current < 0 && notes[c] !== r)) return;
                set((e) => { (part ? e.song.chorus : e.song.verse)[c] = v; });
                if (v >= 0 && !on) tap(v, "note", song.genre, muted);
              }}
            />
          </div>
        ) : tab === 1 ? (
          <div className="absolute inset-2">
            <Art
              live={on}
              label="Beat. Tap a square to add or remove a hit."
              draw={(x, w, h) => grid(x, w, h, 4, (r, c) => (song.beat[r]![c] ? [g.c1, g.c2, dark(g.c2, 0.25), light(g.c1, 0.25)][r]! : ""), on ? (now() * 4) % 16 : -1, ["Kick", "Snare", "Hats", "Claps"])}
              on={(px, py, first) => {
                const c = Math.max(0, Math.min(15, Math.floor(px * 16)));
                const r = Math.max(0, Math.min(3, Math.floor(py * 4)));
                if (first) brush.current = song.beat[r]![c] ? 0 : 1;
                if (song.beat[r]![c] === brush.current) return;
                set((e) => { e.song.beat[r]![c] = brush.current; });
                if (brush.current && !on) tap(r, "drum", song.genre, muted);
              }}
            />
          </div>
        ) : (
          <Art live label={`${g.name} recording`} draw={(x, w, h, dpr, t) => { room(x, w, h, dark(g.c1, 0.35), light(g.c2, 0.4)); lineup(x, cast(front(m, g.leader), g.era.fits), w, h, dpr, t, 0, on && now() % 1 < 0.6 ? "sing" : "smile", 0.96); }} />
        )
      }
    >
      <Tabs list={["Tune", "Beat", "Words", "Singers"]} value={tab} onPick={setTab} />
      {tab === 0 ? (
        <>
          <div className="grid grid-cols-4 gap-1">
            <Btn on={!part} onClick={() => setPart(0)}>Verse</Btn>
            <Btn on={!!part} onClick={() => setPart(1)}>Chorus</Btn>
            <Btn kind="line" onClick={() => set((e, d) => { if (part) e.song.chorus = tune(d, true); else e.song.verse = tune(d, false); })}>New idea</Btn>
            <Btn kind="line" onClick={() => set((e) => { const k = part ? "chorus" : "verse"; e.song[k] = e.song[k].map(() => -1); })}>Clear</Btn>
          </div>
          <Btn onClick={() => set((_, d, x) => helpSong(d, x))}>Ask the house songwriter</Btn>
        </>
      ) : tab === 1 ? (
        <>
          <Pick label={`Style, ${GENRES[song.genre]!.bpm} beats a minute`} value={GENRES[song.genre]!.n} note={`${GENRES[song.genre]!.d}${CONCEPTS[g.era.concept]!.genres.includes(song.genre) ? `, suits ${CONCEPTS[g.era.concept]!.n}` : ""}`} onStep={(k) => set((e) => { e.song.genre = step(e.song.genre, k, GENRES.length); e.song.beat = beatOf(e.song.genre); })} />
          <Btn kind="line" onClick={() => set((e) => { e.song.beat = beatOf(e.song.genre); })}>Use the usual beat</Btn>
        </>
      ) : tab === 2 ? (
        <>
          <Field label="Title" value={song.title} max={24} onChange={(v) => set((e) => { e.song.title = v; })} onDice={() => set((e, d) => { e.song.title = songName(d); })} />
          {(["verse", "chorus", "rap"] as const).map((k, i) => <Field key={k} label={roles[i]!} value={song.words[i]!} max={60} onChange={(v) => set((e) => { e.song.words[i] = v; })} onDice={() => set((e, d) => { e.song.words[i] = pick(d, LINES[k]); })} />)}
        </>
      ) : (
        <>
          {[0, 2].map((k) => (
            <div key={k}>
              <p className="text-xs font-bold">{roles[k]} {k ? "goes to" : "is sung by"}</p>
              <div className="grid grid-cols-6 gap-1">
                {m.map((i) => {
                  const has = song.parts[k as 0].includes(i.id);
                  return (
                    <Btn key={i.id} on={has} className="px-0.5! text-[11px]! leading-none" onClick={() => set((e) => { const p = e.song.parts[k as 0]; e.song.parts[k as 0] = has ? p.filter((x) => x !== i.id) : [...p, i.id]; })}>
                      <span className="w-full truncate">{i.n.split(" ")[0]}<br />{Math.round(i.s[k as 0])}</span>
                    </Btn>
                  );
                })}
              </div>
            </div>
          ))}
        </>
      )}
    </Screen>
  );
}

export function DanceRoom({ id }: { id: number }) {
  const { g, set, m, back, muted } = useEra(id);
  const [slot, setSlot] = useState(0);
  const player = useRef<Player>(null);
  const [on, setOn] = useState(false);
  useQuiet();
  useEffect(() => {
    if (on && g) player.current = play(g.era.song, { muted, what: "chorus", loop: true });
    return stop;
    // biome-ignore lint: restarts only when asked
  }, [on, muted]);
  if (!g) return null;
  const e = g.era;
  const score = danceScore(e.moves, e.form, e.concept, e.song, m);
  return (
    <Screen
      title="Choreography"
      sub={`${mark3(score.v)}. ${score.why}`}
      onBack={back}
      right={<Btn kind="main" onClick={() => setOn(!on)}>{on ? "Stop" : "Music"}</Btn>}
      art={
        <Art
          live
          label={`${g.name} practising ${MOVES[e.moves[slot]!]!.name}`}
          draw={(x, w, h, dpr, t) => perform(x, { cast: cast(m, e.fits), moves: [e.moves[slot]!], form: e.form, c1: g.c1, c2: g.c2, fans: 0 }, w, h, dpr, t, on && player.current ? Math.max(0, player.current.beat()) : t * 2, 0.3)}
        />
      }
    >
      <div className="grid grid-cols-4 gap-1">
        {e.moves.map((v, i) => <Btn key={i} on={i === slot} onClick={() => setSlot(i)} className="flex-col text-[11px]!"><span>Part {i + 1}</span><span className="font-normal">{MOVES[v]!.name}</span></Btn>)}
      </div>
      <Pick label={`Move for part ${slot + 1}`} value={MOVES[e.moves[slot]!]!.name} note={`${MOVES[e.moves[slot]!]!.feel}${[4, 5, 10, 13].includes(e.moves[slot]!) ? ", showpiece" : ""}`} onStep={(k) => set((x) => { x.moves[slot] = step(x.moves[slot]!, k, MOVES.length); })} />
      <Pick label="Formation" value={FORMS[e.form]} onStep={(k) => set((x) => { x.form = step(x.form, k, FORMS.length); })} />
      <Btn onClick={() => set((_, d, x) => helpDance(d, x))}>Ask the house choreographer</Btn>
    </Screen>
  );
}

const CATS = ["Hair", "Makeup", "Top", "Jacket", "Bottom", "Shoes", "Extra", "Pattern"] as const;
export function StyleRoom({ id, who: first }: { id: number; who?: number }) {
  const { g, set, m, back, go } = useEra(id);
  const [who, setWho] = useState(() => Math.max(0, m.findIndex((i) => i.id === first)));
  const [cat, setCat] = useState(first ? 0 : 2);
  const [all, setAll] = useState(false);
  if (!g) return null;
  const i = m[who % m.length]!;
  const f = g.era.fits[i.id] ?? i.fit;
  const c = CONCEPTS[g.era.concept]!;
  const score = styleScore(g, g.era, m);
  const wear = (p: Partial<Fit>) => set((e) => { e.fits[i.id] = { ...(e.fits[i.id] ?? i.fit), ...p }; });
  const list = [HAIRS, ["None", "Star gems", "Tear gems", "Heart gems"], TOPS, COATS, BOTTOMS, SHOES, ACCS, PATS][cat]!;
  const key = (["hair", "gem", "top", "coat", "bottom", "shoes", "acc", "pat"] as const)[cat]!;
  const suits = [null, null, c.tops, c.coats, c.bottoms, null, c.accs, null][cat];
  const styles = hairFor(i.man);
  const zoom = cat < 2 || cat === 6;
  const me: Dancer = { id: i.id, look: i.look, fit: f };
  return (
    <Screen
      title={`Dress ${i.n}`}
      sub={`${c.n} era: ${mark3(score.v)}. ${score.why}`}
      onBack={back}
      right={<Btn kind="line" onClick={() => setAll(!all)}>{all ? "One" : "All"}</Btn>}
      art={
        <>
          <Art
            live
            label={all ? `${g.name} together` : `${i.n} in the dressing room`}
            draw={(x, w, h, dpr, t) => {
              place(x, w, h, g.era.concept, c.cols[0]!);
              if (all) lineup(x, cast(front(m, g.leader), g.era.fits), w, h, dpr, t, 0, "smile");
              else if (zoom) portrait(x, me, w, h, dpr, "smile", 0.94);
              else {
                x.fillStyle = lin(x, w * 0.2, 0, w * 0.8, h, [[0, "rgba(255,255,255,0.75)"], [1, "rgba(255,255,255,0.25)"]]);
                x.beginPath();
                x.ellipse(w / 2, h * 0.5, Math.min(w * 0.4, h * 0.36), h * 0.48, 0, 0, 7);
                x.fill();
                lineup(x, [me], w, h, dpr, t, 0, "smile");
              }
            }}
          />
          <Btn onClick={() => { setAll(false); setWho(step(who % m.length, -1, m.length)); }} label="Previous member" className="absolute top-1/2 left-2 text-xl">‹</Btn>
          <Btn onClick={() => { setAll(false); setWho(step(who % m.length, 1, m.length)); }} label="Next member" className="absolute top-1/2 right-2 text-xl">›</Btn>
        </>
      }
    >
      <div className="grid grid-cols-4 gap-1">
        {CATS.map((n, k) => <Btn key={n} on={k === cat} onClick={() => { setAll(false); setCat(k); }} className="min-h-10! px-1! text-xs!">{n}</Btn>)}
      </div>
      <Pick label={CATS[cat]!} value={list[f[key]]} note={!suits ? "Suits every era" : suits.includes(f[key]) ? `Suits the ${c.n} era` : `Not a ${c.n} piece`} onStep={(k) => wear({ [key]: cat ? step(f[key], k, list.length) : styles[step(Math.max(0, styles.indexOf(f.hair)), k, styles.length)] })} />
      {cat === 0 ? <Dots label="Hair colour" list={HAIR_COLOURS.slice(0, 14)} value={f.hairC} onPick={(hairC) => wear({ hairC })} /> : cat === 1 ? (
        <div className="grid grid-cols-2 gap-2"><Dots label="Lips" list={LIPS} value={f.lip} onPick={(lip) => wear({ lip })} /><Dots label="Eyeshadow" list={SHADOWS.slice(0, 7)} value={f.shadow} onPick={(shadow) => wear({ shadow })} /></div>
      ) : (
        <div className="flex gap-1">
          <Colour label="Main" value={f.c1} onPick={(c1) => wear({ c1 })} />
          <Colour label="Second" value={f.c2} onPick={(c2) => wear({ c2 })} />
          <Colour label="Bottom" value={f.c3} onPick={(c3) => wear({ c3 })} />
        </div>
      )}
      <div className="grid grid-cols-3 gap-1">
        {cat === 0 ? <Btn kind="line" onClick={() => wear({ tipC: f.tipC ? "" : g.c2 })}>{f.tipC ? "Plain ends" : "Colour the ends"}</Btn> : <Btn kind="line" onClick={() => set((e) => { for (const o of m) e.fits[o.id] = { ...e.fits[o.id]!, c1: f.c1, c2: f.c2, c3: f.c3 }; })}>Colours to all</Btn>}
        <Btn kind="line" onClick={() => set((e, d) => { e.fits[i.id] = dress(d, i, e.concept); })}>Surprise me</Btn>
        {g.era.result ? null : <Btn kind="line" onClick={() => go({ k: "stylist", id })}>Ask the stylist</Btn>}
      </div>
    </Screen>
  );
}
export const Row = ({ m, fits, value, onPick }: { m: Idol[]; fits: Era["fits"]; value: number; onPick: (id: number) => void }) => (
  <div className="grid grid-cols-6 gap-1">
    {m.map((i) => (
      <button key={i.id} type="button" aria-pressed={value === i.id} onClick={() => onPick(i.id)} className={`flex h-16 flex-col overflow-hidden rounded-lg bg-panel ${value === i.id ? "ring-3 ring-accent" : ""} side:h-12`}>
        <Face d={{ id: i.id, look: i.look, fit: fits[i.id] ?? i.fit }} className="min-h-0 w-full flex-1" />
        <span className="w-full truncate text-center text-[11px] font-bold">{i.n}</span>
      </button>
    ))}
  </div>
);
