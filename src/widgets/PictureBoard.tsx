/**
 * Picture board: numbered picture cards on a lattice, one of them large and
 * the others beside and under it. Each card is a thin strip (its number,
 * its name, a figure, who the picture is by) joined to its picture. For
 * what is to be looked at: places near by, rooms, the pictures of a day.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/picture-board.md. Data: guide/widgets/picture-board.schema.json.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { StripLabel, StripName, StripNumber, StripValue, cls } from "../chrome";
import type { Subject } from "../colourRules";
import { LcarsPicture } from "../LcarsPicture";
import { useShown } from "./link";
import "./PictureBoard.css";

export interface BoardCard {
  /** A name of its own on the screen. A place on a map that names it as its
   *  picture lights the card when the place is touched (link.ts). */
  id?: string;
  /** What the picture shows: the name on its strip. */
  name: string;
  picture: { src: string; alt?: string };
  /** A figure on the strip of a card with room for it: a time, a distance. */
  value?: string;
  /** Who the picture is by, as it is to be drawn. */
  credit?: string;
  /** What kind of thing it is, on the large card's strip. */
  kind?: string;
  /** What the card is about, where that is not what its frame is about. */
  about?: Subject;
  /** When it came on to the board, in ms since 1970: its number is lit for a
   *  moment after. */
  since?: number;
}

export interface PictureBoardData {
  /** The cards in their places, the large one first. An empty place is null. */
  cards: (BoardCard | null)[];
  /** How many places: "large" has thirteen, for a display with room;
   *  "compact" seven. Default compact. */
  layout?: BoardLayout;
  /** What it says with no picture at all. */
  empty?: string;
}

export type BoardLayout = "large" | "compact";
export type BoardSize = "featured" | "large" | "tall" | "small";

/** A card's place on the lattice, its size, and the shape of the picture it
 *  holds, width over height. */
export interface BoardSlot {
  col: number;
  row: number;
  w: number;
  h: number;
  size: BoardSize;
  ratio: number;
}

export interface BoardLattice {
  cols: number;
  rows: number;
  /** The places, the large one first. A card's number is its place here. */
  slots: BoardSlot[];
  /** An order to change the cards in: never two neighbours one after the other. */
  turns: number[];
}

/** For a display with room: the large card has half the board, and twelve
 *  others stand beside and under it. */
const LARGE: BoardLattice = {
  cols: 8,
  rows: 5,
  slots: [
    { col: 0, row: 0, w: 5, h: 4, size: "featured", ratio: 1.2 },
    { col: 5, row: 0, w: 2, h: 2, size: "large", ratio: 1 },
    { col: 7, row: 0, w: 1, h: 2, size: "tall", ratio: 0.46 },
    { col: 5, row: 2, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 6, row: 2, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 7, row: 2, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 5, row: 3, w: 1, h: 2, size: "tall", ratio: 0.46 },
    { col: 6, row: 3, w: 2, h: 2, size: "large", ratio: 1 },
    { col: 0, row: 4, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 1, row: 4, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 2, row: 4, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 3, row: 4, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 4, row: 4, w: 1, h: 1, size: "small", ratio: 1 },
  ],
  turns: [8, 1, 7, 11, 4, 10, 3, 9, 6, 2, 12, 5],
};
/** For a small display, whose type is a larger share of it: fewer and wider
 *  cards. */
const COMPACT: BoardLattice = {
  cols: 6,
  rows: 4,
  slots: [
    { col: 0, row: 0, w: 4, h: 3, size: "featured", ratio: 1.3 },
    { col: 4, row: 0, w: 2, h: 2, size: "large", ratio: 1 },
    { col: 4, row: 2, w: 2, h: 2, size: "large", ratio: 1 },
    { col: 0, row: 3, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 1, row: 3, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 2, row: 3, w: 1, h: 1, size: "small", ratio: 1 },
    { col: 3, row: 3, w: 1, h: 1, size: "small", ratio: 1 },
  ],
  turns: [1, 3, 5, 2, 4, 6],
};

/** A layout's places, for whoever fills the board: how many cards it holds,
 *  what shape of picture suits each, and an order to change them in. */
export const boardLattice = (layout: BoardLayout = "compact"): BoardLattice =>
  layout === "large" ? LARGE : COMPACT;

/** How long a card's number stays lit after its picture changed. */
const NEW_LIT_MS = 2500;
/** The smallest a card's name is drawn before it takes two lines. */
const NAME_MIN = 0.7;

/** Whether a picture changed a moment ago. It is lit that long: a lit piece
 *  is one whose thing is happening now. */
