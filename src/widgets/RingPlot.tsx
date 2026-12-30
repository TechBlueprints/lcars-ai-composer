/**
 * Ring plot: readings of something that comes round again, set round a
 * circle: the hours of a day, the points of the compass, the months. Each
 * is a stack of small cells standing out from a ring; a second set can
 * stand inward. Names in thin boxes hang on spokes at the places they
 * speak of.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/ring-plot.md. Data: guide/widgets/ring-plot.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useBlockColours } from "./blockColour";
import { useWords } from "./fit";
import { onCircle, slice, useRoom } from "./room";
import "./RingPlot.css";

export interface RingPlotMark {
  id: string;
  /** Where round the circle, 0 to 1 from the top, clockwise. */
  at: number;
  label: string;
  state?: State;
}

export interface RingPlotData {
  /** One reading a place, evenly spaced, the first at the top, clockwise;
   *  0 to 1 of the most, or null where there is none. 8 to 96. */
  values: (number | null)[];
  /** A second set, drawn inward: as many as `values`. */
  inner?: (number | null)[];
  /** Cells past this much of the most take a state's colour. */
  limit?: { over: number; state: State };
  /** Words round the edge, evenly spaced from the top: N E S W, or hours. 2 to 12. */
  scale?: string[];
  marks?: RingPlotMark[];
  /** A pointer on the ring: now, or where the wind is from. 0 to 1. */
  pointer?: number;
  centre?: { value: string; label?: string; state?: State };
  empty?: string;
}

const OUT = 8; // cells in the longest stack
const IN = 4;
const RING = 0.6; // the ring the stacks stand on, of the radius
const CORE = 0.34; // where the inward stacks end

const clamp = (v: number) => Math.max(0, Math.min(1, v));

function Name({ mark, style, side }: { mark: RingPlotMark; style: CSSProperties; side: "left" | "right" }) {
  const ref = useWords<HTMLSpanElement>(mark.label, { min: 0.7, high: (el) => el.clientHeight * 0.88 });
  return (
    <span ref={ref} className={`lw-rp-name ${side} ${mark.state ? stateClass(mark.state) : ""}`} style={style}>
      <span className="lw-fit">{mark.label}</span>
    </span>
  );
}

