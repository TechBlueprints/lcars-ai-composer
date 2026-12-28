/**
 * Numbered marks on a map: where each stands, what room its words have,
 * and how each is drawn. No map is named here and no map library is used:
 * whoever draws the map gives a ground (MarkGround) that says where a
 * position is in its own pixels, and puts each drawing (its markup and its
 * size) on the map its own way. The widget that does that on the kit's own
 * ground is NumberedMarks.tsx; a page with a live map of its own can do the
 * same with its library's markers.
 *
 * What a mark is, and what it was compared with: guide/widgets/numbered-marks.md.
 * The styles: NumberedMarks.css.
 */

import type { Subject } from "../colourRules";
import "./NumberedMarks.css";

/** The ground the marks stand on. */
export interface MarkGround {
  /** The element the marks are drawn in: their words are measured in it. */
  el: HTMLElement;
  /** Its size, in its own pixels. */
  size: { x: number; y: number };
  /** Where a position is, in those pixels from its top left; and back. */
  point(at: [number, number]): { x: number; y: number };
  place(point: { x: number; y: number }): [number, number];
}

/** A mark as it is to be put on the map: its markup, and the square it
 *  stands in, in px, whose middle is the mark's position. */
export interface MarkDrawing {
  html: string;
  size: number;
}
const drawingOf = (html: string, size: number): MarkDrawing => ({ html, size });

/** A card's mark on the map is drawn as the designers' own fleet map draws
 *  a ship: a ring with the mark's sign in it (here the card's number), a
 *  thin line out to the right, the name over the line at its far end and a
 *  second, smaller line of detail under it. The owner, 2026-12-26: "I dont
 *  like that the map pegs are square. I'm feeling like lcars would have
 *  been round not square.", "The thing I liked about the dot or disc was
 *  next to it it decorated it with information, at least if there was
 *  space to do so ... but only if it wouldn't crowd the map or overlay too
 *  much tect." and, of the fleet map, "I think we should mirror this.
 *  Number in the disc, information to the side with a line". A square
 *  block on a stem stood here before: "I'd drop the square ones we have
 *  now as I think we invented them rather than pulling them from an
 *  example".
 *
 *  Sizes in vh, by the display's height as everything else on the screen
 *  is: the ring across; the line before the words begin; the room a name
 *  and a line of detail take above and below the line; the room kept clear
 *  round a mark and round words. The words' own sizes are in
 *  NumberedMarks.css. */
const PIN_RING = 3.4;
const PIN_LEAD = 1.3;
const PIN_NAME_HIGH = 2.5;
const PIN_NOTE_HIGH = 2.2;
const PIN_CLEAR = 0.35;
/** Two rings stand apart only with this much between them, in vh. Nearer,
 *  one would touch the other or hide part of it: their cards are at one
 *  spot (markSpots). */
const PIN_APART = 0.5;
/** A touch this near the middle of a mark is a touch on the mark, in vh:
 *  a mark is smaller than a finger. Of several, the nearest. */
export const MARK_REACH = 4;

/** The words beside a mark: the place's name and, where the lists give
 *  one, how far it is. `wide`: the line's whole length in px. `side`: to
 *  the right of the mark ("e") or, where only that side has room, the
 *  left ("w"). */
export interface PinWords {
  name: string;
  note: string;
  wide: number;
  side: "e" | "w";
  /** The size every name on the map is drawn at (standMarks). */
  small: number;
}

/** An element's own style, as it is written in markup. */
const styled = (set: Record<string, string | number>) =>
  Object.entries(set)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");

const asText = (words: string) => words.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** A card's mark (the styles: NumberedMarks.css; the ring and the lines
 *  are <b> and <i>, the colour of what the mark is about). `first`: the featured card's,
 *  which has a second ring round it. `lit`: it was touched a moment ago,
 *  and is the colour of a touch. `words`: what stands beside it, where
 *  there is room. */
