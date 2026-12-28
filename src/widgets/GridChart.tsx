/**
 * Grid chart: a chart on a lettered and numbered grid. Columns have
 * letters across the top, rows have numbers down the side, and everything
 * on the chart is placed by its cell ("C4"). Areas are tinted by filling
 * whole cells, places are named where they lie, a route runs from place
 * to place, and a legend says what the tints mean. It knows no subject.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/grid-chart.md. Data: guide/widgets/grid-chart.schema.json.
 */

import { useLayoutEffect, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { GroundLayer, useBox, type Ground } from "./ground";
import { useRemeasure } from "./remeasure";
import { MapNames, grave, type MapName, type Taken } from "./names";
import "./GridChart.css";

export interface ChartArea {
  id: string;
  /** Set in large capitals across the area. */
  name?: string;
  /** Cells ("C4") and blocks of cells ("B2:E4"). */
  cells: string[];
  /** The area's state; left out, the area is a neutral tint. */
  state?: State;
  /** Which of three neutral tints, so neighbours differ. */
  shade?: number;
  /** Cells beyond the area's edge where it thins out, drawn fainter than
   *  the edge. They are not part of the area: its name keeps to `cells`. */
  fringe?: string[];
}

export interface ChartPlace {
  id: string;
  name: string;
  /** The cell it lies in. */
  at: string;
  /** Where in the cell, 0 to 1 from its left and its top. Default the middle. */
  dx?: number;
  dy?: number;
  /** A major place is drawn larger and keeps its name on a crowded chart. */
  rank?: "major" | "minor";
  state?: State;
  /** A short code in a tag beside the name. */
  tag?: string;
}

export interface GridChartData {
  columns: number;
  rows: number;
  areas?: ChartArea[];
  places?: ChartPlace[];
  /** A line through places (by id) or cells, in order. */
  route?: { stops: string[]; state?: State };
  legend?: Array<{ label: string; state?: State; shade?: number }>;
  /** A bar this many cells long, and what that length is. */
  scale?: { cells: number; label: string };
  /** A picture the chart lies over. The tints turn to washes over it. */
  ground?: Ground;
  /** Title plates along the top row, each over a run of columns. */
  bands?: Array<{ from: string; to: string; label: string; state?: State }>;
  /** A cell or a block of cells picked out: a box with a tab on each side. */
  chosen?: { cells: string; label?: string; state?: State };
  /** What a chart with nothing on it says. */
  empty?: string;
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** Above this many places, a minor place is a dot without its name, unless
 *  it is in trouble. */
const NAMES_UP_TO = 24;

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));

/** A cell reference as column and row, counted from 0; null off the grid. */
function cellOf(ref: string, columns: number, rows: number): [number, number] | null {
  const m = /^([A-Z])(\d{1,2})$/.exec(ref.trim().toUpperCase());
  if (!m) return null;
  const c = LETTERS.indexOf(m[1]);
  const r = Number(m[2]) - 1;
  return c < columns && r >= 0 && r < rows ? [c, r] : null;
}

/** Every cell a list of cells and blocks covers. What is off the grid is left out. */
function cellsOf(refs: string[], columns: number, rows: number): Array<[number, number]> {
  const seen = new Set<number>();
  for (const ref of refs) {
    const [from, to = from] = ref.split(":");
    const a = cellOf(from, columns, rows);
    const b = cellOf(to, columns, rows);
    if (!a || !b) continue;
    for (let r = Math.min(a[1], b[1]); r <= Math.max(a[1], b[1]); r++)
      for (let c = Math.min(a[0], b[0]); c <= Math.max(a[0], b[0]); c++) seen.add(r * columns + c);
  }
  return [...seen].map((i) => [i % columns, Math.floor(i / columns)]);
}

const tint = (state: State | undefined, shade = 0) => (state ? `stated ${stateClass(state)}` : `shade-${((shade % 3) + 3) % 3}`);

/** The least size of any words on the chart, in hundredths of the screen's height. */
const LEAST = 1.35;

