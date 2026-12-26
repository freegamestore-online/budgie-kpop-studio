import { GameConfirm, GameShell, GameTopbar, useSound } from "@freegamestore/games";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { budgie } from "./art/budgie.ts";
import { hall } from "./art/hall.ts";
import { stop } from "./audio/synth.ts";
import { COMPANIES } from "./game/data.ts";
import { begin, big, reach, renew, type State, won } from "./game/engine.ts";
import { Audition } from "./ui/Audition.tsx";
import { HALL } from "./ui/Turn.tsx";
import { Form, ShowFlow } from "./ui/Cast.tsx";
import { Album, EraPick, Fans, GoodsRoom, Hub, Members, Money, Release } from "./ui/Group.tsx";
import { DanceRoom, SongRoom, StyleRoom } from "./ui/Make.tsx";
import { Charts, Goals, Groups, Home, Person, Rooms, Trainees, Wall } from "./ui/Studio.tsx";
import { Art, Btn, Ctx, Field, type Game, GroupPick, room, Screen, type View } from "./ui/kit.tsx";

/** The name players see. index.html and vite.config.ts hold it too. */
const NAME = "K-pop-World";
/** Never rename this: every saved game is kept under it. */
const KEY = "budgie-kpop-studio";
function load(): State | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as State | null;
    return s?.v === 1 && Array.isArray(s.groups) ? renew(s) : null;
  } catch {
    return null;
  }
}
const TABS = ["Studio", "Trainees", "Groups", "Charts"];

export default function App() {
  const [s, setS] = useState(load);
  const [asking, setAsking] = useState(false);
  const best = s ? s.groups.reduce((a, g) => a + g.fans, 0) : 0;
  // The store puts its own listing name into the page, so the tab gets the real one here
  useEffect(() => {
    document.title = NAME;
  }, []);
  useEffect(() => {
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch {
      // Private windows may refuse to save; the game still runs
    }
  }, [s]);
  return (
    <GameShell
      topbar={
        <GameTopbar
          title={NAME}
          stats={s ? [{ label: "Money", value: won(s.cash), accent: true }, { label: "Fans", value: big(best) }] : []}
          onRestart={() => setAsking(true)}
          rules={
            <div className="space-y-3">
              <p>You run a K-pop company. Each group is all girls or all boys. People come into your room one by one. Talk to them, and ask for the song and the dance they prepared. If you like, everyone then sings and dances once more. Give stars as you go. The board at the end shows every picture and your stars. You can watch any song or dance again there, and choose who goes into your own survival show.</p>
              <p>Form groups of 2 to 12, name them and their fans, then make the song, the dance, the outfits, the album and the goods. Run up to six groups at once.</p>
              <p>The public scores every release out of 100: balance and teamwork 30, performance 25, song 20, styling 15, choreography 10. You always see why.</p>
              <p>A good score brings fans and money. Under 45, or with an empty purse, that group goes bankrupt and its members are trainees again. The other groups carry on.</p>
              <p>Sound is off until you turn it on at the top.</p>
            </div>
          }
          about={
            <div className="space-y-3">
              <p>
                Free on{" "}
                <a className="text-accent underline" href="https://freegamestore.online">
                  FreeGameStore
                </a>
                .
              </p>
              <p>Every trainee, group, company and new song here is invented. The music is made by the game itself. The 3D people are built from the free (CC0) sample characters that VRoid gives away. When you type to a trainee, the game picks one of its own answers. No AI service is used and nothing you type leaves this device. The audition voices are real singers from VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo (licence CC BY 4.0), cut and changed for each trainee. "Row, Row, Row Your Boat" is a song from 1852 that anyone may sing. The fans are part of the game, and your letters never leave this device.</p>
            </div>
          }
        />
      }
    >
      {s ? <Desk s={s} setS={setS} /> : <Welcome onStart={(name, boys) => setS(begin(name, Date.now() | 0, boys))} />}
      <GameConfirm
        open={asking}
        title="Start over?"
        message="This closes your company and deletes its groups on this device."
        confirmLabel="Start over"
        cancelLabel="Keep playing"
        variant="danger"
        onConfirm={() => {
          stop();
          setS(null);
          setAsking(false);
        }}
        onCancel={() => setAsking(false)}
      />
    </GameShell>
  );
}

