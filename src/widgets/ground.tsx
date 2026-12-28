/**
 * What the map widgets share (GridChart, TrackPlot, RangeNet, BearingPlot,
 * ContourPlot, LevelPlan, GlobePlot, PlaceMap): the bottom layer they
 * lie over, what a position in their data means, and the field they draw
 * on. A map widget draws lines, tints and names; under them is the panel,
 * a picture of the ground, or a live map the caller puts there.
 */

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import "./ground.css";

/** A picture under the widget: an aerial photograph, a drawn plan, a
 *  chart. The field takes the picture's shape, so a mark stays on the
 *  ground it belongs to. */
export interface Ground {
  src: string;
  /** How far the picture is darkened so what lies over it can be read:
   *  0 (as it is) to 0.9. Default 0.45. */
  dim?: number;
}

/** The bottom layer. `under` is anything the caller draws there itself,
 *  a live map for one; it fills the field. `exact` stretches a picture to
 *  the field instead of cropping it, for a field that already has the
 *  shape of the ground. */
export function GroundLayer({ ground, under, exact, onShape }: { ground?: Ground; under?: ReactNode; exact?: boolean; onShape?: (shape: number) => void }) {
  if (!ground?.src && !under) return null;
  const dim = Math.min(0.9, Math.max(0, ground?.dim ?? (under ? 0.35 : 0.45)));
  return (
    <div className={`lw-ground ${exact ? "exact" : ""}`} aria-hidden="true">
      {ground?.src && (
        <img
          src={ground.src}
          alt=""
          draggable={false}
          onLoad={(e) => {
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
            if (w > 0 && h > 0) onShape?.(w / h);
          }}
        />
      )}
      {under}
      {dim > 0 && <i style={{ opacity: dim }} />}
    </div>
  );
}

/** A position in a map widget's data. What the two numbers are is the
 *  widget's `view`: x then y, or latitude then longitude. */
export type Place = [number, number];

/** The edges of the ground a map widget shows, in degrees. */
export interface GroundBounds {
  north: number;
  south: number;
  west: number;
  east: number;
}

/** What the positions mean. Plain values: `x` is the value at the
 *  field's left and at its right, `y` at its top and at its bottom, and a
 *  position is [x, y]. Or degrees: the four edges of the ground shown,
 *  and a position is [latitude, longitude], as a feed gives them. Left
 *  out: shares of the field, 0 to 1 from its left and from its top. */
export type View = GroundBounds | { x: [number, number]; y: [number, number] };

const isBounds = (view?: View): view is GroundBounds => Boolean(view && "north" in view);
/** A latitude's height on a web map (the sum the map tiles use). */
const mercator = (deg: number) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, deg)) * Math.PI) / 360));

const latitude = (m: number) => ((Math.atan(Math.exp(m)) - Math.PI / 4) * 360) / Math.PI;

/** Where a latitude and longitude fall on a field that shows `bounds`: x
 *  from its left and y from its top, each 0 to 1 (outside that, the place
 *  is off the field). North is up. The same sum the map tiles use, so a
 *  mark lands where a live map under it has the place. */
export function onGround(bounds: GroundBounds, lat: number, lon: number): { x: number; y: number } {
  const top = mercator(bounds.north);
  const bottom = mercator(bounds.south);
  return {
    x: (lon - bounds.west) / (bounds.east - bounds.west || 1),
    y: (top - mercator(lat)) / (top - bottom || 1),
  };
}

/** What a view makes of a position: its share of the field's width from
 *  the left and of its height from the top. */
export function shareOf(view: View | undefined, place: Place): { x: number; y: number } {
  const [a, b] = [Number(place?.[0]) || 0, Number(place?.[1]) || 0];
  if (!view) return { x: a, y: b };
  if (isBounds(view)) return onGround(view, a, b);
  return {
    x: (a - view.x[0]) / (view.x[1] - view.x[0] || 1),
    y: (b - view.y[0]) / (view.y[1] - view.y[0] || 1),
  };
}

/** An element's own size, in its own pixels, and how many of them a
 *  hundredth of the screen's height is. Followed as it changes. Offsets
 *  and client sizes only: they stay in the element's units when the whole
 *  screen is drawn smaller (LcarsScreen, `scale`). */
