/**
 * Places a brief (spec.ts) on a screen: which frames are on it, in which
 * columns, how wide, and which rows of a frame each widget has. A plain
 * function of what is to be shown and the size of the screen, so it runs
 * again whenever either changes, with no model asked.
 *
 * It tries every way to set the frames in columns, gives each column its
 * width and each frame its rows by what its widgets need for the data they
 * hold now (room.ts), and keeps the way that shows most of what matters.
 * What does not fit is left out, the least important first, and named in a
 * bar. The screen may be drawn larger where there is little to show.
 */

import { allocateRows } from "../allocate";
import { ARM, FRAME_GAP, GAP, PAD, facingInset, rowHeight, rowsHeld, isFacing, type Size } from "./geometry";
import { carries, ROW, need, roomOf, widthFor } from "./room";
import { NONE, leftOut } from "./leftOut";
import { cleanName } from "./names";
import { ownFrameOf } from "./own";
import type { Band, Brief, BriefFrame, Screen, ScreenFrame, WidgetUse } from "./spec";

const WEIGHT: Record<number, number> = { 1: 12, 2: 5, 3: 2 };
const weight = (f: BriefFrame) => WEIGHT[f.matters ?? 2] ?? 5;
/** Between two widgets side by side. */
const BETWEEN = 2;
const MOST_IN_COLUMN = 4;
/** A bottom bar's words, a letter and the two ends, near enough to choose a bar by. */
const [NOTE_LETTER, NOTE_ENDS] = [1.42, 3.2];
/** Rows a frame is kept large for so that its keys all show. */
const MOST_KEYS = 8;

interface LaidBand {
  uses: WidgetUse[];
  widths: number[];
  least: number;
  want: number;
  most: number;
}
interface LaidFrame {
  frame: BriefFrame;
  bands: LaidBand[];
  least: number;
  want: number;
  most: number;
  /** Breaks between its clusters of rows (chrome.tsx). */
  breaks: number;
  /** A part of one's own says it needs to be seen (own.ts). */
  urgent: boolean;
  /** How well its widgets' wanted widths are met, 0 to 1. */
  roomy: number;
  /** How much of its width is only distance: 0 up to nearly twice what its
   *  widgets want, 1 from four times. A name at one end of a wide screen
   *  and its figure at the other are hard to read as one. */
  loose: number;
}

/** What a frame's widgets have less than its column's others, where the
 *  column's arm is `arm` wide. */
const inset = (f: BriefFrame, arm: number) => (isFacing(f) ? facingInset(arm) : 0);

/** The narrowest a frame's inside can be: its widest widget's least. Its
 *  arm comes on top (ARM). */
function leastWidth(f: BriefFrame, m: number): { least: number; want: number } {
  // Its name on its own bar, whose ends are its corners
  let least = f.title.length * 1.42 + 6;
  let want = 0;
  for (const use of f.widgets) {
    const n = need(use.widget, use.data, m, 400);
    const at = widthFor(use.widget, use.data, n.least, m);
    least = Math.max(least, at.least);
    want = Math.max(want, widthFor(use.widget, use.data, f.matters === 1 ? n.want : Math.min(n.want, n.least + 2), m).want);
  }
  return { least, want: Math.max(want, least) };
}

/** A frame's widgets as bands of rows in a body `w` units wide: small ones
 *  that say their own names stand side by side where there is room, unless
 *  there is height to spare: then each has the whole width. */