export function drawMark(number: number, signal: Subject | undefined, first: boolean, lit: boolean, words: PinWords | null): MarkDrawing {
  const size = PIN_RING * (window.innerHeight / 100);
  const beside = words
    ? `<span class="k ${words.side}" style="${styled({ width: `${words.wide}px`, "--small": words.small })}"><i></i><em>${asText(words.name)}</em>${words.note ? `<small>${asText(words.note)}</small>` : ""}</span>`
    : "";
  return drawingOf(
    `<div class="lw-pin disc ${lit ? "s-talk lit" : signal ? `s-${signal}` : ""}"><b></b><span class="n">${number}</span>${first || lit ? '<i class="o"></i>' : ""}${beside}</div>`,
    size,
  );
}

/** How wide a mark's words are drawn, in the map's own px: measured in
 *  the map, as drawn, and kept. `part`: a name ("em"), a line of detail
 *  ("small") or a number at the end of a line (".n"). */
const widths = new Map<string, number>();
function wordsWide(ground: MarkGround, words: string, part: "em" | "small" | "n"): number {
  const key = `${part} ${window.innerHeight} ${words}`;
  const known = widths.get(key);
  if (known !== undefined) return known;
  const probe = document.createElement("div");
  probe.className = "lw-pin disc";
  probe.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;visibility:hidden";
  probe.innerHTML =
    part === "n" ? `<span class="k r"><span class="n">${asText(words)}</span></span>` : `<span class="k"><${part}>${asText(words)}</${part}></span>`;
  ground.el.appendChild(probe);
  const wide = (probe.querySelector(part === "n" ? ".n" : part) as HTMLElement).offsetWidth;
  probe.remove();
  if (wide > 0) widths.set(key, wide);
  return wide;
}

/** Forgets every width that was measured: for when the typeface arrives,
 *  since what was measured before it was is wrong. */
export function forgetMarkWidths() {
  widths.clear();
  names.clear();
}

/** A name at the end of a line from a spot with several cards: how wide
 *  it is drawn and on how many lines, a long name being wrapped at
 *  PILE_NAME_WIDE (the owner's rule for words that have no room: "It
 *  either needs to shrink text, wrap lines, or put a different bar around
 *  it"). Measured in the map, as drawn, and kept. */
const names = new Map<string, { wide: number; lines: number }>();
function nameRoom(ground: MarkGround, name: string, small: number, wrap: number): { wide: number; lines: number } {
  const vh = window.innerHeight / 100;
  const key = `${window.innerHeight} ${small} ${wrap} ${name}`;
  const known = names.get(key);
  if (known) return known;
  const probe = document.createElement("div");
  probe.className = "lw-pin disc";
  probe.style.cssText = "position:absolute;left:0;top:0;width:0;height:0;visibility:hidden";
  probe.innerHTML = `<span class="k r" style="--small:${small};--wrap:${wrap * vh * small}px"><em>${asText(name)}</em></span>`;
  ground.el.appendChild(probe);
  const em = probe.querySelector("em") as HTMLElement;
  // As wide as its longest line, not as the room it was wrapped in, and a little over
  const drawn = em.getBoundingClientRect().width / em.offsetWidth || 1;
  const letters = document.createRange();
  letters.selectNodeContents(em);
  const wide = Math.min(Math.ceil(wrap * vh * small), Math.ceil(letters.getBoundingClientRect().width / drawn) + 2);
  // Counted at that width, which is the width it is drawn at (drawPile)
  em.style.width = `${wide}px`;
  const room = {
    wide,
    lines: Math.max(1, Math.round(em.offsetHeight / (PILE_NAME_LINE * vh * small))),
  };
  probe.remove();
  if (wide > 2) names.set(key, room);
  return room;
}

/** Whether two straight lines cross. Lines out of one point do not. */
function crosses([ax, ay, bx, by]: Line, [cx, cy, dx, dy]: Line): boolean {
  const turn = (px: number, py: number, qx: number, qy: number, rx: number, ry: number) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
  return turn(ax, ay, bx, by, cx, cy) * turn(ax, ay, bx, by, dx, dy) < 0 && turn(cx, cy, dx, dy, ax, ay) * turn(cx, cy, dx, dy, bx, by) < 0;
}

/** How far in front a mark stands. The featured picture's mark stands in
 *  front of the others, and a touched one before it. A map library adds how far
 *  down the map the mark is, so the lower of two marks is in front. */