export function useBox<T extends HTMLElement>(): [RefObject<T | null>, { w: number; h: number; vh: number }] {
  const ref = useRef<T>(null);
  const [box, setBox] = useState({ w: 1600, h: 900, vh: 10.8 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () =>
      setBox((old) => {
        const now = { w: el.clientWidth || 1, h: el.clientHeight || 1, vh: window.innerHeight / 100 };
        return now.w === old.w && now.h === old.h && now.vh === old.vh ? old : now;
      });
    read();
    const seen = new ResizeObserver(read);
    seen.observe(el);
    window.addEventListener("resize", read);
    return () => {
      seen.disconnect();
      window.removeEventListener("resize", read);
    };
  }, []);
  return [ref, box];
}

export interface FieldOf {
  ref: RefObject<HTMLDivElement | null>;
  /** The field's size in its own pixels, and a hundredth of the screen. */
  w: number;
  h: number;
  vh: number;
  /** A position, in the field's pixels. */
  at: (place: Place) => [number, number];
  /** A length on the ground, in the field's pixels: in the view's own
   *  unit across, or in kilometres when the view is in degrees. */
  length: (n: number) => number;
  /** Whether a position is on the field. */
  on: (place: Place) => boolean;
  /** The position at a spot of the field, in its pixels. */
  back: (x: number, y: number) => Place;
  /** The width of the field for a height of 1, or null when it fills its room. */
  shape: number | null;
  /** Something lies under it. */
  grounded: boolean;
  setPicture: (shape: number) => void;
  data: { view?: View; ground?: Ground };
  under?: ReactNode;
}

/** The field a map widget draws on. It fills its room. Over a picture it
 *  is the largest field of the picture's shape that fits, so a mark stays
 *  on the ground it belongs to. A view in degrees, and one of a widget
 *  that draws true circles (`even`), keeps a unit across and a unit down
 *  the same length: the view is as large as the room allows, in the
 *  middle, and more of the ground shows on either side of it. */
export function useField(data: { view?: View; ground?: Ground }, under?: ReactNode, even = false): FieldOf {
  const [ref, box] = useBox<HTMLDivElement>();
  const [picture, setPicture] = useState<number | null>(null);
  const { view, ground } = data;
  const bounds = isBounds(view) ? view : null;
  const { w, h } = box;

  // The view's two spans in one unit: radians for degrees (a web map's
  // height at a latitude is one too), the view's own for plain values
  const span: [number, number] = bounds
    ? [((bounds.east - bounds.west) * Math.PI) / 180, mercator(bounds.north) - mercator(bounds.south)]
    : view && !isBounds(view)
      ? [view.x[1] - view.x[0], view.y[1] - view.y[0]]
      : [1, 1];
  const [wide, high] = [Math.abs(span[0]) || 1, Math.abs(span[1]) || 1];
  const keeps = Boolean(bounds || (even && view));
  let shape: number | null = null;
  if (ground?.src && !under) shape = bounds ? wide / high : picture;
  if (shape !== null) shape = Number.isFinite(shape) && shape > 0 ? Math.min(6, Math.max(0.25, shape)) : null;

  const at = (place: Place): [number, number] => {
    const s = shareOf(view, place);
    if (!keeps || ground?.src || under) return [s.x * w, s.y * h];
    const unit = Math.min(w / wide, h / high);
    return [w / 2 + (s.x - 0.5) * wide * unit, h / 2 + (s.y - 0.5) * high * unit];
  };
  const back = (x: number, y: number): Place => {
    if (bounds) {
      const [[x0, y0], [x1, y1]] = [at([bounds.north, bounds.west]), at([bounds.south, bounds.east])];
      const [top, bottom] = [mercator(bounds.north), mercator(bounds.south)];
      return [latitude(top + ((y - y0) / (y1 - y0 || 1)) * (bottom - top)), bounds.west + ((x - x0) / (x1 - x0 || 1)) * (bounds.east - bounds.west)];
    }
    const [vx, vy] = view && !isBounds(view) ? [view.x, view.y] : [[0, 1], [0, 1]];
    const [[x0, y0], [x1, y1]] = [at([vx[0], vy[0]]), at([vx[1], vy[1]])];
    return [vx[0] + ((x - x0) / (x1 - x0 || 1)) * (vx[1] - vx[0]), vy[0] + ((y - y0) / (y1 - y0 || 1)) * (vy[1] - vy[0])];
  };
  // How many pixels one unit across is
  const across = keeps && !ground?.src && !under ? Math.min(w / wide, h / high) : w / wide;
  return {
    ref,
    ...box,
    at,
    length: (n) => (bounds ? (n * across) / (6371 * Math.cos((((bounds.north + bounds.south) / 2) * Math.PI) / 180) || 1) : n * across),
    on: (place) => {
      const [x, y] = at(place);
      return x >= -0.5 && x <= w + 0.5 && y >= -0.5 && y <= h + 0.5;
    },
    back,
    shape,
    grounded: Boolean(ground?.src || under),
    setPicture: (n) => setPicture((old) => (old === n ? old : n)),
    data,
    under,
  };
}