function lay(f: BriefFrame, column: number, arm: number, m: number, stacked = false): LaidFrame {
  const w = column - inset(f, arm);
  const bands: LaidBand[] = [];
  let met = 0;
  let loose = 0;
  let urgent = false;
  for (const use of f.widgets) {
    const n = need(use.widget, use.data, m, w);
    const width = widthFor(use.widget, use.data, n.want, m);
    urgent ||= !!n.urgent;
    met += Math.min(1, w / width.want);
    const last = bands[bands.length - 1];
    const taken = last ? last.widths.reduce((s, x) => s + x + BETWEEN, 0) : 0;
    const beside = !stacked && last && last.uses.length < 3 && n.named && last.uses.every((u) => roomOf(u.widget).named) && taken + width.want <= w && Math.abs(last.want - n.want) <= 1 && n.want < 7;
    if (beside) {
      last.uses.push(use);
      last.widths.push(width.want);
      last.least = Math.max(last.least, n.least);
      last.want = Math.max(last.want, n.want);
      last.most = Math.max(last.want, Math.min(last.most, n.most));
    } else bands.push({ uses: [use], widths: [width.want], least: n.least, want: n.want, most: n.most });
  }
  // A band's widgets share its whole width; one that grows with its rows
  // must still fit when it is given more of them
  for (const b of bands) {
    if (b.uses.length < 2) continue;
    const sum = b.widths.reduce((s, x) => s + x, 0);
    const room = w - BETWEEN * (b.widths.length - 1);
    const fits = (rows: number) => b.uses.every((u, i) => widthFor(u.widget, u.data, rows, m).least <= (b.widths[i] / sum) * room);
    while (b.most > b.want && !fits(b.most)) b.most--;
  }
  for (const b of bands) {
    const across = b.uses.reduce((s, u) => s + (roomOf(u.widget).across ? need(u.widget, u.data, m, w).across : 1), 0);
    const wants = b.widths.reduce((s, x) => s + x, 0) * (b.uses.length > 1 ? 1 : across);
    loose += Math.max(0, Math.min(1, (w / wants - 1.8) / 2.2)) / bands.length;
  }
  // Its keys stand in the arm beside one of its parts, a row each, and the
  // part's own name under them
  const tallest = bands.reduce((a, b) => (b.most > a.most ? b : a), bands[0]);
  if (f.keys?.length && tallest) {
    const rows = f.keys.length + (isFacing(f) ? 0 : 1);
    tallest.least = Math.max(tallest.least, Math.min(rows, MOST_KEYS));
    tallest.want = Math.max(tallest.want, rows);
    tallest.most = Math.max(tallest.most, rows);
  }
  const add = (k: "least" | "want" | "most") => bands.reduce((s, b) => s + b[k], 0);
  return { frame: f, bands, least: add("least"), want: add("want"), most: add("most"), breaks: ownFrameOf(f.widgets)?.breaks ?? bands.length - 1, urgent, roomy: f.widgets.length ? met / f.widgets.length : 1, loose };
}

/** A frame's rows shared among its bands. A row nobody can use goes to a
 *  list or a table, where it is only air, and not to a round thing, which
 *  would grow wider than its place. */
function shares(f: LaidFrame, rows: number, column: number, arm: number, m: number): number[] {
  const body = column - inset(f.frame, arm);
  // Rows past what anything has a use for: a figure or a dial with the width
  // for it may as well be larger, each in turn
  const spare = Math.max(0, rows - f.most);
  // What is left once each has what it wants goes to the pictures first, for
  // they are the larger for it and a list is only looser
  const picture = (b: LaidBand) => b.uses.every((u) => roomOf(u.widget).named);
  const first = f.bands.map((b) => ({ min: b.least, want: b.want, max: picture(b) ? b.most : b.want }));
  const kept = Math.min(rows - spare, first.reduce((s, b) => s + b.max, 0));
  const drawn = allocateRows(kept, first);
  const out = allocateRows(rows - spare, f.bands.map((b, i) => ({ min: drawn[i], want: drawn[i], max: b.most })));
  const larger = (i: number) => f.bands[i].uses.every((u) => roomOf(u.widget).named && roomOf(u.widget).rows.most !== 1 && carries(u.widget, u.data, out[i] + 1, m, widthIn(f.bands[i], u, body)) > out[i]);
  for (let k = 0, left = spare; left > 0; k++, left--) {
    const able = out.map((_, i) => i).filter(larger).sort((a, b) => out[a] - out[b]);
    if (!able.length) {
      out[out.length - 1] += left;
      break;
    }
    out[able[0]]++;
  }
  const grows = (i: number, n: number) => f.bands[i].uses.some((u) => widthFor(u.widget, u.data, n, m).least > widthIn(f.bands[i], u, body));
  for (let i = 0; i < out.length; i++) {
    while (out[i] > f.bands[i].least && grows(i, out[i])) {
      const to = out.findIndex((n, k) => k !== i && !grows(k, n + 1));
      if (to < 0) break;
      out[i]--;
      out[to]++;
    }
  }
  return out;
}
/** The width a widget has in its band. */
const widthIn = (b: LaidBand, use: WidgetUse, body: number) => (b.uses.length > 1 ? (b.widths[b.uses.indexOf(use)] / b.widths.reduce((s, x) => s + x, 0)) * (body - BETWEEN * (b.uses.length - 1)) : body);

