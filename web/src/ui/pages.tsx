import { Audition } from "./Audition.tsx";
import { Form, ShowFlow } from "./Cast.tsx";
import { Clips } from "./Clips.tsx";
import { Album, Fans, GoodsRoom, Hub, Members, Money, Release } from "./Group.tsx";
import { ConceptRoom, Stylist } from "./Concept.tsx";
import { DanceRoom, SongRoom, StyleRoom } from "./Make.tsx";
import { Goals, Person, Rooms, Wall } from "./Studio.tsx";
import type { ReactNode } from "react";
import type { View } from "./views.ts";
import { Work } from "./Work.tsx";

const PLAIN = { audition: Audition, show: ShowFlow, form: Form, rooms: Rooms, past: Wall, goals: Goals };
const OF = { person: Person, group: Hub, song: SongRoom, dance: DanceRoom, style: StyleRoom, album: Album, goods: GoodsRoom, fans: Fans, money: Money, members: Members, release: Release, era: ConceptRoom, stylist: Stylist, work: Work, clips: Clips };
/** The screen for a view. */
export function Page({ v }: { v: View }) {
  if ("id" in v) {
    const P = OF[v.k] as (p: { id: number; who?: number }) => ReactNode;
    return <P id={v.id} who={v.who} />;
  }
  const P = PLAIN[v.k];
  return <P />;
}