/** Whether any of a line or an outline, in the field's pixels, is on the
 *  field. Positions that do not belong to the view leave a map empty, and
 *  it has to say so (lw-nothing: AWAY) rather than show a blank panel. */
export const inView = ({ w, h }: Pick<FieldOf, "w" | "h">, points: Place[]) => {
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  return points.length > 0 && Math.max(...xs) > 0 && Math.min(...xs) < w && Math.max(...ys) > 0 && Math.min(...ys) < h;
};
export const AWAY = "Nothing in view";

/** The field itself, inside an element of class lw-room. What the widget
 *  draws goes in it, in the field's pixels. */
export function Field({ field, className = "", children }: { field: FieldOf; className?: string; children: ReactNode }) {
  return (
    <div
      ref={field.ref}
      className={`lw-field ${field.shape ? "shaped" : ""} ${field.grounded ? "on-ground" : ""} ${className}`}
      style={field.shape ? ({ "--shape": field.shape.toFixed(4) } as CSSProperties) : undefined}
    >
      <GroundLayer ground={field.data.ground} under={field.under} exact={isBounds(field.data.view)} onShape={field.setPicture} />
      {children}
    </div>
  );
}

/** A line a field is read by: the value it is drawn at, and its name. */
export interface FieldLine {
  /** Along the view's height for a level line, along its width for an upright one. */
  at: number;
  label?: string;
}
export interface FieldLines {
  across?: FieldLine[];
  down?: FieldLine[];
}

/** Where a field's lines fall, in its pixels, and the least gap between
 *  two of them. With bounds in degrees a level line's value is a latitude
 *  and an upright's a longitude. What is off the field is left out. */
export function linesOf({ at, w, h, data }: FieldOf, lines: FieldLines | undefined, most = 12) {
  const bounds = isBounds(data.view);
  const levels = (lines?.across ?? [])
    .slice(0, most)
    .map((line) => ({ line, y: at(bounds ? [line.at, 0] : [0, line.at])[1] }))
    .filter(({ y }) => y >= -0.5 && y <= h + 0.5)
    .sort((a, b) => a.y - b.y);
  const uprights = (lines?.down ?? [])
    .slice(0, most)
    .map((line) => ({ line, x: at(bounds ? [0, line.at] : [line.at, 0])[0] }))
    .filter(({ x }) => x >= -0.5 && x <= w + 0.5)
    .sort((a, b) => a.x - b.x);
  const closest = (v: number[], all: number) => v.slice(1).reduce((least, n, i) => Math.min(least, n - v[i]), v.length > 1 ? Infinity : all);
  return { levels, uprights, levelGap: closest(levels.map((l) => l.y), h), uprightGap: closest(uprights.map((l) => l.x), w) };
}

/** How long a length on the ground is, in a corner of the field. */
export function ScaleBar({ field, length, label }: { field: Pick<FieldOf, "length" | "w">; length: number; label: string }) {
  const long = field.length(length);
  if (!(long > 0) || long > field.w) return null;
  return (
    <span className="lw-scale" data-label="fixed" style={{ width: Math.max(long, 1), "--long": `${Math.max(long, 1)}px` } as CSSProperties}>
      <b>{label}</b>
      <i />
    </span>
  );
}

/** A smooth line through points, as many short straight pieces: the
 *  points it passes, the length run at each, and the whole length. A
 *  track drawn through a handful of places bends like one drawn by hand. */
