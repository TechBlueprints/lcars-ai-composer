/**
 * Level plan: the levels of one building or vehicle, and the chosen one
 * seen from above. A tab for each level, a band beside it that says how
 * far the level reaches and where on it something is wrong, and the plan
 * of the chosen level with every room named. A name stands in its room
 * where it fits, else at the plan's side with a thin line to the room. It
 * knows no subject: a house, a trailer with its roof and its underfloor,
 * a campground building.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/level-plan.md. Data: guide/widgets/level-plan.schema.json.
 */

import { useMemo, useReducer, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { READ, drawWords, fitWords, useMeasured, useWords, type Fitting } from "./fit";
import { ScaleBar, drawn, leadLine, pathOf, useBox, type Place } from "./ground";
import { useRemeasure } from "./remeasure";
import { MapNames, grave } from "./names";
import "./LevelPlan.css";

export interface LevelRoom {
  id: string;
  name: string;
  /** Left, top, width and height, in the plan's unit. */
  box?: [number, number, number, number];
  /** Or its outline, corner after corner, for a room that is no box. */
  outline?: Place[];
  /** One short reading under the name. */
  value?: string;
  state?: State;
  /** Drawn as steps. */
  stairs?: boolean;
}

export interface Level {
  id: string;
  name: string;
  /** A few words on the level as a whole. */
  note?: string;
  rooms: LevelRoom[];
  /** Ways in: the place on the wall, and the way one goes in, in degrees
   *  clockwise from the top of the plan. Drawn as a small triangle just
   *  outside. */
  ways?: Array<{ at: Place; heading: number; state?: State }>;
  /** Things in the rooms. */
  points?: Array<{ id: string; name: string; at: Place; state?: State; rank?: "major" | "minor" }>;
}

export interface LevelPlanData {
  /** From the top one down. All on one grid, so that a place lies over
   *  the place below it. */
  levels: Level[];
  /** The id of the level shown. Left out, the first. */
  chosen?: string;
  /** Where we are. */
  here?: { level: string; at: Place; heading?: number; name?: string };
  /** What one unit is: "m". Left out, no scale is drawn. */
  unit?: string;
  empty?: string;
}

const GRAVE: State[] = ["crisis", "serious", "warning", "concern", "await"];
/** The gravest state on a level: its tab wears it whichever is shown. */
const gravest = (level: Level) => GRAVE.find((t) => level.rooms.some((r) => r.state === t) || level.points?.some((p) => p.state === t));

const cornersOf = (room: LevelRoom): Place[] => {
  if (room.outline && room.outline.length > 2) return room.outline;
  const [x, y, w, h] = room.box ?? [0, 0, 0, 0];
  return w > 0 && h > 0 ? [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] : [];
};

/** Where an outline is cut by a level line (axis 1) or an upright (0). */
function cuts(outline: Place[], axis: 0 | 1, at: number): Array<[number, number]> {
  const other = 1 - axis;
  const found: number[] = [];
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    if (a[axis] > at !== b[axis] > at) found.push(a[other] + ((b[other] - a[other]) * (at - a[axis])) / (b[axis] - a[axis]));
  });
  found.sort((a, b) => a - b);
  return found.flatMap((n, i) => (i % 2 === 0 && i + 1 < found.length ? [[n, found[i + 1]] as [number, number]] : []));
}

/** Where words of one size stand in a room: on the widest clear run, near
 *  the middle, and off what else is in the room. Null when nowhere. */
