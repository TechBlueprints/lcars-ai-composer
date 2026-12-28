/** The worst of a few states, and which of a list too long for its room is shown. */

import type { State } from "../colourRules";

const ORDER: State[] = ["idle", "normal", "active", "await", "concern", "warning", "serious", "crisis"];

export const worst = (states: State[]): State => states.reduce<State>((w, t) => (ORDER.indexOf(t) > ORDER.indexOf(w) ? t : w), "idle");
/** Its class: a line that hides nothing out of the ordinary is dim. */
export const restState = (states: State[]): State => {
  const w = worst(states);
  return w === "normal" || w === "active" ? "idle" : w;
};

/** What a list shows in room for `room` when its last place counts the rest:
 *  first what matters, the worst first (3 before 2, 0 for nothing special),
 *  then the rest as given; drawn in the order given. */
export function kept<T>(list: T[], room: number, matters: (item: T) => number): T[] {
  if (list.length <= room) return list;
  const places = Math.max(0, room - 1);
  const by = list.map((item, i) => ({ item, i, m: matters(item) })).sort((a, b) => b.m - a.m || a.i - b.i);
  return by.slice(0, places).sort((a, b) => a.i - b.i).map((x) => x.item);
}
/** How much a state matters among things left out. */
export const matter = (state?: State): number => {
  const at = ORDER.indexOf(state ?? "normal");
  return at > ORDER.indexOf("active") ? at : 0;
};
