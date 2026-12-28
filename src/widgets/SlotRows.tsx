/**
 * Slot rows: things against the same run of slots, one thing to a row. A
 * row is its name, a narrow cell in its state's colour, a strip of small
 * squares, one for each slot, and a figure. A square is lit where the
 * thing is there and dark where it is missing. The figure is counted from
 * the squares, never given. It knows no particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/slot-rows.md. Data: guide/widgets/slot-rows.schema.json.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import { restState } from "./worst";
import "./SlotRows.css";

export interface SlotRow {
  /** The thing: a word or a code. */
  name: string;
  /** The slots that are there, as runs: the first and the last slot of
   *  each, counted from 0. null: nothing is known. */
  filled: Array<[number, number]> | null;
  /** The row's state. "active": it is changing now, and a bright line passes along it. */
  state?: State;
  /** What the thing is about, where that is not what the frame is about. */
  about?: Subject;
}
export interface SlotRowsData {
  /** Slots along a strip. */
  columns: number;
  /** Slots in one column, one under another: the parts of a day, the
   *  quarters of an hour. Slots are counted down a column, then on to the
   *  next. Default 1. */
  lines?: number;
  rows: SlotRow[];
  /** How many slots have been so far; the ones after are neither there
   *  nor missing yet. Left out: all. */
  until?: number;
  /** What stands at the end of a row. Default "share". */
  figure?: "share" | "count" | "none";
  /** Words over the strips: the column each stands at, and the word. */
  marks?: Array<{ at: number; label: string }>;
  /** What an empty list says. */
  empty?: string;
}

/** Which slots of a row are there. */
export function slotsOf(filled: SlotRow["filled"], total: number): boolean[] {
  const there = new Array<boolean>(total).fill(false);
  for (const [a, b] of filled ?? []) {
    const last = Math.min(total - 1, Math.max(a, b));
    for (let i = Math.max(0, Math.min(a, b)); i <= last; i++) there[i] = true;
  }
  return there;
}

interface Shape {
  columns: number;
  lines: number;
  /** One slot's share of the strip, in whole pixels, so that all squares are alike. Less than one only where there is no room for more. */
  px: number;
  py: number;
}

/** A square: its part of a slot, the rest is gap. A single line has no gap under it. */
const sideOf = (shape: Shape) => ({
  w: shape.px < 2 ? shape.px : Math.max(1, Math.round(shape.px * 0.62)),
  h: shape.lines === 1 ? shape.py : Math.max(1, Math.round(shape.py * 0.68)),
});

/** The squares a test picks, as one path; `size` draws them smaller, in the middle of their place. */
function squares(shape: Shape, pick: (i: number) => boolean, size = 1): string {
  const side = sideOf(shape);
  const w = side.w < 1 ? side.w : Math.max(1, Math.round(side.w * size));
  const h = Math.max(1, Math.round((size < 1 ? Math.min(side.h, side.w) : side.h) * size));
  const dx = Math.floor((side.w - w) / 2);
  const dy = Math.floor((side.h - h) / 2);
  let d = "";
  for (let c = 0; c < shape.columns; c++)
    for (let l = 0; l < shape.lines; l++)
      if (pick(c * shape.lines + l)) d += `M${c * shape.px + dx} ${l * shape.py + dy}h${w}v${h}h${-w}z`;
  return d;
}

/** One thing's row. `more` stands in the figure's place where there is no row left to say it in. */
function Row({ row, shape, until, figure, step, more }: { row: SlotRow; shape: Shape | null; until: number; figure: "share" | "count" | "none"; step: number; more?: ReactNode }) {
  const state: State = row.filled === null ? "idle" : (row.state ?? "normal");
  const name = useWords<HTMLSpanElement>(row.name, { min: 0.55 });
  const about = row.about ? `s-${row.about}` : "";
  // The lines and columns are the data's, not the drawing's: the count stands before the room is known
  const there = slotsOf(row.filled, until);
  const count = there.reduce((n, on) => n + Number(on), 0);
  const whole = state === "normal" && until > 0 && count === until;
  const share = until > 0 ? Math.round((count / until) * 100) : 0;
  // Never 100 % with a slot missing, nor 0 % with one there
  const wide = shape ? shape.columns * shape.px : 0;
  const high = shape ? (shape.lines - 1) * shape.py + sideOf(shape).h : 0;
  const lit = shape ? squares(shape, (i) => i < until && there[i]) : "";
  const said = row.filled === null ? "--" : figure === "count" ? String(count) : `${count < until ? Math.min(99, share) : share || (count ? 1 : 0)}%`;
  const read = useWords<HTMLSpanElement>(said, { lines: false });
  return (
    <div className="lw-slot-row" role="img" aria-label={`${row.name}, ${row.filled === null ? "nothing known" : `${count} of ${until}`}`}>
      <span ref={name} className={`lc-blk label shade-${step % 2} lw-slot-name ${state === "idle" ? "t-idle" : "t-normal"} ${about}`}>
        <span className="lw-fit">{row.name}</span>
      </span>
      <span className={`lc-blk value shade-${(step + 1) % 3} lw-slot-state ${stateClass(state)} ${about}`} />
      <span className={`lw-slot-strip ${stateClass(state)} ${whole ? "whole" : ""}`}>
        {shape && (
          <span className="lw-slot-squares" style={{ width: wide, height: high }}>
            <svg width={wide} height={high} aria-hidden="true">
              <path className="lw-slot-later" d={squares(shape, (i) => i >= until, 0.4)} />
              <path className="lw-slot-missing" d={squares(shape, (i) => i < until && !there[i])} />
              <path className="lw-slot-there" d={lit} />
            </svg>
            {state === "active" && (
              // The same squares in white, seen through an opening two columns wide that passes along them
              <span className="lw-slot-pass" style={{ width: shape.px * 2, "--wide": `${wide}px`, "--n": shape.columns } as CSSProperties}>
                <svg width={wide} height={high} aria-hidden="true">
                  <path d={lit} />
                </svg>
              </span>
            )}
          </span>
        )}
      </span>
      {more ?? (figure !== "none" && (
        <span ref={read} className={`lc-line lw-slot-figure ${stateClass(state)}`}>
          <span className="lw-fit">{said}</span>
        </span>
      ))}
    </div>
  );
}