export const markInFront = (place: number, touched: boolean) => (touched ? 2000 : place === 0 ? 1000 : 0) - place;

type Box = [left: number, top: number, right: number, bottom: number];
const meet = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
/** A straight line from one point to another, and whether it runs through
 *  a box. */
type Line = [x1: number, y1: number, x2: number, y2: number];
function cuts([x1, y1, x2, y2]: Line, [left, top, right, bottom]: Box): boolean {
  let from = 0;
  let to = 1;
  for (const [step, near, far] of [
    [x2 - x1, left - x1, right - x1],
    [y2 - y1, top - y1, bottom - y1],
  ]) {
    if (step === 0) {
      if (near > 0 || far < 0) return false;
      continue;
    }
    const a = near / step;
    const b = far / step;
    from = Math.max(from, Math.min(a, b));
    to = Math.min(to, Math.max(a, b));
    if (from > to) return false;
  }
  return true;
}

/** A card that has a place on the map. */
export interface NumberedMark {
  /** Its place among the numbered things, from 0: its number is one more. */
  place: number;
  /** The name it is lit by: its card's on the screen (link.ts). */
  id: string;
  /** What it is about: the colour of its ring and its line. Left out, what
   *  its frame is about. */
  about?: Subject;
  at: [number, number];
  name: string;
  note: string;
}

/** One spot on the map and the cards that are there: one card as a rule.
 *  Cards whose rings would touch are at one spot (PIN_APART), which stands
 *  between them, and so is a card whose ring would touch that one. */
export interface MarkSpot {
  cards: NumberedMark[];
  at: [number, number];
  point: { x: number; y: number };
  /** Home is at this spot: its ring stands round its dot, and its
   *  cards' numbers at the ends of lines, so no number covers the dot. */
  home: boolean;
}

export function markSpots(ground: MarkGround, marks: NumberedMark[], home: [number, number] | null): MarkSpot[] {
  const vh = window.innerHeight / 100;
  // Home's own dot is one more point, the last
  type Group = {
    cards: NumberedMark[];
    home: boolean;
    x: number;
    y: number;
    n: number;
  };
  let groups: Group[] = [...marks.map((mark) => mark.at), ...(home ? [home] : [])].map((at, i) => {
    const p = ground.point(at);
    return i < marks.length ? { cards: [marks[i]], home: false, x: p.x, y: p.y, n: 1 } : { cards: [], home: true, x: p.x, y: p.y, n: 1 };
  });
  // The featured card's mark, alone, has a second ring round it
  const out = (g: Group) => (PIN_RING / 2 + (g.cards.length === 1 && !g.home && g.cards[0].place === 0 ? 0.85 : 0)) * vh;
  // Two whose rings would touch become one, where they stand between them; and again, until none touch
  for (let joined = true; joined;) {
    joined = false;
    for (let i = 0; i < groups.length && !joined; i++)
      for (let j = i + 1; j < groups.length && !joined; j++) {
        const a = groups[i];
        const b = groups[j];
        if (Math.hypot(a.x - b.x, a.y - b.y) >= out(a) + out(b) + PIN_APART * vh) continue;
        // A spot with the home dot in it stands at the dot
        const at = a.home
          ? a
          : b.home
            ? b
            : {
                x: (a.x * a.n + b.x * b.n) / (a.n + b.n),
                y: (a.y * a.n + b.y * b.n) / (a.n + b.n),
              };
        groups = groups.filter((g) => g !== a && g !== b);
        groups.push({
          cards: [...a.cards, ...b.cards].sort((c, d) => c.place - d.place),
          home: a.home || b.home,
          x: at.x,
          y: at.y,
          n: a.n + b.n,
        });
        joined = true;
      }
  }
  return groups
    .filter((g) => g.cards.length > 0)
    .sort((a, b) => a.cards[0].place - b.cards[0].place)
    .map((g) => {
      const point = { x: g.x, y: g.y };
      return {
        cards: g.cards,
        at: g.home && home ? home : ground.place(point),
        point,
        home: g.home,
      };
    });
}

