/**
 * What a screen a model made does when its data or its display changes and
 * no model is asked again (trial/react.json): the changes to make, and what
 * the screen has to show after each. The drawing is the caller's.
 */

import type { CheckResult } from "../composer/check";
import type { Screen } from "../composer/spec";
import { says, troubled, usesIn } from "./score";

type Feeds = Record<string, unknown>;
type Loose = Record<string, any>;

/** One request's changes. `worse`: a reading crosses its line; `shows` must
 *  be drawn and one of `state` be in a trouble state. `grow`: the list is
 *  filled up to twelve entries (or eight more) like its last, or like entry
 *  `like`, each with a name of its own in that field. `gone`: the feed is
 *  taken away. `long`: a name becomes 58 letters long. */
export interface ReactCase {
  id: string;
  worse?: { set: Record<string, unknown>; shows: string; state: string[] };
  grow?: string;
  like?: number;
  gone?: string;
  long?: string;
}
export interface Change {
  kind: string;
  feeds: Feeds;
  /** Each of these must be among the words drawn. */
  shows?: string[];
  /** One of these must be in a trouble state. */
  state?: string[];
  /** The new names: each is drawn, or counted as left out. */
  all?: string[];
  /** The names the list had: a list the screen never showed has nothing to grow. */
  had?: string[];
}
/** Other displays the same answer is drawn on: its name, its size in pixels
 *  and the scale it is drawn at. */
export const DISPLAYS: Array<{ name: string; w: number; h: number; scale: number }> = [
  { name: "second display", w: 3840, h: 2160, scale: 0.5 },
  { name: "tall", w: 1080, h: 1920, scale: 0.5625 },
  { name: "small", w: 1280, h: 720, scale: 1 },
  { name: "squarer", w: 1024, h: 768, scale: 1 },
];
const LONG = "Northernmost Upper Terrace Reserve Number Two, West Annexe";

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const at = (o: Loose, path: string) => path.split(".").reduce((x, k) => x?.[k], o);
function set<T extends Loose>(o: T, path: string, v: unknown): T {
  const keys = path.split(".");
  const last = keys.pop()!;
  keys.reduce((x, k) => x[k], o as Loose)[last] = v;
  return o;
}

/** The changes a case asks for, each as the data after it. */
export function changesFor(c: ReactCase, feeds: Feeds): Change[] {
  const out: Change[] = [];
  if (c.worse) out.push({ kind: "a reading crosses its line", feeds: Object.entries(c.worse.set).reduce((f, [p, v]) => set(f, p, v), copy(feeds)), shows: [c.worse.shows], state: c.worse.state });
  if (c.grow) {
    const keys = c.grow.split(".");
    const field = keys.pop()!;
    const path = keys.join(".");
    const f = copy(feeds);
    const list = at(f, path) as Loose[];
    const names: string[] = [];
    const to = Math.max(12, list.length + 8);
    const like = copy(list[c.like ?? list.length - 1]);
    for (let n = list.length + 1; n <= to; n++) {
      const name = `Extra ${String(n).padStart(2, "0")}`;
      names.push(name);
      list.push({ ...copy(like), [field]: name });
    }
    out.push({ kind: "a list grows to twelve", feeds: f, all: names, had: (at(feeds, path) as Loose[]).map((x) => String(x[field])) });
  }
  if (c.gone) {
    const f = copy(feeds) as Loose;
    const keys = c.gone.split(".");
    const last = keys.pop()!;
    delete (keys.length ? at(f, keys.join(".")) : f)[last];
    out.push({ kind: "a feed goes away", feeds: f });
  }
  if (c.long) out.push({ kind: "a name becomes very long", feeds: set(copy(feeds), c.long, LONG) });
  return out;
}

/** What a drawn screen has wrong after a change: what it should show and
 *  does not. Faults in the drawing are in `check.found`, and not here. */
export function afterChange(change: Pick<Change, "shows" | "state" | "all">, check: CheckResult, drawn: Screen): string[] {
  const words = check.words.map((w) => w.text);
  const hay = `${words.join(" | ")} | ${words.join(" ")}`;
  const left = check.counted.reduce((n, x) => n + x.n, 0);
  const wrong: string[] = [];
  for (const s of change.shows ?? []) if (!says(hay, s)) wrong.push(`does not show ${s}`);
  if (change.state && !troubled(usesIn(drawn)).some((t) => change.state!.some((s) => says(t, s)))) wrong.push(`no state on ${change.state.join(" or ")}`);
  if (change.all) {
    const miss = change.all.filter((n) => !says(hay, n));
    if (miss.length > left) wrong.push(`${miss.length} of ${change.all.length} new ones neither shown nor counted`);
  }
  return wrong;
}