/** Slot rows in a frame's body. They span `rows` rows of the frame from
 *  grid row `row`; the words over the strips take the first, unless that
 *  would leave one row for several things. */
export function SlotRows({ row, rows, data }: { row: number | string; rows: number; data: SlotRowsData }) {
  const columns = Math.max(1, Math.min(62, Math.round(data.columns)));
  const lines = Math.max(1, Math.min(4, Math.round(data.lines ?? 1)));
  const total = columns * lines;
  const until = Math.max(0, Math.min(total, Math.round(data.until ?? total)));
  const figure = data.figure ?? "share";
  const marked = (data.marks?.length ?? 0) > 0 && rows > Math.max(1, Math.min(2, data.rows.length));
  const room = Math.max(1, rows - (marked ? 1 : 0));
  const over = data.rows.length > room;
  const shown = over ? data.rows.slice(0, Math.max(1, room - 1)) : data.rows;
  const rest = data.rows.slice(shown.length);
  const more = over && (
    <span className={`lc-line lw-slot-more ${stateClass(restState(rest.map((r) => r.state ?? "normal")))}`}>
      +{rest.length}
      <span>{"\u00a0more"}</span>
    </span>
  );

  const root = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; font: number } | null>(null);
  // The strip's room gives a slot a whole number of pixels
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const strip = el.querySelector<HTMLElement>(".lw-slot-strip");
      if (!strip) return;
      const next = { w: strip.clientWidth, h: strip.clientHeight, font: parseFloat(getComputedStyle(strip).fontSize) };
      setBox((was) => (was && was.w === next.w && was.h === next.h && was.font === next.font ? was : next));
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [shown.length, figure]);
  // The words are measured again once the typeface has arrived
  const [, draw] = useState(0);
  useEffect(() => {
    let live = true;
    document.fonts?.ready.then(() => live && draw((n) => n + 1));
    return () => {
      live = false;
    };
  }, []);

  // As filmed a slot is 0.28 of the strip's height wide; up to twice that where there is room
  const shape: Shape | null =
    box && box.w > 0
      ? { columns, lines, px: Math.min(box.w >= columns ? Math.floor(box.w / columns) : box.w / columns, Math.max(1, Math.round(box.h * 0.56))), py: Math.max(2, Math.floor(box.h / lines)) }
      : null;

  // A strip much shorter than its room brings its figure along
  const slack = shape && box ? box.w - columns * shape.px : 0;

  // A word over the strips is left out where it would run into the one before it, or past the end
  const marks: Array<{ at: number; label: string }> = [];
  if (marked && shape && box) {
    let end = 0;
    for (const m of [...(data.marks ?? [])].sort((a, b) => a.at - b.at)) {
      if (m.at < 0 || m.at >= columns) continue;
      const at = Math.round(m.at) * shape.px;
      const wide = (m.label.length * 0.5 + 0.7) * box.font;
      if (at < end || at + wide > box.w) continue;
      marks.push({ at, label: m.label });
      end = at + wide;
    }
  }

  return (
    <div
      ref={root}
      className={`lc-b lw-slot with-${figure} ${over && room === 1 ? "in-one" : ""}`}
      style={{ gridRow: row, "--slack": box && slack > box.font * 3 ? `${slack}px` : "0px" } as CSSProperties}
    >
      {marked && (
        <div className="lw-slot-row">
          <span className="lw-slot-marks">
            {marks.map((m) => (
              <span key={m.at} style={{ left: m.at }}>
                {m.label}
              </span>
            ))}
          </span>
        </div>
      )}
      {shown.map((r, i) => (
        <Row key={`${r.name}-${i}`} row={r} shape={shape} until={until} figure={figure} step={i} more={room === 1 && more ? more : undefined} />
      ))}
      {room > 1 && more && <div className="lw-slot-row">{more}</div>}
      {data.rows.length === 0 && (
        <div className="lw-slot-row">
          <span className="lc-line lw-slot-more t-idle">{data.empty ?? "None"}</span>
        </div>
      )}
    </div>
  );
}