/** Several cards at one spot. The owner, 2026-12-27: "In one spot it needs
 *  to be one circle with lines out from it to the number and description".
 *  So the spot has one ring with nothing in it, and from it a line runs
 *  out to each card's number and its place's name, the cards one under
 *  another in the board's order. A line has the number and the name and
 *  no line of detail under it: the cards are at one spot, and the lines
 *  must stay near it. All in px from the ring's middle.
 *  `side`: the lines run to the right ("e") or the left ("w"). `reach`:
 *  where the level part of every line begins. `after`: where every name
 *  begins, past the widest number. `small`: the size every name on the
 *  map is drawn at (never under PILE_SMALLEST; a spot whose names have
 *  no room near it even so shows its numbers alone). A long name is on two lines (nameRoom), and its card's line
 *  is that much farther under the one before. A card at home's own
 *  spot is drawn the same way, even one alone: the ring stands round
 *  their dot and the number at the end of a line. */
export interface PileLook {
  side: "e" | "w";
  reach: number;
  after: number;
  small: number;
  lines: Array<{
    down: number;
    wide: number;
    number: number;
    name: string;
    wraps: boolean;
  }>;
  /** The room a name is wrapped in, in vh at full size. */
  wrap: number;
}
/** The room from one line to the next, in vh; and how small a name may be
 *  drawn. */
const PILE_PITCH = PIN_NAME_HIGH + 2 * PIN_CLEAR;
const PILE_SMALLEST = 0.75;
/** A name wider than this, in vh, goes on to a second line; and the room
 *  each of a name's lines takes (NumberedMarks.css: 2vh letters, 1.1). */
const PILE_NAME_WIDE = 20;
const PILE_NAME_LINE = 2.2;
/** How far out a line's level part begins, for each px its end stands
 *  above or below the ring: at 0.6 no line is steeper than 59 degrees. */
const PILE_SLANT = 0.6;
/** Between a number at the end of a line and the name after it, in vh. */
const PILE_GAP = 0.8;
/** What it costs a spot's words to stand over something, when the best
 *  place for them is looked for, and what it costs its slanted lines.
 *  Words over other words or over a ring cost more than leaving the
 *  spot's names out (`unnamed`): a covered word is a fault, by the owner's
 *  rule against cut words, and a name left out is not, its number stays.
 *  A line through a ring or through words costs more than the names too
 *  (a reader could not follow which name belonged to which ring); a line
 *  across another line nearly as much. Names drawn smaller cost a little
 *  (`small`, for the whole of a size), so do a narrower block (`narrow`)
 *  and steeper lines (`steep`), and so does standing far from the ring
 *  (`far`, for each PILE_FAR). */
const COVERS = {
  words: { words: 40, ring: 40, lines: 15, home: 40, frame: 1000 },
  slant: { words: 25, ring: 25, lines: 15, home: 25, frame: 1000 },
  far: 4,
  small: 10,
  narrow: 1,
  steep: 1,
  unnamed: 20,
  astray: 30,
};
type Covered = "words" | "ring" | "lines" | "home" | "frame";
/** The sizes a map's names are tried at (standMarks). */
const PILE_SIZES = [1, PILE_SMALLEST];
/** The room a spot's names are wrapped in, in vh at full size: the usual,
 *  then a narrower block of more lines where the usual has no room, then
 *  a wide and low one. */
const PILE_WRAPS = [PILE_NAME_WIDE, 13, 36];
/** How far out a spot's lines turn level for each vh they rise or fall:
 *  the usual, then steeper where the usual has no room near the ring. */
const PILE_SLANTS = [PILE_SLANT, 0.3];
/** A spot's words stand near it: its longest slanted line is no longer
 *  than this, in vh, unless the spot has so many cards that its own lines
 *  need more. A reader cannot follow a name that stands across the map
 *  from its circle back to it: shorter lines matter more than keeping
 *  every name. */
const PILE_FAR = 13;
/** Where a spot has no free place that near, its words may stand this far
 *  off, in vh, and only where its lines and words meet nothing at all. */
const PILE_FARTHEST = 20;

