/**
 * Place map: a flat map of a world, a country or a stretch of ground with
 * up to forty places on it, over a net of six-sided cells. Each place is a
 * ring with a ruled lead to its name, and a second line under the rule. The
 * land shows as filled cells, an area of any kind as tinted ones. One place
 * may be the chosen one, and something may be happening at another.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/place-map.md. Data: guide/widgets/place-map.schema.json.
 */

import { useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { flatRing, useEarth } from "./earth";
import { useWords } from "./fit";
import { AWAY, Field, useField, type Ground, type GroundBounds, type Place, type View } from "./ground";
import { RING_CLEAR, TouchRings, useKeyed } from "./rings";
import { useRemeasure } from "./remeasure";
import { costOf, grave, showTally, tally, type Taken } from "./names";
import "./PlaceMap.css";

export interface MapPlace {
  id: string;
  name?: string;
  /** Under the rule: a time, a reading, a number. */
  line?: string;
  at: Place;
  state?: State;
  /** A minor one is a dot, and the first whose name gives way. */
  rank?: "major" | "minor";
  /** Something is happening there now: rings go out from it. */
  event?: boolean;
  /** The `id` of a picture panel on the same screen that shows this place.
   *  On a screen that is touched the place then has a ring to touch, and a
   *  touch lights that picture for a moment (link.ts). */
  picture?: string;
}

export interface MapArea {
  id: string;
  name?: string;
  /** Its edge, or a place and how far round it it reaches: kilometres on
   *  a map in degrees, else the view's own unit across. */
  outline?: Place[];
  at?: Place;
  reach?: number;
  state?: State;
}

export interface MapLink {
  /** Two places, by their ids. */
  from: string;
  to: string;
  state?: State;
  broken?: boolean;
}

export interface PlaceMapData {
  /** What the map shows, in its lower left corner. */
  name?: string;
  /** What the positions mean (ground.tsx). Left out over the Earth, the
   *  whole world; else shares of the field. */
  view?: View;
  /** The Earth's own land (earth.ts), or outlines in the view's positions. */
  land?: "earth" | Place[][];
  areas?: MapArea[];
  places?: MapPlace[];
  links?: MapLink[];
  /** The place being read: a dial goes round it, and its name always shows. */
  chosen?: string;
  /** Where the sun stands overhead (sunOver in GlobePlot.tsx): land on the
   *  night side is dimmer. Only on a map in degrees. */
  sun?: Place;
  ground?: Ground;
  empty?: string;
}

const WORLD: GroundBounds = { north: 77, south: -57, west: -180, east: 180 };
const rad = (deg: number) => (deg * Math.PI) / 180;
/** How far daylight reaches from where the sun stands overhead, in
 *  kilometres: a quarter of the way round. */
const DAYLIGHT = 10007;
/** How much of a cell has to be land for it to be drawn as land: less than
 *  half, so that a world keeps Italy and the land between the Americas. */
const LAND = 0.35;

/** A row of cells: how far down its middle is, what that is in the map's
 *  positions, and that as an angle's two parts; and from what to what of
 *  them a cell reaches. */
interface Row {
  y: number;
  sin: number;
  cos: number;
  v: number;
  from: number;
  to: number;
}
/** Whether a cell of one column lies in something: all but the row's part
 *  of the sum is the same for the whole column. */
type Inside = (row: Row) => boolean;

/** Where outlines cross each of some upright lines, in order: from the
 *  first crossing to the second is inside, from the third to the fourth,
 *  and so on, so a ring in a ring is a hole. `across` says which of a
 *  position's two numbers runs across the map, `columns` is what it is at
 *  each line, in even steps. */
const crossings = (rings: Place[][], across: 0 | 1, columns: number[]): number[][] => {
  const down = across ? 0 : 1;
  const last = columns.length - 1;
  const each = (columns[last] - columns[0]) / last || 1;
  const cuts = columns.map((): number[] => []);
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [p, q] = [ring[i], ring[j]];
      // Few outlines' lines are longer than a cell: only the columns near it
      const [a, b] = [(p[across] - columns[0]) / each, (q[across] - columns[0]) / each];
      const to = Math.min(last, Math.ceil(Math.max(a, b)));
      for (let k = Math.max(0, Math.floor(Math.min(a, b))); k <= to; k++) {
        const v = columns[k];
        if (p[across] > v !== q[across] > v) cuts[k].push(p[down] + ((v - p[across]) * (q[down] - p[down])) / (q[across] - p[across]));
      }
    }
  return cuts.map((column) => column.sort((a, b) => a - b));
};