/** Every way to put n frames in at most k columns. */
function* ways(n: number, k: number): Generator<number[]> {
  const at = new Array<number>(n).fill(0);
  function* go(i: number, used: number): Generator<number[]> {
    if (i === n) {
      yield at;
      return;
    }
    for (let c = 0; c < Math.min(k, used + 1); c++) {
      at[i] = c;
      yield* go(i + 1, Math.max(used, c + 1));
    }
  }
  yield* go(0, 0);
}

/** A header stands right over its body: the frames of each column put in
 *  that order; false where the two are not in one column. */
function together(cols: number[][], frames: BriefFrame[]): boolean {
  for (const [h, f] of frames.entries()) {
    const b = bodyOf(f, frames);
    if (b < 0) continue;
    const c = cols.find((list) => list.includes(h))!;
    if (!c.includes(b)) return false;
    c.splice(c.indexOf(h), 1);
    c.splice(c.indexOf(b), 0, h);
  }
  return true;
}
/** Which frame a frame is the header of, or -1: a body has one header, and is
 *  not one itself. */
function bodyOf(f: BriefFrame, frames: BriefFrame[]): number {
  if (!f.over || f.over === f.id || frames.find((x) => x.over === f.over) !== f || frames.some((x) => x.over === f.id)) return -1;
  return frames.findIndex((x) => x.id === f.over && !x.over);
}

/** Where a frame that holds its place stood: its column, and which in it. */
type Place = { frame: string; c: number; f: number };
/** The frames of each column put so that those that hold their places have
 *  them; false where this way to set them in columns cannot. */
function holding(cols: number[][], frames: BriefFrame[], held: Place[]): boolean {
  const at = (h: Place) => cols.findIndex((list) => list.some((i) => frames[i].id === h.frame));
  const on = held.filter((h) => at(h) >= 0).sort((a, b) => a.f - b.f);
  for (const h of on) {
    // One column at the screen's edge has its arm on the other side when it
    // is alone (rules/frames.md, rule 1): it would not be the same place
    if (h.c >= cols.length || on.some((o) => (o.c === h.c) !== (at(o) === at(h)))) return false;
    const list = cols[at(h)];
    if (h.f >= list.length) return false;
    const i = list.findIndex((k) => frames[k].id === h.frame);
    list.splice(h.f, 0, ...list.splice(i, 1));
  }
  return on.every((h) => frames[cols[at(h)][h.f]].id === h.frame);
}

interface Try {
  score: number;
  columns: Array<{ width: number; frames: LaidFrame[]; rows: number[] }>;
}

