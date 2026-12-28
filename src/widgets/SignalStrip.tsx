/**
 * Signal strip: a wide, low graph on a hairline grid. One or two traces of
 * a reading over time, under a thin caption bar that carries a tag, the
 * reading's name, a few indicator squares and the latest figure.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/signal-strip.md. Data: guide/widgets/signal-strip.schema.json.
 */

import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { shareWords, useMeasured } from "./fit";
import "./SignalStrip.css";

export interface SignalSeries {
  id: string;
  /** The readings, oldest first: 2 to 240. */
  values: number[];
  /** The trace's state; the first trace is the reading, the second its
   *  comparison and is drawn quieter. */
  state?: State;
}

export interface SignalStripData {
  /** A code for the strip, in the block at the bar's start. */
  tag?: string;
  /** What is graphed. */
  title?: string;
  /** The latest figure with its unit, as it is to be read. */
  now?: string;
  /** Indicator squares in the bar: lit or not. Up to six. */
  lamps?: boolean[];
  series: SignalSeries[];
  /** The scale's ends. Default: the readings' own least and most. */
  min?: number;
  max?: number;
  /** What a strip with no readings says. */
  empty?: string;
}

/** Grid lines, as on the designers' strip: ten across, eight up. */
const ACROSS = 10;
const UP = 8;
const W = 1000;
const H = 100;

function path(values: number[], lo: number, hi: number): string {
  const span = hi - lo || 1;
  return values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * W;
      const y = H - ((Math.max(lo, Math.min(hi, v)) - lo) / span) * H;
      return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
}

/** A about strip in a frame's body, over the grid rows `row` (two rows or
 *  more: the caption bar takes half a row, the graph the rest). */
export function SignalStrip({ row, data }: { row: number | string; data: SignalStripData }) {
  const series = data.series.slice(0, 2).map((s) => ({ ...s, values: s.values.filter((v) => Number.isFinite(v)).slice(-240) }));
  const drawn = series.filter((s) => s.values.length >= 2);
  const all = drawn.flatMap((s) => s.values);
  const lo = data.min ?? (all.length ? Math.min(...all) : 0);
  const hi = data.max ?? (all.length ? Math.max(...all) : 1);
  const pad = data.min === undefined && data.max === undefined ? (hi - lo) * 0.08 : 0;
  // The title gives way first; the code and the figure only when it would be too small beside them
  const bar = useMeasured<HTMLDivElement>([data.tag, data.title, data.now, data.lamps?.length].join("|"), (el) => {
    const all = [...el.querySelectorAll<HTMLElement>(":scope > :is(.lw-strip-tag, .lw-strip-now)")];
    shareWords(el.querySelector<HTMLElement>(":scope > .lw-strip-title")!, all, { min: 0.5, high: "parent" });
  });
  return (
    <div className="lc-b lw-strip" style={{ gridRow: row }}>
      <div ref={bar} className="lw-strip-bar">
        {data.tag && <span className="lc-blk label shade-0 t-normal lw-strip-tag"><span className="lw-fit">{data.tag}</span></span>}
        <span className="lw-strip-title">
          <span className="lw-fit">{data.title}</span>
        </span>
        {(data.lamps ?? []).slice(0, 6).map((on, i) => (
          <i key={i} className={`lc-blk value shade-2 lw-strip-lamp ${on ? "t-active" : "t-idle"}`} />
        ))}
        {data.now && <span className="lw-strip-now"><span className="lw-fit">{data.now}</span></span>}
      </div>
      <div className="lw-strip-graph">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {Array.from({ length: ACROSS + 1 }, (_, i) => (
            <line key={`x${i}`} className="lw-strip-grid" x1={(i / ACROSS) * W} x2={(i / ACROSS) * W} y1={0} y2={H} />
          ))}
          {Array.from({ length: UP + 1 }, (_, i) => (
            <line key={`y${i}`} className="lw-strip-grid" y1={(i / UP) * H} y2={(i / UP) * H} x1={0} x2={W} />
          ))}
          {drawn
            .map((s, i) => (
              <path key={s.id} className={`lw-strip-trace ${i ? "second" : ""} ${stateClass(s.state ?? "normal")}`} d={path(s.values, lo - pad, hi + pad)} />
            ))
            .reverse()}
        </svg>
        {drawn.length === 0 && <span className="lw-strip-none">{data.empty ?? "No readings"}</span>}
      </div>
    </div>
  );
}