/** Inside outlines, for each column: `share` of the cell is, or more. Told
 *  on three upright lines through it, its middle's and its corners'. The
 *  middle alone would lose what is narrower than a cell, by chance. */
const inRings = (rings: Place[][], across: 0 | 1, columns: number[], share: number): Inside[] => {
  const each = (columns[columns.length - 1] - columns[0]) / (columns.length - 1) || 0;
  const lines = crossings(rings, across, columns.flatMap((v) => [v - each / 3, v, v + each / 3]));
  return columns.map((_, n) => {
    const three = [lines[3 * n], lines[3 * n + 1], lines[3 * n + 2]];
    return ({ from, to }) => {
      let covered = 0;
      for (const cuts of three) for (let k = 0; k + 1 < cuts.length && cuts[k] < to; k += 2) covered += Math.max(0, Math.min(to, cuts[k + 1]) - Math.max(from, cuts[k]));
      return covered >= 3 * share * (to - from);
    };
  });
};

/** Within a reach of a place: kilometres over the ground on a map in
 *  degrees, else the view's own unit. */
const inReach = (mid: Place, reach: number, degrees: boolean, v: number): Inside => {
  if (!degrees) return (row) => Math.hypot(v - mid[0], row.v - mid[1]) <= reach;
  const [up, out] = [Math.sin(rad(mid[0])), Math.cos(rad(mid[0])) * Math.cos(rad(v - mid[1]))];
  const least = Math.cos(Math.min(Math.PI, reach / 6371));
  return (row) => up * row.sin + out * row.cos >= least;
};

/** A six-sided cell with a flat top, drawn from its middle: `wide` from
 *  one column of cells to the next, `high` from flat to flat, and `gap`
 *  left free between two. */
const cellShape = (wide: number, high: number, gap: number) => {
  const part = 1 - gap / high;
  const [side, up] = [((wide * 2) / 3) * part, (high / 2) * part];
  const n = (v: number) => +v.toFixed(2);
  return `m${n(-side)} 0l${n(side / 2)} ${n(-up)}h${n(side)}l${n(side / 2)} ${n(up)}l${n(-side / 2)} ${n(up)}h${n(-side)}z`;
};
/** Three of its six edges, the top and the two on the right: the cells
 *  round it draw the others, so a line between two is drawn once. */
const cellEdges = (wide: number, high: number) => {
  const side = (wide * 2) / 3;
  const n = (v: number) => +v.toFixed(2);
  return `m${n(-side / 2)} ${n(-high / 2)}h${n(side)}l${n(side / 2)} ${n(high / 2)}l${n(-side / 2)} ${n(high / 2)}`;
};

/** How many dots of the display one of an element's own pixels is: a whole
 *  screen may be drawn smaller (LcarsScreen, `scale`), and a display may
 *  have more dots than pixels. */
function useDots(el: RefObject<HTMLElement | null>, again: unknown) {
  const [dots, setDots] = useState(1);
  useLayoutEffect(() => {
    if (!el.current) return;
    const { width, height } = el.current.getBoundingClientRect();
    const all = Math.sqrt((width * height) / (el.current.offsetWidth * el.current.offsetHeight || 1)) * window.devicePixelRatio;
    if (all > 0) setDots(+all.toFixed(2));
  }, [el, again]);
  return dots;
}

interface Mark {
  place: MapPlace;
  x: number;
  y: number;
  /** The ring's radius, and how far the lead has to clear. */
  r: number;
  clear: number;
}

/** The map's own name: in a narrow field smaller, then on two lines. */
function Title({ text }: { text: string }) {
  const ref = useWords<HTMLSpanElement>(text, { high: (el) => 2.15 * parseFloat(getComputedStyle(el).lineHeight) });
  return (
    <span ref={ref} className="lw-place-title">
      <span className="lw-fit">{text}</span>
    </span>
  );
}

/** How far words over or under their place stand beside their upright lead. */
const BESIDE = 0.6;

