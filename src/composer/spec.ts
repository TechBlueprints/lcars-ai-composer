/**
 * A whole LCARS screen as data, in three forms (guide/composer/README.md):
 *
 * - a **brief** says what the screen is to show: frames, each about one
 *   thing, with widgets in them and how much each frame matters. It has no
 *   sizes and no places. arrange.ts turns it into a screen;
 * - a **set screen** is one a person laid out and keeps: its columns, what
 *   stands in each and how wide it is are said, and its rows are not, for
 *   they follow what the frames hold. setOut.ts turns it into a screen;
 * - a **screen** is arranged: columns with widths, frames in them, and rows
 *   of the frame given to each widget. ComposedScreen.tsx draws it as it says.
 *
 * Their JSON Schemas are made from the widgets' own (answerSchema in
 * prompt.ts), so that they are never behind.
 */

import type { StateName } from "../chrome";
import type { FrameShade, Subject } from "../colourRules";

/** One widget and what it shows. */
export interface WidgetUse {
  /** The widget by its page's name: "big-figure". */
  widget: string;
  /** The name of this part of the frame, for the block beside it. */
  label?: string;
  /** What the widget draws, as its own schema says. It may point at a
   *  feed's fields instead of holding a copy of them (bind.ts). */
  data: Record<string, unknown>;
}

/** An entry a frame means and the data has no more (bind.ts): who it was,
 *  and how many there are now, 0 or more than one. */
export interface Gone {
  who: string;
  there: number;
}

/** A part of the data a frame shows that the data itself calls old
 *  (bind.ts): its name, and how old where that is said. */
export interface Old {
  part: string;
  age?: string;
}

/** What a frame's bottom bar says of the whole frame: how long is left, how
 *  far along it is, a count, how old it is (rules/frames.md, rule 13). The
 *  owner, 2026-12-27, of a time left drawn as a row above the bar:
 *  "the LCARS AI setup should have encouraged to use the bottom bar for
 *  this type of thing I think". A part of the frame is not spent on it. */
export interface Foot {
  /** The reading in a few words: "12 min left", "7 of 9 done", "As of
   *  14:05". 28 letters at most; it may point at a feed's fields. */
  text: string;
  /** An amount that runs down or fills: blocks in the bar, lit up to `now`
   *  of `of`, each with the amount it stands for on it. */
  run?: { now: number; of: number; /** "min", "km", "%": 5 letters at most. */ unit?: string };
}

/** 1: the screen is about this. 2: it belongs here. 3: if there is room. */
export type Matters = 1 | 2 | 3;

/** A key in a frame's arm. */
export interface ArmKey {
  id: string;
  /** One word or a code, 10 letters at most. */
  label: string;
  /** The one that is chosen. */
  on?: boolean;
}

export interface BriefFrame {
  id: string;
  title: string;
  about: Subject;
  matters?: Matters;
  /** The id of the frame this one is the header of: the two stand in one
   *  column, one arm broken once, with their two bars side by side between
   *  them and nothing over the header or under the body. Drawn so in the
   *  amber and the ice theme only (rules/frames.md, rule 5). */
  over?: string;
  /** Keys that stand in the frame's own arm, one to a row, above the name of
   *  the part beside them (rules/frames.md, rule 3): what picks what the frame shows, or a
   *  few codes. */
  keys?: ArmKey[];
  /** The frame is a pair of arms that face each other round the one thing it
   *  holds (rules/frames.md, rule 1; the facing arms widget). Its keys stand in the right one. */
  facing?: boolean;
  foot?: Foot;
  /** The frame keeps its place while the others change round it: what it
   *  shows starts again when it is moved (a video), or a hand is on it. */
  holds?: boolean;
  widgets: WidgetUse[];
  /** Put there by the program when the feeds are followed. */
  gone?: Gone[];
  old?: Old[];
}

export interface Brief {
  title: string;
  frames: BriefFrame[];
  /** What was asked for and cannot be shown, in a few words each. */
  unmet?: string[];
}

/** A frame of a set screen: what it holds, as in a brief. */
export interface SetFrame extends BriefFrame {
  /** Its rows. Left out: what it needs for what it holds now. */
  rows?: number;
  /** Its height, as a share of the display's: 0.38. Its rows then have
   *  nothing to do with those of the frames over and under it. Left out: it
   *  shares the column's rows, all as high. */
  high?: number;
  /** Breaks between clusters of rows it keeps room for, where that is not
   *  one between each two of its bands: as many as the frame beside it in
   *  the next column has, so that their edges meet. */
  breaks?: number;
  /** Which of a theme's frame colours it has, where it has several. */
  shade?: FrameShade;
}

export interface SetColumn {
  /** Its share of the width the other columns leave. */
  width?: number;
  /** Or as many units wide on every display, for a column whose contents
   *  gain nothing by more; but no more than `atMost` of the screen's width. */
  units?: number;
  atMost?: number;
  /** How high its rows may be, in units: as many as the frames want, none
   *  under `least`, and more than they want where they would be over `most`
   *  (or as near it as whole rows come). Both the same: always as many as
   *  there is room for. It says who reads the display, and from where. */
  row?: { least: number; most: number };
  frames: SetFrame[];
}

export interface SetScreen {
  title: string;
  /** The id of the frame whose top bar has the clock. Left out: the first of
   *  the last column. */
  clock?: string;
  columns: SetColumn[];
}

/** Rows of a frame given to one widget, or to a few side by side. */
export interface Band {
  rows: number;
  widgets: Array<WidgetUse & { /** Its share of the band's width. */ width?: number }>;
}

export interface ScreenFrame {
  id: string;
  title: string;
  about: Subject;
  /** Which end is left open: "top" of a header, "foot" of its body. */
  open?: "top" | "foot";
  keys?: ArmKey[];
  facing?: boolean;
  foot?: Foot;
  bands: Band[];
  /** Its height in units, where it has one of its own (SetFrame, `high`). */
  high?: number;
  /** Breaks between clusters of rows it keeps room for, where that is not
   *  one between each two bands. */
  breaks?: number;
  shade?: FrameShade;
  /** It has a column to itself that it otherwise shares (setOut.ts). */
  alone?: boolean;
  gone?: Gone[];
  old?: Old[];
  /** Words in the bottom bar: what was left out. */
  note?: string;
  /** The same said shorter and shorter, for a bar too short for all of it:
   *  the last is only how many. Left out: `note` alone. */
  noteShorter?: string[];
  noteState?: StateName;
}

export interface Screen {
  title: string;
  /** The id of the frame whose top bar has the clock. Left out: the first of
   *  the last column. */
  clock?: string;
  columns: Array<{ /** Its share of the screen's width. */ width: number; /** The same as its grid track, for a set screen: the browser divides the width to the last fraction as the description says it. */ track?: string; frames: ScreenFrame[] }>;
  unmet?: string[];
}

/** What the page is given to draw. */
export interface ScreenDoc {
  theme?: string;
  /** The sentence it answers, for whoever reads the file. */
  ask?: string;
  /** What was changed by hand in a saved answer, and why. */
  edited?: string;
  /** How large it is drawn; default 1, and on a second display half. */
  scale?: number;
  /** A part too dense to read can be touched to see it alone (dense.ts).
   *  Off by default, and never on a second display. */
  touch?: boolean;
  /** Feeds the widgets' data may point at, by name. */
  feeds?: Record<string, unknown>;
  brief?: Brief;
  set?: SetScreen;
  screen?: Screen;
}
