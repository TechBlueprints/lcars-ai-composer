/**
 * Globe plot: a round world with a net of lines a little off its ground,
 * seen from over any place one asks for. Places by latitude and
 * longitude, tracks over the ground or high above it, a patch of ground
 * or a reach round a place, the side the sun lights, and up to three
 * things read out on cards beside it. With outlines of land the world is
 * solid, and so is one the sun lights; else one sees through it. The land
 * is the Earth's (earth.ts) or outlines in the data.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/globe-plot.md. Data: guide/widgets/globe-plot.schema.json.
 */

import { useMemo } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { EARTH } from "./earth";
import { linesWide, useFace } from "./face";
import { READ, fitWords, shareWords, useMeasured, useWords } from "./fit";
import { Field, leadLine, pathOf, useField, type Place } from "./ground";
import { MapNames, type MapName, type Taken } from "./names";
import "./GlobePlot.css";

export interface GlobePlace {
  id: string;
  name?: string;
  /** Latitude and longitude, in degrees. */
  at: Place;
  /** Its height over the ground, as a share of the world's radius. */
  up?: number;
  state?: State;
  rank?: "major" | "minor";
  lines?: string[];
  /** The `id` of a picture panel on the same screen that shows it. On a
   *  screen that is touched it then has a ring to touch, and a touch lights
   *  that picture for a moment (link.ts). */
  picture?: string;
}

export interface GlobeTrack {
  id: string;
  name?: string;
  /** 2 to 60 places on it, in order. Between two of them it takes the
   *  shortest way round the world. */
  points: Place[];
  /** How high it runs, as a share of the world's radius. */
  up?: number;
  /** How far along it the thing is, 0 to 1. */
  here?: number;
  state?: State;
}

export interface GlobeArea {
  id: string;
  name?: string;
  /** Its edge, or a place and how many degrees round it it reaches. */
  outline?: Place[];
  at?: Place;
  reach?: number;
  state?: State;
}

export interface GlobeCard {
  /** The place, track or area it reads out. */
  of: string;
  /** Left out, that thing's own name. */
  name?: string;
  rows?: Array<{ label: string; value: string }>;
  state?: State;
}

export interface GlobePlotData {
  /** What world it is. */
  name: string;
  /** The place in the middle. Left out, where the things on it are. */
  view?: Place;
  /** Degrees from one line of the net to the next. Left out, 15, or 30
   *  where the globe is small. */
  net?: number;
  /** Say the degrees at the globe's edge. */
  degrees?: boolean;
  /** Where the sun stands overhead (sunOver). Left out, no night side.
   *  Without land, the lit side is bare ground. */
  sun?: Place;
  /** The Earth's own land (earth.ts), or the outlines of a world of your
   *  own. With them the world is solid; a ring in a ring is a lake. */
  land?: "earth" | Place[][];
  areas?: GlobeArea[];
  tracks?: GlobeTrack[];
  places?: GlobePlace[];
  cards?: GlobeCard[];
  empty?: string;
}

/** A direction from the middle of the world: right, up, and towards us. */
type Way = [number, number, number];

/** How far the net stands off the ground, as a share of the radius. */
const OFF = 1.045;
const TURN = 2 * Math.PI;
const rad = (deg: number) => (deg * Math.PI) / 180;
const dot = (a: Way, b: Way) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Way, b: Way): Way => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mix = (a: Way, p: number, b: Way, q: number): Way => [a[0] * p + b[0] * q, a[1] * p + b[1] * q, a[2] * p + b[2] * q];
const unit = (a: Way): Way => mix(a, 1 / (Math.hypot(...a) || 1), a, 0);
const apart = (a: Way, b: Way) => Math.atan2(Math.hypot(...cross(a, b)), dot(a, b));

/** Where the sun stands overhead at a moment, as latitude and longitude,
 *  to a few hundredths of a degree: the Astronomical Almanac's short sum. */
export function sunOver(when: Date): Place {
  const days = when.getTime() / 86400000 - 10957.5;
  const g = rad(357.529 + 0.98560028 * days);
  const q = 280.459 + 0.98564736 * days;
  const long = rad(q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g));
  const tilt = rad(23.439 - 0.00000036 * days);
  const right = Math.atan2(Math.cos(tilt) * Math.sin(long), Math.cos(long));
  const turned = 280.46061837 + 360.98564736629 * days;
  return [(Math.asin(Math.sin(tilt) * Math.sin(long)) * 180) / Math.PI, ((((((right * 180) / Math.PI - turned) % 360) + 540) % 360) - 180)];
}

