/**
 * Contour plot: one value over a piece of ground. Lines run through the
 * places where the value is the same, tints between them say what the
 * value means there, and the piece stands in a frame whose teeth are a
 * ruler. The values are a grid, or readings taken here and there, which
 * the plot spreads over the ground between them. A survey still under way
 * is drawn as far as it has come. It knows no subject: heat, smoke,
 * height, the strength of a about.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/contour-plot.md. Data: guide/widgets/contour-plot.schema.json.
 */

import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import { AWAY, refTo, Field, inView, linesOf, pathOf, useField, type FieldLines, type Ground, type Place, type View } from "./ground";
import { useRemeasure } from "./remeasure";
import { MapNames, type MapName } from "./names";
import "./ContourPlot.css";

export interface ContourLevel {
  /** The value the line runs through. */
  at: number;
  /** What the line is called. Left out, its value and the unit. */
  label?: string;
  /** What the value means from this line up. Left out, a plain tint. */
  state?: State;
}

export interface ContourPlotData {
  /** What the positions mean (ground.tsx). */
  view?: View;
  /** The piece of the view the values lie over: two opposite corners.
   *  Left out, the whole view. */
  piece?: { from: Place; to: Place };
  /** The values as a grid: rows from the top, each from the left, evenly
   *  spread with the outer ones on the piece's edges. null: not known. */
  values?: Array<Array<number | null>>;
  /** Or readings taken here and there. */
  readings?: Array<{ at: Place; value: number; name?: string }>;
  /** The lines, 1 to 8, low to high. */
  levels: ContourLevel[];
  unit?: string;
  marks?: Array<{ id: string; name: string; at: Place; state?: State; rank?: "major" | "minor"; lines?: string[] }>;
  lines?: FieldLines;
  /** How far a survey has come, 0 to 1 from the left. Left out, all of it. */
  swept?: number;
  /** What one tooth of the frame is, in the view's own unit, and its
   *  name: { at: 50, label: "50 m" }. Left out, a plain frame. */
  ruler?: { at: number; label: string };
  /** The state of the piece as a whole: its frame. */
  state?: State;
  /** What was read, beside the plot. */
  readout?: { title: string; rows: Array<{ label: string; value: string; state?: State }> };
  ground?: Ground;
  empty?: string;
}

type Grid = Array<Array<number | null>>;

/** A curve through b and c, `t` of the way, with the values either side. */
const curve = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);

/** A finer grid through a coarse one, `times` steps between two values. */
function finer(grid: Grid, times: number): Grid {
  const row = (v: Array<number | null>) => {
    const out: Array<number | null> = [];
    for (let i = 0; i < v.length - 1; i++) {
      const [b, c] = [v[i], v[i + 1]];
      for (let k = 0; k < times; k++) out.push(b === null || c === null ? (k === 0 ? b : null) : curve(v[i - 1] ?? b, b, c, v[i + 2] ?? c, k / times));
    }
    out.push(v[v.length - 1]);
    return out;
  };
  const turned = (g: Grid): Grid => g[0].map((_, i) => g.map((r) => r[i]));
  return turned(turned(grid.map(row)).map(row));
}

/** Readings spread over a grid: every place takes after the readings
 *  nearest it, the nearer the more. */
function spread(readings: Array<{ x: number; y: number; value: number }>, nx: number, ny: number, wide: number, high: number): Grid {
  return Array.from({ length: ny }, (_, j) =>
    Array.from({ length: nx }, (_, i) => {
      let [sum, weight] = [0, 0];
      for (const r of readings) {
        const near = 1 / (((r.x * wide - (i * wide) / (nx - 1)) ** 2 + (r.y * high - (j * high) / (ny - 1)) ** 2 + (wide / 400) ** 2) ** 1.4);
        sum += near * r.value;
        weight += near;
      }
      return weight > 0 ? sum / weight : null;
    }),
  );
}

/** An outline, and for each of its points whether the piece to the next
 *  one only follows the edge of what is known. */
interface Outline {
  ring: Place[];
  edge: boolean[];
}

/** The closed outlines of where a grid is at or above a level, in the
 *  grid's own steps. */
