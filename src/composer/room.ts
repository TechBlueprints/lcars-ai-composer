/**
 * What room a widget needs for the data it is given, worked out from
 * room.json, whose numbers were measured by drawing each widget. The file
 * explains its own terms.
 */

import table from "./room.json" with { type: "json" };
import { GAP } from "./geometry";
import { ownOf } from "./own";

interface Term {
  n: number;
  count?: string;
  /** The longest word a path finds; "a|b" looks along both. */
  chars?: string;
  num?: string;
  /** The longest of the lists a path finds. */
  most?: string;
  /** A tree's ends: "roots:feeds|above". */
  ends?: string;
  /** 1 where the path finds anything; "layout=arch": where it finds that word. */
  if?: string;
  /** With count or chars: only what is past this many counts. */
  over?: number;
  high?: boolean;
  m?: boolean;
  /** A matrix's rows: its cells over its columns and lines. */
  lines?: boolean;
}
type Size = number | Term[];
interface Spec {
  named?: boolean;
  rows: { least: Size; want: Size; most: Size };
  high?: { least?: Size; want?: Size };
  across?: { field: string; most: number };
  /** `hold`: what one part of it needs by itself, where that can be more
   *  than the rest: its least width is the greater of the two. */
  width: { least: Size; want: Size; hold?: Size };
  /** From how many rows it can stand its words under itself, and the widths
   *  it then needs. */
  stands?: { rows: number; least: Size; want: Size };
  /** It draws itself as large as both its width and its height let it: rows
   *  it is not wide enough for do it no harm, and it stands in their middle. */
  fits?: boolean;
}

export const ROOM = table.widgets as unknown as Record<string, Spec>;
export const ROW = table.row;
const OTHER = table.other as unknown as Spec;
export const roomOf = (widget: string): Spec => ROOM[widget] ?? (ownOf(widget)?.room as Spec | undefined) ?? OTHER;

/** Everything under a value, itself included, however deep. */
function all(v: unknown): unknown[] {
  return v === null || typeof v !== "object" ? [] : [v, ...Object.values(v).flatMap(all)];
}

/** Everything a path finds: "groups.*.items". ** is every entry at any
 *  depth: "roots.**.label" is the name of each thing in a tree. */
export function find(data: unknown, path: string): unknown[] {
  let at: unknown[] = [data];
  for (const key of path.split(".")) {
    at = at.flatMap((v) => {
      if (v === null || typeof v !== "object") return [];
      if (key === "**") return all(v);
      if (key === "*") return Array.isArray(v) ? v : Object.values(v);
      const got = (v as Record<string, unknown>)[key];
      return got === undefined || got === null ? [] : [got];
    });
  }
  return at;
}
/** How many ends a tree has: the entries with nothing under them, which is
 *  how many stand side by side at its widest. "roots:feeds|above" is each
 *  entry of `roots` with what is under it in `feeds`, or in `above` where
 *  that has more ends; what is under those is in the first of the two. */
export function ends(data: unknown, tree: string): number {
  const [root, under] = tree.split(":");
  const keys = (under ?? "").split("|");
  const below = (v: unknown, key: string): number => {
    const list = v && typeof v === "object" ? (v as Record<string, unknown>)[key] : undefined;
    return Array.isArray(list) ? list.reduce<number>((n, k) => n + Math.max(1, below(k, keys[0])), 0) : 0;
  };
  return find(data, `${root}.*`).reduce<number>((n, v) => n + Math.max(1, ...keys.map((k) => below(v, k))), 0);
}
const longest = (list: unknown[]) => list.reduce<number>((n, v) => Math.max(n, typeof v === "string" || typeof v === "number" ? String(v).length : 0), 0);

function amount(size: Size | undefined, data: unknown, high: number, m = 0): number {
  if (size === undefined) return 0;
  if (typeof size === "number") return size;
  return size.reduce((sum, t) => {
    let n = t.n;
    const past = (some: number) => Math.max(0, some - (t.over ?? 0));
    if (t.count) n *= past(find(data, t.count).length);
    if (t.chars) n *= past(longest(t.chars.split("|").flatMap((path) => find(data, path))));
    if (t.num) n *= Number(find(data, t.num)[0]) || 0;
    if (t.ends) n *= ends(data, t.ends);
    if (t.most) n *= find(data, t.most).reduce<number>((m, v) => Math.max(m, Array.isArray(v) ? v.length : 0), 0);
    if (t.if) {
      const [path, word] = t.if.split("=");
      n *= find(data, path).some((v) => (word === undefined ? v !== "" && v !== false : String(v) === word)) ? 1 : 0;
    }
    if (t.high) n *= high;
    if (t.m) n *= m;
    if (t.lines) {
      const d = data as { cells?: unknown[]; columns?: number; lines?: number };
      n *= Math.ceil(Math.ceil((d.cells?.length ?? 0) / Math.max(2, d.columns ?? 2)) / (d.lines ?? 2));
    }
    return sum + n;
  }, 0);
}