function placeIn(outline: Place[], wide: number, high: number, spots: Place[], keep: number): Place | null {
  const ys = outline.map((p) => p[1]);
  const [top, foot] = [Math.min(...ys) + high / 2, Math.max(...ys) - high / 2];
  let best: { at: Place; worth: number } | null = null;
  for (let k = 0; k <= 16 && foot >= top; k++) {
    const y = top + ((foot - top) * k) / 16;
    const rows = [y - high / 2 + 0.01, y, y + high / 2 - 0.01].map((n) => cuts(outline, 1, n));
    for (const [a, b] of rows[1]) {
      const run = (row: Array<[number, number]>) => row.find(([c, d]) => c <= (a + b) / 2 && d >= (a + b) / 2) ?? [0, 0];
      const [from, to] = [Math.max(a, run(rows[0])[0], run(rows[2])[0]), Math.min(b, run(rows[0])[1], run(rows[2])[1])];
      if (to - from < wide) continue;
      for (const x of [(from + to) / 2, from + wide / 2, to - wide / 2]) {
        const on = spots.some(([sx, sy]) => Math.abs(sx - x) < wide / 2 + keep && Math.abs(sy - y) < high / 2 + keep);
        const worth = Math.min(to - from, wide * 2) - Math.abs(k - 8) * high * 0.12 - Math.abs(x - (from + to) / 2) * 0.5;
        if (!on && (!best || worth > best.worth)) best = { at: [x, y], worth };
      }
    }
  }
  return best && best.at;
}

/** A name on one line, and on two, broken where the halves are most even. */
function broken(name: string): string[][] {
  const words = name.split(" ");
  const pairs = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  pairs.sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length));
  return [[name], ...pairs.slice(0, 1)];
}

type Side = "left" | "right";
interface Said {
  room: LevelRoom;
  x: number;
  y: number;
  size: number;
  lines: string[];
}
interface Led {
  room: LevelRoom;
  side: Side;
  /** The dot in the room, and the level its name stands at. */
  dot: Place;
  y: number;
}

type Edge = Record<"left" | "right" | "top" | "foot", number>;

/** Where everything stands: names in their rooms, the rest at the sides.
 *  The names at the sides have their reading beside them; where that takes
 *  too much of the width, under them; and then they are drawn smaller. */
function layOut(...given: [Level, Place[], Edge, { x: number; y: number; w: number; h: number }, { w: number; h: number; vh: number }, (text: string, size: number) => number]) {
  const w = given[4].w;
  const beside = attempt(...given, false, 1.8);
  if (beside.sides <= w * 0.4) return beside;
  const under = attempt(...given, true, 1.8);
  return under.sides <= w * 0.55 ? under : attempt(...given, true, 1.5);
}

const urgent = (state?: State) => (grave(state) ? 4 - grave(state) : state && state !== "normal" ? 4 : 5);