function outlines(grid: Grid, level: number): Outline[] {
  const [ny, nx] = [grid.length, grid[0].length];
  const value = (i: number, j: number) => (i < 0 || j < 0 || i >= nx || j >= ny ? null : grid[j][i]);
  const next = new Map<string, { to: string; edge: boolean }>();
  const points = new Map<string, Place>();
  for (let j = -1; j < ny; j++)
    for (let i = -1; i < nx; i++) {
      const corners: Place[] = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      const v = corners.map(([x, y]) => value(x, y));
      const inside = v.map((n) => n !== null && n >= level);
      if (inside.every((x) => x === inside[0])) continue;
      const keys = [`h${i},${j}`, `v${i + 1},${j}`, `h${i},${j + 1}`, `v${i},${j}`];
      const enters: string[] = [];
      const exits: string[] = [];
      for (let k = 0; k < 4; k++) {
        const m = (k + 1) % 4;
        if (inside[k] === inside[m]) continue;
        const [a, b] = inside[k] ? [k, m] : [m, k];
        const [from, to] = [v[a] as number, v[b]];
        const t = to === null ? 0 : (from - level) / (from - to || 1);
        points.set(keys[k], [corners[a][0] + (corners[b][0] - corners[a][0]) * t, corners[a][1] + (corners[b][1] - corners[a][1]) * t]);
        (inside[k] ? exits : enters).push(keys[k]);
      }
      // Two pieces that touch at this square's corners: joined through its
      // middle if the middle is inside
      const known = v.filter((n): n is number => n !== null);
      const joined = enters.length === 2 && known.reduce((a, b) => a + b, 0) / known.length >= level;
      const first = inside[0] ? 1 : 0; // the exit that follows the first way in
      enters.forEach((key, k) => next.set(key, { to: exits[enters.length === 1 ? 0 : (k + first + (joined ? 1 : 0)) % 2], edge: known.length < 4 }));
    }
  const rings: Outline[] = [];
  while (next.size > 0) {
    const ring: Place[] = [];
    const edge: boolean[] = [];
    let key = next.keys().next().value as string;
    for (let step = next.get(key); step; step = next.get(key)) {
      ring.push(points.get(key)!);
      edge.push(step.edge);
      next.delete(key);
      key = step.to;
    }
    if (ring.length > 2) rings.push({ ring, edge });
  }
  return rings;
}

/** An outline without the parts that only follow the edge of what is
 *  known: there the value is not the level's, we only know no more. */
function freeRuns({ ring, edge }: Outline): Place[][] {
  const closed = [...ring, ring[0]];
  const runs: Place[][] = [];
  let run: Place[] = [];
  for (let i = 1; i < closed.length; i++) {
    if (edge[i - 1]) {
      if (run.length > 1) runs.push(run);
      run = [];
    } else {
      if (run.length === 0) run.push(closed[i - 1]);
      run.push(closed[i]);
    }
  }
  if (run.length > 1) runs.push(run);
  // The outline began in the middle of a run: its two halves are one line
  if (runs.length > 1 && runs[0][0] === closed[0] && runs[runs.length - 1].slice(-1)[0] === closed[0]) runs[0] = [...runs.pop()!, ...runs[0].slice(1)];
  return runs;
}

function Row({ label, value, state, off }: { label: string; value: string; state?: State; off?: boolean }) {
  // Beside its label, or under it (the line wraps): each has the readout's whole width at the most,
  // and one too long for that at a size that can be read stands on two lines of its own, or on three
  const high = () => 4 * (window.innerHeight / 100);
  const name = useWords<HTMLSpanElement>(label, { high });
  const ref = useWords<HTMLElement>(value, { high });
  return (
    <li className={state ? `stated ${stateClass(state)}` : ""} data-off={off ? "" : undefined}>
      <span ref={name}>
        <span className="lw-fit">{label}</span>
      </span>
      <b ref={ref}>
        <span className="lw-fit">{value}</span>
      </b>
    </li>
  );
}

/** What was read. In a low room it shows as many rows as there is height
 *  for, the first ones first, and says how many are missing. */