/** The names, each on its ruled lead. Every one is measured and put where
 *  it is clear, right of its place if it can be; the ones that matter go
 *  first. With no clear spot level with its place it loses its second line,
 *  then it stands over or under its place, on an upright lead, with the
 *  second line and without. Only then does it lose the name.
 *
 *  A place or an area in trouble that has no spot for its name is combined
 *  with the nearest name in trouble that has one, as on every other map
 *  (names.tsx): that name says how many more it stands for ("+2"), and the
 *  count in the corner then says only how many are unnamed. Its own mark
 *  stays where it is, in its own colour. */
function Tags({ marks, chosen, areas, w, h, vh }: { marks: Mark[]; chosen?: string; areas: Array<{ area: MapArea; cells: Place[] }>; w: number; h: number; vh: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const put = () => {
    const box = ref.current;
    if (!box) return;
    const els = [...box.children] as HTMLElement[];
    const count = els.pop()!;
    const title = box.parentElement?.querySelector<HTMLElement>(".lw-place-title");
    const rings: Taken[] = marks.map((m) => {
      // A dial or a disc is as much in the way as the ring in it
      const far = m.clear + 0.2 * vh;
      return { x: m.x - far, y: m.y - far, w: 2 * far, h: 2 * far };
    });
    const head: Taken[] = title ? [{ x: title.offsetLeft, y: title.offsetTop, w: title.offsetWidth, h: title.offsetHeight }] : [];
    // An event with no state is drawn as a crisis
    const gravity = (m: Mark) => grave(m.place.state ?? (m.place.event ? "crisis" : undefined));
    const weight = (m: Mark) => (gravity(m) ? 4 - gravity(m) : m.place.id === chosen ? 4 : m.place.event ? 5 : m.place.rank === "major" ? 6 : m.place.state ? 7 : m.place.rank === "minor" ? 9 : 8);
    const order = marks.map((m, i) => ({ m, el: els[i] })).filter(({ m }) => m.place.name).sort((a, b) => weight(a.m) - weight(b.m));
    const patches = areas.map(({ area, cells }, i) => ({ area, cells, el: els[marks.length + i] })).filter(({ area, cells, el }) => {
      // An area with nothing in view has no place for its name
      if (!cells.length) el.dataset.off = "";
      return area.name && cells.length > 0;
    });

    /** The names of those in trouble that nothing names, for the count to say (names.tsx, tally). */
    let whose: string[] = [];
    /** All names in their places, clear of `corner`; how grave each one is that found none. */
    const layAll = (corner: Taken[]): number[] => {
      const lost: number[] = [];
      whose = [];
      const said: Taken[] = [...head, ...corner];
      // What a name said for others the last time is taken off before any is measured
      for (const el of els) {
        const says = el.querySelector<HTMLElement>(".lw-more");
        if (says) says.textContent = "";
      }
      /** A name in trouble that has its place: where its thing is, the two
       *  boxes it keeps others off, where its left end is at a width, and
       *  how many more it stands for. */
      interface Host {
        x: number;
        y: number;
        el: HTMLElement;
        own: Taken;
        rule?: Taken;
        left: (wide: number) => number;
        top: number;
        pad: number;
        more: number;
      }
      const hosts: Host[] = [];
      /** Those in trouble that found no spot: where, and how grave. */
      const missed: Array<{ x: number; y: number; state: number; name?: string }> = [];
      /** Never off the field or on a name; `cost` is how much of a mark it covers. */
      const over = (b: Taken) => ({ never: b.x < 0 || b.y < 0 || b.x + b.w > w || b.y + b.h > h || costOf(b, said, 1) > 0, cost: costOf(b, rings, 1) });
      const off = (el: HTMLElement, state: number, x: number, y: number, name?: string) => {
        el.dataset.off = "";
        el.style.transform = "none";
        if (state) missed.push({ x, y, state, name });
        else lost.push(0);
      };
      const lay = ({ m, el }: { m: Mark; el: HTMLElement }) => {
        delete el.dataset.off;
        delete el.dataset.short;
        el.classList.remove("to-left", "upright", "middle");
        // What is in trouble, and what is being read, may lie on marks
        const first = gravity(m) > 0 || m.place.id === chosen;
        const [name, , line] = el.children as unknown as [HTMLElement, HTMLElement, HTMLElement | undefined];
        interface Spot {
          never: boolean;
          cost: number;
          x: number;
          y: number;
          left: boolean;
          short: boolean;
          lead: number;
          /** Over or under its place: where its upright lead stands across
           *  the words, and from what to what it goes. */
          pole?: { across: number; x: number; from: number; to: number };
        }
        let least: Spot = { never: true, cost: Infinity, x: 0, y: 0, left: false, short: false, lead: 0 };
        for (const short of line ? [false, true] : [false]) {
          const wide = Math.max(name.offsetWidth, short ? 0 : (line?.offsetWidth ?? 0));
          const [up, down] = [name.offsetHeight + 0.35 * vh, short || !line ? 0.3 * vh : line.offsetHeight + 0.35 * vh];
          for (const lead of [0.9 * vh, 2.4 * vh, 4.2 * vh])
            for (const left of [false, true]) {
              const run = m.clear - m.r + lead;
              const x = left ? m.x - m.r - run - wide : m.x + m.r + run;
              const [words, rule] = [
                { x: x - 0.3 * vh, y: m.y - up, w: wide + 0.6 * vh, h: up + down },
                { x: left ? x + wide : m.x + m.clear + 0.3 * vh, y: m.y - 0.3 * vh, w: lead - 0.3 * vh, h: 0.6 * vh },
              ].map(over);
              const [never, cost] = [words.never || rule.never, words.cost + rule.cost];
              if (never === least.never ? cost < least.cost - 0.5 : least.never) least = { never, cost, x, y: m.y - up, left, short, lead: run };
            }
          if (!least.never && least.cost < 0.5) break;
        }
        // Over or under its place: the words to the right of the lead, to
        // the left of it, or across its end
        const rules = name.offsetHeight + 0.43 * vh;
        for (const short of line ? [false, true] : [false]) {
          if (!least.never && least.cost < 0.5) break;
          const wide = Math.max(name.offsetWidth, short ? 0 : (line?.offsetWidth ?? 0));
          const high = rules + (short || !line ? 0.08 * vh : line.offsetHeight + 0.43 * vh);
          for (const lead of [0.9 * vh, 2.4 * vh, 4.2 * vh])
            for (const above of [true, false])
              for (const across of [0, 1, 0.5]) {
                const x = across === 0.5 ? m.x - wide / 2 : across ? m.x - BESIDE * vh - wide : m.x + BESIDE * vh;
                const y = above ? m.y - m.clear - lead - high : m.y + m.clear + lead;
                // At the words' side the lead goes on to the rule
                const end = across !== 0.5 ? y + rules : above ? y + high : y;
                const [from, to] = above ? [end, m.y - m.r] : [m.y + m.r, end];
                const clear = above ? [end, m.y - m.clear - 0.3 * vh] : [m.y + m.clear + 0.3 * vh, end];
                const [words, rule] = [
                  { x: x - 0.3 * vh, y: y - 0.2 * vh, w: wide + 0.6 * vh, h: high + 0.4 * vh },
                  { x: m.x - 0.3 * vh, y: clear[0], w: 0.6 * vh, h: clear[1] - clear[0] },
                ].map(over);
                const [never, cost] = [words.never || rule.never, words.cost + rule.cost];
                if (never === least.never ? cost < least.cost - 0.5 : least.never) least = { never, cost, x, y, left: across === 1, short, lead: across === 0.5 ? 0 : BESIDE * vh, pole: { across, x: m.x, from, to } };
              }
        }
        if (least.never || (least.cost >= 0.5 && !first)) return off(el, gravity(m), m.x, m.y, m.place.name);
        if (least.short) el.dataset.short = "";
        el.classList.toggle("to-left", least.left);
        const pole = least.pole;
        if (pole) {
          el.classList.add("upright");
          el.classList.toggle("middle", pole.across === 0.5);
          el.style.setProperty("--from", `${(pole.from - least.y - rules + 0.08 * vh).toFixed(1)}px`);
          el.style.setProperty("--long", `${(pole.to - pole.from).toFixed(1)}px`);
        }
        const wide = el.offsetWidth;
        el.style.setProperty("--lead", `${least.lead.toFixed(1)}px`);
        el.style.transform = `translate(${least.x.toFixed(1)}px, ${least.y.toFixed(1)}px)`;
        const own = { x: least.x - 0.4 * vh, y: least.y - 0.2 * vh, w: wide + 0.8 * vh, h: el.offsetHeight + 0.4 * vh };
        const rule = pole ? { x: pole.x - 0.4 * vh, y: pole.from, w: 0.8 * vh, h: pole.to - pole.from } : { x: least.left ? least.x + wide : m.x + m.r, y: m.y - 0.4 * vh, w: least.lead, h: 0.8 * vh };
        said.push(own, rule);
        // To the left of its place it ends at its lead, and grows away from it
        const end = least.x + wide;
        if (gravity(m)) hosts.push({ x: m.x, y: m.y, el, own, rule, left: pole?.across === 0.5 ? (now) => pole.x - now / 2 : least.left ? (now) => end - now : () => least.x, top: least.y, pad: 0.4 * vh, more: 0 });
      };
      const name = ({ area, cells, el }: (typeof patches)[number]) => {
        delete el.dataset.off;
        const [ew, eh] = [el.offsetWidth, el.offsetHeight];
        const middle = cells.reduce<Place>((m, c) => [m[0] + c[0] / cells.length, m[1] + c[1] / cells.length], [0, 0]);
        const spots = [middle, ...cells]
          .map(([x, y]) => ({ x: x - ew / 2, y: y - eh / 2, far: Math.hypot(x - middle[0], (y - middle[1]) * 2) }))
          .sort((a, b) => a.far - b.far)
          .map((s) => ({ ...s, ...over({ x: s.x, y: s.y, w: ew, h: eh }) }))
          .filter((s) => !s.never);
        const spot = spots.find((s) => s.cost < 0.5) ?? (grave(area.state) ? spots.sort((a, b) => a.cost - b.cost)[0] : undefined);
        if (!spot) return off(el, grave(area.state), middle[0], middle[1], area.name);
        el.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
        const own = { x: spot.x - 0.3 * vh, y: spot.y - 0.2 * vh, w: ew + 0.6 * vh, h: eh + 0.4 * vh };
        said.push(own);
        // It stays over the middle of its spot
        const mid = spot.x + ew / 2;
        if (grave(area.state)) hosts.push({ x: mid, y: spot.y + eh / 2, el, own, left: (now) => mid - now / 2, top: spot.y, pad: 0.3 * vh, more: 0 });
      };
      /** One in trouble with no spot of its own: the nearest name in
       *  trouble says it stands for one more, where it has the room to. */
      const join = (x: number, y: number): boolean => {
        for (const host of [...hosts].sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))) {
          const says = host.el.querySelector<HTMLElement>(".lw-more");
          if (!says) continue;
          if (!host.more) {
            // Measured once, with the widest it may say
            says.textContent = "+9";
            const wide = host.el.offsetWidth;
            const at = host.left(wide);
            const grown = { x: at - host.pad, y: host.own.y, w: wide + 2 * host.pad, h: host.own.h };
            if (at < 0 || at + wide > w || costOf(grown, said.filter((t) => t !== host.own && t !== host.rule), 1) > 0) {
              says.textContent = "";
              continue;
            }
            Object.assign(host.own, grown);
          }
          host.more += 1;
          says.textContent = `+${host.more}`;
          host.el.style.transform = `translate(${host.left(host.el.offsetWidth).toFixed(1)}px, ${host.top.toFixed(1)}px)`;
          return true;
        }
        return false;
      };
      // What is in trouble, then what is read and what happens, then the
      // areas, whose names have only their own cells, then the rest
      order.filter(({ m }) => weight(m) < 4).forEach(lay);
      patches.filter(({ area }) => grave(area.state)).sort((a, b) => grave(b.area.state) - grave(a.area.state)).forEach(name);
      // All in trouble have been tried by now. Those with no spot join a
      // name before the rest are laid: later, the room a name needs to say
      // "+1" is taken by names that matter less. The gravest first: it is
      // the one whose name's place is nearest
      for (const { x, y, state, name } of missed.sort((a, b) => b.state - a.state)) {
        const joined = join(x, y);
        lost.push(joined ? 0 : state);
        if (!joined && name) whose.push(name);
      }
      order.filter(({ m }) => weight(m) === 4 || weight(m) === 5).forEach(lay);
      patches.filter(({ area }) => !grave(area.state)).forEach(name);
      order.filter(({ m }) => weight(m) > 5).forEach(lay);
      return lost;
    };
    count.dataset.off = "";
    count.replaceChildren();
    const lost = layAll([]);
    if (lost.length === 0) return;
    const price = (box: Taken) => costOf(box, head, 1000) + marks.reduce((sum, m, i) => sum + costOf(box, [rings[i]], gravity(m) ? 200 : 20), 0);
    const spot = tally(count, lost, w, h, price, whose);
    if (spot.cost < 1000) {
      const again = layAll([spot]);
      showTally(count, spot, tally(count, again, w, h, price, whose).w, w);
    }
  };
  useLayoutEffect(put);
  useRemeasure(put);
  return (
    <div ref={ref} className="lw-names">
      {marks.map(({ place }) => (
        <span key={place.id} className={`lw-place-tag ${place.rank === "major" || place.id === chosen ? "major" : ""} ${place.state ? `stated ${stateClass(place.state)}` : ""}`} data-off={place.name ? undefined : ""}>
          <b>
            {place.name}
            <i className="lw-more" />
          </b>
          <i />
          {place.line && <small>{place.line}</small>}
        </span>
      ))}
      {areas.map(({ area }) => (
        <span key={area.id} className={`lw-place-area ${area.state ? `stated ${stateClass(area.state)}` : ""}`} data-off={area.name ? undefined : ""}>
          {area.name}
          <i className="lw-more" />
        </span>
      ))}
      {/* How many names there was no place for: written by put() */}
      <span className="lw-unnamed" data-off="" />
    </div>
  );
}

