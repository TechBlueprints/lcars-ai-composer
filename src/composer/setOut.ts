/**
 * Gives a set screen (spec.ts) its sizes. A person said once which columns
 * there are, what stands in each and how wide it is; how many rows each frame
 * has follows from what it holds now, so it is worked out again whenever that
 * changes. A plain function, like arrange.ts, which chooses the columns too.
 */

import { allocateRows, type RowDemand } from "../allocate";
import { shapeProblems, type WidgetSchemas } from "./answer";
import { layFrame, shareOut } from "./arrange";
import { FRAME_GAP, PAD, bodyWidth, rowHeight, rowsIn, share, type Size } from "./geometry";
import { ROW } from "./room";
import type { ScreenFrame, Screen, SetColumn, SetFrame, SetScreen } from "./spec";

/** Each column's width in units. */
function widthsOf(columns: SetColumn[], w: number): number[] {
  const inner = w - 2 * PAD;
  const own = columns.map((c) => (c.units === undefined ? undefined : Math.min(c.units, (c.atMost ?? 1) * inner)));
  const left = inner - (columns.length - 1) * FRAME_GAP - own.reduce<number>((s, u) => s + (u ?? 0), 0);
  const shares = columns.reduce((s, c, i) => s + (own[i] === undefined ? share(c.width) : 0), 0) || 1;
  return columns.map((c, i) => own[i] ?? (left * share(c.width)) / shares);
}

/** The same for the browser's grid. */
const trackOf = (c: SetColumn): string => (c.units === undefined ? `minmax(0, ${share(c.width)}fr)` : c.atMost === undefined ? `${c.units}vh` : `min(${c.units}vh, ${Number((c.atMost * 100).toFixed(4))}%)`);

/** One column's frames with their rows, and the heights of those that have
 *  one of their own. */
function setColumn(column: SetColumn, frames: SetFrame[], width: number, size: Size): ScreenFrame[] {
  const least = column.row?.least ?? ROW.want;
  const most = Math.max(least, column.row?.most ?? ROW.most);
  const body = bodyWidth(width);
  const laid = frames.map((f) => {
    const l = layFrame(f, body, least);
    return f.breaks === undefined ? l : { ...l, breaks: f.breaks };
  });
  const demands = laid.map((l, i): RowDemand => {
    const rows = frames[i].rows;
    return rows ? { min: rows, want: rows, max: rows } : { min: l.least, want: l.want, max: l.most, urgent: frames[i].matters === 1 || l.urgent };
  });
  const highs = frames.map((f) => (f.high === undefined ? undefined : f.high * size.h));
  const rows = frames.map(() => 1);
  /** The frames `who` have `high` units between them: as many rows as they
   *  want, none lower than `least` nor, where fewer than they could have
   *  would do, higher than `most`. Where even the least each can be drawn
   *  with does not fit so, the rows are lower: no frame is left out. */
  const give = (who: number[], high: number) => {
    if (!who.length) return;
    const bands = who.map((i) => laid[i].breaks + 1);
    const wanted = who.reduce((s, i) => s + demands[i].want, 0);
    const total = Math.max(rowsIn(bands, high, most), Math.min(rowsIn(bands, high, least), wanted));
    allocateRows(total, who.map((i) => demands[i])).forEach((n, k) => (rows[who[k]] = n));
  };
  const room = size.h - 2 * PAD - (frames.length - 1) * FRAME_GAP;
  give(frames.flatMap((_, i) => (highs[i] === undefined ? [i] : [])), room - highs.reduce<number>((s, h) => s + (h ?? 0), 0));
  highs.forEach((h, i) => h !== undefined && give([i], h));
  // One that says its rows has those, whatever the others need
  frames.forEach((f, i) => {
    if (f.rows) rows[i] = f.rows;
  });
  const sized = frames.map((_, i) => ({ bands: [{ rows: rows[i], widgets: [] }], breaks: laid[i].breaks, high: highs[i] }) as unknown as ScreenFrame);
  return frames.map((f, i) => ({
    ...shareOut(laid[i], rows[i], body, rowHeight(sized, size.h, i)),
    ...(highs[i] === undefined ? {} : { high: highs[i] }),
    ...(f.shade ? { shade: f.shade } : {}),
  }));
}

/** The screen as it is drawn on a display of this size. `alone`: the frame
 *  of that id has its column to itself, and the other columns stand as they
 *  did; a column with a frame that holds its place is never cleared so. */
export function setOut(set: SetScreen, size: Size, { alone }: { alone?: string } = {}): Screen {
  const widths = widthsOf(set.columns, size.w);
  return {
    title: set.title,
    ...(set.clock ? { clock: set.clock } : {}),
    columns: set.columns.map((column, c) => {
      const one = column.frames.find((f) => f.id === alone);
      const clears = one && !column.frames.some((f) => f !== one && f.holds);
      const frames = setColumn(column, clears ? [{ ...one, high: undefined, rows: undefined }] : column.frames, widths[c], size);
      return { width: widths[c], track: trackOf(column), frames: clears ? frames.map((f) => ({ ...f, alone: true })) : frames };
    }),
  };
}

/** What is wrong with a set screen, in words: a program that keeps one asks
 *  before it draws it. `schemas`: the kit's widgets' and one's own. */
export function setProblems(set: SetScreen, schemas: WidgetSchemas): string[] {
  if (!set || !Array.isArray(set.columns) || set.columns.some((c) => !Array.isArray(c?.frames))) return ["no columns of frames"];
  const frames = set.columns.flatMap((c) => c.frames);
  const ids = frames.map((f) => f.id);
  const bad = shapeProblems({ title: set.title, frames }, schemas);
  if (ids.some((id, i) => !id || ids.indexOf(id) !== i)) bad.push("each frame has an id of its own");
  if (set.clock !== undefined && !ids.includes(set.clock)) bad.push(`the clock's frame "${set.clock}" is not on the screen`);
  for (const [i, c] of set.columns.entries()) {
    const name = `column ${i + 1}`;
    if (!c.frames.length) bad.push(`${name}: no frames`);
    if (c.width !== undefined && c.units !== undefined) bad.push(`${name}: a share (width) or units, not both`);
    for (const k of ["width", "units", "atMost"] as const) if (c[k] !== undefined && !((c[k] as number) > 0)) bad.push(`${name}: ${k} is more than 0`);
    if (c.row && !(c.row.least > 0 && c.row.most >= c.row.least)) bad.push(`${name}: a row's least is more than 0 and its most no less`);
    if (c.frames.reduce((s, f) => s + (f.high ?? 0), 0) >= 1) bad.push(`${name}: its frames' heights are more than the screen's`);
    if (c.frames.length > 1 && c.frames.every((f) => f.high !== undefined)) bad.push(`${name}: one frame has the height that is left, and says none`);
  }
  if (frames.some((f) => f.breaks !== undefined && !(f.breaks >= 0))) bad.push("a frame's breaks are 0 or more");
  if (set.columns.every((c) => c.units !== undefined)) bad.push("one column has the width that is left, and says a share");
  return bad;
}