function Readout({ title, rows }: { title: string; rows: Array<{ label: string; value: string; state?: State }> }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(rows.length);
  const fit = () => {
    const [box, list] = [ref.current, ref.current?.querySelector("ul")];
    if (!box || !list) return;
    const style = getComputedStyle(box);
    const room = (box.parentElement?.clientHeight ?? 0) - parseFloat(style.marginBottom) - (list.offsetTop + parseFloat(style.paddingBottom));
    const items = [...list.children] as HTMLElement[];
    for (const el of items) el.removeAttribute("data-off");
    const foot = (n: number) => (n > 0 ? items[n - 1].offsetTop + items[n - 1].offsetHeight - items[0].offsetTop : 0);
    let n = rows.length;
    // The line that says what is missing needs its own height
    if (foot(n) > room) for (const more = 2.6 * (window.innerHeight / 100); n > 0 && foot(n) + more > room; ) n--;
    items.forEach((el, i) => el.toggleAttribute("data-off", i >= n));
    setShown(n);
  };
  useLayoutEffect(fit);
  useRemeasure(fit);
  return (
    <div ref={ref} className="lw-contour-readout">
      <h4>{title}</h4>
      <ul>
        {rows.map((r, i) => (
          <Row key={i} {...r} off={i >= shown} />
        ))}
      </ul>
      {shown < rows.length && <p>{rows.length - shown} more</p>}
    </div>
  );
}

