/**
 * Warning marks that are wrong, each kind apart, beside the score and not in
 * it (trial/marks.json):
 *
 *   false   a warning colour on a thing that is well
 *   missed  none on a thing that is wrong (a request's `state`)
 *   alike   the same one on every entry of a list
 *
 * No page is needed: it is read from the answer and the data.
 */

import { resolve } from "../composer/bind";
import { statesOf } from "../composer/drawn";
import { says, troubled, usesIn, type Ways } from "./score";

type Feeds = Record<string, unknown>;
type Loose = Record<string, any>;

/** What is well and what is wrong in a request's data, in words an entry
 *  holds. `later`: the same data some time on: what to change in it, and
 *  what is wrong and well by then. */
export interface Known {
  well?: string[];
  bad?: string[];
  later?: { set: Record<string, unknown>; wrong: Ways[]; well?: string[] };
}
export interface Marks {
  /** Entries marked though they are well. */
  onWell: string[];
  /** Things that are wrong and not marked. */
  missed: string[];
  /** Lists marked from end to end with one colour. */
  alike: string[];
}

const LOUD = new Set(["concern", "warning", "serious", "crisis"]);
const any = (text: string, ways: string[]) => ways.some((w) => w.split("|").some((x) => says(text, x)));

/** The marks of an answer. `state`: what is wrong (a request's `state`). */
export function marksOf(answer: Loose, feeds: Feeds, state: Ways[] = [], { well = [], bad = [] }: Pick<Known, "well" | "bad"> = {}): Marks {
  const uses: Loose[] = usesIn({ columns: [{ width: 1, frames: answer.frames ?? (answer.columns ?? []).flatMap((c: Loose) => c.frames) }] }).map((u) => ({ ...u, data: resolve(u.data, feeds) as Record<string, unknown> }));
  const onWell = [...new Set(statesOf(uses as { data: Record<string, unknown> }[]).filter((s) => LOUD.has(s.state) && any(s.text, well) && !any(s.text, bad)).map((s) => `${s.state}: ${s.text.slice(0, 60)}`))];
  const loud = troubled(uses);
  const missed = state.filter((s) => !loud.some((x) => any(x, ([] as string[]).concat(s)))).map((s) => ([] as string[]).concat(s).join(" "));
  const alike: string[] = [];
  const walk = (v: any, widget: string) => {
    if (Array.isArray(v) && v.length > 2 && v.every((x) => x && LOUD.has(x.state)) && new Set(v.map((x) => x.state)).size === 1) alike.push(`${widget}: all ${v.length} are ${v[0].state}`);
    if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x, widget));
  };
  for (const u of uses) walk(u.data, u.widget);
  return { onWell, missed, alike };
}

/** The data with some of its figures changed: `set` names each by its place,
 *  "tanks.2.pct". */
export function changed(feeds: Feeds, set: Record<string, unknown>): Feeds {
  const out = structuredClone(feeds) as Loose;
  for (const [path, value] of Object.entries(set)) {
    const steps = path.split(".");
    const last = steps.pop()!;
    const at = steps.reduce((x, k) => x?.[k], out);
    if (!at || !(last in at)) throw new Error(`no "${path}" to change`);
    at[last] = value;
  }
  return out;
}

/** The marks an hour on: the data changes under the answer, a wanted figure
 *  here and a reading there, and the marks should follow. Null where the
 *  request has no `later`. */
export function marksLater(answer: Loose, feeds: Feeds, known: Known | undefined): Marks | null {
  const then = known?.later;
  return then ? marksOf(answer, changed(feeds, then.set), then.wrong, { well: then.well, bad: then.wrong.flat() }) : null;
}
