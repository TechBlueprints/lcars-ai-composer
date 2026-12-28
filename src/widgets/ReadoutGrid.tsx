/**
 * Readout grid: columns under header blocks, rows named on the frame's arm,
 * and in each cell a thin box that holds a figure, a figure with a lesser
 * one after it, plain words or a pill, with a picture character before it
 * where that helps. For the same few readings of several things: days, bays,
 * tanks, shifts.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/readout-grid.md. Data: guide/widgets/readout-grid.schema.json.
 */

import {
  ArmBlock,
  Glyph,
  Pill,
  cls,
  stateClass,
  type FrameRows,
} from "../chrome";
import type { State } from "../colourRules";
import { ArmLabel } from "./ArmStack";
import { useMeasured } from "./fit";
import "./ReadoutGrid.css";

export interface ReadoutGridCell {
  /** A picture character before the figure: a symbol or an emoji. */
  glyph?: string;
  /** The reading, set bright. */
  figure?: string;
  /** A lesser reading after it, set small: a low after a high. */
  minor?: string;
  /** The lesser reading's own state. */
  minorState?: State;
  /** Plain words in place of a figure. */
  text?: string;
  /** A figure on a scale, in a pill. */
  pill?: string;
  /** The pill's state: its colour says where on the scale the figure is. */
  pillState?: State;
  /** The cell's state: its plain words take the state's colour. */
  state?: State;
}

export interface ReadoutGridRow {
  id: string;
  /** What the row reads, on the frame's arm. */
  label: string;
  /** Set the row in small print: two times, a range. */
  small?: boolean;
  /** Which rows stay when there is not room for all: the lowest first.
   *  Default: its place in the list. */
  rank?: number;
  /** One cell a column, in the columns' order. */
  cells: ReadoutGridCell[];
}

export interface ReadoutGridColumn {
  id: string;
  label: string;
  /** This column is the one that is now: its header is lit. */
  now?: boolean;
}

export interface ReadoutGridData {
  /** What the grid is, on the arm beside the headers. */
  name?: string;
  columns: ReadoutGridColumn[];
  rows: ReadoutGridRow[];
}

/** The part of a cell's width that what it holds may take: a figure with a
 *  lesser one keeps a margin off the cell's outline. */
const PAIR_ROOM = 0.92;
const ROOM = 0.98;
/** No smaller than this share of its size. */
const SMALLEST = 0.5;

/** Where what an element holds is drawn. */
function held(el: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
}

/** The rows that are drawn in `room` rows: the lowest ranks, in the order
 *  they were given. */
export function keptRows(
  rows: ReadoutGridRow[],
  room: number,
): ReadoutGridRow[] {
  if (rows.length <= room) return rows;
  const rank = (row: ReadoutGridRow) => row.rank ?? rows.indexOf(row);
  const kept = new Set(
    [...rows]
      .sort((a, b) => rank(a) - rank(b) || rows.indexOf(a) - rows.indexOf(b))
      .slice(0, Math.max(0, room)),
  );
  return rows.filter((row) => kept.has(row));
}

/** A readout grid on a frame's rows `from` to `to` (default: all of them):
 *  the headers on the first, then a row of the frame to each row of the
 *  grid. `main`: the frame has a side area, and the grid stands beside it. */
export function ReadoutGrid({
  rows,
  from = 0,
  to,
  main,
  data,
}: {
  rows: FrameRows;
  from?: number;
  to?: number;
  main?: boolean;
  data: ReadoutGridData;
}) {
  const last = Math.max(from, Math.min(rows.n - 1, to ?? rows.n - 1));
  const columns = data.columns.slice(0, 8);
  const shown = keptRows(data.rows, last - from);
  const left = data.rows.length - shown.length;
  const text = [
    last - from,
    ...columns.map((c) => c.label),
    ...shown.flatMap((r) => [
      r.label,
      ...r.cells.flatMap((c) => [c.glyph, c.figure, c.minor, c.text, c.pill]),
    ]),
  ].join("|");
  // No cell is cut: the cells of a row are one size, smaller together where
  // the fullest is wider than its cell. They are measured as drawn, since a
  // picture character is as wide as the machine's own typeface makes it
  const grid = useMeasured<HTMLDivElement>(text, (el) => {
    shown.forEach((_, r) => {
      const cells = [...el.querySelectorAll<HTMLElement>(`[data-r="${r}"]`)];
      for (const cell of cells) cell.style.removeProperty("--fit");
      let scale = 1;
      for (const cell of cells) {
        const need = held(cell).width;
        if (need > 0)
          scale = Math.min(
            scale,
            (cell.getBoundingClientRect().width *
              (cell.classList.contains("pair") ? PAIR_ROOM : ROOM)) /
              need,
          );
      }
      if (scale < 1)
        for (const cell of cells)
          cell.style.setProperty("--fit", Math.max(SMALLEST, scale).toFixed(3));
    });
  });
  return (
    <>
      <ArmBlock row={rows.at(from)} kind="label" shade={1}>
        <ArmLabel text={data.name ?? ""} />
      </ArmBlock>
      {shown.map((line, r) => (
        <ArmBlock key={line.id} row={rows.at(from + 1 + r)} kind="label">
          <ArmLabel text={line.label} />
        </ArmBlock>
      ))}
      {/* With no column yet the arm still says what is to come */}
      {columns.length > 0 && (
        <div
          ref={grid}
          className={cls("lc-b lw-rgrid", main && "main")}
          data-left={left || undefined}
          style={{
            gridRow: rows.span(from, from + shown.length),
            gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
          }}
        >
          {columns.map((column) =>
            column.now ? (
              <span
                key={column.id}
                className="lc-blk plate shade-0 t-normal lit lw-rgrid-h"
              >
                {column.label}
              </span>
            ) : (
              <span key={column.id} className="lc-blk head lw-rgrid-h">
                {column.label}
              </span>
            ),
          )}
          {shown.map((line, r) =>
            columns.map((column, c) => {
              const cell = line.cells[c] ?? {};
              return (
                <span
                  key={`${line.id}-${column.id}`}
                  data-r={r}
                  className={cls(
                    "lw-rgrid-cell",
                    stateClass(cell.state ?? "normal"),
                    line.small && "small",
                    cell.figure && cell.minor && "pair",
                  )}
                >
                  {cell.glyph && <Glyph>{cell.glyph}</Glyph>}
                  {cell.figure && (
                    <span className="lw-rgrid-n">{cell.figure}</span>
                  )}
                  {cell.minor && (
                    <span
                      className={cls(
                        "lw-rgrid-minor",
                        stateClass(cell.minorState ?? "normal"),
                      )}
                    >
                      {cell.minor}
                    </span>
                  )}
                  {cell.text}
                  {cell.pill && <Pill state={cell.pillState}>{cell.pill}</Pill>}
                </span>
              );
            }),
          )}
        </div>
      )}
    </>
  );
}
