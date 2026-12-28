/**
 * Tilt dial: how far something leans two ways, on one dial. A pointer on
 * the curved scale over the dial shows the lean to one side or the other,
 * and turns a bar across the dial with it; a pointer on the straight scale
 * beside it shows the lean forward or back. A heavier stretch on each
 * scale is what counts as level.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/tilt-dial.md. Data: guide/widgets/tilt-dial.schema.json.
 */

import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useFit } from "./fit";
import { onCircle, slice, useRoom } from "./room";
import "./TiltDial.css";

export interface TiltAxis {
  /** The lean: below zero one way, above it the other. */
  value: number;
  /** The most the scale shows each way. Default 10. */
  range?: number;
  /** Up to this much counts as level. */
  within?: number;
  /** What the two ways are called, the one below zero first. */
  ends?: [string, string];
  /** Its state. Left out: a warning past `within`. */
  state?: State;
}

export interface TiltDialData {
  /** Side to side: the curved scale. Above zero leans right. */
  side: TiltAxis;
  /** Front to back: the straight scale. Above zero is up. */
  length: TiltAxis;
  /** After each figure. Default a degree sign. */
  unit?: string;
  /** What it says when level. Default LEVEL. */
  level?: string;
}

const SWING = 45; // degrees of arc to each end of the curved scale

const stateOf = (a: TiltAxis): State => a.state ?? (a.within !== undefined && Math.abs(a.value) > a.within ? "warning" : "normal");
const rangeOf = (a: TiltAxis) => (a.range && a.range > 0 ? a.range : 10);
const share = (a: TiltAxis) => Math.max(-1, Math.min(1, (Number.isFinite(a.value) ? a.value : 0) / rangeOf(a)));
const short = (v: number) => String(Math.round(v * 10) / 10);

function Reading({ axis, unit, level, r }: { axis: TiltAxis; unit: string; level: string; r: number }) {
  const known = Number.isFinite(axis.value);
  const state = known ? stateOf(axis) : "idle";
  const text = known ? `${Math.abs(axis.value).toFixed(1)}${unit}` : "--";
  const flat = known && axis.within !== undefined && Math.abs(axis.value) <= axis.within;
  const way = !known ? "No reading" : flat ? level : (axis.ends?.[axis.value < 0 ? 0 : 1] ?? "");
  const [ref, fit] = useFit<HTMLSpanElement>(text, 0.4);
  const [word, small] = useFit<HTMLSpanElement>(way, 0.5);
  return (
    <div className={`lw-tilt-reading ${stateClass(state)}`} style={{ width: r * 1.15 }}>
      <span ref={ref} className="lw-tilt-value" style={{ fontSize: `calc(${(r * 0.34).toFixed(1)}px * var(--fit, 1))`, ...fit }}>
        <span className="lw-fit">{text}</span>
      </span>
      <span ref={word} className="lw-tilt-way" style={{ fontSize: `calc(${(r * 0.17).toFixed(1)}px * var(--fit, 1))`, ...small }}>
        <span className="lw-fit">{way || " "}</span>
      </span>
    </div>
  );
}