function attempt(level: Level, spots: Place[], rim: Edge, bounds: { x: number; y: number; w: number; h: number }, box: { w: number; h: number; vh: number }, wide: (text: string, size: number) => number, under: boolean, small: number) {
  const { w, h, vh } = box;
  const pitch = (under ? 4.6 : 2.7) * vh;
  let edge = rim;
  for (let pass = 0; ; pass++) {
    const scale = Math.max(0.001, Math.min((w - edge.left - edge.right) / bounds.w, (h - edge.top - edge.foot) / bounds.h));
    const x0 = edge.left + (w - edge.left - edge.right - bounds.w * scale) / 2 - bounds.x * scale;
    const y0 = edge.top + (h - edge.top - edge.foot - bounds.h * scale) / 2 - bounds.y * scale;
    const put = ([x, y]: Place): Place => [x0 + x * scale, y0 + y * scale];
    const plan = { left: x0 + bounds.x * scale, right: x0 + (bounds.x + bounds.w) * scale, top: y0 + bounds.y * scale, foot: y0 + (bounds.y + bounds.h) * scale };
    const rooms = level.rooms.flatMap((room) => {
      const poly = cornersOf(room).map(put);
      return poly.length ? [{ room, poly }] : [];
    });
    const marks = spots.map(put);

    // In its room, at one of two sizes, on one line or two
    const said: Said[] = [];
    const out: typeof rooms = [];
    for (const r of rooms) {
      const below = r.room.value ? 2.1 * vh : 0;
      let placed = false;
      for (const size of [2.3 * vh, 1.8 * vh])
        for (const lines of broken(r.room.name)) {
          if (placed) continue;
          const words = Math.max(...lines.map((l) => wide(l, size)), r.room.value ? wide(r.room.value, 1.8 * vh) : 0);
          const at = placeIn(r.poly, words + 1.4 * vh, lines.length * size * 1.12 + below + 0.8 * vh, marks, 1.6 * vh);
          if (!at) continue;
          said.push({ room: r.room, x: at[0], y: at[1], size, lines });
          placed = true;
        }
      if (!placed && !r.room.stairs) out.push(r);
    }

    // The others get a line: level when no room lies between, else up or
    // down out of the plan and then level, whichever crosses the fewest
    const led: Array<Led & { way: "level" | "up" | "down" }> = [];
    for (const r of out) {
      const [x, y] = placeIn(r.poly, 0.8 * vh, 0.8 * vh, marks, 1 * vh) ?? r.poly[0];
      const others = rooms.filter((o) => o !== r);
      const over = (axis: 0 | 1, from: number, past: (a: number) => boolean) => others.filter((o) => cuts(o.poly, axis, from).some(([a, b]) => past((a + b) / 2))).length;
      const ways = [
        { way: "level" as const, side: "left" as const, cost: over(1, y, (m) => m < x) * 10 + (x - plan.left) / vh / 10 },
        { way: "level" as const, side: "right" as const, cost: over(1, y, (m) => m > x) * 10 + (plan.right - x) / vh / 10 },
        ...(["up", "down"] as const).map((way) => ({ way, side: (x < (plan.left + plan.right) / 2 ? "left" : "right") as Side, cost: 4 + over(0, x, way === "up" ? (m) => m < y : (m) => m > y) * 10 + (way === "up" ? y - plan.top : plan.foot - y) / vh / 10 })),
      ].sort((a, b) => a.cost - b.cost);
      led.push({ room: r.room, dot: [x, y], y, ...ways[0] });
    }
    // Names at one side keep apart; above and below the plan the rows are
    // nested, the longest line outermost, so that no two lines cross
    const rows = { up: 0, down: 0 };
    for (const side of ["left", "right"] as const) {
      const far = (l: Led) => (side === "left" ? l.dot[0] : -l.dot[0]);
      const level = led.filter((l) => l.side === side && l.way === "level").sort((a, b) => a.y - b.y || far(a) - far(b));
      level.forEach((l, i) => {
        if (i > 0) l.y = Math.max(l.y, level[i - 1].y + pitch);
      });
      const spare = level.length ? level[level.length - 1].y - (h - 1.4 * vh) : 0;
      if (spare > 0) for (let i = level.length - 1; i >= 0; i--) level[i].y = Math.min(level[i].y, h - 1.4 * vh - (level.length - 1 - i) * pitch);
      for (const way of ["up", "down"] as const) {
        // As many rows as may stand above or below the plan; rooms in a
        // state come first, and the others go without a name
        const most = Math.max(0, Math.floor((h * 0.4 - rim[way === "up" ? "top" : "foot"]) / pitch));
        const mine = led.filter((l) => l.side === side && l.way === way).sort((a, b) => urgent(a.room.state) - urgent(b.room.state));
        for (const l of mine.slice(most)) led.splice(led.indexOf(l), 1);
        const turned = mine.slice(0, most).sort((a, b) => far(a) - far(b));
        turned.forEach((l, i) => {
          if (i > 0 && Math.abs(turned[i - 1].dot[0] - l.dot[0]) < 0.9 * vh) l.dot = [turned[i - 1].dot[0] + (side === "left" ? 0.9 : -0.9) * vh, l.dot[1]];
          l.y = way === "up" ? plan.top - rim.top - pitch * 0.45 - i * pitch : plan.foot + rim.foot + pitch * 0.45 + i * pitch;
        });
        rows[way] = Math.max(rows[way], turned.length);
      }
    }
    // What is off the plan's room, or on another's name, goes without one
    const span = (l: Led) => [l.y - 0.62 * small * vh, l.y + (under && l.room.value ? 1.66 : 0.56) * small * vh];
    const shown: Led[] = [];
    for (const l of [...led].sort((a, b) => urgent(a.room.state) - urgent(b.room.state))) {
      const [top, foot] = span(l);
      if (top < 0 || foot > h || shown.some((o) => o.side === l.side && span(o)[0] < foot && span(o)[1] > top)) led.splice(led.indexOf(l), 1);
      else shown.push(l);
    }
    const list = (side: Side) => Math.max(0, ...led.filter((l) => l.side === side).map((l) => {
      const [name, value] = [wide(l.room.name, small * vh), l.room.value ? wide(l.room.value, small * vh) : 0];
      return under ? Math.max(name, value) : name + (value && value + 1 * vh);
    }));
    const need = {
      left: list("left") ? list("left") + rim.left + 2.6 * vh : 0,
      right: list("right") ? list("right") + rim.right + 2.6 * vh : 0,
      top: rows.up ? rows.up * pitch + rim.top : 0,
      foot: rows.down ? rows.down * pitch + rim.foot : 0,
    };
    const more = (Object.keys(need) as Array<keyof typeof need>).some((k) => need[k] > edge[k] + 0.5);
    if (!more || pass === 6) return { scale, plan, rim, put, rooms, said, led, under, small, sides: edge.left + edge.right, missed: out.length - led.length };
    edge = { left: Math.max(edge.left, need.left), right: Math.max(edge.right, need.right), top: Math.min(h * 0.4, Math.max(edge.top, need.top)), foot: Math.min(h * 0.4, Math.max(edge.foot, need.foot)) };
  }
}