export function drawPile(spot: MarkSpot, look: PileLook, lit: ReadonlySet<string>): MarkDrawing {
  const vh = window.innerHeight / 100;
  const size = PIN_RING * vh;
  const signals = new Set(spot.cards.map((card) => card.about));
  const touched = spot.cards.some((card) => lit.has(card.id));
  const lines = look.lines
    .map((line, i) => {
      const card = spot.cards[i];
      const on = lit.has(card.id);
      // The slanted part: from where the level part begins, back to the ring's edge
      const far = Math.hypot(look.reach, line.down) - size / 2;
      const turn = Math.atan2(-line.down, look.side === "e" ? -look.reach : look.reach);
      const left = look.side === "e" ? size / 2 + look.reach : size / 2 - look.reach - line.wide;
      return (
        `<span class="k r ${look.side} ${on ? "s-talk lit" : card.about ? `s-${card.about}` : ""}" data-place="${card.place}"` +
        ` style="${styled({ left: `${left}px`, top: `${size / 2 + line.down}px`, width: `${line.wide}px`, "--after": `${look.after}px`, "--small": look.small, "--wrap": `${look.wrap * vh * look.small}px` })}">` +
        `<i class="d" style="width:${far}px;transform:rotate(${turn}rad)"></i><i></i>` +
        `<span class="n">${line.number}</span>` +
        // A name measured as one line is never broken, whatever letters it is drawn in
        (line.name ? `<em style="width:${line.wide - look.after}px${line.wraps ? "" : ";white-space:nowrap"}">${asText(line.name)}</em>` : "") +
        `</span>`
      );
    })
    .join("");
  return drawingOf(
    `<div class="lw-pin disc pile ${touched ? "s-talk on" : signals.size === 1 && [...signals][0] ? `s-${[...signals][0]}` : ""}"><b></b>${touched ? '<i class="o"></i>' : ""}${lines}</div>`,
    size,
  );
}

/** The part of the map that is seen, in the map's own px whatever scale the
 *  screen is drawn at: the map lies under its frame, and what is under a
 *  bar or the arm is not seen. `curves` are the two squares the frame's
 *  inner curves stand in. */
export function markRoom(ground: MarkGround): { room: Box; curves: Box[] } {
  const size = ground.size;
  const room: Box = [0, 0, size.x, size.y];
  const el = ground.el;
  const frame = el.closest(".lc-frame");
  if (!frame || size.x === 0) return { room, curves: [] };
  const all = el.getBoundingClientRect();
  const drawn = all.width / size.x || 1;
  const box = (part: Element): Box => {
    const its = part.getBoundingClientRect();
    return [(its.left - all.left) / drawn, (its.top - all.top) / drawn, (its.right - all.left) / drawn, (its.bottom - all.top) / drawn];
  };
  const top = frame.querySelector(":scope > .lc-bar.top, :scope > .lc-ends.top");
  const bottom = frame.querySelector(":scope > .lc-bar.bottom, :scope > .lc-ends.bottom");
  if (top) room[1] = Math.max(room[1], box(top)[3]);
  if (bottom) room[3] = Math.min(room[3], box(bottom)[1]);
  const left = frame.classList.contains("arm-left");
  for (const part of frame.querySelectorAll(":scope > .lc-a")) {
    if (left) room[0] = Math.max(room[0], box(part)[2]);
    else room[2] = Math.min(room[2], box(part)[0]);
  }
  // A ground that stands clear of its frame has no curve over it
  if (room[0] === 0 && room[1] === 0 && room[2] === size.x && room[3] === size.y) return { room, curves: [] };
  // The inner curve's radius is the theme's own (--ri), a number of vh
  const curve = (parseFloat(getComputedStyle(frame).getPropertyValue("--ri")) || 3) * (window.innerHeight / 100);
  const x = left ? room[0] : room[2] - curve;
  return {
    room,
    curves: [
      [x, room[1], x + curve, room[1] + curve],
      [x, room[3] - curve, x + curve, room[3]],
    ],
  };
}