const LEAST_WIDE = 18;
/** No widget asks for more than one frame has across a display of 16 to 9:
 *  what a tree or a list has beyond that it leaves out, and says so. */
export const MOST_WIDE = 160;
export const highOf = (rows: number, m: number) => rows * m + (rows - 1) * GAP;
const rowsFor = (high: number, m: number) => Math.ceil((high + GAP) / (m + GAP) - 1e-6);

export interface Need {
  /** Rows it can be drawn in, rows that show all of it, rows it can use. */
  least: number;
  want: number;
  most: number;
  /** How many columns it sets itself in at this width. */
  across: number;
  named: boolean;
  /** A part of one's own says so itself (own.ts). */
  urgent?: boolean;
}

/** The width a widget needs at `rows` rows `m` units high, for one of its
 *  own columns. */
export function widthFor(widget: string, data: unknown, rows: number, m: number): { least: number; want: number } {
  const spec = roomOf(widget);
  const high = highOf(rows, m);
  // With nothing in it a widget still says so, in words
  const least = Math.min(MOST_WIDE, Math.max(LEAST_WIDE, amount(spec.width.least, data, high, m), amount(spec.width.hold, data, high, m)));
  const want = Math.min(MOST_WIDE, Math.max(least + 4, amount(spec.width.want, data, high, m)));
  if (!spec.stands || rows < spec.stands.rows) return { least, want };
  const up = Math.max(LEAST_WIDE, amount(spec.stands.least, data, high, m));
  return { least: Math.min(least, up), want: Math.min(want, Math.max(up + 4, amount(spec.stands.want, data, high, m))) };
}

/** How many of `rows` rows a widget may fill in a cell `w` units wide: a
 *  figure or a dial grows wider with its height, and is cut or crushed where
 *  the width runs out before the height does. The rest stay empty. */
export function carries(widget: string, data: unknown, rows: number, m: number, w: number): number {
  let n = rows;
  while (n > 1 && widthFor(widget, data, n, m).least > w + 0.5) n--;
  // Where no height is narrow enough the width is not what is wrong with it
  return widthFor(widget, data, n, m).least > w + 0.5 ? rows : n;
}

/** The rows of its cell a widget is drawn over: those it carries, and every
 *  one where it fits itself to the cell. */
export const drawnOver = (widget: string, data: unknown, rows: number, m: number, w: number): number =>
  roomOf(widget).fits ? rows : carries(widget, data, rows, m, w);

/** The rows a widget needs in a cell `w` units wide, rows `m` units high. */
export function need(widget: string, data: unknown, m: number, w: number): Need {
  const spec = roomOf(widget);
  const own = ownOf(widget)?.rows?.((data ?? {}) as Record<string, unknown>);
  if (own) return { ...own, across: 1, named: !!spec.named };
  let least = Math.max(Math.round(amount(spec.rows.least, data, 0)), rowsFor(amount(spec.high?.least, data, 0), m), 1);
  let want = Math.max(Math.ceil(amount(spec.rows.want, data, 0) - 1e-6), rowsFor(amount(spec.high?.want, data, 0), m), least);
  let most = Math.max(Math.round(amount(spec.rows.most, data, 0)), want);
  let across = 1;
  if (spec.across) {
    const one = widthFor(widget, data, want, m);
    across = Math.max(1, Math.min(spec.across.most, Math.floor((w + 2) / (one.want + 2))));
    // Only as many columns as shorten it: three things stay one under another
    across = Math.min(across, Math.max(1, Math.ceil(want / 3)));
    want = Math.max(least, Math.ceil(want / across));
    // Rows past what it has to show would stand empty
    most = Math.max(want, Math.min(most, want));
  } else if (/^(numbered-lines|result-list|data-matrix|slot-rows)$/.test(widget)) most = want;
  // A round or a large thing takes more width with every row: no more rows
  // than its cell is wide for. A list does not: fewer rows would only hide
  // its entries, and it stays as narrow as it was
  const grows = (k: "least" | "want") => !!spec.named || widthFor(widget, data, least, m)[k] < widthFor(widget, data, most, m)[k] - 0.01;
  while (most > least && grows("least") && widthFor(widget, data, most, m).least > w) most--;
  want = Math.min(want, most);
  // and no more than it wants where that would leave it short of width
  while (most > want && grows("want") && widthFor(widget, data, most, m).want > w) most--;
  least = Math.min(least, want);
  return { least, want, most, across, named: !!spec.named };
}
