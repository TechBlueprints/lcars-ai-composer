/**
 * Bracket trace: readings drawn as traces, each in a window between two
 * brackets. A bracket is two heavy caps with a strip of scale segments
 * between them; numerals stand outside the left one; the trace runs
 * between; a block under the window names it. One to four stand in a row,
 * each with its own state.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/bracket-trace.md. Data:
 * guide/widgets/bracket-trace.schema.json.
 */

import { useId, type CSSProperties, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import "./BracketTrace.css";

/** burst: each value is a size, drawn up and down from a centre line.
 *  bars: each value is a bar from the foot. line: a line through them. */
export type TraceKind = "burst" | "bars" | "line";
export type LimitState = "concern" | "warning" | "serious" | "crisis";

export interface TraceLimit {
  /** Where on the scale the range begins. */
  level: number;
  state: LimitState;
  /** Which side of the level is in the range. Default above. */
  side?: "above" | "below";
}

export interface Trace {
  id: string;
  /** The block under the window. */
  name: string;
  /** The reading now, in small print at the window's top right. */
  figure?: string;
  kind?: TraceKind;
  values: number[];
  scale: { min: number; max: number; steps?: number };
  /** The part of the trace the brackets stand round, as shares of its
   *  length. Default the whole of it. */
  span?: [number, number];
  limits?: TraceLimit[];
  /** A level a small pointer stands at, beside the left bracket. */
  pointer?: number;
  /** Places along the trace (which value, from 0) to draw a ring round. */
  rings?: number[];
  /** The state of the whole window. */
  state?: State;
}

export interface BracketTraceData {
  traces: Trace[];
  /** What a window with nothing to draw says. */
  empty?: string;
}

const MAX_WINDOWS = 4;
/** More values than this are gathered into this many. */
const MAX_POINTS = 96;
const MAX_RINGS = 3;
const MAX_LIMITS = 4;
const RANK: Record<LimitState, number> = { concern: 1, warning: 2, serious: 3, crisis: 4 };

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** Gather a long list into at most `most` values: the largest of each
 *  group for a burst or bars, the mean for a line. */
function gather(values: number[], kind: TraceKind, most: number): number[] {
  const clean = values.filter((v) => Number.isFinite(v));
  if (clean.length <= most) return clean;
  const out: number[] = [];
  for (let i = 0; i < most; i++) {
    const group = clean.slice(Math.floor((i * clean.length) / most), Math.floor(((i + 1) * clean.length) / most));
    out.push(kind === "line" ? group.reduce((s, v) => s + v, 0) / group.length : Math.max(...group));
  }
  return out;
}

/** The scale's numerals: as many of the steps asked for as the window has
 *  room for, at even levels. */
function numerals(min: number, max: number, asked: number, kind: TraceKind, windowRows: number): number[] {
  const room = kind === "burst" ? Math.max(1, Math.floor(windowRows / 2)) : Math.max(1, windowRows);
  let steps = 1;
  for (let s = 1; s <= Math.min(asked, room); s++) if (asked % s === 0) steps = s;
  return Array.from({ length: steps + 1 }, (_, i) => min + ((max - min) * i) / steps);
}

/** Numerals as the designers set them: whole numbers filled out with
 *  noughts to one width; otherwise one decimal place. */
function written(levels: number[]): string[] {
  const whole = levels.every((v) => Math.abs(v - Math.round(v)) < 1e-9);
  if (!whole) return levels.map((v) => v.toFixed(1));
  const text = levels.map((v) => String(Math.round(v)));
  if (levels.some((v) => v < 0)) return text;
  const width = Math.max(2, ...text.map((t) => t.length));
  return text.map((t) => (t === "0" ? "00" : t.padStart(width, "0")));
}

interface Zone {
  top: number;
  height: number;
  state: LimitState | null;
}

function Window({ trace, windowRows, empty, bare }: { trace: Trace; windowRows: number; empty: string; bare?: boolean }) {
  const clip = useId().replace(/[^a-zA-Z0-9]/g, "");
  const kind: TraceKind = trace.kind ?? "burst";
  const min = Number.isFinite(trace.scale.min) ? trace.scale.min : 0;
  const max = Number.isFinite(trace.scale.max) && trace.scale.max > min ? trace.scale.max : min + 1;
  const share = (level: number) => clamp((level - min) / (max - min), 0, 1);
  /** A level's height in the plot, in hundredths from the top. For a
   *  burst, the upper of its two. */
  const y = (level: number) => (kind === "burst" ? 50 - 50 * share(level) : 100 - 100 * share(level));

  const values = gather(trace.values, kind, MAX_POINTS);
  // A window with nothing to draw is off, whatever it was told
  const state: State = values.length === 0 ? "idle" : (trace.state ?? "normal");
  const n = Math.max(1, values.length);
  const from = clamp(trace.span?.[0] ?? 0, 0, 0.9);
  const to = clamp(trace.span?.[1] ?? 1, from + 0.1, 1);

  // A reading that is off shows no ranges
  const limits = (state === "idle" ? [] : (trace.limits ?? []))
    .filter((l) => Number.isFinite(l.level) && (kind !== "burst" || (l.side ?? "above") === "above"))
    .slice(0, MAX_LIMITS)
    .sort((a, b) => RANK[a.state] - RANK[b.state]);
  const stateAt = (s: number): LimitState | null => {
    let found: LimitState | null = null;
    for (const l of limits) if ((l.side ?? "above") === "above" ? s > share(l.level) : s < share(l.level)) found = l.state;
    return found;
  };

  // The outer strip of the left bracket: the scale's ranges, or three plain segments
  const cuts = [...new Set([0, 1, ...limits.map((l) => share(l.level))])].sort((a, b) => a - b);
  const plain: Zone[] = [
    { top: 0, height: 36, state: null },
    { top: 36, height: 28, state: null },
    { top: 64, height: 36, state: null },
  ];
  const zones: Zone[] = [];
  if (limits.length > 0)
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [a, b] = [cuts[i], cuts[i + 1]];
      const t = stateAt((a + b) / 2);
      if (kind !== "burst") zones.push({ top: (1 - b) * 100, height: (b - a) * 100, state: t });
      else if (a === 0) zones.push({ top: 50 - b * 50, height: b * 100, state: t });
      else zones.push({ top: (1 - b) * 50, height: (b - a) * 50, state: t }, { top: 50 + a * 50, height: (b - a) * 50, state: t });
    }
  zones.sort((p, q) => p.top - q.top);

  const levels = numerals(min, max, clamp(Math.round(trace.scale.steps ?? 4), 1, 8), kind, windowRows);
  const text = written(levels);
  // Top to bottom, so that a low window can keep the first and the last
  const marks = levels
    .flatMap((level, i) =>
      kind === "burst" && i > 0
        ? [
            { at: y(level), text: text[i] },
            { at: 100 - y(level), text: text[i] },
          ]
        : [{ at: y(level), text: text[i] }],
    )
    .sort((a, b) => a.at - b.at);

  /** The trace itself: drawn once in the window's colour, then again
   *  inside each range in that range's colour. */
  const shape = (only?: (v: number) => boolean): ReactNode =>
    kind === "line" ? (
      <polyline
        className="lw-bt-line"
        points={(values.length === 1 ? [values[0], values[0]] : values).map((v, i, all) => `${(i * n) / (all.length - 1)},${y(v)}`).join(" ")}
      />
    ) : (
      values.map((v, i) => {
        if (only && !only(v)) return null;
        const top = y(v);
        const height = kind === "burst" ? 100 - 2 * top : 100 - top;
        // A value at the foot of the scale is the foot's own hairline
        return height > 0 ? <rect key={i} x={i + 0.2} width={0.6} y={top} height={Math.max(1.2, height)} /> : null;
      })
    );
  const ranges = limits.map((l, i) => {
    const above = (l.side ?? "above") === "above";
    const at = y(l.level);
    // Bars under a low limit are that colour whole; a tip over a high one is cut off by the range
    if (kind === "bars" && !above) return <g key={i} className={stateClass(l.state)}>{shape((v) => v < l.level)}</g>;
    return (
      <g key={i} className={stateClass(l.state)} clipPath={`url(#${clip}-${i})`}>
        <clipPath id={`${clip}-${i}`}>
          {above ? <rect x={0} y={0} width={n} height={at} /> : <rect x={0} y={at} width={n} height={100 - at} />}
          {above && kind === "burst" && <rect x={0} y={100 - at} width={n} height={at} />}
        </clipPath>
        {shape()}
      </g>
    );
  });

  const nameRef = useWords<HTMLSpanElement>(trace.name);
  const figureRef = useWords<HTMLSpanElement>(`${trace.figure ?? ""} ${from} ${to}`, { lines: false });
  const noneRef = useWords<HTMLSpanElement>(empty);
  // Where the figure has the most room: between the caps, or outside
  // brackets that stand round a part of the trace. The shares are of the
  // trace's length: between the caps the two caps' inner ends are lost,
  // outside them the band is free to the window's edge (BracketTrace.css)
  const rooms = { between: to - from - 0.08, after: 1 - to, before: from };
  const figureAt = rooms.between >= Math.max(rooms.after, rooms.before) ? "" : rooms.after >= rooms.before ? "after" : "before";
  const bracket = (side: "left" | "right") => (
    <span className={`lw-bt-br ${side}`}>
      <i className="cap" />
      <span className="strip">
        <span className="outer">
          {(side === "left" && zones.length > 0 ? zones : plain).map((z, i) => (
            <i key={i} className={z.state ? stateClass(z.state) : i % 2 ? "odd" : ""} style={{ top: `${z.top}%`, height: `${z.height}%` }} />
          ))}
        </span>
        <span className="inner">
          <i />
          <i />
          <i />
        </span>
      </span>
      <i className="cap foot" />
    </span>
  );

  return (
    <div className={`lw-bt ${stateClass(state)}`}>
      <div className="lw-bt-field">
        <div className={`lw-bt-in k-${kind}`} style={{ "--from": from, "--to": to } as CSSProperties}>
          <div className={`lw-bt-plot ${values.length === 0 ? "none" : ""}`}>
            <svg viewBox={`0 0 ${n} 100`} preserveAspectRatio="none" aria-hidden="true">
              {values.length > 0 && marks.map((m, i) => <line key={i} className="rule" x1={0} x2={n} y1={m.at} y2={m.at} />)}
              {kind === "burst" && values.length > 0 && <line className="axis" x1={0} x2={n} y1={50} y2={50} />}
              {/* With ranges, the trace outside them is a plain reading; without, it is the window's state */}
              <g className={limits.length > 0 ? "t-normal" : undefined}>{shape()}</g>
              {ranges}
            </svg>
            {values.length > 0 &&
              (trace.rings ?? [])
                .filter((at) => Number.isInteger(at) && at >= 0 && at < trace.values.length)
                .slice(0, MAX_RINGS)
                .map((at, i) => {
                  const v = trace.values[at];
                  const count = trace.values.length;
                  const along = kind === "line" ? (count > 1 ? at / (count - 1) : 0.5) : (at + 0.5) / count;
                  return <i key={i} className="lw-bt-ring" style={{ left: `${along * 100}%`, top: `${kind === "burst" || !Number.isFinite(v) ? 50 : y(v)}%` }} />;
                })}
            {trace.pointer != null && Number.isFinite(trace.pointer) && <i className="lw-bt-pointer" style={{ top: `${y(trace.pointer)}%` }} />}
            {values.length === 0 && (
              <span ref={noneRef} className="lc-line t-idle lw-bt-none">
                <span className="lw-fit">{empty}</span>
              </span>
            )}
          </div>
          {!bare && (
            <span className="lw-bt-nums">
              {marks.map((m, i) => (
                <span key={i} style={{ top: `${m.at}%` }}>
                  {m.text}
                </span>
              ))}
            </span>
          )}
          {bracket("left")}
          {bracket("right")}
          {trace.figure && (
            <span ref={figureRef} className={`lw-bt-figure ${figureAt}`}>
              <span className="lw-fit">{trace.figure}</span>
            </span>
          )}
        </div>
      </div>
      <span ref={nameRef} className={`lc-blk gauge-head lw-bt-name ${stateClass(state)}`}>
        <span className="lw-fit">{trace.name}</span>
      </span>
    </div>
  );
}

/** One to four traces in a row, in a frame's body. It spans `rows` rows
 *  of the frame at grid row `row`: the last row is the blocks that name
 *  the windows, the rest is the windows. More than four traces: the first
 *  four are drawn. None: one empty window that says so. */
export function BracketTraces({ row, rows, data }: { row: number | string; rows: number; data: BracketTraceData }) {
  const empty = data.empty ?? "No data";
  const shown = data.traces.slice(0, MAX_WINDOWS);
  const windowRows = Math.max(1, rows - 1);
  return (
    <div className="lc-b lw-bts" style={{ gridRow: row, gridTemplateColumns: `repeat(${Math.max(1, shown.length)}, minmax(0, 1fr))` }}>
      {shown.map((trace) => (
        <Window key={trace.id} trace={trace} windowRows={windowRows} empty={empty} />
      ))}
      {shown.length === 0 && (
        <Window bare trace={{ id: "none", name: empty, values: [], scale: { min: 0, max: 1, steps: 1 }, state: "idle" }} windowRows={windowRows} empty={empty} />
      )}
    </div>
  );
}