function place(frames: BriefFrame[], size: Size, held: Place[]): Try | null {
  const all = frames.reduce((s, f) => s + weight(f), 0);
  const floors = frames.map((f) => leastWidth(f, ROW.want));
  const laid = new Map<string, LaidFrame>();
  const layAt = (i: number, w: number, arm: number, m: number, stacked = false) => {
    // Widths within two units of each other lay out alike
    const at = Math.floor(w / 2) * 2;
    const key = `${i}:${at}:${arm}:${m}:${stacked}`;
    return laid.get(key) ?? (laid.set(key, lay(frames[i], at, arm, m, stacked)), laid.get(key)!);
  };
  let best: Try | null = null;
  const most = Math.max(1, Math.min(6, Math.floor(size.w / 42)));
  for (const way of ways(frames.length, most)) {
    const n = Math.max(...way) + 1;
    const cols = Array.from({ length: n }, (_, c) => way.flatMap((at, i) => (at === c ? [i] : [])));
    if (cols.some((c) => c.length > MOST_IN_COLUMN)) continue;
    if (!together(cols, frames) || (held.length && !holding(cols, frames, held))) continue;
    // Widths: every column its least, then toward what it wants, then the
    // rest by what is in it
    const room = size.w - 2 * PAD - (n - 1) * FRAME_GAP;
    // Every column's arm is one width
    const arm = cols.map(() => ARM);
    const outer = (i: number, k: number) => arm[k] + GAP + inset(frames[i], arm[k]);
    const least = cols.map((c, k) => Math.max(...c.map((i) => floors[i].least + outer(i, k))));
    let left = room - least.reduce((s, w) => s + w, 0);
    if (left < 0) continue;
    const want = cols.map((c, k) => Math.max(least[k], ...c.map((i) => floors[i].want + outer(i, k))));
    const short = want.reduce((s, w, k) => s + w - least[k], 0);
    const part = short > 0 ? Math.min(1, left / short) : 0;
    const width = least.map((w, k) => w + (want[k] - w) * part);
    left = room - width.reduce((s, w) => s + w, 0);
    const pull = cols.map((c) => Math.max(...c.map((i) => weight(frames[i]))) + 4);
    const pulls = pull.reduce((s, x) => s + x, 0);
    width.forEach((_, k) => (width[k] += (left * pull[k]) / pulls));

    let score = 0;
    const columns: Try["columns"] = [];
    for (const [k, c] of cols.entries()) {
      const body = width[k] - arm[k] - GAP;
      // How high a row is follows from how many there are, and what a round
      // or a large thing takes follows from how high a row is: a few turns
      // settle it, and one that swings between two keeps the higher
      const settle = (highest: number) => {
        let m = ROW.want;
        let mine: LaidFrame[] = [];
        let rows: number[] = [];
        let total = 0;
        let high = 0;
        let stacked = false;
        for (let turn = 0; turn < 5; turn++) {
          mine = c.map((i) => layAt(i, body, arm[k], m, stacked));
          const bands = mine.map((f) => f.bands.length);
          const held = rowsHeld(bands, size.h, ROW.least);
          const need = mine.reduce((s, f) => s + f.least, 0);
          if (need > held) {
            total = 0;
            break;
          }
          // As many rows as it wants, and no row higher than reads well
          const wanted = mine.reduce((s, f) => s + f.want, 0);
          total = Math.max(need, Math.min(held, Math.max(wanted, rowsHeld(bands, size.h, highest))));
          if (!stacked && turn < 4 && total > 1.6 * mine.reduce((s, f) => s + f.most, 0) && mine.some((f) => f.bands.some((b) => b.uses.length > 1))) {
            stacked = true;
            continue;
          }
          rows = allocateRows(total, mine.map((f) => ({ min: f.least, want: f.want, max: f.most, urgent: f.frame.matters === 1 })));
          const now = Math.round(2 * rowHeight(mine.map((f, i) => ({ bands: f.bands.map((_, b) => ({ rows: b ? 1 : rows[i] - f.bands.length + 1 })) }) as ScreenFrame), size.h)) / 2;
          if (now === m || (turn > 1 && now < high)) break;
          high = Math.max(high, now);
          m = now;
        }
        return { m, mine, rows, total };
      };
      /** How much of the width it holds up at the narrowest part has, at most 1. */
      const tightOf = (f: LaidFrame, given: number[], m: number) => {
        const own = body - inset(f.frame, arm[k]);
        return Math.min(1, ...f.bands.flatMap((b, k) => b.uses.map((u) => (widthIn(b, u, own) + 0.5) / widthFor(u.widget, u.data, carries(u.widget, u.data, given[k], m, widthIn(b, u, own)), m).least)));
      };
      const narrow = (t: ReturnType<typeof settle>) => t.total > 0 && t.mine.some((f, i) => tightOf(f, shares(f, t.rows[i], body, arm[k], t.m), t.m) < 1);
      // The widths were worked out for rows of the usual height. Where the
      // rows come out higher and a part whose words grow with its rows is
      // then too narrow, the column has more rows, each lower, down to that
      // height: a row with nothing in it is only air, and a word cut off is
      // not read
      let settled = settle(ROW.most);
      for (let highest = ROW.most - 0.5; narrow(settled) && highest >= ROW.want - 1e-6; highest -= 0.5) {
        const lower = settle(highest);
        if (lower.total && !narrow(lower)) settled = lower;
      }
      const { m, mine, rows, total } = settled;
      if (!total) {
        score = -Infinity;
        break;
      }
      const idle = Math.max(0, total - mine.reduce((s, f) => s + f.most, 0)) / total;
      for (const [i, f] of mine.entries()) {
        // A widget narrower than it holds up at is as good as not there
        const given = shares(f, rows[i], body, arm[k], m);
        const tight = tightOf(f, given, m);
        // Fewer rows than it wants is entries nobody sees
        const got = (rows[i] < f.want ? 0.8 * (rows[i] / f.want) : 1) * (tight < 1 ? 0.45 * tight : 1);
        // What matters most should also be large
        const share = f.frame.matters === 1 ? 0.25 * Math.min(1, (width[k] * rows[i]) / (total * size.w * 0.5)) : 0;
        score += weight(f.frame) * (got * got * (0.6 + 0.4 * f.roomy - 0.25 * f.loose) + share);
      }
      // Rows with nothing in them, by how much of the screen they are
      score -= all * 0.2 * idle * (width[k] / size.w);
      columns.push({ width: width[k], frames: mine, rows });
    }
    // Two frames that hold the same kind of thing are read against each other,
    // so they should be of one size
    const sizes = new Map<string, number[]>();
    for (const c of columns) for (const [i, f] of c.frames.entries()) {
      const key = `${f.frame.matters}:${f.frame.widgets.map((u) => u.widget).join()}`;
      sizes.set(key, [...(sizes.get(key) ?? []), c.width * c.rows[i]]);
    }
    for (const list of sizes.values()) if (list.length > 1) score -= all * 0.25 * (1 - Math.min(...list) / Math.max(...list));
    if (score > (best?.score ?? -Infinity)) best = { score, columns };
  }
  return best;
}