/** The map, as a grid item of a frame's body. `under` is a bottom layer of
 *  the caller's own, a live map for one (LiveGround.tsx). */
export function PlaceMap({ row, data, under }: { row: string; data: PlaceMapData; under?: ReactNode }) {
  const view = data.view ?? (data.land === "earth" ? WORLD : undefined);
  const field = useField({ view, ground: data.ground }, under, true);
  const { w, h, vh, at, on, back } = field;
  const degrees = Boolean(view && "north" in view);
  const areas = (data.areas ?? []).filter((a) => (a.outline?.length ?? 0) > 2 || (a.at && (a.reach ?? 0) > 0)).slice(0, 8);
  const places = (data.places ?? []).filter((p) => Array.isArray(p.at) && on(p.at)).slice(0, 40);

  // --- The cells: fine ones where they carry land or an area, else a wide
  // net to read a distance by. A fine one is as small as still reads as
  // six-sided on this display, and there are never more of them than draw
  // at once ---
  const dots = useDots(field.ref, `${w} ${h} ${vh}`);
  const fine = data.land === "earth" || Boolean(data.land?.length) || areas.length > 0;
  const size = fine ? Math.max(0.7 * vh, 12 / dots, Math.sqrt((w * h) / 15600)) : Math.max(6 * vh, Math.min(12 * vh, h / 7));
  const earth = useEarth(data.land === "earth" ? Math.abs(back(size, 0)[1] - back(0, 0)[1]) : Infinity);
  const land = useMemo(() => (data.land === "earth" ? earth : (data.land ?? []).slice(0, 60)).map((ring) => (degrees ? flatRing(ring) : ring)), [data.land, earth, degrees]);
  const sun = degrees ? data.sun : undefined;
  const laid = useMemo(() => {
    // Fine cells stand on whole dots, or each would be blurred in its own
    // way and the net would show bands
    const whole = (v: number) => (fine ? Math.round(v * dots) / dots : v);
    const high = fine ? (2 * Math.round((size * dots) / 2)) / dots : size;
    const wide = whole(high * 0.866);
    const line = whole(Math.max(1 / dots, 0.09 * vh));
    const [cell, edges] = [cellShape(wide, high, fine ? line : 0.07 * high), fine ? cellEdges(wide, high) : ""];
    const [midX, midY] = [whole(w / 2), whole(h / 2)];

    const paths = { sea: "", land: "", night: "" };
    const tinted = areas.map(() => ({ sea: "", land: "", cells: [] as Place[] }));
    const across = degrees ? 1 : 0;
    const world = view && "north" in view && view.east - view.west >= 359.5 ? view : null;
    const [nx, ny] = [Math.ceil(w / (2 * wide)) + 1, Math.ceil(h / (2 * high)) + 1];
    const nearest = areas.map(() => ({ far: Infinity, x: 0, y: 0 }));
    const middles = areas.map((a) => at(a.at ?? (a.outline!.reduce<Place>((m, p) => [m[0] + p[0] / a.outline!.length, m[1] + p[1] / a.outline!.length], [0, 0]))));
    // Every other column stands half a cell lower
    const rows = [0, 0.5].map((lower) =>
      Array.from({ length: 2 * ny + 1 }, (_, k): Row => {
        const y = midY + (k - ny + lower) * high;
        const [v, top, foot] = [y, y - high / 2, y + high / 2].map((y) => back(0, y)[across ? 0 : 1]);
        return { y, sin: Math.sin(rad(v)), cos: Math.cos(rad(v)), v, from: Math.min(top, foot), to: Math.max(top, foot) };
      }).filter(({ y }) => y >= -0.4 * high && y <= h + 0.4 * high),
    );
    const columns = Array.from({ length: 2 * nx + 1 }, (_, k) => k - nx)
      .map((i) => ({ i, x: midX + i * wide, v: back(midX + i * wide, 0)[across] }))
      // The whole world is drawn once, however wide the room
      .filter(({ x, v }) => x >= -0.27 * wide && x <= w + 0.27 * wide && !(world && (v < world.west || v > world.east)));
    const over = columns.map(({ v }) => v);
    const dryIn = inRings(land, across, over, LAND);
    const insideIn = areas.map((area) => (area.outline ? inRings([area.outline], across, over, 0.5) : over.map((v) => inReach(area.at!, area.reach!, degrees, v))));
    columns.forEach(({ i, x, v }, n) => {
      const dry = dryIn[n];
      const day: Inside = sun ? inReach(sun, DAYLIGHT, true, v) : () => true;
      const inside = insideIn.map((is) => is[n]);
      const column = rows[i % 2 ? 1 : 0];
      for (const row of column) {
        const from = `M${+x.toFixed(2)} ${+row.y.toFixed(2)}`;
        let tint = -1;
        inside.forEach((is, k) => {
          if (is(row)) tint = k;
          const far = Math.hypot(x - middles[k][0], row.y - middles[k][1]);
          if (far < nearest[k].far) nearest[k] = { far, x, y: row.y };
        });
        if (tint >= 0) {
          tinted[tint][dry(row) ? "land" : "sea"] += from + cell;
          tinted[tint].cells.push([x, row.y]);
        } else if (dry(row)) paths[day(row) ? "land" : "night"] += from + cell;
        // The net's own left and lower ends have no cell beyond to close them
        else paths.sea += from + (!fine ? cell : n === 0 || row === column[column.length - 1] ? cellShape(wide, high, 0) : edges);
      }
    });
    tinted.forEach((t, k) => {
      // An area smaller than a cell still has one
      if (t.cells.length === 0 && nearest[k].far <= high) {
        t.land = `M${nearest[k].x} ${nearest[k].y}${cell}`;
        t.cells.push([nearest[k].x, nearest[k].y]);
      }
      // Its name tries some of its cells, spread over all of it
      const step = Math.ceil(t.cells.length / 200);
      if (step > 1) t.cells = t.cells.filter((_, n) => n % step === 0);
    });
    return { paths, tinted, line };
    // Listed by content, not by identity: a feed hands over new data each
    // time. `at`, `back` and `degrees` follow from the view and the field's size
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, vh, dots, size, land, fine, JSON.stringify([view, sun, areas])]);

  // --- The places: rings as large as the closest two allow ---
  const spots = places.map((p) => at(p.at));
  let gap = Infinity;
  spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => (gap = Math.min(gap, Math.hypot(a[0] - b[0], a[1] - b[1])))));
  const ring = Math.max(0.75 * vh, Math.min((places.length > 16 ? 1.05 : 1.35) * vh, gap * 0.42));
  // A place whose picture is on the screen answers a touch, where the screen is touched
  const keyed = useKeyed();
  const marks: Mark[] = places.map((place, i) => {
    const r = place.rank === "minor" && place.id !== data.chosen ? 0.5 * vh : ring * (place.rank === "major" ? 1.34 : 1);
    const clear = place.id === data.chosen ? r + 1.6 * vh : place.event ? r + 1.4 * vh : r;
    // Its ring to touch is wider than its mark, and names keep clear of that too
    return { place, x: spots[i][0], y: spots[i][1], r, clear: keyed(place) ? Math.max(clear, RING_CLEAR * vh) : clear };
  });
  const byId = new Map(marks.map((m) => [m.place.id, m]));
  const links = (data.links ?? []).slice(0, 12).flatMap((link) => {
    const [a, b] = [byId.get(link.from), byId.get(link.to)];
    if (!a || !b || a === b) return [];
    const far = Math.hypot(b.x - a.x, b.y - a.y);
    const [ux, uy] = [(b.x - a.x) / (far || 1), (b.y - a.y) / (far || 1)];
    return far > a.r + b.r + 0.4 * vh ? [{ link, x1: a.x + ux * a.r, y1: a.y + uy * a.r, x2: b.x - ux * b.r, y2: b.y - uy * b.r }] : [];
  });
  const read = data.chosen ? byId.get(data.chosen) : undefined;

  return (
    <div className="lc-b lc-panel lw-room lw-place" style={{ gridRow: row }} role="img" aria-label={`${data.name ?? "Map"}: ${places.length} ${places.length === 1 ? "place" : "places"}`}>
      <Field field={field}>
        <svg className="lw-draw kept" viewBox={`0 0 ${w} ${h}`}>
          <path className={`lw-place-net ${fine ? "fine" : ""}`} d={laid.paths.sea} style={fine ? { strokeWidth: laid.line } : undefined} />
          {laid.paths.night && <path className="lw-place-land night" d={laid.paths.night} />}
          {laid.paths.land && <path className="lw-place-land" d={laid.paths.land} />}
          {laid.tinted.map((t, k) => (
            <g key={areas[k].id} className={`lw-place-tint ${areas[k].state ? `stated ${stateClass(areas[k].state)}` : ""}`}>
              {t.sea && <path className={land.length ? "sea" : ""} d={t.sea} />}
              {t.land && <path d={t.land} />}
            </g>
          ))}
          {marks.map(({ place, x, y, r }) =>
            place.event ? (
              <g key={place.id} className={`lw-place-event ${stateClass(place.state ?? "crisis")}`}>
                <circle className="disc" cx={x} cy={y} r={r + 1.2 * vh} />
                {[1.9, 2.7, 3.6, 4.6].map((far, i) => (
                  <circle key={far} cx={x} cy={y} r={r + far * vh} style={{ strokeOpacity: 0.85 - i * 0.2 }} />
                ))}
              </g>
            ) : null,
          )}
          {links.map(({ link, ...line }, i) => (
            <line key={i} className={`lw-place-link ${link.state ? `stated ${stateClass(link.state)}` : ""} ${link.broken ? "broken" : ""}`} {...line} />
          ))}
          {read && (
            <g className={`lw-place-dial ${read.place.state ? `stated ${stateClass(read.place.state)}` : ""}`} transform={`translate(${read.x.toFixed(1)} ${read.y.toFixed(1)})`}>
              <circle r={read.r + 1.3 * vh} />
              <path className="heavy" d={`M${-(read.r + 0.75 * vh)} 0A${read.r + 0.75 * vh} ${read.r + 0.75 * vh} 0 0 1 0 ${-(read.r + 0.75 * vh)}`} />
              {[45, 135, 225, 315].map((turn) => (
                <path key={turn} transform={`rotate(${turn})`} d={`M0 ${-(read.r + 0.6 * vh)}V${-(read.r + 1.3 * vh)}`} />
              ))}
            </g>
          )}
          {marks.map(({ place, x, y, r }) => (
            <g key={place.id} className={`lw-place-mark ${place.state ? `stated ${stateClass(place.state)}` : ""} ${place.rank ?? ""}`}>
              {place.rank !== "minor" || place.id === data.chosen ? <circle className="ring" cx={x} cy={y} r={r - 0.12 * vh} /> : null}
              <circle className="dot" cx={x} cy={y} r={place.rank === "minor" ? 0.5 * vh : Math.max(0.3 * vh, r * 0.42)} />
            </g>
          ))}
        </svg>
        <TouchRings marks={marks.map(({ place, x, y }) => ({ id: place.id, name: place.name, picture: place.picture, x, y }))} />
        {data.name && <Title text={data.name} />}
        <Tags marks={marks} chosen={data.chosen} areas={areas.map((area, k) => ({ area, cells: laid.tinted[k]?.cells ?? [] }))} w={w} h={h} vh={vh} />
        {places.length === 0 && laid.tinted.every((t) => t.cells.length === 0) && <span className="lw-nothing">{data.places?.length || areas.length ? AWAY : (data.empty ?? "Nothing on the map")}</span>}
      </Field>
    </div>
  );
}
