/**
 * What a screen a model made shows when the list under it moves and nobody
 * asks the model again: whether an entry it means is still the same one,
 * and whether the screen can say so when that entry is gone or has a double.
 *
 * Every pointer that means one entry of a list with names is followed again
 * after its list was turned round, after its entry was taken out, and after
 * a double of it was put in.
 */

import { lost, pathsIn } from "../composer/bind";
import { byNumber, look, namesOf, numbered } from "../composer/path";

type Feeds = Record<string, unknown>;
type Loose = Record<string, any>;

const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
/** The list a pointer goes into, and which of its entries it means now. */
function meant(path: string, feeds: Feeds): { path: string; list: string; n: number } | null {
  if (path.startsWith(".") || (!byNumber(path, feeds) && !/\[\s*[A-Za-z_]/.test(path))) return null;
  const steps = numbered(path, feeds).split(".");
  const i = steps.findIndex((s, n) => /^\d+$/.test(s) && namesOf(look(steps.slice(0, n).join("."), feeds)));
  return i < 0 ? null : { path, list: steps.slice(0, i).join("."), n: Number(steps[i]) };
}
/** The feeds with one list changed. */
const change = (feeds: Feeds, list: string, by: (l: Loose[]) => void): Feeds => {
  const f = copy(feeds);
  by(look(list, f) as Loose[]);
  return f;
};

export interface Moves {
  /** Pointers that mean one entry of a list with names. */
  pointers: number;
  /** Of them, those that count their way to it. */
  byNumber: number;
  /** Pointers that show another entry once the list is turned round. */
  turned: number;
  /** Pointers that show another entry, or say nothing, once theirs is gone. */
  out: number;
  /** Pointers that still show an entry once theirs has a double. */
  double: number;
  /** The first pointer's data with its entry gone, and with a double of it:
   *  to draw, and to look for the words that say so. */
  cases: Array<{ kind: "out" | "double"; feeds: Feeds }>;
}

/** What the moving of its lists does to an answer. */
export function movesOf(answer: Loose | null, feeds: Feeds): Moves {
  const means = answer ? pathsIn(answer.frames ?? answer.columns).map((p) => meant(p, feeds)).filter((m): m is NonNullable<typeof m> => !!m) : [];
  const moves: Moves = { pointers: means.length, byNumber: 0, turned: 0, out: 0, double: 0, cases: [] };
  for (const m of means) {
    if (byNumber(m.path, feeds)) moves.byNumber++;
    const was = JSON.stringify(look(m.path, feeds));
    // Another entry's value: not the same one, and not nothing
    const wrong = (f: Feeds) => {
      const now = look(m.path, f);
      return now !== undefined && JSON.stringify(now) !== was;
    };
    if (wrong(change(feeds, m.list, (l) => l.reverse()))) moves.turned++;
    const out = change(feeds, m.list, (l) => l.splice(m.n, 1));
    if (look(m.path, out) !== undefined || !lost(`{${m.path}}`, out).length) moves.out++;
    const two = change(feeds, m.list, (l) => l.push(Object.fromEntries(Object.entries(l[m.n]).map(([k, v]) => [k, (namesOf(l) ?? []).includes(k) || typeof v === "string" ? v : typeof v === "number" ? v + 1 : v]))));
    if (!byNumber(m.path, feeds) && look(m.path, two) !== undefined) moves.double++;
  }
  const first = means[0];
  if (first) moves.cases.push({ kind: "out", feeds: change(feeds, first.list, (l) => l.splice(first.n, 1)) }, { kind: "double", feeds: change(feeds, first.list, (l) => l.push(l[first.n])) });
  return moves;
}
/** The words by which a drawn screen says an entry is gone or has a double. */
export const SAYS_MOVED = /(not listed|no longer listed|listed (twice|more than once|\d+ times))/i;
