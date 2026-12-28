/**
 * Ring dial: a reading on a ring. Segments fill clockwise as the value
 * rises, the figure stands in the middle with its unit in the ring's
 * opening, and short marks inside the ring show limits.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/ring-dial.md. Data: guide/widgets/ring-dial.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useBlockColours } from "./blockColour";
import { drawWords, useMeasured, useWords } from "./fit";
import "./RingDial.css";

export interface RingMark {
  /** Where on the ring, 0 to 1. */
  at: number;
  /** What the mark is, in a word or two. */
  label?: string;
  state?: State;
}

export interface RingDialData {
  /** How full, 0 to 1. */
  level: number;
  /** The figure in the middle, one to five characters. */
  value?: string;
  /** Its unit, in the ring's opening. */
  unit?: string;
  /** What is read, in a few words. */
  label?: string;
  /** How many segments, 8 to 36. Default 20. */
  segments?: number;
  /** Limits on the ring. Up to three. */
  marks?: RingMark[];
  /** The reading's state. */
  state?: State;
}

/** The ring runs three quarters of the way round, open at the foot. */
const FROM = 135;
const SWEEP = 270;
const R = 43;
/** From this many rows its words may stand under the dial: where the place
 *  is narrower than the dial and its words side by side, a dial beside its
 *  words would be a small one with empty rows under it. */
const STANDS = 5;

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
};

/** A ring dial in a frame's body, `rows` rows high from grid row `row`
 *  (a span such as rows.span(0, 2) for three). */
export function RingDial({ row, rows = 3, data }: { row: number | string; rows?: number; data: RingDialData }) {
  const value = (data.value ?? "").trim();
  const figure = useWords<HTMLSpanElement>(value, { lines: false });
  const n = Math.max(8, Math.min(36, Math.round(data.segments ?? 20)));
  const level = Number.isFinite(data.level) ? Math.max(0, Math.min(1, data.level)) : 0;
  const lit = Math.round(level * n);
  const pitch = SWEEP / n;
  const gap = pitch * 0.25;
  const marks = (data.marks ?? []).filter((m) => Number.isFinite(m.at)).slice(0, 3);
  const high = Math.max(1, Math.round(rows));
  const state = stateClass(data.state ?? "normal");
  const side = !!data.label || marks.some((m) => m.label);
  // Never cut: the owner, 2026-12-26, of a name that does not fit: "It
  // either needs to shrink text, wrap lines, or put a different bar around
  // it." Here it takes more lines, and smaller letters when those are
  // higher than the dial or a word is wider than its room: the label first,
  // down to 0.65, then the limits' names with it
  const words = useMeasured<HTMLDivElement>([data.label, ...marks.map((m) => m.label)].join("|"), (el) => {
    const label = [...el.querySelectorAll<HTMLElement>(":scope > .lw-ring-label")];
    const names = [...el.querySelectorAll<HTMLElement>(".lw-ring-mark")];
    for (let share = 1; share > 0.08; share -= share > 0.3 ? 0.05 : 0.02) {
      drawWords(label, share);
      drawWords(names, share >= 0.65 && label.length ? 1 : Math.min(1, share / (label.length ? 0.65 : 1)));
      // (a scroll height would count the typeface's own room under the last line)
      const parts = [...el.children] as HTMLElement[];
      const tall = parts.reduce((sum, p) => sum + p.offsetHeight, 0) + (parts.length - 1) * (parseFloat(getComputedStyle(el).rowGap) || 0);
      if (tall <= el.clientHeight + 1 && [el, ...label, ...names].every((b) => b.scrollWidth <= b.clientWidth + 1)) return;
    }
  });
  // A lit segment is a value block in the reading's state, an unlit one a block that is off
  const [ring, blocks] = useBlockColours<HTMLDivElement>({ lit: `lc-blk value shade-2 ${state}`, unlit: "lc-blk value shade-2 t-idle" });
  return (
    <div
      ref={ring}
      className={`lc-b lw-ring ${state} ${side ? (high >= STANDS ? "stands said" : "said") : ""}`}
      style={{ gridRow: row, "--h": `calc(${high} * var(--m) + ${high - 1} * var(--g))`, "--words": (data.label ? 2 : 0) + marks.filter((m) => m.label).length } as CSSProperties}
    >
      {blocks}
      <div className="lw-ring-in">
      <div className="lw-ring-dial" role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={level} aria-label={data.label}>
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {Array.from({ length: n }, (_, i) => {
            const a = FROM + i * pitch + gap / 2;
            const b = FROM + (i + 1) * pitch - gap / 2;
            return <path key={i} className={`lw-ring-seg ${i < lit ? "on" : ""}`} d={`M${point(a, R)} A${R} ${R} 0 0 1 ${point(b, R)}`} />;
          })}
          {marks.map((m, i) => {
            const a = FROM + Math.max(0, Math.min(1, m.at)) * SWEEP;
            return <path key={i} className={`lw-ring-tick ${stateClass(m.state ?? "warning")}`} d={`M${point(a, 27)} L${point(a, 36)}`} />;
          })}
        </svg>
        {value && (
          <span ref={figure} className="lw-ring-n">
            <span className="lw-fit">{value}</span>
          </span>
        )}
        {data.unit && <span className="lw-ring-unit">{data.unit}</span>}
      </div>
      {side && (
        <div ref={words} className="lw-ring-side">
          {data.label && (
            <span className="lw-ring-label">
              <span className="lw-fit">{data.label}</span>
            </span>
          )}
          <span className="lw-ring-marks">
            {marks
              .filter((m) => m.label)
              .map((m, i) => (
                <span key={i} className={`lw-ring-mark ${stateClass(m.state ?? "warning")}`}>
                  <i />
                  {m.label}
                </span>
              ))}
          </span>
        </div>
      )}
      </div>
    </div>
  );
}
