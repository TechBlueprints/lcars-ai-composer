/**
 * A whole LCARS screen as data, in two forms (guide/composer/README.md):
 *
 * - a **brief** says what the screen is to show: frames, each about one
 *   thing, with widgets in them and how much each frame matters. It has no
 *   sizes and no places. arrange.ts turns it into a screen;
 * - a **screen** is arranged: columns with widths, frames in them, and rows
 *   of the frame given to each widget. ComposedScreen.tsx draws it as it says.
 *
 * Their JSON Schemas are made from the widgets' own (answerSchema in
 * prompt.ts), so that they are never behind.
 */

import type { StateName } from "../chrome";
import type { Subject } from "../colourRules";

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
  columns: Array<{ /** Its share of the screen's width. */ width: number; frames: ScreenFrame[] }>;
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
  screen?: Screen;
}