export function smoothLine(points: Place[], pieces = 16): { at: Place[]; run: number[]; length: number } {
  const p = points;
  const at: Place[] = [];
  if (p.length < 3) at.push(...p);
  else
    for (let i = 0; i < p.length - 1; i++) {
      const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
      for (let k = i === 0 ? 0 : 1; k <= pieces; k++) {
        const t = k / pieces;
        const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
        at.push([f(0), f(1)]);
      }
    }
  const run = [0];
  for (let i = 1; i < at.length; i++) run.push(run[i - 1] + Math.hypot(at[i][0] - at[i - 1][0], at[i][1] - at[i - 1][1]));
  return { at, run, length: run[run.length - 1] ?? 0 };
}

/** The place on a smooth line at one of the points it was drawn through,
 *  counted from 0: 2 is the third point, 2.5 halfway from there to the
 *  fourth. With the way the line runs there, in degrees clockwise from
 *  up, and the line cut in two at that place. */
export function atPoint(line: ReturnType<typeof smoothLine>, points: number, index: number): { x: number; y: number; heading: number; behind: Place[]; ahead: Place[] } {
  const { at } = line;
  const last = at.length - 1;
  if (last < 1) return { x: at[0]?.[0] ?? 0, y: at[0]?.[1] ?? 0, heading: 0, behind: [], ahead: [] };
  const along = (Math.min(points - 1, Math.max(0, Number.isFinite(index) ? index : 0)) / (points - 1)) * last;
  const i = Math.min(last - 1, Math.floor(along));
  const t = along - i;
  const [a, b] = [at[i], at[i + 1]];
  const here: Place = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return {
    x: here[0],
    y: here[1],
    heading: (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI,
    behind: [...at.slice(0, i + 1), here],
    ahead: [here, ...at.slice(i + 1)],
  };
}

/** A smooth closed outline through points, as many short straight pieces. */
export function smoothRing(points: Place[], pieces = 12): Place[] {
  const n = points.length;
  if (n < 3) return points;
  const at: Place[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    for (let k = 0; k < pieces; k++) {
      const t = k / pieces;
      const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      at.push([f(0), f(1)]);
    }
  }
  return at;
}

/** The level a name is set at inside an outline, and the room it has
 *  there: the widest clear run, the nearer the outline's middle the better. */
export function roomIn(outline: Place[]): { x: number; y: number; w: number } {
  const ys = outline.map(([, y]) => y);
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  let best = { x: 0, y: (top + bottom) / 2, w: 0 };
  let most = 0;
  for (let k = 0; k <= 12; k++) {
    const y = top + ((bottom - top) * (6 + k)) / 24;
    const cuts: number[] = [];
    for (let i = 0; i < outline.length; i++) {
      const [a, b] = [outline[i], outline[(i + 1) % outline.length]];
      if (a[1] > y !== b[1] > y) cuts.push(a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const w = cuts[i + 1] - cuts[i];
      const worth = w * (1 - Math.abs(k - 6) / 15);
      if (worth > most) [most, best] = [worth, { x: (cuts[i] + cuts[i + 1]) / 2, y, w }];
    }
  }
  return best;
}

/** A line as the `points` of a drawn polyline. */
export const drawn = (points: Place[]) => points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Lines as the `d` of one drawn path. */
/** A drawing's own part, by its id, for `fill`, `clip-path` and their
 *  like. The same on a server as in a page, which `CSS.escape` is not:
 *  a server has none. */
export const refTo = (id: string) => `url(#${id.replace(/[^\w\-\u0080-\uffff]/g, "\\$&")})`;

export const pathOf = (...lines: Place[][]) => lines.map((line) => line.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")).join("");

/** The `d` of a thin line from a name or a card to a place: level from
 *  the words' edge, and one round turn up or down to it. */
export function leadLine([x, y]: Place, from: number, level: number, vh: number) {
  if (Math.abs(level - y) < 0.4 * vh) return `M${from.toFixed(1)} ${level.toFixed(1)}H${x.toFixed(1)}`;
  const r = Math.min(1.4 * vh, Math.abs(y - level), Math.abs(x - from));
  const [sx, sy] = [Math.sign(x - from), Math.sign(y - level)];
  return `M${from.toFixed(1)} ${level.toFixed(1)}H${(x - sx * r).toFixed(1)}Q${x.toFixed(1)} ${level.toFixed(1)} ${x.toFixed(1)} ${(level + sy * r).toFixed(1)}V${y.toFixed(1)}`;
}