function useJustChanged(since = 0): boolean {
  const [, tick] = useState(0);
  useEffect(() => {
    const left = since + NEW_LIT_MS - Date.now();
    if (!(since > 0 && left > 0)) return;
    const timer = window.setTimeout(() => tick((n) => n + 1), left + 30);
    return () => window.clearTimeout(timer);
  }, [since]);
  return since > 0 && Date.now() - since < NEW_LIT_MS;
}

const placeOn = (at: BoardSlot): CSSProperties => ({
  gridColumn: `${at.col + 1} / span ${at.w}`,
  gridRow: `${at.row + 1} / span ${at.h}`,
});

/** One card: its strip and its picture. While its place on a map is touched
 *  its number is lit as well, and its picture has a lit edge. */
function Card({
  card,
  number,
  slot,
  seconds,
}: {
  card: BoardCard;
  number: number;
  slot: BoardSlot;
  seconds: number;
}) {
  const touched = useShown(card.id);
  const lit = useJustChanged(card.since) || touched;
  const roomy = slot.size === "featured" || slot.size === "large";
  // A name that is not whole even on closed-up lines is given room: the
  // lesser blocks beside it are left out one at a time, the kind of thing
  // first, then the figure, and who the picture is by last
  const [lean, setLean] = useState({ of: card.name, by: 0, strip: 0 });
  const { by, strip } = lean.of === card.name ? lean : { by: 0, strip: 0 };
  const beside = [slot.size === "featured" && card.kind, roomy && card.value, card.credit];
  const ref = useRef<HTMLElement>(null);
  const makeRoom = () => {
    const next = beside.findIndex((one, i) => i >= by && one);
    if (next >= 0) return setLean({ of: card.name, by: next + 1, strip });
    // Nothing more to leave out: the strip is as high as the lines are, and
    // the picture gives up that height. Asked again, it changes nothing
    const name = ref.current?.querySelector<HTMLElement>(".lc-strip > .grow");
    const most = ref.current?.clientHeight ?? 0;
    if (!name || strip >= most) return;
    // One word wider than the card: no height makes it whole, and asking for
    // a little more each time would never end
    if (name.scrollHeight - name.clientHeight <= 2) return;
    setLean({ of: card.name, by, strip: Math.min(most, Math.max(name.scrollHeight, strip) + 1) });
  };
  return (
    <article
      ref={ref}
      className={cls(
        "lc-card lw-card",
        slot.size,
        card.about && `s-${card.about}`,
        touched && "touched",
      )}
      style={{ ...placeOn(slot), ...(strip ? { "--strip": `${strip}px` } : {}) } as CSSProperties}
    >
      <div className="lc-strip">
        <StripNumber about={card.about} lit={lit}>
          {number}
        </StripNumber>
        <StripName
          key={`${card.name}|${by}`}
          about={card.about}
          min={NAME_MIN}
          wrap
          onFull={makeRoom}
        >
          {card.name}
        </StripName>
        {roomy && card.value && by < 2 && <StripValue>{card.value}</StripValue>}
        {card.credit && by < 3 && (
          <StripLabel about={card.about}>{card.credit}</StripLabel>
        )}
        {slot.size === "featured" && card.kind && by < 1 && (
          <StripLabel about={card.about}>{card.kind}</StripLabel>
        )}
      </div>
      <div
        className="lc-pic"
        role="img"
        aria-label={card.picture.alt ?? card.name}
      >
        <LcarsPicture src={card.picture.src} seconds={seconds} />
        {touched && <i className="lw-card-lit" />}
      </div>
    </article>
  );
}

/** A picture board in a frame's body, on the rows `row` names (a span such
 *  as rows.span(0, 7)). `pan`: how long a picture takes to cross its place,
 *  in seconds, on the large card and on the others. */
export function PictureBoard({
  row,
  data,
  pan = [30, 36],
}: {
  row: number | string;
  data: PictureBoardData;
  pan?: [large: number, others: number];
}) {
  const { cols, rows, slots } = boardLattice(data.layout);
  const left = Math.max(0, data.cards.length - slots.length);
  // With no picture at all it says so, and is no bare ground
  if (!data.cards.some(Boolean))
    return (
      <div className="lc-b lc-panel lw-board-none" style={{ gridRow: row }}>
        {data.empty ?? "No pictures"}
      </div>
    );
  return (
    <div
      className="lc-b lw-board"
      data-left={left || undefined}
      style={{
        gridRow: row,
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
      }}
    >
      {slots.map((slot, i) => {
        const card = data.cards[i];
        // Fewer pictures than places: the place is left empty
        return card ? (
          <Card
            key={i}
            card={card}
            number={i + 1}
            slot={slot}
            seconds={pan[i === 0 ? 0 : 1]}
          />
        ) : (
          <div key={i} style={placeOn(slot)} />
        );
      })}
    </div>
  );
}