/** A place on a world of radius 1 that shows us `view` in its middle. */
const seenFrom = (view: Place) => {
  const [p0, l0] = [rad(view[0]), rad(view[1])];
  return (place: Place): Way => {
    const [p, l] = [rad(place[0]), rad(place[1]) - l0];
    return [Math.cos(p) * Math.sin(l), Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l), Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l)];
  };
};

/** The shortest way over the ground through places, in small steps. */
function overGround(stops: Way[], step = 2.5): Way[] {
  const out = stops.slice(0, 1);
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]];
    const angle = apart(a, b);
    const s = Math.sin(angle);
    const n = s < 1e-6 ? 1 : Math.max(1, Math.ceil(angle / rad(step)));
    for (let k = 1; k <= n; k++) out.push(k === n ? b : unit(mix(a, Math.sin((1 - k / n) * angle) / s, b, Math.sin((k / n) * angle) / s)));
  }
  return out;
}

/** The circle `reach` degrees round a place, its inside to the left. */
function ringRound(c: Way, reach: number): Way[] {
  const a = rad(Math.min(179, Math.max(0.2, reach)));
  const side = unit(cross(Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], c));
  const up = cross(c, side);
  return Array.from({ length: 120 }, (_, i) => {
    const t = (i / 120) * TURN;
    return mix(c, Math.cos(a), mix(side, Math.cos(t), up, Math.sin(t)), Math.sin(a));
  });
}

/** An outline with its inside, which is the smaller side, to the left. */
function leftward(outline: Place[]): Place[] {
  let sum = 0;
  outline.forEach(([lat, lon], i) => {
    const [lat2, lon2] = outline[(i + 1) % outline.length];
    sum += ((((lon2 - lon + 1260) % 360) - 180) * (2 + Math.sin(rad(lat)) + Math.sin(rad(lat2)))) / 2;
  });
  if (sum > 360) sum -= 720;
  if (sum < -360) sum += 720;
  return sum > 0 ? [...outline].reverse() : outline;
}

/** What shows of an outline on the side turned to us: closed loops, along
 *  the world's edge where the outline goes round it. The inside is to the
 *  left; `holds` says whether the world's nearest place is inside. */
function nearSide(ring: Way[], holds = false): Place[][] {
  const n = ring.length;
  const flat = (v: Way): Place => [v[0], v[1]];
  const edge = (from: number, span: number): Place[] => {
    const k = Math.max(1, Math.ceil(span / rad(3)));
    return Array.from({ length: k + 1 }, (_, i) => [Math.cos(from + (span * i) / k), Math.sin(from + (span * i) / k)]);
  };
  if (ring.every((v) => v[2] >= 0)) return [ring.map(flat)];
  const start = ring.findIndex((v, i) => v[2] >= 0 && ring[(i + n - 1) % n][2] < 0);
  if (start < 0) return holds ? [edge(0, TURN)] : [];
  // Where it crosses the edge, on the edge
  const crossing = (a: Way, b: Way): Place => {
    const v = mix(a, b[2] / (b[2] - a[2]), b, -a[2] / (b[2] - a[2]));
    const l = Math.hypot(v[0], v[1]) || 1;
    return [v[0] / l, v[1] / l];
  };
  const pieces: Place[][] = [];
  for (let k = 0; k < n; k++) {
    const [v, before] = [ring[(start + k) % n], ring[(start + k + n - 1) % n]];
    if (v[2] >= 0) {
      if (before[2] < 0) pieces.push([crossing(before, v)]);
      pieces[pieces.length - 1].push(flat(v));
    } else if (before[2] >= 0) pieces[pieces.length - 1].push(crossing(before, v));
  }
  // From where a piece leaves, along the edge to where the next one enters
  const angle = ([x, y]: Place) => Math.atan2(y, x);
  const enters = pieces.map((p) => angle(p[0]));
  const left = new Set(pieces.keys());
  const loops: Place[][] = [];
  while (left.size) {
    const first = [...left][0];
    const loop: Place[] = [];
    let i = first;
    do {
      left.delete(i);
      loop.push(...pieces[i]);
      const out = angle(pieces[i][pieces[i].length - 1]);
      const gaps = enters.map((a) => (((a - out) % TURN) + TURN) % TURN);
      const next = gaps.indexOf(Math.min(...gaps));
      loop.push(...edge(out, gaps[next]));
      i = next;
    } while (left.has(i));
    loops.push(loop);
  }
  return loops;
}

