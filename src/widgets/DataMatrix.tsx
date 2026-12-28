/**
 * Data matrix: a dense grid of small cells, each one thing of a set with
 * a short code and a state. It shows many things of one kind at a glance.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/data-matrix.md. Data: guide/widgets/data-matrix.schema.json.
 */

import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { fitWords, useMeasured } from "./fit";
import "./DataMatrix.css";

export interface MatrixCell {
  /** A short code in the cell: up to four characters. */
  code?: string;
  /** The thing's state. "idle" is off or absent; "active" is in use. */
  state?: State;
}

export interface DataMatrixData {
  /** Cells across, 2 to 16. */
  columns: number;
  /** Lines of cells in one row of the frame: 2 (the designers' density,
   *  codes small) or 1 (codes at block size). Default 2. */
  lines?: 1 | 2;
  cells: MatrixCell[];
  /** What an empty matrix says. */
  empty?: string;
}

/** A matrix in a frame's body, over `rows` rows from grid row `row`. Cells
 *  fill line by line; what does not fit is counted in the last cell. */
export function DataMatrix({ row, rows, data }: { row: number | string; rows: number; data: DataMatrixData }) {
  const columns = Math.max(2, Math.min(16, Math.round(data.columns) || 2));
  const per = data.lines === 1 ? 1 : 2;
  const room = Math.max(1, rows) * per * columns;
  const over = data.cells.length > room;
  const shown = over ? data.cells.slice(0, room - 1) : data.cells;
  // Every code of a matrix is one size: the one its longest code needs
  const codes = [...shown.map((cell) => cell.code ?? ""), over ? `+${data.cells.length - shown.length}` : "", columns, per].join("|");
  const root = useMeasured<HTMLDivElement>(`${codes} ${data.empty ?? ""} ${data.cells.some((cell) => cell.state === "active")}`, (el) => {
    fitWords([...el.querySelectorAll<HTMLElement>(":scope > .lc-blk:not(.lw-matrix-none)")], { lines: false });
    fitWords([...el.querySelectorAll<HTMLElement>(":scope > .lw-matrix-none")]);
  });
  return (
    <div
      ref={root}
      className={`lc-b lw-matrix lines-${per}`}
      style={{ gridRow: row, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {shown.map((cell, i) => (
        <span key={i} className={`lc-blk value shade-2 ${stateClass(cell.state ?? "normal")}`}>
          <span className="lw-fit">{cell.code}</span>
        </span>
      ))}
      {over && (
        <span className="lc-blk value shade-2 t-idle">
          <span className="lw-fit">+{data.cells.length - shown.length}</span>
        </span>
      )}
      {data.cells.length === 0 && (
        <span className="lc-blk value shade-2 t-idle lw-matrix-none">
          <span className="lw-fit">{data.empty ?? "None"}</span>
        </span>
      )}
    </div>
  );
}