const LOUD = ["crisis", "serious", "warning", "concern", "await"];
/** The lists of a widget that cuts what does not fit: where they are. */
const LISTS: Record<string, (data: Record<string, unknown>) => Array<[Record<string, unknown>, string]>> = {
  "watch-list": (d) => (Array.isArray(d.groups) ? d.groups.filter((g) => g && typeof g === "object").map((g) => [g as Record<string, unknown>, "items"]) : []),
  "header-table": (d) => [[d, "rows"]],
  "result-list": (d) => [[d, "items"]],
};
/** A list that is given fewer rows than it has entries is cut at its end, so
 *  what is in trouble is moved to its start, the gravest first, and the rest
 *  keeps its order: the entry left out must not be the one that is wrong.
 *  Steps in order (numbered-lines) stay as they are. */
function troubleFirst(use: WidgetUse): WidgetUse {
  const lists = LISTS[cleanName(use.widget)];
  if (!lists || !use.data || typeof use.data !== "object") return use;
  const data = JSON.parse(JSON.stringify(use.data)) as Record<string, unknown>;
  const rank = (e: unknown) => { const i = LOUD.indexOf(String((e as { state?: unknown } | null)?.state)); return i < 0 ? LOUD.length : i; };
  let moved = false;
  for (const [at, key] of lists(data)) {
    const list = at[key];
    if (!Array.isArray(list) || !list.some((e) => rank(e) < LOUD.length) || list.every((e) => rank(e) < LOUD.length)) continue;
    const sorted = [...list].sort((a, b) => rank(a) - rank(b));
    if (sorted.some((e, i) => e !== list[i])) { at[key] = sorted; moved = true; }
  }
  return moved ? { ...use, data } : use;
}

