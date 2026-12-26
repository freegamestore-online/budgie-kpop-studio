/** Every screen that opens over the tabs. */
export type View = { k: "audition" | "show" | "form" | "rooms" | "past" | "goals" } | { k: "person" | "group" | "song" | "dance" | "style" | "album" | "goods" | "fans" | "money" | "members" | "release" | "era" | "stylist" | "work"; id: number; who?: number };