/** The level's name, what is said of it, and how many rooms have no name:
 *  each is read whole. In a narrow head the name is drawn smaller, then the
 *  others stand on a line under it, then all of them are smaller. */
function Head({ name, note, missed, children }: { name: string; note?: string; missed: number; children: ReactNode }) {
  const ref = useMeasured<HTMLDivElement>(`${name}|${note}|${missed}`, (el) => {
    const [title, rest] = [":scope > h4", ":scope > :is(.note, .missed)"].map((c) => [...el.querySelectorAll<HTMLElement>(c)]);
    const parts = [...el.children] as HTMLElement[];
    el.removeAttribute("data-rows");
    drawWords(rest);
    for (const share of [1, 0.9, 0.8, 0.7]) {
      drawWords(title, share);
      // (what runs out at the left is in no scroll width)
      if (parts.reduce((sum, p) => sum + p.offsetWidth, 0) + (parts.length - 1) * parseFloat(getComputedStyle(el).columnGap) <= el.clientWidth + 1) return;
    }
    el.setAttribute("data-rows", "");
    // Each of the others no smaller than can be read, while there is a way
    const least = rest.map((one) => (READ * window.innerHeight) / 100 / parseFloat(getComputedStyle(one).fontSize));
    for (let share = 1; share > 0.08; share -= share > 0.3 ? 0.05 : 0.02) {
      drawWords(title, share);
      rest.forEach((one, i) => drawWords([one], Math.min(1, Math.max(share * 1.3, share > 0.4 ? least[i] : 0))));
      // The scale and the name, then no more than two lines of the others
      if (el.offsetHeight <= 0.085 * window.innerHeight && parts.every((p) => p.offsetWidth <= el.clientWidth + 1)) return;
    }
  });
  return (
    <div ref={ref} className="lw-level-head">
      {children}
      {note && <span className="note">{note}</span>}
      {missed > 0 && <span className="missed">{missed} {missed === 1 ? "room" : "rooms"} unnamed</span>}
      <h4>{name}</h4>
    </div>
  );
}

/** How a level's name is fitted on its tab, and how wide the tabs may be, in hundredths of the screen's height. */
const ON_TAB: Fitting = { min: 0.55, high: "parent" };
const TABS = [15, 17, 19, 21, 23];

