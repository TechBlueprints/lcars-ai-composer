/**
 * Big figure: one number drawn large, with its unit in a small block at
 * its side, a line saying what it counts, and a short row of segment
 * blocks that fill as the number rises.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/big-figure.md. Data: guide/widgets/big-figure.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { drawWords, fitWords, useFit, useMeasured } from "./fit";
import "./BigFigure.css";

export interface BigFigureData {
  /** The number as it is to be read: one to five characters. */
  value: string;
  /** Its unit or a code, in the small block. */
  unit?: string;
  /** What it counts, in a few words. */
  label?: string;
  /** How full, 0 to 1. Leave out for a number that has no scale. */
  level?: number;
  /** How many segment blocks, 2 to 8. Default 4. */
  segments?: number;
  /** The reading's state. */
  state?: State;
}

/** A big figure in a frame's body, `rows` rows high from grid row `row`
 *  (a span such as rows.span(0, 1) for two). */
export function BigFigure({ row, rows = 2, data }: { row: number | string; rows?: number; data: BigFigureData }) {
  const value = data.value.trim() || "--";
  const [figure, fitFigure] = useFit<HTMLSpanElement>(value, 0.1);
  // The unit and the line share a box that is as wide as they make it, so they are fitted
  // together: each by itself would move the other's room, without end. The line has the
  // height the unit leaves it, and the whole of it beside one
  const side = useMeasured<HTMLSpanElement>(`${data.unit ?? ""}|${data.label ?? ""}|${rows}`, (el) => {
    const [unit, line] = [".lw-bigfig-unit", ".lw-bigfig-label"].map((part) => el.querySelector<HTMLElement>(part));
    drawWords([unit, line].flatMap((box) => box ?? []));
    if (unit) fitWords([unit], { lines: false });
    const over = unit && getComputedStyle(el).flexDirection === "column" ? unit.offsetHeight * 1.08 : 0;
    if (line) fitWords([line], { min: 1, high: () => el.clientHeight - over });
  });
  const state = stateClass(data.state ?? "normal");
  const n = Math.max(2, Math.min(8, Math.round(data.segments ?? 4)));
  const level = data.level === undefined || Number.isNaN(data.level) ? null : Math.max(0, Math.min(1, data.level));
  const filled = level === null ? 0 : Math.round(level * n);
  const high = Math.max(1, Math.round(rows));
  return (
    <div
      className={`lc-b lw-bigfig ${high === 1 ? "one" : ""} ${level === null ? "" : "scaled"} ${state}`}
      style={{ gridRow: row, "--h": `calc(${high} * var(--m) + ${high - 1} * var(--g))` } as CSSProperties}
    >
      <span ref={figure} className="lw-bigfig-n" style={fitFigure}>
        <span className="lw-fit">{value}</span>
      </span>
      {(data.unit || data.label) && (
        <span ref={side} className="lw-bigfig-side">
          {data.unit && (
            <span className={`lc-blk label shade-0 lw-bigfig-unit ${state}`}>
              <span className="lw-fit">{data.unit}</span>
            </span>
          )}
          {data.label && (
            <span className="lw-bigfig-label">
              <span className="lw-fit">{data.label}</span>
            </span>
          )}
        </span>
      )}
      {level !== null && (
        <span className="lw-bigfig-segs" style={{ "--n": n } as CSSProperties} role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={level}>
          {Array.from({ length: n }, (_, i) => (
            <i key={i} className={`lc-blk value shade-2 ${i < filled ? state : "t-idle"}`} />
          ))}
        </span>
      )}
    </div>
  );
}