/** A frame's rows shared among its bands, and what each widget's own
 *  columns are at the width it got. */
function finish(f: LaidFrame, rows: number, column: number, arm: number, m: number): ScreenFrame {
  const given = shares(f, rows, column, arm, m);
  const body = column - inset(f.frame, arm);
  const bands: Band[] = f.bands.map((b, i) => ({
    rows: given[i],
    widgets: b.uses.map((asked, k) => {
      const use = given[i] < b.want ? troubleFirst(asked) : asked;
      const across = roomOf(use.widget).across;
      const w = widthIn(b, use, body);
      return { ...use, width: Number(b.widths[k].toFixed(1)), data: across ? { ...use.data, [across.field]: need(use.widget, use.data, m, w).across } : use.data };
    }),
  }));
  return { id: f.frame.id, title: f.frame.title, about: f.frame.about, bands, ...(f.frame.keys?.length ? { keys: f.frame.keys } : {}), ...(f.frame.facing ? { facing: true } : {}), ...(f.breaks === f.bands.length - 1 ? {} : { breaks: f.breaks }), ...(f.frame.foot ? { foot: f.frame.foot } : {}), ...(f.frame.gone ? { gone: f.frame.gone } : {}), ...(f.frame.old ? { old: f.frame.old } : {}) };
}

/** A frame of a set screen (setOut.ts): what it needs beside its arm, and,
 *  once its rows are known, the frame as it is drawn. */
export const layFrame = (f: BriefFrame, body: number, m: number): LaidFrame => lay({ ...f, widgets: f.widgets.map((w) => ({ ...w, widget: cleanName(w.widget), data: w.data ?? {} })) }, body, ARM, m);
export const shareOut = (f: LaidFrame, rows: number, body: number, m: number): ScreenFrame => finish(f, rows, body, ARM, m);

/** The scales a screen may be drawn at besides its own: larger ones, where
 *  there is little to show. */
const LARGER = [1, 1.2, 1.45, 1.75];
/** Smaller ones, for when not all of it is on. A unit goes by the screen's
 *  height, so its letters are large on a screen that is not wide; they may be
 *  as small as on a 16:9 screen of the same area, and a panel stood upright
 *  has the letters it has on its side. */
function smallerFor(size: Size): number[] {
  const least = (Math.sqrt((size.w / size.h) * (9 / 16)) * size.h) / 100;
  return least < 0.98 ? [(1 + least) / 2, least].map((s) => Number(s.toFixed(3))) : [];
}

export interface Arranged {
  screen: Screen;
  /** How much larger than its display's usual size it is drawn; under 1,
   *  smaller. */
  larger: number;
}

/** `was`: the screen that is up. A frame that holds its place (spec.ts,
 *  `holds`) stands in the same column of it, as many frames down, wherever
 *  the frames can be set so; the others go round it. */