let canvas: HTMLCanvasElement | null = null;

/** How wide a text is set in capitals, in its own font size, with its
 *  letters `gap` further apart: read from the typeface. */
function useFace(ref: RefObject<HTMLElement | null>) {
  const [font, setFont] = useState("");
  const [, setAsked] = useState(0);
  const read = () => {
    if (!ref.current) return;
    const style = getComputedStyle(ref.current);
    setFont(`${style.fontWeight} 100px ${style.fontFamily}`);
    setAsked((n) => n + 1);
  };
  useLayoutEffect(read, [ref]);
  useRemeasure(read);
  // Where there is no page to measure on, a letter is taken as half its height wide
  const pen = typeof document === "undefined" ? null : (canvas ??= document.createElement("canvas")).getContext("2d");
  return (text: string, gap: number) => {
    if (!pen || !font) return text.length * 0.5;
    pen.font = font;
    return pen.measureText(text.toLocaleUpperCase()).width / 100 + text.length * gap;
  };
}

const meets = (a: Taken, b: Taken) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const clearOf = (box: Taken, others: Taken[]) => !others.some((o) => meets(box, o));
/** Whether a line of points runs through a box, or right past it. */
const crossed = (box: Taken, points: Array<[number, number]>) => points.some(([x, y]) => x > box.x - 3 && x < box.x + box.w + 3 && y > box.y - 3 && y < box.y + box.h + 3);
/** What matters most is given its place first. */
const weight = (p: ChartPlace) => grave(p.state) * 4 + (p.rank === "major" ? 2 : 0) + (p.state && p.state !== "idle" ? 1 : 0) - (p.state === "idle" ? 1 : 0);

