/**
 * Track plot: where things are heading. A field with lines at the values
 * it is read by, tracks that bend across it, a marker on each track
 * pointing the way it goes, fixed marks and patches of ground with their
 * names, and a cross of two hairlines on the point being read, with its
 * two values in boxes at the ends. A track can be drawn faint: where the
 * thing was going before, beside where it goes now. It knows no subject.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/track-plot.md. Data: guide/widgets/track-plot.schema.json.
 */

import type { CSSProperties, ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { linesWide, useFace } from "./face";
import { READ, useFit, useWords } from "./fit";
import { AWAY, Field, inView, atPoint, drawn, linesOf, roomIn, smoothLine, smoothRing, useField, type FieldLines, type Ground, type Place, type View } from "./ground";
import { MapNames, grave, type MapName, type Taken } from "./names";
import "./TrackPlot.css";

export interface PlotTrack {
  id: string;
  /** The points it passes, in order. Two make a straight line, more a curve. */
  points: Place[];
  state?: State;
  /** Drawn thin and broken: where it would have gone, or went before. */
  faint?: boolean;
  /** The thing on the track: which of the points it has reached, counted
   *  from 0 (1.5 is halfway from the second to the third), and what it is
   *  called. The track is thick ahead of it and thin behind. */
  marker?: { at: number; name?: string; lines?: string[]; own?: boolean };
}

export interface PlotMark {
  id: string;
  name: string;
  at: Place;
  lines?: string[];
  rank?: "major" | "minor";
  state?: State;
  /** No longer there: two arcs round the empty place. */
  gone?: boolean;
  /** The `id` of a picture panel on the same screen that shows it. On a
   *  screen that is touched it then has a ring to touch, and a touch lights
   *  that picture for a moment (link.ts). */
  picture?: string;
}

export interface PlotPatch {
  id: string;
  /** Its outline, 3 to 16 points in order. */
  points: Place[];
  name?: string;
  state?: State;
  /** Which of three neutral tints, so neighbours differ. */
  shade?: number;
  /** Corners as they are, not rounded into one another. */
  straight?: boolean;
  /** Ticks along its edge, as on a ruler: a boundary that is being watched. */
  ruled?: boolean;
}

export interface TrackPlotData {
  /** What the positions mean (ground.tsx). Left out: 0 to 1 from the left and the top. */
  view?: View;
  /** Level lines, each at a value of the view's height, and upright ones. */
  lines?: FieldLines;
  patches?: PlotPatch[];
  tracks?: PlotTrack[];
  marks?: PlotMark[];
  /** The point being read. `down` is its value along the width, boxed at
   *  the top and the foot; `across` the other, boxed at the two sides. */
  cross?: { at: Place; across?: string; down?: string; state?: State };
  ground?: Ground;
  /** What a plot with nothing on it says. */
  empty?: string;
}

/** Of a set of labels each `need` long, only every nth when they stand closer than that. */
const everyNth = (gap: number, need: number) => Math.max(1, Math.ceil(need / Math.max(gap, 1)));

/** How high a pill with two lines in it is, in hundredths of the screen's height. */
const PILL_TWO = 4;
/** With more labels than this, two lines in a pill cost more labels than a wider pill costs the field. */
const MANY_LEVELS = 8;

function Pill({ name, top }: { name: string; top: number }) {
  // One line, or two in a higher pill
  const ref = useWords<HTMLSpanElement>(name, { min: 0.75, high: () => (PILL_TWO * window.innerHeight) / 100 });
  return (
    <span ref={ref} className="lw-track-level" data-label="1" style={{ top }}>
      <span className="lw-fit">{name}</span>
    </span>
  );
}

function PatchName({ name, box, state }: { name: string; box: { x: number; y: number; w: number }; state?: State }) {
  const [ref, fit] = useFit<HTMLSpanElement>(name, 0.5);
  return (
    <span ref={ref} className={`lw-track-patch-name ${state ? `stated ${stateClass(state)}` : ""}`} data-label="" style={{ left: box.x - box.w * 0.44, top: box.y, width: box.w * 0.88, ...fit }}>
      <span className="lw-fit">
        {name}
        {/* How many more in trouble it stands for: written by names.tsx */}
        <i className="lw-more" />
      </span>
    </span>
  );
}

/** The plot, as a grid item of a frame's body. */
export function TrackPlot({ row, data, under }: { row: string; data: TrackPlotData; under?: ReactNode }) {
  const field = useField(data, under);
  const { w, h, vh, at } = field;
  const face = useFace(field.ref);
  const { levels, uprights, levelGap, uprightGap } = linesOf(field, data.lines);
  // Every size in the plot's own drawing is a share of this gap, as measured
  const gap = Math.min(Math.min(levelGap, uprightGap), 14 * vh);
  const cut = 0.11 * gap;
  const pieces = (from: number, to: number, breaks: number[]) => {
    const out: Array<[number, number]> = [];
    let start = from;
    for (const b of breaks) {
      if (b - cut > start) out.push([start, b - cut]);
      start = Math.max(start, b + cut);
    }
    if (to > start) out.push([start, to]);
    return out;
  };
  const top = levels.length ? Math.max(0, levels[0].y - 0.32 * gap) : 0;
  const foot = levels.length ? Math.min(h, levels[levels.length - 1].y + 0.32 * gap) : h;
  const longest = Math.max(0, ...uprights.map(({ line }) => [...(line.label ?? "")].length));
  const uprightEvery = everyNth(uprightGap, (longest * 0.72 + 1.4) * vh);
  const sided = levels.some(({ line }) => line.label);
  // The pills at the side are as wide as the longest value at a size that can be read
  const longPill = Math.min(11.6, Math.max(7.6, Math.max(0, ...levels.map(({ line }) => [...(line.label ?? "")].length)) * 0.8 + 2));
  // (1.8 is a pill's padding.) A value too long for that at the least size that can be read stands on two lines, and
  // only for one too long for two is the pill wider
  const wideOn = (n: number) => Math.max(0, ...levels.map(({ line }) => (line.label ? linesWide(line.label, n, (run) => face(run, 0.055)) * READ + 1.8 : 0)));
  const twoLines = Math.max(longPill, wideOn(2));
  // Pills of two lines are higher, so they stand further apart. Many labels would lose every second one to that: for
  // them the pill is wider instead, up to a third more, and its value stands on one line. Asked of the data alone:
  // the levels' gap follows the field's width, which the pill takes from, so the two would chase each other
  const many = levels.filter(({ line }) => line.label).length > MANY_LEVELS;
  const pill = many && wideOn(1) <= longPill * 1.33 ? Math.max(twoLines, wideOn(1)) : twoLines;
  const levelEvery = everyNth(levelGap, (wideOn(1) > pill ? PILL_TWO + 0.2 : 3.2) * vh);
  const footed = uprights.some(({ line }) => line.label);

  const patches = (data.patches ?? []).slice(0, 8).flatMap((patch) => {
    const corners = (patch.points ?? []).slice(0, 16).map(at);
    if (corners.length < 3) return [];
    const outline = patch.straight ? corners : smoothRing(corners);
    if (!inView(field, outline)) return [];
    // Its name stands in the part of it that shows
    return [{ patch, outline, room: roomIn(outline.map(([x, y]): Place => [Math.max(0, Math.min(w, x)), Math.max(0, Math.min(h, y))])) }];
  });
  const tracks = (data.tracks ?? []).slice(0, 6).flatMap((track) => {
    const points = (track.points ?? []).slice(0, 24).map(at);
    if (points.length < 2) return [];
    const line = smoothLine(points);
    if (!inView(field, line.at)) return [];
    return [{ track, line, here: track.marker ? atPoint(line, points.length, track.marker.at) : null }];
  });
  const marks = (data.marks ?? []).slice(0, 16).flatMap((mark) => {
    const [x, y] = at(mark.at);
    return field.on(mark.at) ? [{ mark, x, y }] : [];
  });
  const cross = data.cross && field.on(data.cross.at) ? { ...data.cross, x: at(data.cross.at)[0], y: at(data.cross.at)[1] } : null;
  const ring = Math.min(0.255 * gap, 2.4 * vh);
  const given = [data.patches, data.tracks, data.marks].some((list) => list?.length) || Boolean(data.cross);
  const nothing = patches.length === 0 && tracks.length === 0 && marks.length === 0 && !cross;

  // A patch too small for its name has it beside it, as a mark does. So has
  // one whose name would lie on a boxed value of the point being read: the
  // box never makes way, and the name would be left out. And so has one
  // whose name would lie on another patch's
  const boxed = (text: string, x: number, y: number): Taken => {
    const wide = Math.max(5, [...text].length * 0.95 + 2.6) * vh;
    return { x: x - wide / 2, y: y - 1.6 * vh, w: wide, h: 3.2 * vh };
  };
  const boxes: Taken[] = cross
    ? [
        ...(cross.down ? [boxed(cross.down, cross.x, 1.5 * vh), boxed(cross.down, cross.x, h - 1.5 * vh)] : []),
        ...(cross.across ? [boxed(cross.across, 0, cross.y), boxed(cross.across, w, cross.y)].map((b, i) => ({ ...b, x: i ? w - b.w : 0 })) : []),
      ]
    : [];
  const fits = (name: string, room: { w: number }) => room.w * 0.88 >= [...name].length * 1.05 * vh;
  const middle = (name: string, room: { x: number; y: number; w: number }): Taken => {
    const wide = Math.min(room.w * 0.88, [...name].length * 2.1 * vh) + 0.6 * vh;
    return { x: room.x - wide / 2, y: room.y - 1.9 * vh, w: wide, h: 3.8 * vh };
  };
  const on = (a: Taken, b: Taken) => b.x < a.x + a.w && a.x < b.x + b.w && b.y < a.y + a.h && a.y < b.y + b.h;
  // Two patches that lie on each other have one middle: the first, or the one
  // in trouble, has its name there, and the other's stands close by
  const inMiddle = new Set<PlotPatch>();
  const held: Taken[] = [];
  for (const { patch, room } of [...patches].sort((a, b) => grave(b.patch.state) - grave(a.patch.state))) {
    if (!patch.name || !fits(patch.name, room)) continue;
    const words = middle(patch.name, room);
    // One in trouble that finds no place there is counted by the other's name (names.tsx)
    if (boxes.some((b) => on(words, b)) || (!grave(patch.state) && held.some((b) => on(words, b)))) continue;
    inMiddle.add(patch);
    held.push(words);
  }
  const seen = (x: number, y: number) => x >= 0 && x <= w && y >= 0 && y <= h;
  const names: MapName[] = [
    // Ourselves first, then the others
    ...[...tracks].sort((a, b) => Number(Boolean(b.track.marker?.own)) - Number(Boolean(a.track.marker?.own))).flatMap(({ track, here }) =>
      here && track.marker?.name && seen(here.x, here.y)
        ? [{ id: `t-${track.id}`, name: track.marker.name, lines: track.marker.lines, x: here.x, y: here.y, clear: (track.marker.own ? 3.4 : 1.9) * vh, rank: "major" as const, state: track.state ?? "normal", keep: true }]
        : [],
    ),
    ...patches.flatMap(({ patch, room }) =>
      // One with room for its name, but for what stands there, has it close by its middle:
      // over or under the other patch's name, where that is what stands there
      patch.name && !inMiddle.has(patch) ? [{ id: `p-${patch.id}`, name: patch.name, x: room.x, y: room.y, clear: fits(patch.name, room) ? (held.some((b) => on(middle(patch.name!, room), b)) ? 2.2 : 1.2) * vh : Math.max(1.2 * vh, room.w * 0.5), state: patch.state }] : [],
    ),
    ...marks.map(({ mark, x, y }) => ({
      id: `m-${mark.id}`,
      name: mark.name,
      lines: mark.lines,
      x,
      y,
      clear: (mark.gone ? 3 : 1.5) * vh,
      rank: mark.rank,
      state: mark.state ?? (mark.gone ? ("idle" as const) : undefined),
      picture: mark.picture,
    })),
  ];
  const taken: Taken[] = cross ? [{ x: cross.x - ring, y: cross.y - ring, w: ring * 2, h: ring * 2 }] : [];

  return (
    <div
      className="lc-b lc-panel lw-room lw-track"
      style={{ gridRow: row, ...(sided ? { "--west": `${(pill + 2.4).toFixed(1)}vh`, "--pill": `${pill.toFixed(1)}vh` } : {}), ...(footed ? { "--south": "4.4vh" } : {}) } as CSSProperties}
      role="img"
      aria-label={`Plot of ${tracks.length} ${tracks.length === 1 ? "track" : "tracks"} and ${marks.length} ${marks.length === 1 ? "mark" : "marks"}`}
    >
      <Field field={field}>
        <svg className="lw-draw kept" viewBox={`0 0 ${w} ${h}`}>
          {patches.map(({ patch, outline }) => (
            <polygon key={patch.id} className={`lw-track-patch ${patch.state ? `stated ${stateClass(patch.state)}` : `shade-${(((patch.shade ?? 0) % 3) + 3) % 3}`}`} points={drawn(outline)} />
          ))}
          <path
            className="lw-track-lines"
            d={[
              ...levels.flatMap(({ y }) => pieces(0, w, uprights.map((u) => u.x)).map(([a, b]) => `M${a.toFixed(1)} ${y.toFixed(1)}H${b.toFixed(1)}`)),
              ...uprights.flatMap(({ x }) => pieces(top, foot, levels.map((l) => l.y)).map(([a, b]) => `M${x.toFixed(1)} ${a.toFixed(1)}V${b.toFixed(1)}`)),
            ].join("")}
          />
          {levels.map(({ line, y }) => (
            <rect key={line.at} className="lw-track-stop" x={w - Math.min(0.25 * gap, 2.4 * vh)} y={y} width={Math.min(0.25 * gap, 2.4 * vh)} height={Math.min(0.11 * gap, 1 * vh)} />
          ))}
          {patches.map(({ patch, outline }) => {
            if (!patch.ruled) return null;
            // A tick every 1.2 vh along the edge, the fifth one longer,
            // pointing into the patch
            const edge = smoothRun([...outline, outline[0]], 1.2 * vh);
            const turn = edge.length > 2 && inwards(outline) ? 1 : -1;
            return (
              <path
                key={patch.id}
                className={`lw-track-ticks ${patch.state ? `stated ${stateClass(patch.state)}` : `shade-${(((patch.shade ?? 0) % 3) + 3) % 3}`}`}
                d={edge.map(({ x, y, nx, ny }, i) => `M${x.toFixed(1)} ${y.toFixed(1)}l${(nx * turn * (i % 5 ? 0.7 : 1.4) * vh).toFixed(1)} ${(ny * turn * (i % 5 ? 0.7 : 1.4) * vh).toFixed(1)}`).join("")}
              />
            );
          })}
          {tracks.map(({ track, line, here }) => (
            <g key={track.id} className={`lw-track-path ${stateClass(track.state ?? "normal")} ${track.faint ? "faint" : ""}`}>
              {here ? (
                <>
                  <polyline className="behind" points={drawn(here.behind)} />
                  <polyline className="ahead" points={drawn(here.ahead)} />
                </>
              ) : (
                <polyline points={drawn(line.at)} />
              )}
            </g>
          ))}
          {cross && (
            <g className={`lw-track-cross ${stateClass(cross.state ?? "crisis")}`}>
              <path
                d={`M0 ${cross.y}H${cross.x - ring * 0.55}M${cross.x + ring * 0.55} ${cross.y}H${w}M${cross.x} 0V${cross.y - ring * 0.55}M${cross.x} ${cross.y + ring * 0.55}V${h}`}
              />
              <circle cx={cross.x} cy={cross.y} r={ring} />
            </g>
          )}
        </svg>
        <svg className="lw-draw" viewBox={`0 0 ${w} ${h}`}>
          {marks.map(({ mark, x, y }) =>
            mark.gone ? (
              <path
                key={mark.id}
                className={`lw-track-gone ${stateClass(mark.state ?? "idle")}`}
                transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${vh.toFixed(3)})`}
                d="M-0.9 -1.2A1.5 1.5 0 0 0 -0.9 1.2M0.9 -1.2A1.5 1.5 0 0 1 0.9 1.2M-1.5 0H-2.5M1.5 0H2.5"
              />
            ) : (
              <circle key={mark.id} className={`lw-track-mark ${mark.state ? `stated ${stateClass(mark.state)}` : mark.rank === "major" ? "major" : ""}`} cx={x} cy={y} r={(mark.rank === "major" ? 0.75 : 0.55) * vh} />
            ),
          )}
          {tracks.map(({ track, here }) =>
            here && seen(here.x, here.y) ? (
              <g key={track.id} className={`lw-track-marker ${stateClass(track.state ?? "normal")}`} transform={`translate(${here.x.toFixed(1)} ${here.y.toFixed(1)}) scale(${vh.toFixed(3)})`}>
                {track.marker?.own && <path className="diamond" d="M0 -2.7L2.7 0L0 2.7L-2.7 0Z" />}
                <path d="M0 -1.25L0.95 1.05L0 0.55L-0.95 1.05Z" transform={`rotate(${here.heading.toFixed(1)})`} />
              </g>
            ) : null,
          )}
        </svg>
        {patches.map(({ patch, room }) => (patch.name && inMiddle.has(patch) ? <PatchName key={patch.id} name={patch.name} box={room} state={patch.state} /> : null))}
        {levels.map(({ line, y }, i) => (line.label && i % levelEvery === 0 ? <Pill key={i} name={line.label} top={y} /> : null))}
        {uprights.map(({ line, x }, i) =>
          line.label && i % uprightEvery === 0 ? (
            <span key={i} className="lw-track-upright" data-label="1" style={{ left: x }}>
              {line.label}
            </span>
          ) : null,
        )}
        {cross?.down && (
          <>
            <b className={`lw-track-value top ${stateClass(cross.state ?? "crisis")}`} data-label="fixed" style={{ left: cross.x }}>{cross.down}</b>
            <b className={`lw-track-value bottom ${stateClass(cross.state ?? "crisis")}`} data-label="fixed" style={{ left: cross.x }}>{cross.down}</b>
          </>
        )}
        {cross?.across && (
          <>
            <b className={`lw-track-value left ${stateClass(cross.state ?? "crisis")}`} data-label="fixed" style={{ top: cross.y }}>{cross.across}</b>
            <b className={`lw-track-value right ${stateClass(cross.state ?? "crisis")}`} data-label="fixed" style={{ top: cross.y }}>{cross.across}</b>
          </>
        )}
        <MapNames names={names} taken={taken} lines={tracks.flatMap(({ line }) => line.at)} w={w} h={h} />
        {nothing && <span className="lw-nothing" data-label="fixed">{given ? AWAY : (data.empty ?? "No tracks")}</span>}
      </Field>
    </div>
  );
}

/** Points every `step` along an outline, each with the direction square to it. */
function smoothRun(at: Place[], step: number): Array<{ x: number; y: number; nx: number; ny: number }> {
  const out: Array<{ x: number; y: number; nx: number; ny: number }> = [];
  let next = 0;
  let run = 0;
  for (let i = 1; i < at.length; i++) {
    const [a, b] = [at[i - 1], at[i]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (long === 0) continue;
    while (next <= run + long && out.length < 600) {
      const t = (next - run) / long;
      out.push({ x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, nx: -(b[1] - a[1]) / long, ny: (b[0] - a[0]) / long });
      next += step;
    }
    run += long;
  }
  return out;
}

/** Whether an outline runs the way round that puts its inside on the side smoothRun points to. */
function inwards(outline: Place[]): boolean {
  let area = 0;
  outline.forEach(([x, y], i) => {
    const [nx, ny] = outline[(i + 1) % outline.length];
    area += x * ny - nx * y;
  });
  return area > 0;
}