export function arrange(brief: Brief, size: Size, was?: Screen): Arranged {
  const frames = (brief.frames ?? [])
    .map((f, i) => ({ ...f, id: f.id ?? `frame-${i}`, matters: f.matters ?? 2, widgets: (f.widgets ?? []).map((w) => ({ ...w, widget: cleanName(w.widget), data: w.data ?? {} })) }))
    .filter((f) => f.widgets.length > 0)
    // The first of equals was named first
    .sort((a, b) => a.matters - b.matters) as BriefFrame[];
  const held = (was?.columns ?? []).flatMap((column, c) => column.frames.flatMap((x, f) => (frames.some((y) => y.holds && y.id === x.id) ? [{ frame: x.id, c, f }] : [])));
  let best: (Try & { larger: number; left: BriefFrame[] }) | null = null;
  for (const larger of [...LARGER, ...smallerFor(size)]) {
    if (larger < 1 && best && !best.left.length) break;
    const at = { w: size.w / larger, h: size.h / larger };
    // With everything on; then without the last and least, and so on
    for (let n = Math.min(frames.length, 9); n > 0; n--) {
      const t = (held.length && place(frames.slice(0, n), at, held)) || place(frames.slice(0, n), at, []);
      if (!t) continue;
      const all = frames.reduce((s, f) => s + weight(f), 0);
      // Larger reads better from farther, where nothing is lost by it: a
      // frame left out costs more than one that is short of room
      const lost = frames.slice(n).reduce((s, f) => s + weight(f) + 2, 0);
      const score = t.score + all * 0.12 * (larger - 1) - lost;
      if (!best || score > best.score) best = { ...t, score, larger, left: frames.slice(n) };
      if (score < best.score) break;
    }
  }
  // Not even the first fits at the usual size: the screen says so in a frame,
  // for a black screen reads as one that is broken
  if (!best) {
    const names = frames.map((f) => f.title).join(", ");
    const data = { numbers: false, lines: [{ id: "none", text: NONE, state: "warning" }, ...frames.slice(0, 6).map((f, i) => ({ id: `f${i}`, text: f.title })), ...(frames.length > 6 ? [{ id: "more", text: `and ${frames.length - 6} more` }] : [])] };
    return { screen: { title: brief.title, unmet: brief.unmet, columns: names ? [{ width: Number((size.w - 2 * PAD).toFixed(1)), frames: [{ id: "none", title: brief.title, about: "tell", bands: [{ rows: 8, widgets: [{ widget: "numbered-lines", label: "No room", data }] }] }] }] : [] }, larger: 1 };
  }
  const at = { w: size.w / best.larger, h: size.h / best.larger };
  // The column with what matters most comes first
  const columns = [...best.columns].sort((a, b) => Math.min(...a.frames.map((f) => f.frame.matters ?? 2)) - Math.min(...b.frames.map((f) => f.frame.matters ?? 2)));
  const places = held.map((h) => ({ ...h, column: columns.find((c) => c.frames.some((f) => f.frame.id === h.frame)) })).sort((a, b) => a.c - b.c);
  for (const h of places) if (h.column && h.c < columns.length) columns.splice(h.c, 0, ...columns.splice(columns.indexOf(h.column), 1));
  const arms = columns.map(() => ARM);
  const screen: Screen = {
    title: brief.title,
    unmet: brief.unmet,
    columns: columns.map((c, k) => {
      const body = c.width - arms[k] - GAP;
      const m = rowHeight(c.frames.map((f, i) => ({ bands: f.bands.map((_, b) => ({ rows: b ? 1 : c.rows[i] - f.bands.length + 1 })) }) as ScreenFrame), at.h);
      return { width: Number(c.width.toFixed(1)), frames: c.frames.map((f, i) => finish(f, c.rows[i], body, arms[k], m)) };
    }),
  };
  const on = best.columns.flatMap((c) => c.frames.map((f) => f.frame));
  for (const c of screen.columns) for (const [i, f] of c.frames.entries()) {
    const head = on.find((x) => x.id === f.id)!;
    if (bodyOf(head, on) < 0) continue;
    f.open = "top";
    c.frames[i + 1].open = "foot";
  }
  const off = best.left.map((f) => f.title);
  // In the last frame's bar that has nothing of its own to say (a reading, an
  // entry gone, old data); of several, the last that is long enough for all
  // of it, else the longest. The bar says it shorter where it must
  // (ComposedScreen.tsx, NoteWords)
  const [words, ...shorter] = leftOut(brief.unmet ?? [], off);
  if (words) {
    const bars = screen.columns.flatMap((c) => c.frames.map((f) => ({ f, long: c.width - ARM }))).reverse();
    const quiet = bars.filter(({ f }) => !f.foot && !f.gone?.length && !f.old?.length);
    const some = quiet.length ? quiet : bars;
    const at = some.find(({ long }) => words.length * NOTE_LETTER + NOTE_ENDS <= long) ?? some.reduce((a, b) => (b.long > a.long + 0.05 ? b : a), some[0]);
    if (at) Object.assign(at.f, { note: words, ...(shorter.length ? { noteShorter: shorter } : {}) });
  }
  return { screen, larger: best.larger };
}