/** The middle of several directions; the first when they cancel out. */
const between = (ways: Way[]): Way => {
  const sum = ways.reduce((a, b) => mix(a, 1, b, 1), [0, 0, 0] as Way);
  return Math.hypot(...sum) < 0.05 ? ways[0] : unit(sum);
};

// A card, in hundredths of the screen's height
const HEAD = 2.2; // its name on one line
const RIM = 2.5; // over its name and under its last row, its edges too
const ROW = 2.7;
const LINE = 1.4; // one of several lines, at the least size that can be read or a little over
const MORE = 2.2; // the line that says how many rows are missing
/** The least a row's label is drawn, of its size. */
const LABEL_LEAST = READ / 1.6;

/** A value on a card, and how high its row is. `under`: too long to stand
 *  beside its label at a size that can be read, so it stands under it, each
 *  on this many lines. */
interface CardRow {
  label: string;
  value: string;
  high: number;
  under?: [label: number, value: number];
}

/** One value on a card, drawn smaller when it is too long. */
function Row({ label, value, under }: CardRow) {
  const ref = useMeasured<HTMLLIElement>(`${label}|${value}|${under}`, (el) => {
    const [name, figure] = [el.querySelector<HTMLElement>(":scope > span")!, el.querySelector<HTMLElement>(":scope > b")!];
    if (!under) return shareWords(figure, [name], { high: () => 0.0266 * window.innerHeight }, READ / 2, LABEL_LEAST);
    [name, figure].forEach((one, i) => fitWords([one], { high: () => (under[i] * LINE * window.innerHeight) / 100 }));
  });
  return (
    <li ref={ref} className={under ? "under" : undefined}>
      <span>
        <span className="lw-fit">{label}</span>
      </span>
      <b>
        <span className="lw-fit">{value}</span>
      </b>
    </li>
  );
}

function Card({ name, state, head, rows, more, style }: { name: string; state: State | undefined; head: number; rows: CardRow[]; more: number; style: { left: number; top: number; width: number } }) {
  const ref = useWords<HTMLHeadingElement>(name);
  return (
    <div className={`lw-globe-card ${state ? `stated ${stateClass(state)}` : ""}`} style={style}>
      <h4 ref={ref} style={head > HEAD ? { height: `${head}vh` } : undefined}>
        <span className="lw-fit">{name}</span>
      </h4>
      <ul style={rows.some((r) => r.under) ? { gridTemplateRows: rows.map((r) => `${r.high.toFixed(2)}vh`).join(" ") } : undefined}>
        {rows.map((r, i) => (
          <Row key={i} {...r} />
        ))}
      </ul>
      {more > 0 && <p>{more} more</p>}
    </div>
  );
}