/** The plot, as a grid item of a frame's body. */
export function ContourPlot({ row, data, under }: { row: string; data: ContourPlotData; under?: ReactNode }) {
  const field = useField(data, under, true);
  const { w, h, vh, at, on } = field;
  const id = useId();

  // The piece the values lie over, in the field's pixels
  const view = data.view;
  const [from, to]: [Place, Place] = data.piece
    ? [data.piece.from, data.piece.to]
    : !view
      ? [[0, 0], [1, 1]]
      : "north" in view
        ? [[view.north, view.west], [view.south, view.east]]
        : [[view.x[0], view.y[0]], [view.x[1], view.y[1]]];
  const [a, b] = [at(from), at(to)];
  const [x0, y0, x1, y1] = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  const [wide, high] = [Math.max(1, x1 - x0), Math.max(1, y1 - y0)];

  const levels = [...(data.levels ?? [])].filter((l) => Number.isFinite(l.at)).sort((p, q) => p.at - q.at).slice(0, 8);
  const readings = (data.readings ?? [])
    .filter((r) => Number.isFinite(r.value))
    .slice(0, 60)
    .map((r) => ({ r, x: at(r.at)[0], y: at(r.at)[1] }));
  const shape = Math.round((wide / high) * 20) / 20;
  const rows = data.values?.slice(0, 40).map((r) => r.slice(0, 40)) ?? [];
  const across = Math.min(...rows.map((r) => r.length), 40);
  // Drawn once for the values, whatever the size of the field
  const drawnLevels = useMemo(() => {
    let grid: Grid = [];
    if (rows.length > 1 && across > 1) {
      const coarse = rows.map((r) => r.slice(0, across).map((n) => (typeof n === "number" && Number.isFinite(n) ? n : null)));
      grid = finer(coarse, Math.max(1, Math.min(8, Math.floor(96 / Math.max(rows.length, across)))));
    } else if (readings.length > 1) {
      const nx = 72;
      const ny = Math.max(12, Math.min(72, Math.round(nx / shape)));
      grid = spread(readings.map(({ r, x, y }) => ({ x: (x - x0) / wide, y: (y - y0) / high, value: r.value })), nx, ny, shape, 1);
    }
    if (grid.length < 2) return [];
    const [nx, ny] = [grid[0].length, grid.length];
    return levels.map((level) => ({ level, nx, ny, rings: outlines(grid, level.at).map((o) => ({ ring: o.ring, runs: freeRuns(o) })) }));
    // The readings' own places are shares of the piece, so its size does not matter
    // Listed by content, not by identity: a feed hands over new data each
    // time. Everything read above follows from these values and the shape
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify([data.values, data.readings, data.levels, data.view, data.piece]), shape]);
  const put = (nx: number, ny: number) => ([x, y]: Place): Place => [x0 + (x / (nx - 1)) * wide, y0 + (y / (ny - 1)) * high];

  const swept = data.swept === undefined || !Number.isFinite(data.swept) ? 1 : Math.min(1, Math.max(0, data.swept));
  const front = x0 + wide * swept;
  const unit = data.unit ? ` ${data.unit}` : "";

  // Each line says its value once, on its longest run, where the run is
  // level and nothing else stands
  const said: Array<{ text: string; x: number; y: number; state?: State }> = [];
  const marks = (data.marks ?? []).slice(0, 12).flatMap((mark) => (on(mark.at) ? [{ mark, x: at(mark.at)[0], y: at(mark.at)[1] }] : []));
  for (const { level, nx, ny, rings } of drawnLevels) {
    const p = put(nx, ny);
    const runs = rings.flatMap((r) => r.runs).map((run) => run.map(p)).sort((q, r) => r.length - q.length).slice(0, 2);
    let best: { x: number; y: number; worth: number } | null = null;
    for (const run of runs)
      for (let k = 2; k < run.length - 2; k += Math.max(1, Math.floor(run.length / 40))) {
        const [x, y] = run[k];
        if (x > front - 4 * vh || x < x0 + 4 * vh || x > x1 - 4 * vh || y < y0 + 3 * vh || y > y1 - 3 * vh) continue;
        const steep = Math.abs(run[k + 2][1] - run[k - 2][1]) / (Math.abs(run[k + 2][0] - run[k - 2][0]) + 0.01);
        const clear = Math.min(...said.map((s) => Math.hypot((s.x - x) / 2, s.y - y)), ...marks.map((m) => Math.hypot((m.x + 3 * vh - x) / 2.4, m.y - y)), ...readings.map((r) => Math.hypot((r.x + 1.5 * vh - x) / 1.6, r.y - y)), 20 * vh);
        const worth = Math.min(clear, 5 * vh) - Math.min(steep, 3) * 1.2 * vh;
        if (clear > 2.2 * vh && (!best || worth > best.worth)) best = { x, y, worth };
      }
    if (best) said.push({ text: level.label ?? `${level.at}${unit}`, x: best.x, y: best.y, state: level.state });
  }

  const { levels: levelLines, uprights } = linesOf(field, data.lines);
  // A tooth of the frame every `ruler.at` of the view; without one, none
  const tooth = data.ruler && view ? field.length(data.ruler.at) : 0;
  const teeth = tooth >= 1.2 * vh ? Array.from({ length: Math.floor(wide / tooth) }, (_, i) => x0 + (i + 1) * tooth).filter((x) => x < x1 - 1.2 * vh) : [];
  const upTeeth = tooth >= 1.2 * vh ? Array.from({ length: Math.floor(high / tooth) }, (_, i) => y1 - (i + 1) * tooth).filter((y) => y > y0 + 1.2 * vh) : [];

  const names: MapName[] = [
    ...marks.map(({ mark, x, y }) => ({ id: mark.id, name: mark.name, lines: mark.lines, x, y, clear: 1.5 * vh, rank: mark.rank, state: mark.state, keep: mark.rank === "major" })),
    ...readings.flatMap(({ r, x, y }, i) => (readings.length <= 24 && on(r.at) ? [{ id: `r${i}`, name: r.name ?? String(r.value), lines: r.name ? [`${r.value}${unit}`] : undefined, x, y, clear: 0.9 * vh }] : [])),
  ];
  const nothing = drawnLevels.length === 0;
  // A piece of ground that does not lie on the view
  const away = !inView(field, [[x0, y0], [x1, y1]]);
  const readout = data.readout;
  const beyond = Boolean(data.piece) || field.grounded;

  return (
    <div className={`lc-b lc-panel lw-contour ${readout ? "with-readout" : ""}`} style={{ gridRow: row }}>
      <div className="lw-room" role="img" aria-label={`Contours at ${levels.map((l) => l.label ?? `${l.at}${unit}`).join(", ")}`}>
        <Field field={field}>
          <svg className="lw-draw" viewBox={`0 0 ${w} ${h}`}>
            <clipPath id={`${id}-swept`}>
              <rect x={x0} y={y0} width={Math.max(0, front - x0)} height={high} />
            </clipPath>
            {/* The ground round the piece stands back */}
            {beyond && data.piece && <path className="lw-contour-round" fillRule="evenodd" d={`M0 0H${w}V${h}H0ZM${x0} ${y0}H${x1}V${y1}H${x0}Z`} />}
            <g clipPath={refTo(`${id}-swept`)}>
              {drawnLevels.map(({ level, nx, ny, rings }, i) => (
                <path key={i} className={`lw-contour-tint ${level.state ? `stated ${stateClass(level.state)}` : ""}`} fillRule="evenodd" d={rings.map(({ ring }) => `${pathOf(ring.map(put(nx, ny)))}Z`).join("")} />
              ))}
              <path className="lw-contour-lines" d={[...levelLines.map(({ y }) => `M${x0} ${y.toFixed(1)}H${x1}`), ...uprights.map(({ x }) => `M${x.toFixed(1)} ${y0}V${y1}`)].join("")} />
              {drawnLevels.map(({ level, nx, ny, rings }, i) => (
                <path key={i} className={`lw-contour-line ${level.state ? `stated ${stateClass(level.state)}` : ""}`} d={pathOf(...rings.flatMap(({ runs }) => runs.map((run) => run.map(put(nx, ny)))))} />
              ))}
            </g>
            {swept < 1 && <rect className="lw-contour-front" x={Math.max(x0, front - wide * 0.1)} y={y0} width={Math.min(wide * 0.1, front - x0)} height={high} />}
            <g className={`lw-contour-frame ${data.state ? `stated ${stateClass(data.state)}` : ""}`}>
              <rect className="outer" x={x0 - 0.7 * vh} y={y0 - 0.7 * vh} width={wide + 1.4 * vh} height={high + 1.4 * vh} />
              <path
                d={[
                  `M${x0} ${y0}H${x1}V${y1}H${x0}Z`,
                  `M${x0 + 0.6 * vh} ${y0 + 0.6 * vh}V${y1 - 0.6 * vh}H${x1 - 0.6 * vh}V${y0 + 0.6 * vh}Z`,
                  ...teeth.flatMap((x) => [`M${(x - 0.35 * vh).toFixed(1)} ${y0 + 0.5 * vh}h${0.7 * vh}v${1.1 * vh}h${-0.7 * vh}Z`, `M${(x - 0.35 * vh).toFixed(1)} ${y1 - 0.5 * vh}v${-1.1 * vh}h${0.7 * vh}v${1.1 * vh}Z`]),
                  ...upTeeth.flatMap((y) => [`M${x0 + 0.5 * vh} ${(y - 0.35 * vh).toFixed(1)}h${1.1 * vh}v${0.7 * vh}h${-1.1 * vh}Z`, `M${x1 - 0.5 * vh} ${(y - 0.35 * vh).toFixed(1)}v${0.7 * vh}h${-1.1 * vh}v${-0.7 * vh}Z`]),
                ].join("")}
              />
            </g>
            {readings.map(({ r, x, y }, i) => (on(r.at) ? <circle key={i} className="lw-contour-reading" cx={x} cy={y} r={0.42 * vh} /> : null))}
            {marks.map(({ mark, x, y }) => (
              <rect key={mark.id} className={`lw-contour-mark ${mark.state ? `stated ${stateClass(mark.state)}` : mark.rank === "major" ? "major" : ""}`} x={x - 0.55 * vh} y={y - 0.55 * vh} width={1.1 * vh} height={1.1 * vh} />
            ))}
          </svg>
          {(away ? [] : said).map((s, i) => (
            <span key={i} className={`lw-contour-value ${s.state ? `stated ${stateClass(s.state)}` : ""}`} data-label="1" style={{ left: s.x, top: s.y }}>
              {s.text}
            </span>
          ))}
          {levelLines.map(({ line, y }, i) =>
            line.label && !away ? (
              <span key={i} className="lw-contour-level" data-label="2" style={{ left: x0 + 2.2 * vh, top: y }}>
                {line.label}
              </span>
            ) : null,
          )}
          <MapNames names={away ? [] : names} lost={away || readings.length <= 24 ? [] : readings.flatMap(({ r }) => (r.name && on(r.at) ? [undefined] : []))} w={w} h={h} />
          {data.ruler && teeth.length > 0 && !away && (
            <span className="lw-contour-ruler" data-label="2" style={{ left: x1 - 1.6 * vh, top: y1 - 2 * vh }}>
              {data.ruler.label} a tooth
            </span>
          )}
          {(nothing || away) && <span className="lw-nothing" data-label="fixed">{away ? AWAY : (data.empty ?? "No readings")}</span>}
        </Field>
      </div>
      {readout && (
        <Readout title={readout.title} rows={readout.rows.slice(0, 7)} />
      )}
    </div>
  );
}