/** A ring plot in a frame's body, over the rows `row` spans. */
export function RingPlot({ row, data }: { row: number | string; data: RingPlotData }) {
  const [box, { w, h, vh }] = useRoom<HTMLDivElement>();
  const [ref, probes] = useBlockColours<HTMLDivElement>({ cell: "lc-blk value shade-2 t-normal", second: "lc-blk series t-normal" });
  const figure = useWords<HTMLSpanElement>(data.centre?.value ?? "", { lines: false });
  const values = data.values.slice(0, 96);
  const n = values.length;
  const marks = (data.marks ?? []).filter((m) => Number.isFinite(m.at)).slice(0, 12);
  const scale = (data.scale ?? []).slice(0, 12);

  // The names' columns give way first, then the circle
  const PITCH = 3.5 * vh;
  const longest = Math.max(0, ...marks.map((m) => m.label.length));
  const names = marks.length ? Math.min(w * 0.24, (longest * 0.95 + 2) * vh) : 0;
  const rim = scale.length ? 3 * vh : 0.4 * vh;
  // A word of the scale at the side is as wide as it is long: half of it stands past its place
  const side = scale.length ? Math.max(rim, (1.6 + (Math.max(...scale.map((word) => word.length)) * 0.54 * 1.9) / 2 + 0.3) * vh) : rim;
  const lead = marks.length ? 3.2 * vh : 0;
  const R = Math.max(0, Math.min(h / 2 - rim - 0.3 * lead, w / 2 - Math.max(side, rim + lead + names)));
  const [cx, cy] = [w / 2, h / 2];

  // The space inside the inmost ring, and the pointer that stands at its edge
  const core = Math.max(0, R * CORE - 1 * vh);
  const tip = Math.min(2 * vh, core * 0.28);
  // The figure, and under it its label: on more lines where one would be too small to read, as many as the circle holds
  const figureHigh = Math.min(4.2 * vh, core * 0.55);
  const named = useWords<HTMLSpanElement>(data.centre?.label ?? "", { high: () => Math.max(1.8 * vh, 1.7 * (core - (data.pointer === undefined ? 0 : tip)) - 1.15 * figureHigh - 0.5 * vh) });

  const paths = { cell: "", over: "", second: "" };
  if (R > 0 && n > 0) {
    const each = 360 / n;
    const gap = Math.min(0.35 * vh, (2 * Math.PI * R * CORE) / n / 4);
    const out = ((1 - RING) * R) / OUT;
    const inn = ((RING - CORE) * R) / IN;
    values.forEach((v, i) => {
      const [a0, a1] = [(i - 0.5) * each, (i + 0.5) * each];
      if (v !== null && Number.isFinite(v) && v > 0) {
        const cells = Math.max(1, Math.round(clamp(v) * OUT));
        for (let c = 0; c < cells; c++) {
          const d = slice(cx, cy, RING * R + c * out + gap / 2, RING * R + (c + 1) * out - gap / 2, a0, a1, gap);
          if (data.limit && c / OUT >= data.limit.over - 1e-6) paths.over += d;
          else paths.cell += d;
        }
      }
      const s = data.inner?.[i];
      if (s !== null && s !== undefined && Number.isFinite(s) && s > 0) {
        const cells = Math.max(1, Math.round(clamp(s) * IN));
        for (let c = 0; c < cells; c++) paths.second += slice(cx, cy, RING * R - (c + 1) * inn + gap / 2, RING * R - c * inn - gap / 2, a0, a1, gap);
      }
    });
  }

  // Each side's names stand in the order of their places, a row apart, as near their spoke's height as they can
  const shelf = (side: "left" | "right") => {
    const some = marks
      .map((mark) => ({ mark, deg: (((mark.at % 1) + 1) % 1) * 360 }))
      .filter((m) => (m.deg < 180 ? "right" : "left") === side)
      .map((m) => ({ ...m, y: cy - (R + rim + lead) * Math.cos((m.deg * Math.PI) / 180) }))
      .sort((a, b) => a.y - b.y)
      .slice(0, Math.max(0, Math.floor(h / PITCH)));
    // Names too near each other share their mean place, so each moves as little as it can
    const wanted = some.map((m) => m.y);
    const runs: { sum: number; n: number }[] = [];
    some.forEach((m, i) => {
      let run = { sum: m.y - i * PITCH, n: 1 };
      while (runs.length && runs[runs.length - 1].sum / runs[runs.length - 1].n > run.sum / run.n) {
        const before = runs.pop()!;
        run = { sum: before.sum + run.sum, n: before.n + run.n };
      }
      runs.push(run);
    });
    let k = 0;
    for (const run of runs) for (let i = 0; i < run.n; i++, k++) some[k].y = Math.max(PITCH / 2, Math.min(h - PITCH / 2 - (some.length - 1) * PITCH, run.sum / run.n)) + k * PITCH;
    // Moved far, they stand in one column clear of the circle, so that no line cuts another
    const column = some.some((m, i) => Math.abs(m.y - wanted[i]) > PITCH);
    return some.map((m) => {
      // The box stands clear of the circle at its own height
      const dy = column ? 0 : Math.max(0, Math.abs(m.y - cy) - PITCH / 2);
      const reach = Math.sqrt(Math.max(0, (R + rim + lead * (column ? 0.9 : 0.6)) ** 2 - dy ** 2)) + 0.6 * vh;
      const x = side === "right" ? cx + reach : cx - reach;
      return { ...m, x };
    });
  };
  // The words round the edge stay clear of each other on a small circle
  const spots = scale.map((word, i) => ({ long: word.length * 0.54, at: onCircle(cx, cy, R + 1.6 * vh, (i / scale.length) * 360) }));
  const letters = spots.reduce((size, a, i) => {
    const b = spots[(i + 1) % spots.length];
    return Math.min(size, Math.max(Math.abs(a.at[0] - b.at[0]) / ((a.long + b.long) / 2 + 0.3), Math.abs(a.at[1] - b.at[1]) / 1.05));
  }, 1.9 * vh);
  const hung = R > 0 ? { left: shelf("left"), right: shelf("right") } : { left: [], right: [] };
  const widest = (side: "left" | "right", x: number) => Math.min((longest * 1.05 + 2) * vh, side === "right" ? w - x : x);
  const centre = stateClass(data.centre?.state ?? "normal");
  return (
    <div ref={ref} className="lc-b lw-rp" style={{ gridRow: row }}>
      {probes}
      <div ref={box} className="lw-rp-room">
        {R > 0 && n > 0 && (
          <>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
              <circle className="lw-rp-line" cx={cx} cy={cy} r={R * RING} />
              <circle className="lw-rp-line" cx={cx} cy={cy} r={R * CORE - 0.6 * vh} />
              {[0, 90, 180, 270].map((deg) => {
                const [a, b] = [onCircle(cx, cy, R * CORE - 0.6 * vh, deg), onCircle(cx, cy, R, deg)];
                return <path key={deg} className="lw-rp-line" d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`} />;
              })}
              <path className="lw-rp-second" d={paths.second} />
              <path className="lw-rp-cell" d={paths.cell} />
              {paths.over && <path className={`lw-rp-over ${stateClass(data.limit!.state)}`} d={paths.over} />}
              {scale.map((word, i) => {
                const [x, y] = onCircle(cx, cy, R + 1.6 * vh, (i / scale.length) * 360);
                return (
                  <text key={i} className="lw-rp-word" x={x} y={y} fontSize={letters}>
                    {word}
                  </text>
                );
              })}
              {(["left", "right"] as const).flatMap((side) =>
                hung[side].map((m) => {
                  // From the end of the stack at its place, out past the circle, then to its box
                  const at = values[Math.round((m.deg / 360) * n) % n] ?? 0;
                  const end = at > 0 ? RING + (Math.max(1, Math.round(clamp(at) * OUT)) * (1 - RING)) / OUT : RING;
                  const [a, b] = [onCircle(cx, cy, R * end + 0.4 * vh, m.deg), onCircle(cx, cy, R + rim + 0.3 * lead, m.deg)];
                  return <path key={m.mark.id} className={`lw-rp-spoke ${m.mark.state ? stateClass(m.mark.state) : ""}`} d={`M${a[0]} ${a[1]} L${b[0]} ${b[1]} L${m.x} ${m.y}`} />;
                }),
              )}
              {data.pointer !== undefined && Number.isFinite(data.pointer) && (
                <path
                  className="lw-rp-pointer"
                  d={`M${cx} ${cy - core} l${tip * 0.62} ${tip} h${-tip * 1.24} Z`}
                  transform={`rotate(${(data.pointer * 360).toFixed(1)} ${cx} ${cy})`}
                />
              )}
            </svg>
            {(["left", "right"] as const).flatMap((side) =>
              hung[side].map((m) => {
                const wide = widest(side, m.x);
                return <Name key={m.mark.id} mark={m.mark} side={side} style={{ top: m.y, left: side === "right" ? m.x : m.x - wide, width: wide }} />;
              }),
            )}
            {data.centre && (
              <div className={`lw-rp-centre ${centre}`} style={{ width: Math.max(0, core - (data.pointer === undefined ? 0 : tip)) * 1.6 }}>
                <span ref={figure} className="lw-rp-value" style={{ fontSize: `calc(${figureHigh.toFixed(1)}px * var(--fit, 1))` }}>
                  <span className="lw-fit">{data.centre.value}</span>
                </span>
                {data.centre.label && core > (data.pointer === undefined ? 4 : 5.5) * vh && (
                  <span ref={named} className="lw-rp-label" title={data.centre.label}>
                    <span className="lw-fit">{data.centre.label}</span>
                  </span>
                )}
              </div>
            )}
          </>
        )}
        {n === 0 && <span className="lw-rp-none">{data.empty ?? "No readings"}</span>}
      </div>
    </div>
  );
}