/** The plot, as a grid item of a frame's body. */
export function GlobePlot({ row, data }: { row: string; data: GlobePlotData }) {
  const field = useField({});
  const { w, h, vh } = field;
  const places = (data.places ?? []).slice(0, 24);
  const tracks = (data.tracks ?? []).filter((t) => t.points?.length > 1).slice(0, 6);
  const areas = (data.areas ?? []).filter((a) => (a.outline?.length ?? 0) > 2 || a.at).slice(0, 6);
  const cards = (data.cards ?? []).slice(0, 3);
  const land = data.land === "earth" ? EARTH : (data.land ?? []).slice(0, 60);

  // --- Which way it is turned ---
  const home = seenFrom([0, 0]);
  const stand = (t: GlobeTrack): Place => t.points[Math.round(Math.min(1, Math.max(0, t.here ?? 0.5)) * (t.points.length - 1))];
  const lies = (id: string): Place | undefined => places.find((p) => p.id === id)?.at ?? tracks.filter((t) => t.id === id).map(stand)[0] ?? areas.filter((a) => a.id === id).map((a) => a.at ?? a.outline?.[0])[0];
  const view = useMemo((): Place => {
    if (data.view) return data.view;
    const read = cards.map((c) => lies(c.of)).filter((p): p is Place => Boolean(p));
    const all = read.length ? read : [...places.map((p) => p.at), ...tracks.map(stand)];
    if (all.length === 0) return data.sun ? [data.sun[0], data.sun[1] - 35] : [0, 0];
    const [x, y, z] = between(all.map(home));
    // The poles stay at the top and the foot
    return [Math.max(-60, Math.min(60, (Math.asin(y) * 180) / Math.PI)), (Math.atan2(x, z) * 180) / Math.PI];
    // Listed by content, not by identity: a feed hands over new data each
    // time. Everything read above follows from what is listed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify([data.view, data.sun, cards, places, tracks, areas])]);
  const seen = seenFrom(view);

  // --- How large, and where ---
  const high = Math.min(1, Math.max(0, ...places.map((p) => p.up ?? 0), ...tracks.map((t) => t.up ?? 0)));
  const out = Math.max(OFF, 1 + high);
  const beside = (data.degrees ? 4.4 : 0.8) * vh;
  const slot = h / Math.max(1, cards.length);
  const face = useFace(field.ref);
  /** How many lines a text needs on a card `across` wide, each at the least size that can be read; a word is never broken. */
  const rowsOf = (text: string, across: number) => [1, 2, 3, 4].find((n) => linesWide(text, n, (run) => face(run, 0.055)) * READ <= across) ?? 4;
  const inner = (wide: number) => wide / vh - 3.3;
  const nameOf = (card: GlobeCard) => card.name ?? places.find((p) => p.id === card.of)?.name ?? tracks.find((t) => t.id === card.of)?.name ?? areas.find((a) => a.id === card.of)?.name ?? card.of;
  const headOf = (card: GlobeCard, wide: number) => {
    const n = rowsOf(nameOf(card), inner(wide));
    return n > 1 ? n * LINE : HEAD;
  };
  // As wide as is usual; wider only where a long name would else stand on
  // more lines than its card has the height for
  const usual = cards.length ? Math.max(20 * vh, Math.min(31 * vh, w * 0.3)) : 0;
  const wide = [1, 1.2, 1.4, 1.6].map((n) => Math.max(usual, Math.min(usual * n, w * 0.45))).find((wide) => cards.every((card) => (RIM + headOf(card, wide) + 0.3) * vh <= slot)) ?? usual;
  const least = cards.length ? 5 * vh : 0;
  const R = Math.max(1, Math.min(h / 2 - (data.degrees ? 3 : 0.6) * vh, (w - wide - least) / 2 - beside) / out);
  const ball = 2 * (R * out + beside);
  const spare = Math.max(0, w - ball - wide - least);
  const gap = least + (cards.length ? spare * 0.3 : 0);
  const from = (w - ball - gap - wide) / 2;
  const [cx, cy] = [from + ball / 2, h / 2];
  const to = ([x, y]: Place | Way, s = 1): Place => [cx + x * R * s, cy - y * R * s];

  /** A line `s` radii from the middle, cut into what we see of it and what
   *  is behind the world. */
  const cut = (line: Way[], s = 1) => {
    const seenOf: Place[][] = [];
    const behind: Place[][] = [];
    let last: boolean | null = null;
    line.forEach((v, i) => {
      const front = v[2] >= 0 || Math.hypot(v[0], v[1]) * s >= 1;
      const into = front ? seenOf : behind;
      if (front !== last) into.push(i ? [to(line[i - 1], s)] : []);
      into[into.length - 1].push(to(v, s));
      last = front;
    });
    return { seen: seenOf, behind };
  };

  // --- The net, the land and the night ---
  const each = data.net && data.net >= 5 ? Math.min(90, data.net) : R > 18 * vh ? 15 : 30;
  const solid = land.length > 0 || Boolean(data.sun);
  const net = useMemo(() => {
    const top = Math.ceil(90 / each) * each - each;
    const steps = (a: number, b: number) => Array.from({ length: Math.ceil((b - a) / 3) + 1 }, (_, i) => Math.min(b, a + i * 3));
    const uprights = Array.from({ length: Math.floor(360 / each) }, (_, i) => i * each).map((lon) => {
      // Four of them reach the poles; the others stop at the last level line
      const end = lon % 90 === 0 ? 90 : top;
      return steps(-end, end).map((lat) => seen([lat, lon]));
    });
    const levels = Array.from({ length: Math.floor((2 * top) / each) + 1 }, (_, i) => -top + i * each).map((lat) => ({ lat, line: steps(0, 360).map((lon) => seen([lat, lon])) }));
    return { uprights, levels };
    // `seen` is made anew on every drawing, and follows from the view alone
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [each, view[0], view[1]]);
  const coasts = useMemo(
    () => land.flatMap((outline) => (outline.length > 2 ? nearSide(overGround([...leftward(outline), leftward(outline)[0]].map(seen), 4).slice(0, -1)) : [])),
    // `land` is the data's own land, cut to length, and `seen` follows from the view
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data.land, view[0], view[1]],
  );
  const lines = [...net.uprights, ...net.levels.filter((l) => l.lat !== 0).map((l) => l.line)].map((line) => cut(line, OFF));
  const equator = cut(net.levels.find((l) => l.lat === 0)?.line ?? [], OFF);
  const dark = data.sun ? unit(mix(seen(data.sun), -1, [0, 0, 0], 0)) : null;
  // Dusk is where the sun is no more than 12 degrees under the horizon
  const night = dark ? [90, 78].flatMap((reach) => nearSide(ringRound(dark, reach), apart(dark, [0, 0, 1]) < rad(reach)).map((loop) => ({ reach, loop }))) : [];
  const closed = (loops: Place[][]) => loops.map((loop) => `${pathOf(loop.map((p) => to(p)))}Z`).join("");

  // --- The degrees, where the net's lines meet the world's edge ---
  const [a0, l0] = view;
  const said: Array<{ text: string; x: number; y: number; side: string }> = [];
  if (data.degrees) {
    const degree = (n: number, plus: string, minus: string) => `${Math.abs(n)}°${n > 0 ? ` ${plus}` : n < 0 ? ` ${minus}` : ""}`;
    const every = Math.max(30, each);
    for (let lat = -60; lat <= 60; lat += every) {
      const c = -Math.tan(rad(a0)) * Math.tan(rad(lat));
      if (Math.abs(c) >= 0.98) continue;
      const v = seen([lat, l0 - (Math.acos(c) * 180) / Math.PI]);
      const [x, y] = to(v, OFF);
      said.push({ text: degree(lat, "N", "S"), x: x + v[0] * vh, y: y - v[1] * vh, side: "left" });
    }
    for (let k = 0; k * every < 360; k++) {
      const lon = ((k * every + 180) % 360) - 180;
      const off = ((lon - l0 + 900) % 360) - 180;
      // Along the lower right edge, or on the equator when we look straight at it
      if (Math.abs(a0) >= 15 ? off < 4 || off > 86 : Math.abs(off) > 62) continue;
      const v = Math.abs(a0) >= 15 ? seen([(Math.atan(-Math.cos(rad(off)) / Math.tan(rad(a0))) * 180) / Math.PI, lon]) : seen([0, lon]);
      const [x, y] = to(v, OFF);
      said.push(Math.abs(a0) >= 15 ? { text: degree(lon, "E", "W"), x: x + v[0] * vh, y: y - v[1] * vh, side: "right" } : { text: degree(lon, "E", "W"), x: x + 0.6 * vh, y: y + 1.3 * vh, side: "on" });
    }
  }

  // --- What lies on it ---
  const patches = areas.map((area) => {
    const c = area.at ? seen(area.at) : null;
    const reach = Math.min(170, Math.max(0.5, area.reach ?? 5));
    const loops = area.outline && area.outline.length > 2 ? nearSide(overGround([...leftward(area.outline), leftward(area.outline)[0]].map(seen), 4).slice(0, -1)) : c ? nearSide(ringRound(c, reach), apart(c, [0, 0, 1]) < rad(reach)) : [];
    const middle = c ?? between((area.outline ?? []).map(seen));
    // The name stands in the middle of what shows
    const all = loops.flat();
    const spot: Place = middle[2] > 0.2 || all.length === 0 ? [middle[0], middle[1]] : [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length];
    return { area, loops, middle, spot: to(spot), shows: loops.length > 0, named: Boolean(area.name) && loops.length > 0 && middle[2] > 0.15 };
  });
  const ways = tracks.map((track) => {
    const s = 1 + Math.min(1, Math.max(0, track.up ?? 0));
    const line = overGround(track.points.slice(0, 60).map(seen));
    const run = [0];
    for (let i = 1; i < line.length; i++) run.push(run[i - 1] + apart(line[i - 1], line[i]));
    const all = run[run.length - 1] || 1;
    const share = Math.min(1, Math.max(0, track.here ?? 0.5)) * all;
    const i = Math.max(1, run.findIndex((n) => n >= share));
    const t = (share - run[i - 1]) / (run[i] - run[i - 1] || 1);
    const at = unit(mix(line[i - 1], 1 - t, line[i], t));
    const [p, q] = [to(line[i - 1], s), to(line[i], s)];
    const heading = (Math.atan2(q[0] - p[0], -(q[1] - p[1])) * 180) / Math.PI;
    const placed = track.here !== undefined;
    return { track, s, at, heading, placed, line, past: cut(placed ? [...line.slice(0, i), at] : line, s), ahead: placed ? cut([at, ...line.slice(i)], s) : null };
  });
  const dots = places.map((place) => {
    const s = 1 + Math.min(1, Math.max(0, place.up ?? 0));
    const v = seen(place.at);
    const shows = v[2] >= 0 || Math.hypot(v[0], v[1]) * s >= 1;
    const [x, y] = to(v, s);
    return { place, v, s, shows, x, y, foot: to(v), stem: s > 1.001 && v[2] >= 0 };
  });

  // --- The cards, and the line from each to what it reads out ---
  const cardX = w - from - wide;
  const most = Math.max(0, Math.min(5, Math.floor((slot - 1.6 * vh - 5 * vh) / (2.7 * vh))));
  const read = cards.map((card) => {
    const dotted = dots.find((d) => d.place.id === card.of);
    const tracked = ways.find((t) => t.track.id === card.of);
    const patched = patches.find((p) => p.area.id === card.of);
    const [v, s] = dotted ? [dotted.v, dotted.s] : tracked ? [tracked.at, tracked.s] : patched ? [patched.middle, 1] : [null, 1];
    const hidden = Boolean(v && !(v[2] >= 0 || Math.hypot(v[0], v[1]) * s >= 1)) && !(patched?.shows && !dotted && !tracked);
    const flat = v ? Math.hypot(v[0], v[1]) : 0;
    // What is behind the world is marked at the edge nearest to it
    const at = !v ? null : hidden ? to(flat < 0.01 ? [1, 0] : [v[0] / flat, v[1] / flat], OFF) : patched && !dotted && !tracked ? patched.spot : to(v, s);
    const thing = dotted?.place ?? tracked?.track ?? patched?.area;
    // Each row beside its label where both can be read there, else under it
    const across = inner(wide);
    const all = [...(hidden ? [{ label: "Now", value: "Far side" }] : []), ...(card.rows ?? [])].map(({ label, value }): CardRow => {
      const run = (text: string) => face(text, 0.055) * READ;
      if (run(label) + 1.2 + linesWide(value, 2, run) <= across) return { label, value, high: ROW };
      const under: [number, number] = [rowsOf(label, across), rowsOf(value, across)];
      return { label, value, high: (under[0] + under[1]) * LINE + 0.8, under };
    });
    const head = headOf(card, wide);
    const room = slot / vh - 1.6 - 0.3 - RIM - head;
    const sum = (list: CardRow[]) => list.reduce((n, r) => n + r.high, 0);
    let rows = all.slice(0, most);
    // Higher rows leave room for fewer: then the card says how many are missing
    if (head > HEAD || rows.some((r) => r.under)) while (rows.length && sum(rows) + (rows.length < all.length ? MORE : 0) > room) rows = rows.slice(0, -1);
    const more = rows.length < Math.min(most, all.length) && (rows.length || room >= MORE) ? all.length - rows.length : 0;
    return { card, at, hidden, name: nameOf(card), state: card.state ?? thing?.state, head, rows, more, high: (RIM + head + sum(rows) + (more ? MORE : 0)) * vh };
  });
  // In the order that keeps the lines apart, clear of the places, and
  // then the shortest; all a little higher or lower where that helps
  const joint = (i: number, tall: number, shift: number) => (i + 0.5) * slot - tall / 2 + 2.2 * vh + shift;
  const loose = Math.max(0, (slot - Math.max(0, ...read.map((r) => r.high))) / 2 - 0.8 * vh);
  const shifts = [0, -2.2, 2.2, -4.4, 4.4].map((n) => n * vh).filter((n) => Math.abs(n) <= loose);
  const orders = read.reduce<number[][]>((all, _, n) => all.flatMap((o) => Array.from({ length: n + 1 }, (_, k) => [...o.slice(0, k), n, ...o.slice(k)])), [[]]);
  const marks: Place[] = [...dots.filter((d) => d.shows).map((d): Place => [d.x, d.y]), ...ways.filter((t) => t.placed && t.at[2] > 0).map((t) => to(t.at, t.s)), ...patches.filter((p) => p.named).map((p) => p.spot)];
  const cost = ({ order, shift }: { order: number[]; shift: number }) => {
    const legs = order.flatMap((r, i) => {
      const { at, high: tall } = read[r];
      return at ? [{ x: at[0], y: at[1], j: joint(i, tall, shift) }] : [];
    });
    let sum = legs.reduce((n, l) => n + Math.abs(l.y - l.j), Math.abs(shift));
    for (const { x, y, j } of legs)
      for (const [mx, my] of marks) {
        if (Math.hypot(mx - x, my - y) < vh) continue;
        if ((mx > x - 2 * vh && Math.abs(my - j) < 2 * vh) || (Math.abs(mx - x) < 2 * vh && (my - y) * (my - j) < 0)) sum += 0.6 * h;
      }
    for (const a of legs) for (const b of legs) if (a !== b && b.x > a.x && (b.y - a.j) * (b.j - a.j) < 0) sum += 10 * h;
    return sum;
  };
  const { order, shift } = orders.flatMap((o) => shifts.map((n) => ({ order: o, shift: n }))).map((c) => ({ ...c, cost: cost(c) })).reduce((best, c) => (c.cost < best.cost ? c : best));
  const clearOf = 1.3 * vh;
  const leads = order.map((r, i) => {
    const it = read[r];
    const level = joint(i, it.high, shift);
    const top = level - 2.2 * vh;
    const end = it.at && (Math.abs(level - it.at[1]) > clearOf * 1.4 ? ([it.at[0], it.at[1] + Math.sign(level - it.at[1]) * clearOf] as Place) : ([it.at[0] + clearOf, level] as Place));
    return { ...it, level, top, end };
  });

  const inside = (area: { name?: string }, spot: Place) => ({ x: spot[0] - [...(area.name ?? "")].length * 0.6 * vh, y: spot[1] - 1.1 * vh, w: [...(area.name ?? "")].length * 1.2 * vh, h: 2.2 * vh });
  const boxes = patches.flatMap(({ area, spot, named }) => (named ? [inside(area, spot)] : []));
  const degrees = said.filter(({ x, y, side }) => side !== "on" || !boxes.some((b) => x + 4 * vh > b.x && x < b.x + b.w && Math.abs(y - b.y - b.h / 2) < 2 * vh));
  const names: MapName[] = [
    ...dots.flatMap(({ place, shows, x, y }) => (shows && place.name ? [{ id: place.id, name: place.name, lines: place.lines, x, y, clear: (place.rank === "major" ? 1.7 : 1.3) * vh, rank: place.rank, state: place.state, picture: place.picture }] : [])),
    ...ways.flatMap(({ track, at, s }) => {
      if (!track.name || !(at[2] >= 0 || Math.hypot(at[0], at[1]) * s >= 1)) return [];
      const [x, y] = to(at, s);
      return [{ id: track.id, name: track.name, x, y, clear: 1.7 * vh, state: track.state }];
    }),
  ];
  const taken: Taken[] = cards.length ? [{ x: cardX - 1 * vh, y: 0, w: w - cardX + 1 * vh, h }] : [];
  // A name keeps out of the cards' column; one in trouble may stand in it,
  // between the cards, but never on a card: its words are the widget's own
  const plates: Taken[] = leads.map(({ top, high }) => ({ x: cardX - 0.6 * vh, y: top - 0.4 * vh, w: wide + 0.6 * vh, h: high + 0.8 * vh }));
  const soft: Place[] = [
    ...ways.flatMap(({ past, ahead }) => [...past.seen, ...(ahead?.seen ?? [])].flat()),
    ...leads.flatMap(({ end, level }): Place[] => (end ? [...Array.from({ length: 24 }, (_, i): Place => [end[0] + (i % 2 ? 0.7 : -0.7) * vh, end[1] + ((level - end[1]) * i) / 24]), ...Array.from({ length: 16 }, (_, i): Place => [end[0] + ((cardX - end[0]) * i) / 16, level])] : [])),
  ];
  const nothing = places.length + tracks.length + areas.length === 0;
  const count = places.length + tracks.length + areas.length;

  return (
    <div className={`lc-b lc-panel lw-room lw-globe ${solid ? "solid" : ""} ${solid && land.length === 0 ? "bare" : ""}`} style={{ gridRow: row }} role="img" aria-label={`${data.name}: ${count} ${count === 1 ? "thing" : "things"} on it`}>
      <Field field={field}>
        <svg className="lw-draw" viewBox={`0 0 ${w} ${h}`}>
          <circle className="lw-globe-sea" cx={cx} cy={cy} r={R} />
          {!solid && <path className="lw-globe-net behind" d={pathOf(...lines.flatMap((l) => l.behind), ...equator.behind)} />}
          {!solid && ways.map(({ track, past, ahead }) => <path key={track.id} className={`lw-globe-way behind ${stateClass(track.state ?? "active")}`} d={pathOf(...past.behind, ...(ahead?.behind ?? []))} />)}
          {coasts.length > 0 && <path className="lw-globe-land" d={closed(coasts)} />}
          {night.map(({ reach, loop }, i) => (
            <path key={`${reach}-${i}`} className="lw-globe-night" d={closed([loop])} />
          ))}
          <circle className="lw-globe-edge" cx={cx} cy={cy} r={R} />
          {patches.map(({ area, loops }) => (
            <path key={area.id} className={`lw-globe-patch ${area.state ? `stated ${stateClass(area.state)}` : ""}`} d={closed(loops)} />
          ))}
          <circle className="lw-globe-net" cx={cx} cy={cy} r={R * OFF} />
          <path className="lw-globe-net" d={pathOf(...lines.flatMap((l) => l.seen))} />
          <path className="lw-globe-net equator" d={pathOf(...equator.seen)} />
          {dots.map(({ place, stem, foot, x, y }) => (stem ? <path key={place.id} className={`lw-globe-stem ${place.state ? `stated ${stateClass(place.state)}` : ""}`} d={`M${foot[0].toFixed(1)} ${foot[1].toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`} /> : null))}
          {ways.map(({ track, past, ahead }) => (
            <g key={track.id} className={stateClass(track.state ?? "active")}>
              <path className={`lw-globe-way ${ahead ? "past" : ""}`} d={pathOf(...past.seen)} />
              {ahead && <path className="lw-globe-way ahead" d={pathOf(...ahead.seen)} />}
            </g>
          ))}
          {leads.map(({ card, end, level, state }) => (end ? <path key={card.of} className={`lw-globe-lead ${state ? `stated ${stateClass(state)}` : ""}`} d={leadLine(end, cardX, level, vh)} /> : null))}
          {dots.map(({ place, shows, x, y }) =>
            shows ? (
              <g key={place.id} className={`lw-globe-dot ${place.state ? `stated ${stateClass(place.state)}` : place.rank === "major" ? "major" : ""}`}>
                <circle cx={x} cy={y} r={(place.rank === "major" ? 0.65 : 0.55) * vh} />
                {place.rank === "major" && <circle className="ring" cx={x} cy={y} r={1.2 * vh} />}
              </g>
            ) : null,
          )}
          {ways.map(({ track, at, s, heading, placed }) => {
            if (!placed || !(at[2] >= 0 || Math.hypot(at[0], at[1]) * s >= 1)) return null;
            const [x, y] = to(at, s);
            return <path key={track.id} className={`lw-globe-thing ${stateClass(track.state ?? "active")}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading.toFixed(1)}) scale(${(vh * 1.05).toFixed(3)})`} d="M0 -1.25L0.95 1.05L0 0.55L-0.95 1.05Z" />;
          })}
          {leads.map(({ card, at, hidden, state }) => (at && hidden ? <circle key={card.of} className={`lw-globe-away ${state ? `stated ${stateClass(state)}` : ""}`} cx={at[0]} cy={at[1]} r={0.7 * vh} /> : null))}
        </svg>
        {degrees.map(({ text, x, y, side }) => (
          <span key={`${side}${text}`} className={`lw-globe-degree ${side}`} data-label="1" style={{ left: x, top: y }}>
            {text}
          </span>
        ))}
        {patches.map(({ area, spot, named }) =>
          named ? (
            <span key={area.id} className={`lw-globe-patch-name ${area.state ? `stated ${stateClass(area.state)}` : ""}`} data-label="" style={{ left: spot[0], top: spot[1] }}>
              {area.name}
              <i className="lw-more" />
            </span>
          ) : null,
        )}
        <MapNames names={names} taken={taken} words={plates} lines={soft} w={w} h={h} />
        {leads.map(({ card, name, state, head, rows, more, top }) => (
          <Card key={card.of} name={name} state={state} head={head} rows={rows} more={more} style={{ left: cardX, top, width: wide }} />
        ))}
        {nothing && (
          <span className="lw-globe-empty" data-label="fixed" style={{ left: cx, maxWidth: 2 * Math.min(cx, w - cx) }}>
            {data.empty ?? `Nothing on ${data.name}`}
          </span>
        )}
      </Field>
    </div>
  );
}