function Tab({ level, chosen, bounds, here, onPress }: { level: Level; chosen: boolean; bounds: { x: number; w: number }; here: boolean; onPress?: () => void }) {
  const words = useWords<HTMLSpanElement>(level.name, ON_TAB);
  const worstOf = gravest(level);
  const state = stateClass(worstOf ?? (chosen ? "active" : "normal"));
  const inner = (
    <span ref={words} className="lw-level-name">
      <span className="lw-fit">{level.name}</span>
    </span>
  );
  const spans = level.rooms.flatMap((r) => {
    const xs = cornersOf(r).map(([x]) => x);
    return xs.length ? [{ r, from: Math.min(...xs), to: Math.max(...xs) }] : [];
  });
  const share = (x: number) => `${(((x - bounds.x) / bounds.w) * 100).toFixed(2)}%`;
  const [from, to] = [Math.min(...spans.map((s) => s.from)), Math.max(...spans.map((s) => s.to))];
  return (
    <div className={`lw-level ${chosen ? "chosen" : ""}`}>
      {onPress ? (
        <button type="button" className={`lc-blk lc-key s-talk lw-level-tab ${state}`} aria-pressed={chosen} onClick={onPress}>
          {inner}
        </button>
      ) : (
        <span className={`lc-blk label shade-0 lw-level-tab ${state}`}>{inner}</span>
      )}
      <i className={`lw-level-cap ${state}`} />
      <span className="lw-level-band">
        {spans.length > 0 && <i className="reach" style={{ left: share(from), width: `calc(${share(to)} - ${share(from)})` }} />}
        {spans.map(({ r, from, to }) => (r.state && r.state !== "normal" ? <i key={r.id} className={`state ${stateClass(r.state)}`} style={{ left: share(from), width: `calc(${share(to)} - ${share(from)})` }} /> : null))}
        {here && <b />}
      </span>
    </div>
  );
}

/** The plan, as a grid item of a frame's body. `onLevel` makes the tabs
 *  touch controls; without it they only say. */