/** A tilt dial in a frame's body, over the rows `row` spans. */
export function TiltDial({ row, data }: { row: number | string; data: TiltDialData }) {
  const [box, { w, h, vh }] = useRoom<HTMLDivElement>();
  const unit = data.unit ?? "°";
  const { side, length } = data;
  // In dial radii: 1.12 left of the middle and 1.95 right of it; 1.64 above and 1.06 below
  const r = Math.max(0, Math.min(w / 3.07, h / 2.7));
  const cx = (w - 3.07 * r) / 2 + 1.12 * r;
  const cy = (h - 2.7 * r) / 2 + 1.64 * r;
  const thin = 0.2 * vh;
  const font = Math.max(1.4 * vh, Math.min(2.2 * vh, r * 0.14));
  const sx = cx + 1.42 * r; // the straight scale's line
  const sh = 0.8 * r;

  const ticks = Array.from({ length: 21 }, (_, i) => i / 10 - 1);
  const known = (a: TiltAxis) => Number.isFinite(a.value);
  const lean = share(side) * SWING;
  const rise = share(length);
  const wedge = (a: TiltAxis) => Math.min(1, (a.within ?? 0) / rangeOf(a));
  return (
    <div className="lc-b lw-tilt" style={{ gridRow: row }}>
      <div ref={box} className="lw-tilt-room">
        {r > 0 && (
          <>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
              {/* The dial */}
              <circle className="lw-tilt-disc" cx={cx} cy={cy} r={r * 0.97} strokeWidth={0.06 * r} />
              {/* What leans: a bar across the dial, broken for the figures */}
              {known(side) && (
                <g className={stateClass(stateOf(side))} transform={`rotate(${lean.toFixed(2)} ${cx} ${cy})`}>
                  <path className="lw-tilt-bar" strokeWidth={0.06 * r} d={`M${cx - 0.9 * r} ${cy} H${cx - 0.66 * r} M${cx + 0.66 * r} ${cy} H${cx + 0.9 * r}`} />
                  <path className="lw-tilt-point" d={`M${cx} ${cy - 1.2 * r} l${0.1 * r} ${0.15 * r} h${-0.2 * r} Z`} />
                </g>
              )}
              {/* The curved scale */}
              {wedge(side) > 0 && <path className="lw-tilt-level" d={slice(cx, cy, 1.24 * r, 1.29 * r, -wedge(side) * SWING, wedge(side) * SWING)} />}
              {ticks.map((t) => {
                const main = Math.abs(t * 2 - Math.round(t * 2)) < 0.01;
                const [a, b] = [onCircle(cx, cy, 1.24 * r, t * SWING), onCircle(cx, cy, (main ? 1.4 : 1.34) * r, t * SWING)];
                const [x, y] = onCircle(cx, cy, 1.49 * r, t * SWING);
                return (
                  <g key={t}>
                    <path className={`lw-tilt-tick ${main ? "main" : ""}`} strokeWidth={thin} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} />
                    {main && (
                      <text className="lw-tilt-word" x={x} y={y} fontSize={font}>
                        {short(Math.abs(t) * rangeOf(side))}
                      </text>
                    )}
                  </g>
                );
              })}
              {/* The straight scale */}
              <path className="lw-tilt-tick" strokeWidth={thin} d={`M${sx} ${cy - sh} V${cy + sh}`} />
              {wedge(length) > 0 && <rect className="lw-tilt-level" x={sx} y={cy - wedge(length) * sh} width={0.05 * r} height={2 * wedge(length) * sh} />}
              {ticks.map((t) => {
                const main = Math.abs(t * 2 - Math.round(t * 2)) < 0.01;
                const y = cy - t * sh;
                return (
                  <g key={t}>
                    <path className={`lw-tilt-tick ${main ? "main" : ""}`} strokeWidth={thin} d={`M${sx} ${y} h${(main ? 0.2 : 0.13) * r}`} />
                    {main && (
                      <text className="lw-tilt-word side" x={sx + 0.26 * r} y={y} fontSize={font}>
                        {short(Math.abs(t) * rangeOf(length))}
                      </text>
                    )}
                  </g>
                );
              })}
              {known(length) && (
                <g className={stateClass(stateOf(length))}>
                  <path className="lw-tilt-point" d={`M${sx - 0.05 * r} ${cy - rise * sh} l${-0.15 * r} ${-0.1 * r} v${0.2 * r} Z`} />
                </g>
              )}
            </svg>
            <div className="lw-tilt-middle" style={{ left: cx, top: cy, gap: 0.12 * r }}>
              <Reading axis={side} unit={unit} level={data.level ?? "Level"} r={r} />
              <Reading axis={length} unit={unit} level={data.level ?? "Level"} r={r} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