/** Where everything on the map stands: the spots, the lines out of each
 *  spot that has several cards, and which single marks have room for their
 *  words. On the fleet map all words stand to the right, and even a crowd
 *  of ships keeps its names because each falls in the gap beside its
 *  neighbour. Here the places fall where they fall. A spot with several
 *  cards is given its room first, the fullest spot before the others,
 *  since its numbers are nowhere else on the map: to the right or to the
 *  left, and up or down, where it covers the least (COVERS) without
 *  going far from its ring (PILE_FAR), and never under the frame or on
 *  its inner curves. The map has one size of name; a spot whose names have no room
 *  near it at that size takes a narrower block, then a smaller size, and
 *  only then shows its numbers alone. Owner, 2026-12-27: "one circle with
 *  lines out from it to the number and description". Then the single marks: words stand to
 *  the right, to the left where only that side is free, and words that
 *  would land on another mark, on other words or outside the map are left
 *  out; the number in the ring still says which card it is. A touched mark
 *  is tried first, then the featured card's, then the rest in the board's
 *  order. */
export function standMarks(
  ground: MarkGround,
  marks: NumberedMark[],
  home: [number, number] | null,
  lit: ReadonlySet<string>,
): { spots: MarkSpot[]; piles: Map<MarkSpot, PileLook>; words: Map<number, PinWords> } {
  const vh = window.innerHeight / 100;
  const size = ground.size;
  if (size.x === 0 || size.y === 0) return { spots: [], piles: new Map(), words: new Map() };
  const spots = markSpots(ground, marks, home);
  const half = (PIN_RING / 2 + PIN_CLEAR) * vh;
  const ring = (PIN_RING / 2) * vh;
  const clear = PIN_CLEAR * vh;
  type Taken = { of: MarkSpot | null; is: Covered; box: Box; lines?: Line[] };
  const base: Taken[] = spots.map((spot) => {
    // The featured card's own mark has a second ring round it
    const out = half + (spot.cards.length === 1 && !spot.home && spot.cards[0].place === 0 ? 0.85 * vh : 0);
    return {
      of: spot,
      is: "ring",
      box: [spot.point.x - out, spot.point.y - out, spot.point.x + out, spot.point.y + out],
    };
  });
  if (home && !spots.some((spot) => spot.home)) {
    const p = ground.point(home);
    base.push({
      of: null,
      is: "home",
      box: [p.x - half, p.y - half, p.x + half, p.y + half],
    });
  }
  // Nothing stands under the frame, nor on its inner curves
  const { room, curves } = markRoom(ground);
  for (const box of curves) base.push({ of: null, is: "frame", box });
  const shared = spots.filter((spot) => spot.cards.length > 1 || spot.home).sort((a, b) => b.cards.length - a.cards.length);
  const single = spots.filter((spot) => spot.cards.length === 1 && !spot.home);
  const pitch = PILE_PITCH * vh;

  /** Everything stood on the map with `small` as the map's size. */
  const arrange = (small: number) => {
    const taken = [...base];
    const piles = new Map<MarkSpot, PileLook>();
    const words = new Map<number, PinWords>();

    /** The best place for a spot's lines among what stands on the map now. */
    const place = (spot: MarkSpot): PileLook => {
      const p = spot.point;
      const others = taken.filter((other) => other.of !== spot);
      const numbers = Math.max(...spot.cards.map((card) => wordsWide(ground, String(card.place + 1), "n")));
      // Every name begins past the widest number
      const after = numbers + PILE_GAP * vh;
      const anyName = spot.cards.some((card) => card.name);
      // With the names at the map's size, then in a narrower block, then smaller; last with the numbers alone
      const forms: Array<{ named: boolean; size: number; wrap: number }> = [
        ...(anyName ? PILE_SIZES.filter((size) => size <= small).flatMap((size) => PILE_WRAPS.map((wrap) => ({ named: true, size, wrap }))) : []),
        { named: false, size: small, wrap: PILE_NAME_WIDE },
      ];
      type Best = {
        side: "e" | "w";
        top: number;
        reach: number;
        costs: number;
        turns: number[];
        high: number;
        form: (typeof forms)[number];
        rows: Array<{
          card: NumberedMark;
          number: number;
          name: { wide: number; lines: number };
        }>;
      };
      let best: Best | null = null;
      for (const form of forms) {
        const { named, size: scale, wrap } = form;
        const rows = spot.cards.map((card) => ({
          card,
          number: wordsWide(ground, String(card.place + 1), "n"),
          name: named && card.name ? nameRoom(ground, card.name, scale, wrap) : { wide: 0, lines: 1 },
        }));
        const said = Math.max(...rows.map((row) => row.name.wide));
        // A narrower block that breaks no name is the same block
        if (
          named &&
          wrap !== PILE_NAME_WIDE &&
          rows.every((row, i) => row.name.lines === (spot.cards[i].name ? nameRoom(ground, spot.cards[i].name, scale, PILE_NAME_WIDE).lines : 1))
        )
          continue;
        const wide = named ? after + said : numbers;
        // Where each card's line turns level, under the top of them all: a name's second line stands over its first
        let sum = 0;
        const turns = rows.map((row) => (sum += pitch + (row.name.lines - 1) * PILE_NAME_LINE * vh * scale) - clear);
        const high = sum;
        const ideal = Math.max(room[1] + clear, Math.min(room[3] - clear - high, p.y - high / 2));
        let farthest = 0;
        for (const slope of PILE_SLANTS)
          for (const side of ["e", "w"] as const) {
            // Level with the ring first, then half a line up, half a line down, and so on
            for (let step = 0; step <= 2 * Math.ceil((room[3] - room[1]) / (0.5 * pitch)); step++) {
              const top = ideal + (step % 2 ? -1 : 1) * Math.ceil(step / 2) * 0.5 * pitch;
              if (step > 0 && (top < room[1] + clear || top > room[3] - clear - high)) continue;
              // The level parts begin far enough out that the outermost line is not too steep
              const reach = ring + PIN_LEAD * vh + slope * Math.max(Math.abs(top - p.y), Math.abs(top + high - p.y));
              const long = Math.hypot(reach, Math.max(Math.abs(top + turns[0] - p.y), Math.abs(top + turns[turns.length - 1] - p.y)));
              if (step === 0 && slope === PILE_SLANT) farthest = Math.max(PILE_FAR * vh, 1.3 * long);
              const far = step > 0 && long > farthest;
              if (far && named && long > PILE_FARTHEST * vh) continue;
              const free = side === "e" ? room[2] - clear - (p.x + reach) : p.x - reach - clear - room[0];
              if (wide > free && (named || best)) continue;
              // The slanted lines' room, and the words' beyond it
              const [slant, block]: [Box, Box] =
                side === "e"
                  ? [
                      [p.x + ring, top, p.x + reach, top + high],
                      [p.x + reach, top, p.x + reach + wide + clear, top + high],
                    ]
                  : [
                      [p.x - reach, top, p.x - ring, top + high],
                      [p.x - reach - wide - clear, top, p.x - reach, top + high],
                    ];
              const lines = turns.map((turn): Line => [p.x, p.y, side === "e" ? p.x + reach : p.x - reach, top + turn]);
              const covers = others.reduce(
                (sum, other) =>
                  sum +
                  (other.lines
                    ? other.lines.some((line) => cuts(line, block))
                      ? COVERS.words.lines
                      : meet(slant, other.box) && other.lines.some((line) => lines.some((mine) => crosses(mine, line)))
                        ? COVERS.slant.lines
                        : 0
                    : meet(block, other.box)
                      ? COVERS.words[other.is]
                      : lines.some((line) => cuts(line, other.box))
                        ? COVERS.slant[other.is]
                        : 0),
                0,
              );
              // Far from its ring a spot's words stand only where they and their lines meet nothing
              if (far && covers > 0) continue;
              const costs =
                covers +
                (long / (PILE_FAR * vh)) * COVERS.far +
                (small - scale) * COVERS.small +
                (wrap !== PILE_NAME_WIDE ? COVERS.narrow : 0) +
                (slope !== PILE_SLANT ? COVERS.steep : 0) +
                (anyName && !named ? COVERS.unnamed : 0) +
                // A bare number stands beside its ring: far off only before it would cover a word or a ring
                (far && !named ? COVERS.astray : 0);
              if (!best || costs < best.costs) best = { side, top, reach, costs, turns, high, form, rows };
            }
          }
      }
      const { side, top, reach, turns, high, form, rows } = best!;
      const lines = rows.map((row, i) => ({
        down: top + turns[i] - p.y,
        wide: form.named && row.name.wide > 0 ? after + row.name.wide : row.number,
        number: row.card.place + 1,
        name: form.named ? row.card.name : "",
        wraps: row.name.lines > 1,
      }));
      const wide = Math.max(...lines.map((line) => line.wide));
      for (let i = taken.length - 1; i >= 0; i--) if (taken[i].of === spot && taken[i].is !== "ring") taken.splice(i, 1);
      taken.push(
        {
          of: spot,
          is: "lines",
          box: side === "e" ? [p.x + ring, top, p.x + reach, top + high] : [p.x - reach, top, p.x - ring, top + high],
          lines: turns.map((turn): Line => [p.x, p.y, side === "e" ? p.x + reach : p.x - reach, top + turn]),
        },
        {
          of: spot,
          is: "words",
          box: side === "e" ? [p.x + reach, top, p.x + reach + wide + clear, top + high] : [p.x - reach - wide - clear, top, p.x - reach, top + high],
        },
      );
      return { side, reach, after, small: form.size, lines, wrap: form.wrap };
    };
    // Each in turn, the fullest first; then twice more, each among the others as they now stand
    for (let round = 0; round < 3; round++) for (const spot of shared) piles.set(spot, place(spot));

    const turn = (spot: MarkSpot) => (lit.has(spot.cards[0].id) ? 0 : spot.cards[0].place === 0 ? 1 : 2);
    for (const spot of [...single].sort((a, b) => turn(a) - turn(b) || a.cards[0].place - b.cards[0].place)) {
      const { name, note, place: at } = spot.cards[0];
      if (!name) continue;
      const p = spot.point;
      const full = Math.max(wordsWide(ground, name, "em"), note ? wordsWide(ground, note, "small") : 0);
      if (full === 0) continue;
      const top = p.y - (PIN_NAME_HIGH + PIN_CLEAR) * vh;
      const bottom = p.y + ((note ? PIN_NOTE_HIGH : 0) + PIN_CLEAR) * vh;
      if (top < room[1] || bottom > room[3]) continue;
      // At the map's size, then smaller, on the right, then on the left
      stand: for (const scale of PILE_SIZES.filter((size) => size <= small)) {
        const wide = PIN_LEAD * vh + full * scale + (scale < 1 ? 2 : 0);
        for (const side of ["e", "w"] as const) {
          const box: Box = side === "e" ? [p.x + ring, top, p.x + ring + wide + clear, bottom] : [p.x - ring - wide - clear, top, p.x - ring, bottom];
          if (box[0] < room[0] || box[2] > room[2]) continue;
          if (taken.some((other) => other.of !== spot && (other.lines ? other.lines.some((line) => cuts(line, box)) : meet(box, other.box)))) continue;
          taken.push({ of: spot, is: "words", box });
          words.set(at, { name, note, wide, side, small: scale });
          break stand;
        }
      }
    }
    const named = [...piles].filter(([spot]) => spot.cards.some((card) => card.name));
    const bare = named.filter(([, look]) => look.lines.every((line) => !line.name));
    // What the map loses: a spot without its names most, then names drawn small, then a spot at a size of its own
    const loss =
      bare.length * 100 +
      named.reduce((sum, [, look]) => sum + (look.lines.some((line) => line.name) ? 1 - look.small + (look.small !== small ? 0.05 : 0) : 0), 0);
    return { piles, words, loss };
  };

  // The map's size is the one at which it loses least; a spot with no room at that size takes a smaller one
  let best: ReturnType<typeof arrange> | null = null;
  for (const small of PILE_SIZES) {
    const tried = arrange(small);
    if (!best || tried.loss < best.loss - 1e-6) best = tried;
  }
  return { spots, piles: best!.piles, words: best!.words };
}
