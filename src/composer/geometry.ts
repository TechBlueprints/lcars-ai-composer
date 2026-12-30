/**
 * The screen's measures in units: one unit is 1vh of the screen as it is
 * drawn, so at scale 0.5 a screen is 200 units high. The same numbers as
 * the stylesheet's (lcars.css) and allocate.ts, which works for a
 * screen 100 units high.
 */

import type { Screen, ScreenFrame } from "./spec";

export const PAD = 1.2;
export const FRAME_GAP = 2.2;
export const GAP = 1;
const BREAK = 0.4;
/** A frame's bars and solid corners, with their gaps. */
const CHROME = 4.4 + 2.6 + 2.6 + 3.4 + 4 * GAP;
/** The arm's width, of every frame on a screen: two arms side by side are
 *  alike, whatever each holds. The owner, 2026-12-26, of 17.4 beside 9.5:
 *  "I've said many times they should be the same width"; and of 13 here
 *  against 11 on the screens the kit was made for: "I think we should really
 *  move these to 11 and then figure out how to mend the other problems". It
 *  is 2.5 of a 4.4 bar. */
export const ARM = 11;
/** The least a row may be high to be read at arm's length. */
export const LEAST_ROW = 3.5;

export interface Size {
  w: number;
  h: number;
}

/** A display's size in units. */
export const sizeOf = (width: number, height: number, scale = 1): Size => ({ w: (100 * width) / height / scale, h: 100 / scale });

export const frameRowCount = (f: ScreenFrame) => f.bands.reduce((sum, b) => sum + Math.max(1, Math.round(b.rows)), 0);

/** What a frame takes of a column's height besides its rows themselves. */
const fixed = (n: number, bands: number) => CHROME + (n + Math.max(0, bands - 1) - 1) * GAP + Math.max(0, bands - 1) * BREAK;

/** The bands a frame's breaks are counted by. */
export const bandsOf = (f: ScreenFrame) => (f.breaks === undefined ? f.bands.length : f.breaks + 1);

/** The height one row gets in a column of these frames, in units. `at`: of
 *  the frame there, where frames have heights of their own (spec.ts, `high`)
 *  and not every row of the column is as high as the next. */
export function rowHeight(frames: ScreenFrame[], h: number, at = 0): number {
  const own = frames[at]?.high;
  const same = own === undefined ? frames.filter((f) => f.high === undefined) : [frames[at]];
  const rows = same.reduce((sum, f) => sum + frameRowCount(f), 0);
  const high = own ?? h - 2 * PAD - (frames.length - 1) * FRAME_GAP - frames.reduce((sum, f) => sum + (f.high ?? 0), 0);
  return (high - same.reduce((sum, f) => sum + fixed(frameRowCount(f), bandsOf(f)), 0)) / Math.max(1, rows);
}

/** Each frame's height in units: its own where it has one, and the others
 *  such that every row of theirs is as high as every other. */
export function frameHeights(frames: ScreenFrame[], h: number): number[] {
  return frames.map((f, i) => f.high ?? fixed(frameRowCount(f), bandsOf(f)) + frameRowCount(f) * rowHeight(frames, h, i));
}

/** How many rows at least `m` units high a column of frames with these
 *  numbers of bands holds. */
export const rowsHeld = (bands: number[], h: number, m: number): number => rowsIn(bands, h - 2 * PAD - (bands.length - 1) * FRAME_GAP, m);
/** The same for frames that have `high` units between them. */
export function rowsIn(bands: number[], high: number, m: number): number {
  const room = high - bands.reduce((sum, b) => sum + CHROME + (b - 2) * GAP + (b - 1) * BREAK, 0);
  return Math.floor(room / (m + GAP) + 1e-6);
}

/** Each column's width in units, by its share. */
export function columnWidths(screen: Pick<Screen, "columns">, w: number): number[] {
  const n = screen.columns.length;
  const room = w - 2 * PAD - (n - 1) * FRAME_GAP;
  const sum = screen.columns.reduce((s, c) => s + share(c.width), 0) || 1;
  return screen.columns.map((c) => (room * share(c.width)) / sum);
}
export const share = (width: number | undefined) => (Number.isFinite(width) && (width as number) > 0 ? (width as number) : 1);

/** The display, in units, on which one frame alone has a body `w` units wide
 *  and `rows` rows `m` units high: the bench a widget is measured on by
 *  itself (tools/room.mjs). */
export function benchSize(rows: number, w: number, m: number): Size {
  const h = 2 * PAD + CHROME + (rows - 1) * GAP + rows * m;
  return { w: 2 * PAD + ARM + GAP + w, h };
}
/** What a frame of this width has inside, beside its arm. */
export const bodyWidth = (column: number, arm = ARM) => column - arm - GAP;
/** What a frame with two arms has less than that: the other arm, and the
 *  wider room it keeps on both sides (FacingArms.css). */
export const facingInset = (arm = ARM) => arm + 3 * GAP;
/** Whether it can have them: only round one thing, and with nothing to say
 *  in its bars, which are short. */
export const isFacing = (f: { facing?: boolean; gone?: unknown[]; old?: unknown[]; note?: string; foot?: unknown }) => !!f.facing && !f.gone?.length && !f.old?.length && !f.note && !f.foot;