/** The chart, as a grid item of a frame's body. */
export function GridChart({ row, data, under }: { row: string; data: GridChartData; under?: ReactNode }) {
  const columns = Math.round(clamp(data.columns, 2, 26));
  const rows = Math.round(clamp(data.rows, 2, 20));
  const areas = (data.areas ?? []).slice(0, 8).map((area) => {
    const cells = cellsOf(area.cells, columns, rows);
    const inside = new Set(cells.map(([c, r]) => r * columns + c));
    return { area, cells, fringe: cellsOf(area.fringe ?? [], columns, rows).filter(([c, r]) => !inside.has(r * columns + c)) };
  });
  const grounded = Boolean(data.ground?.src || under);
  const bands = (data.bands ?? []).slice(0, 4).flatMap((band) => {
    const [a, b] = [LETTERS.indexOf(band.from.trim().toUpperCase()), LETTERS.indexOf(band.to.trim().toUpperCase())];
    if (a < 0 || b < 0 || Math.min(a, b) >= columns) return [];
    return [{ band, from: Math.min(a, b), to: Math.min(columns - 1, Math.max(a, b)) }];
  });
  const chosenCells = data.chosen ? cellsOf([data.chosen.cells], columns, rows) : [];
  const chosen = chosenCells.length > 0 && {
    x: Math.min(...chosenCells.map(([c]) => c)),
    y: Math.min(...chosenCells.map(([, r]) => r)),
    w: Math.max(...chosenCells.map(([c]) => c)) - Math.min(...chosenCells.map(([c]) => c)) + 1,
    h: Math.max(...chosenCells.map(([, r]) => r)) - Math.min(...chosenCells.map(([, r]) => r)) + 1,
  };
  const places = (data.places ?? [])
    .slice(0, 40)
    .flatMap((place) => {
      const cell = cellOf(place.at, columns, rows);
      if (!cell) return [];
      return [{ place, x: (cell[0] + clamp(place.dx ?? 0.5, 0, 1)) / columns, y: (cell[1] + clamp(place.dy ?? 0.5, 0, 1)) / rows }];
    });
  const crowded = places.length > NAMES_UP_TO;
  const route = (data.route?.stops ?? []).slice(0, 12);
  const stops = route.flatMap((stop) => {
    const at = places.find((p) => p.place.id === stop);
    if (at) return [[at.x * columns, at.y * rows]];
    const cell = cellOf(stop, columns, rows);
    return cell ? [[cell[0] + 0.5, cell[1] + 0.5]] : [];
  });
  const entries = (data.legend ?? []).slice(0, 5);
  const scale = data.scale && { cells: Math.round(clamp(data.scale.cells, 1, columns)), label: data.scale.label };
  const foot = entries.length > 0 || scale;
  const nothing = areas.every((a) => a.cells.length === 0) && places.length === 0;

  // Everything with words is given its place in the plot's pixels, what
  // matters most first; what finds no clear one that can be read is left out
  const [plot, { w, h, vh }] = useBox<HTMLDivElement>();
  const [panel, room] = useBox<HTMLDivElement>();
  const wide = useFace(plot);
  const cw = w / columns;
  const least = LEAST * vh;
  const taken: Taken[] = [];
  const marks = places.map(({ place, x, y }) => {
    const r = (place.rank === "major" ? 0.85 : 0.7) * vh;
    return { x: x * w - r, y: y * h - r, w: r * 2, h: r * 2 };
  });

  // Points along the route and round the block picked out, which names
  // keep off where they can
  const sides: number[][][] = chosen
    ? [[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]].map(([x, y]) => [chosen.x + x * chosen.w, chosen.y + y * chosen.h]).map((at, i, all) => [all[Math.max(0, i - 1)], at])
    : [];
  const along = [...stops.slice(1).map((at, i) => [stops[i], at]), ...sides].flatMap(([[px, py], [x, y]]) => {
    const steps = Math.ceil((Math.hypot(x - px, y - py) * cw) / vh) || 1;
    return Array.from({ length: steps + 1 }, (_, k): [number, number] => [(px + ((x - px) * k) / steps) * cw, (py + ((y - py) * k) / steps) * cw]);
  });

  const plates = bands.flatMap(({ band, from, to }) => {
    const box = { x: cw * (from + 0.17), y: cw * 0.2, w: cw * (to - from + 0.66), h: Math.max(cw * 0.58, 2 * vh) };
    const pad = Math.min(cw * 0.3, 1.2 * vh);
    const font = Math.min(2 * vh, box.h * 0.62, (box.w - pad * 2) / wide(band.label, 0.06));
    if (font < least || !clearOf(box, taken)) return [];
    taken.push(box);
    return [{ band, box, font, pad }];
  });

  let chosenLabel: Taken | null = null;
  if (chosen && data.chosen?.label) {
    const long = wide(data.chosen.label, 0.05) * 1.6 * vh;
    const x = Math.max(0, Math.min(w - long, (chosen.x + chosen.w / 2) * cw - long / 2));
    const over = chosen.y * cw - 2.6 * vh;
    const under = (chosen.y + chosen.h) * cw + vh;
    chosenLabel =
      [over, under].map((y) => ({ x, y, w: long, h: 1.8 * vh })).find((box) => box.y >= 0 && box.y + box.h <= h && long <= w && clearOf(box, taken)) ?? null;
    if (chosenLabel) taken.push(chosenLabel);
  }

  // A tag stands beside its mark, on the side where it is clear
  const tags = places
    .map((p, i) => ({ ...p, i }))
    .sort((a, b) => weight(b.place) - weight(a.place))
    .flatMap(({ place, x, y, i }) => {
      if (!place.tag) return [];
      const long = wide(place.tag, 0.04) * 1.6 * vh + 1.8 * vh;
      const off = 1.3 * vh;
      const others = marks.filter((_, k) => k !== i);
      // At the chart's upper or lower edge it is moved in, as a name is
      // (names.tsx): at its mark's height it would be off the chart, and the
      // place, one in trouble among them, had neither tag nor name
      const top = Math.max(0, Math.min(h - 2.2 * vh, y * h - 1.1 * vh));
      const box = [x * w + off, x * w - off - long]
        .map((left) => ({ x: left, y: top, w: long, h: 2.2 * vh }))
        .find((t) => t.x >= 0 && t.x + t.w <= w && t.y >= 0 && t.y + t.h <= h && clearOf(t, taken) && clearOf(t, others));
      if (!box) return [];
      // Two tags never touch
      taken.push({ x: box.x - 0.4 * vh, y: box.y - 0.4 * vh, w: box.w + 0.8 * vh, h: box.h + 0.8 * vh });
      return [{ place, box }];
    });

  // Its name follows the tag where that is clear, on the same side of the mark
  const quiet = (p: ChartPlace) => crowded && p.rank !== "major" && !grave(p.state);
  const beside = tags.flatMap(({ place, box }) => {
    if (quiet(place)) return [];
    const size = (place.rank === "major" ? 2.3 : 1.7) * vh;
    const long = wide(place.name, 0.04) * size;
    const mark = places.find((p) => p.place === place)!;
    const at = { x: box.x > mark.x * w ? box.x + box.w + 0.7 * vh : box.x - 0.7 * vh - long, y: box.y + box.h / 2 - size / 2, w: long, h: size };
    const others = taken.filter((t) => !meets(t, box));
    if (at.x < 0 || at.x + long > w || at.y < 0 || at.y + size > h || !clearOf(at, others) || !clearOf({ ...at, x: at.x - 0.6 * vh, w: long + 1.2 * vh }, marks.filter((_, i) => places[i].place !== place)) || crossed(at, along)) return [];
    taken.push(at);
    return [{ place, at }];
  });

  // An area's name: on one line, or on two where that makes it a quarter
  // larger; at the area's top, or as near under it as is clear
  const titles = areas
    .filter(({ area, cells }) => area.name && cells.length > 0)
    .sort((a, b) => grave(b.area.state) - grave(a.area.state) || b.cells.length - a.cells.length)
    .flatMap(({ area, cells }) => {
      const cs = cells.map(([c]) => c);
      const rs = cells.map(([, r]) => r);
      const box = { x: Math.min(...cs) * cw, y: Math.min(...rs) * cw, w: (Math.max(...cs) - Math.min(...cs) + 1) * cw, h: (Math.max(...rs) - Math.min(...rs) + 1) * cw };
      const most = Math.min(3 * vh, Math.max(cw * 0.6, least));
      const words = area.name!.split(/\s+/);
      const ways = [[area.name!], ...words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")])].map((lines) => {
        const em = Math.max(...lines.map((l) => wide(l, 0.04)));
        return { lines, em, font: Math.min(most, (box.w - 1.2 * vh) / em, (box.h - 0.6 * vh) / (lines.length * 1.1)) };
      });
      const way = ways.reduce((best, next) => (next.font > best.font * (best.lines.length > 1 ? 1 : 1.25) ? next : best));
      if (way.font < least) return [];
      const size = { w: way.em * way.font, h: way.lines.length * way.font * 1.1 };
      // First where the route does not run through it, then anywhere clear
      for (const off of [true, false])
        for (let y = box.y + Math.min(cw * 0.12, 0.6 * vh); y + size.h <= box.y + box.h; y += 0.5 * vh)
          for (const x of [box.x + (box.w - size.w) / 2, box.x + 0.6 * vh, box.x + box.w - size.w - 0.6 * vh]) {
            const at = { x, y, ...size };
            if (!clearOf(at, taken) || !clearOf(at, marks)) continue;
            if (off && crossed(at, along)) continue;
            taken.push(at);
            return [{ area, lines: way.lines, font: way.font, at }];
          }
      return [];
    });

  // What names keep off where they can (a plate's bar, a tag's pill, a mark),
  // and what no name lies on, not even one in trouble: the letters the chart
  // has written already, its own tag's among them. An area's name is in
  // neither: it is a label of the chart's own (data-label), which names keep
  // off as they keep off these, and which makes way for the name of a place
  // in graver trouble, as a zone's name does on every other map (names.tsx).
  // Held among the first it never made way, and such a name was laid on it
  const keep: Taken[] = [...plates.map((p) => p.box), ...tags.map((t) => t.box), ...marks.filter((_, i) => quiet(places[i].place))];
  const written: Taken[] = [
    ...plates.map(({ band, box, font, pad }) => ({ x: box.x + pad, y: box.y + (box.h - font) / 2, w: wide(band.label, 0.06) * font, h: font })),
    ...(chosenLabel ? [chosenLabel] : []),
    ...tags.map(({ box }) => ({ x: box.x + 0.9 * vh, y: box.y + 0.3 * vh, w: box.w - 1.8 * vh, h: 1.6 * vh })),
    ...beside.map((t) => t.at),
  ];
  const names: MapName[] = places.flatMap(({ place, x, y }) => {
    const major = place.rank === "major";
    if (quiet(place) || beside.some((t) => t.place === place)) return [];
    // Past a tag's height, so that a name can stand over or under its own
    const clear = (place.tag ? 1.6 : major ? 1.4 : 1.1) * vh;
    // One too long to be read on one line at any size the chart has room
    // for is left out, and counted. One in trouble is not: it stands on two
    // lines, where its longest word has the room
    const long = wide(place.name, 0.04) * least > w - clear * 2;
    const wraps = long && grave(place.state) > 0 && Math.max(...place.name.split(/\s+/).map((word) => wide(word, 0.04))) * 1.5 * vh <= w - clear * 2;
    if (long && !wraps) return [];
    return [{ id: place.id, name: place.name, x: x * w, y: y * h, clear, rank: place.rank, state: place.state, ...(wraps ? { wraps } : {}) }];
  });
  // Whose names are not among those: the chart says how many
  const lost = [
    ...places.filter(({ place }) => !beside.some((t) => t.place === place) && !names.some((n) => n.id === place.id)).map(({ place }) => place.state),
    ...areas.filter(({ area, cells }) => area.name && cells.length > 0 && !titles.some((t) => t.area === area)).map(({ area }) => area.state),
  ];
  // The legend may run past a narrow chart, as far as the panel goes; an
  // entry there is no room for is left out whole
  const ends = scale ? Math.max(scale.cells * cw, wide(scale.label, 0.05) * 1.5 * vh) + 1.6 * vh : 0;
  let foots = ends;
  const legend = entries.filter((item) => {
    const long = (wide(item.label, 0.05) * 1.5 + 2.3 + 1.6) * vh;
    if (foots + long > room.w - 2 * vh) return false;
    foots += long;
    return true;
  });

  // Letters and numbers: each one, or every second or third where cells are small
  const every = Math.max(1, Math.ceil((least * 1.15) / cw));

  const vars = { gridRow: row, "--c": columns, "--r": rows, "--foot": foot ? "3.4vh" : "0vh" } as CSSProperties;

  return (
    <div ref={panel} className="lc-b lc-panel lw-chart" style={vars} role="img" aria-label={`Chart, ${columns} by ${rows} cells, ${places.length} places`}>
      <div className="lw-chart-in">
        <div className="lw-chart-letters">
          {Array.from({ length: columns }, (_, c) => (
            <span key={c}>{c % every === 0 && LETTERS[c]}</span>
          ))}
        </div>
        <div className="lw-chart-numbers">
          {Array.from({ length: rows }, (_, r) => (
            <span key={r}>{r % every === 0 && String(r + 1).padStart(2, "0")}</span>
          ))}
        </div>
        <div ref={plot} className={`lw-chart-plot ${grounded ? "on-ground" : ""}`}>
          <GroundLayer ground={data.ground} under={under} />
          {areas.map(({ area, cells, fringe }) => {
            const inside = new Set(cells.map(([c, r]) => r * columns + c));
            const has = (c: number, r: number) => c >= 0 && c < columns && inside.has(r * columns + c);
            const core = (c: number, r: number) => has(c - 1, r) && has(c + 1, r) && has(c, r - 1) && has(c, r + 1);
            // A cell with the area on all four sides is its core, tinted
            // deeper; one with core on all four sides is its heart, deeper still
            const depth = (c: number, r: number) => (!core(c, r) ? "" : core(c - 1, r) && core(c + 1, r) && core(c, r - 1) && core(c, r + 1) ? "core heart" : "core");
            return [
              ...fringe.map(([c, r]) => <i key={`${area.id}-f-${c}-${r}`} className={`lw-chart-cell fringe ${tint(area.state, area.shade)}`} style={{ "--x": c, "--y": r } as CSSProperties} />),
              ...cells.map(([c, r]) => (
                <i key={`${area.id}-${c}-${r}`} className={`lw-chart-cell ${tint(area.state, area.shade)} ${depth(c, r)}`} style={{ "--x": c, "--y": r } as CSSProperties} />
              )),
            ];
          })}
          <i className="lw-chart-lines" />
          {titles.map(({ area, lines, font, at }) => (
            <span key={area.id} className={`lw-chart-area-name ${area.state ? `stated ${stateClass(area.state)}` : ""}`} data-label="" style={{ left: at.x, top: at.y, width: at.w, fontSize: font }}>
              {lines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i === lines.length - 1 && <i className="lw-more" />}
                </span>
              ))}
            </span>
          ))}
          {stops.length > 1 && (
            <svg className={`lw-chart-route ${stateClass(data.route?.state ?? "active")}`} viewBox={`0 0 ${columns} ${rows}`} preserveAspectRatio="none">
              <polyline points={stops.map(([x, y]) => `${x},${y}`).join(" ")} />
            </svg>
          )}
          {places.map(({ place, x, y }) => (
            <i
              key={place.id}
              className={`lw-chart-mark ${place.rank === "major" ? "major" : ""} ${place.state ? `stated ${stateClass(place.state)}` : ""}`}
              style={{ left: x * w, top: y * h }}
            />
          ))}
          {tags.map(({ place, box }) => (
            <span key={place.id} className="lw-chart-tag-at" style={{ left: box.x, top: box.y, width: box.w }}>
              <span className={`lc-blk value shade-2 lw-chart-tag ${stateClass(place.state ?? "normal")}`}>{place.tag}</span>
            </span>
          ))}
          {beside.map(({ place, at }) => (
            <span key={place.id} className={`lw-mapname ${place.rank === "major" ? "major" : ""} ${place.state ? `stated ${stateClass(place.state)}` : ""}`} style={{ left: at.x, top: at.y }}>
              {place.name}
            </span>
          ))}
          {plates.map(({ band, box, font, pad }, i) => (
            <span
              key={i}
              className={`lw-chart-band ${band.state ? `stated ${stateClass(band.state)}` : ""}`}
              style={{ left: box.x, top: box.y, width: box.w, height: box.h, padding: `0 ${pad}px`, fontSize: font }}
            >
              {band.label}
            </span>
          ))}
          <MapNames names={names} taken={keep} words={written} lines={along} lost={lost} w={w} h={h} />
          {chosen && (
            <span
              className={`lw-chart-chosen ${stateClass(data.chosen?.state ?? "active")}`}
              style={{ "--x": chosen.x, "--y": chosen.y, "--w": chosen.w, "--h": chosen.h } as CSSProperties}
            >
              <i />
              <i />
              <i />
              <i />
            </span>
          )}
          {chosenLabel && (
            <b className={`lw-chart-chosen-name ${stateClass(data.chosen?.state ?? "active")}`} style={{ left: chosenLabel.x, top: chosenLabel.y }}>
              {data.chosen?.label}
            </b>
          )}
          {nothing && <span className="lw-chart-empty">{data.empty ?? "No chart"}</span>}
        </div>
        {foot && (
          <div className="lw-chart-foot" style={{ width: Math.max(w, foots) }}>
            <span className="lw-chart-legend">
              {legend.map((item, i) => (
                <span key={i}>
                  <i className={`lw-chart-cell core ${tint(item.state, item.shade)}`} />
                  {item.label}
                </span>
              ))}
            </span>
            {scale && (
              <span className="lw-chart-scale" style={{ "--n": scale.cells } as CSSProperties}>
                <i />
                {scale.label}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