export function LevelPlan({ row, data, onLevel }: { row: string; data: LevelPlanData; onLevel?: (id: string) => void }) {
  const [ref, box] = useBox<HTMLDivElement>();
  const { w, h, vh } = box;
  const [again, measure] = useReducer((n: number) => n + 1, 0);
  useRemeasure(measure);
  const levels = (data.levels ?? []).slice(0, 8);
  const level = levels.find((l) => l.id === data.chosen) ?? levels[0];
  // One grid for all levels: choosing another does not move the building
  const all = levels.flatMap((l) => l.rooms.flatMap(cornersOf));
  const [left, top] = [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1]))];
  const bounds = { x: left, y: top, w: Math.max(...all.map((p) => p[0])) - left, h: Math.max(...all.map((p) => p[1])) - top };
  const known = level && all.length > 0 && bounds.w > 0 && bounds.h > 0;

  const laid = useMemo(() => {
    if (!known) return null;
    // Where there is no page to measure on, a letter is taken as half its height wide
    const ctx = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
    const type = ctx ? getComputedStyle(ref.current ?? document.body) : null;
    const wide = (text: string, size: number) => {
      if (!ctx || !type) return [...text].length * 0.5 * size;
      ctx.font = `${type.fontWeight} ${size}px ${type.fontFamily}`;
      return ctx.measureText(text.toUpperCase()).width + [...text].length * 0.05 * size;
    };
    const spots = [...(level.points ?? []).slice(0, 12).map((p) => p.at), ...(data.here?.level === level.id ? [data.here.at] : [])];
    // Room outside the walls for the ways in, on every level alike
    const ways = levels.flatMap((l) => l.ways ?? []).map((v) => ((v.heading % 360) + 360) % 360);
    const rim = (from: number) => (ways.some((a) => Math.min(Math.abs(a - from), 360 - Math.abs(a - from)) < 45.1) ? 3.4 : 0.7) * vh;
    return layOut({ ...level, rooms: level.rooms.slice(0, 24) }, spots, { left: rim(90), right: rim(270), top: rim(180), foot: rim(0) }, bounds, { w, h, vh }, wide);
    // The data's own content, not its identity: a feed hands over a new one each time
    // Everything read above follows from what is listed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify([level, bounds, data.here, levels.map((l) => l.ways)]), w, h, vh, again]);

  const here = data.here && data.here.level === level?.id && laid ? { ...data.here, spot: laid.put(data.here.at) } : null;
  // The longest round length that is no more than a fifth of the plan
  const round = [100, 50, 20, 10, 5, 2, 1, 0.5].find((n) => laid && n * laid.scale < 14 * vh) ?? 0.5;
  const points = laid && level ? (level.points ?? []).slice(0, 12).map((p) => ({ p, spot: laid.put(p.at) })) : [];
  const alone = levels.length < 2;
  // Low rows have no height for two lines of a long name: then all tabs are as wide as the longest needs
  const stack = useMeasured<HTMLDivElement>(levels.map((l) => l.name).join("|"), (el) => {
    const tabs = [...el.querySelectorAll<HTMLElement>(".lw-level-name")];
    const small = () => tabs.some((tab) => parseFloat(getComputedStyle(tab.firstElementChild!).fontSize) < ((READ / 1.04) * window.innerHeight) / 100);
    for (const wide of TABS) {
      if (wide === TABS[0]) el.style.removeProperty("--tab");
      else el.style.setProperty("--tab", `${wide}vh`);
      for (const tab of tabs) fitWords([tab], ON_TAB);
      if (!small()) break;
    }
  });

  return (
    <div className={`lc-b lw-levels ${alone ? "alone" : ""}`} style={{ gridRow: row }}>
      {!alone && (
        <div ref={stack} className="lw-level-stack">
          {levels.map((l) => (
            <Tab key={l.id} level={l} chosen={l === level} bounds={bounds} here={data.here?.level === l.id} onPress={onLevel ? () => onLevel(l.id) : undefined} />
          ))}
        </div>
      )}
      <div className="lw-level-side">
        <Head name={level?.name ?? ""} note={level?.note} missed={laid?.missed ?? 0}>
          {laid && data.unit && <ScaleBar field={{ w, length: (n) => n * laid.scale }} length={round} label={`${round} ${data.unit}`} />}
        </Head>
        <div ref={ref} className="lw-level-plan" role="img" aria-label={level ? `${level.name}: ${level.rooms.map((r) => [r.name, r.value].filter(Boolean).join(" ")).join(", ")}` : undefined}>
          {laid && (
            <>
              <svg viewBox={`0 0 ${w} ${h}`}>
                {/* One heavy line round the whole level: each room with a line
                    of twice the weight, then every inside covered */}
                {laid.rooms.map(({ room, poly }) => (
                  <polygon key={room.id} className="lw-level-shell" points={drawn(poly)} />
                ))}
                {laid.rooms.map(({ room, poly }) => (
                  <polygon key={room.id} className="lw-level-inside" points={drawn(poly)} />
                ))}
                {laid.rooms.map(({ room, poly }) => (
                  <polygon key={room.id} className={`lw-level-room ${room.state && room.state !== "normal" ? `stated ${stateClass(room.state)}` : ""}`} points={drawn(poly)} />
                ))}
                {laid.rooms.map(({ room, poly }) => {
                  if (!room.stairs) return null;
                  const [xs, ys] = [poly.map((p) => p[0]), poly.map((p) => p[1])];
                  const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
                  const along = x2 - x1 > y2 - y1;
                  const n = Math.max(3, Math.min(14, Math.round((along ? x2 - x1 : y2 - y1) / (1.1 * vh))));
                  return <path key={room.id} className="lw-level-steps" d={pathOf(...Array.from({ length: n - 1 }, (_, i) => ((i + 1) / n)).map((t): Place[] => (along ? [[x1 + (x2 - x1) * t, y1], [x1 + (x2 - x1) * t, y2]] : [[x1, y1 + (y2 - y1) * t], [x2, y1 + (y2 - y1) * t]])))} />;
                })}
                <path className="lw-level-lead" d={laid.led.map((l) => leadLine(l.dot, l.side === "left" ? laid.plan.left - laid.rim.left - 1 * vh : laid.plan.right + laid.rim.right + 1 * vh, l.y, vh)).join("")} />
                {laid.led.map((l) => (
                  <circle key={l.room.id} className="lw-level-dot" cx={l.dot[0]} cy={l.dot[1]} r={0.4 * vh} />
                ))}
                {(level.ways ?? []).slice(0, 6).map((way, i) => (
                  <path key={i} className={`lw-level-way ${way.state ? `stated ${stateClass(way.state)}` : ""}`} transform={`translate(${laid.put(way.at).map((n) => n.toFixed(1)).join(" ")}) rotate(${way.heading}) translate(0 ${(2.1 * vh).toFixed(1)}) scale(${vh})`} d="M0-1.1 L0.95 0.6 H-0.95Z" />
                ))}
                {points.map(({ p, spot }) => (
                  <circle key={p.id} className={`lw-level-point ${p.state ? `stated ${stateClass(p.state)}` : p.rank === "major" ? "major" : ""}`} cx={spot[0]} cy={spot[1]} r={0.6 * vh} />
                ))}
                {here && (
                  <g className="lw-level-here" transform={`translate(${here.spot.map((n) => n.toFixed(1)).join(" ")}) scale(${vh})`}>
                    <path className="ring" d="M0-2 L2 0 0 2-2 0Z" />
                    <path className="arrow" transform={`rotate(${here.heading ?? 0})`} d="M0-1.1 L0.75 0.9 0 0.45-0.75 0.9Z" />
                  </g>
                )}
              </svg>
              {laid.said.map((s) => (
                <span key={s.room.id} className={`lw-level-said ${s.room.stairs ? "steps" : ""} ${s.room.state && s.room.state !== "normal" ? `stated ${stateClass(s.room.state)}` : ""}`} data-label="" style={{ left: s.x, top: s.y, fontSize: s.size }}>
                  {s.lines.map((line, i) => (
                    <b key={i}>
                      {line}
                      {i === s.lines.length - 1 && <i className="lw-more" />}
                    </b>
                  ))}
                  {s.room.value && <em>{s.room.value}</em>}
                </span>
              ))}
              {laid.led.map((l) => (
                <span key={l.room.id} className={`lw-level-led ${l.side} ${laid.under ? "under" : ""} ${l.room.state && l.room.state !== "normal" ? `stated ${stateClass(l.room.state)}` : ""}`} data-label="" style={{ fontSize: laid.small * vh, top: l.y, ...(l.side === "left" ? { right: w - laid.plan.left + laid.rim.left + 1.6 * vh } : { left: laid.plan.right + laid.rim.right + 1.6 * vh }) }}>
                  <b>
                    {l.room.name}
                    <i className="lw-more" />
                  </b>
                  {l.room.value && <em>{l.room.value}</em>}
                </span>
              ))}
              <MapNames
                names={[
                  ...points.map(({ p, spot }) => ({ id: p.id, name: p.name, x: spot[0], y: spot[1], clear: 1.2 * vh, state: p.state, rank: p.rank })),
                  ...(here?.name ? [{ id: "\u0000", name: here.name, x: here.spot[0], y: here.spot[1], clear: 2.4 * vh, state: "active" as const, keep: true }] : []),
                ]}
                w={w}
                h={h}
              />
            </>
          )}
          {!known && <span className="lw-nothing">{data.empty ?? "No plan"}</span>}
        </div>
      </div>
    </div>
  );
}