function Welcome({ onStart }: { onStart: (name: string, boys: boolean) => void }) {
  const [name, setName] = useState(COMPANIES[0]!);
  const at = useRef(0);
  return (
    <Screen title="You are the producer" sub="Kiwi the budgie is your manager. Name your company, then pick a group." art={<Art live label="Your desk in the audition room, with Kiwi the budgie, your manager" draw={(x, w, h, dpr, t) => hall(x, w, h, dpr, t, { walk: 1, c: HALL })} />}>
      <Field label="Company" value={name} max={24} onChange={setName} onDice={() => setName(COMPANIES[++at.current % COMPANIES.length]!)} />
      <p className="px-1 text-center text-sm font-bold">Who is auditioning? Press one to start.</p>
      <GroupPick off={!name.trim()} onPick={(b) => onStart(name.trim(), b)} />
    </Screen>
  );
}

function Desk({ s, setS }: { s: State; setS: (s: State | null) => void }) {
  const { muted } = useSound();
  const [tab, setTab] = useState(0);
  const [stack, setStack] = useState<View[]>(() => (s.hall ? [{ k: "audition" }] : []));
  const [toast, setToast] = useState<string>();
  const told = useRef(false);
  const now = useRef(s);
  now.current = s;
  const say = useCallback((t: string) => setToast(t), []);
  useEffect(() => {
    if (!toast) return;
    const k = window.setTimeout(() => setToast(undefined), 3200);
    return () => window.clearTimeout(k);
  }, [toast]);
  const act = useCallback(<T,>(fn: (s: State) => T): T => {
    const d = structuredClone(now.current);
    const r = fn(d);
    const won = reach(d);
    if (won.length) say(`Goal reached. ${won.join(". ")}`);
    now.current = d;
    setS(d);
    return r;
  }, [say, setS]);
  const game = useMemo<Game>(() => ({
    s, act, muted, say,
    go: (v) => {
      if (muted && !told.current && ["song", "show", "dance", "release"].includes(v.k)) {
        told.current = true;
        say("Sound is off. Tap the speaker at the top right to hear it.");
      }
      setStack((k) => [...k, v]);
    },
    back: () => setStack((k) => k.slice(0, -1)),
    home: (t) => {
      setStack([]);
      if (t !== undefined) setTab(t);
    },
  }), [s, act, muted, say]);
  const v = stack.at(-1);
  if (s.over) return (
    <Screen title={`${s.company} has closed`} sub={`You kept it open for ${s.week} weeks`} art={<Art live label="Kiwi the budgie looks sad" draw={(x, w, h, _d, t) => { room(x, w, h, "#b9b3d6", "#e6dcee"); budgie(x, w / 2, h * 0.56, Math.min(w * 0.42, h * 0.36), t * 0.3, true); }} />}>
      <p className="rounded-2xl bg-panel p-3 text-sm">The company ran out of money. It happens to real ones too. Listen well at auditions, watch the balance meter and only release when your team thinks it can work.</p>
      <Btn kind="main" onClick={() => setS(null)}>Start a new company</Btn>
    </Screen>
  );
  const page = () => {
    if (!v) return [<Home key="h" />, <Trainees key="t" />, <Groups key="g" />, <Charts key="c" />][tab];
    if (!("id" in v)) {
      const P = { audition: Audition, show: ShowFlow, form: Form, rooms: Rooms, past: Wall, goals: Goals }[v.k];
      return <P />;
    }
    const P = { person: Person, group: Hub, song: SongRoom, dance: DanceRoom, style: StyleRoom, album: Album, goods: GoodsRoom, fans: Fans, money: Money, members: Members, release: Release, era: EraPick }[v.k];
    return <P id={v.id} />;
  };
  return (
    <Ctx.Provider value={game}>
      <div className="absolute inset-0 flex flex-col">
        <div key={v ? `${v.k}${stack.length}` : tab} className="relative min-h-0 flex-1">{page()}</div>
        {v ? null : (
          <nav className="grid shrink-0 grid-cols-4 gap-1 border-t border-line bg-paper p-1" aria-label="Main">
            {TABS.map((t, i) => <Btn key={t} on={i === tab} kind="line" className="border-transparent text-xs!" onClick={() => setTab(i)}>{t}</Btn>)}
          </nav>
        )}
        {toast ? <div role="status" className="pointer-events-none absolute inset-x-4 top-14 z-10 mx-auto max-w-sm rounded-2xl bg-btn px-4 py-2 text-center text-sm font-bold text-btnink shadow-lg">{toast}</div> : null}
      </div>
    </Ctx.Provider>
  );
}
