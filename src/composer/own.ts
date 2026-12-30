/**
 * Widgets of one's own: a page that has a part the kit has not gives it a
 * name here, and a description (spec.ts) may then name it beside the kit's.
 * There are two kinds, by what the part draws:
 *
 * - `draw`: a thing in a frame's body, given its rows as the kit's widgets
 *   are;
 * - `frame`: a whole frame, whose arm says what its rows are or has keys of
 *   its own. The composer gives it its place, its height and its rows, which
 *   side its arm is on, and the screen's title and clock where they stand in
 *   its bar; it draws the rest. It is all its frame holds.
 *
 * Its `room` is in the terms of room.json, measured the same way: by drawing
 * it at several sizes until it breaks. A part whose rows follow what it holds
 * now (a day's list that gets shorter as the day goes on) works them out
 * itself (`rows`).
 */

import type { ComponentType, ReactNode } from "react";
import type { FrameRows } from "../chrome";
import type { FrameShade, Subject } from "../colourRules";
import { cleanName, notOffered } from "./names";
import type { ScreenFrame } from "./spec";

/** One amount of a part's room: see `about` in room.json. */
export type RoomSize = number | Array<Record<string, unknown> & { n: number }>;
export interface OwnRoom {
  /** It says its own name, so it can stand beside another in a frame. */
  named?: boolean;
  rows: { least: RoomSize; want: RoomSize; most: RoomSize };
  high?: { least?: RoomSize; want?: RoomSize };
  /** In units, beside the frame's arm. */
  width: { least: RoomSize; want: RoomSize };
  /** It fits itself to the rows it is given, however wide it is. */
  fits?: boolean;
}

/** The rows a part needs for what it holds now. */
export interface OwnRows {
  least: number;
  want: number;
  most: number;
  /** Something in it needs to be seen: it is given its rows first. */
  urgent?: boolean;
}

/** What a whole frame of one's own is given. */
export interface OwnFrameProps {
  data: Record<string, unknown>;
  /** How many rows it has. */
  rows: number;
  /** The side its arm is on; every arm on a screen is as wide (SIDE_ARM). */
  arm: "left" | "right";
  shade: FrameShade;
  title: string;
  about: Subject;
  /** The screen's title, for the start of its top bar, and the clock, for its
   *  end. Left out where they stand in another frame's bar. */
  railLead?: ReactNode;
  railEnd?: ReactNode;
  /** What the program or the description has to say in its bottom bar: `foot`,
   *  `note`, `gone`, `old`. */
  frame: ScreenFrame;
  /** It has its whole column to itself for now (setOut.ts, `alone`). */
  alone: boolean;
  /** Ask for that, and end it. Left out on a screen nobody touches. */
  onOpen?: () => void;
  onClose?: () => void;
}

export interface OwnWidget {
  draw?: ComponentType<{ data: Record<string, unknown>; row: string; rows: number; frameRows: FrameRows }>;
  frame?: ComponentType<OwnFrameProps>;
  room: OwnRoom;
  rows?: (data: Record<string, unknown>) => OwnRows;
  /** Breaks between clusters of rows its frame keeps room for. */
  breaks?: number;
}

const OWN = new Map<string, OwnWidget>();
/** The kit's own names, which nobody else's part may take. */
const taken = new Set<string>();
export const keepNames = (names: string[]) => names.forEach((name) => taken.add(name));

/** Give a part a name. Again with the same name: the newer part (a page that
 *  is written while it is open). Gives back what takes it out again. */
export function ownWidget(name: string, widget: OwnWidget): () => void {
  if (name !== cleanName(name) || !name) throw new Error(`"${name}" is not a widget's name: small letters, digits and hyphens`);
  if (taken.has(name) || notOffered(name)) throw new Error(`"${name}" is one of the kit's own widgets`);
  if (!widget.draw === !widget.frame) throw new Error(`"${name}" is either a thing in a frame (draw) or a whole frame (frame)`);
  OWN.set(name, widget);
  return () => {
    if (OWN.get(name) === widget) OWN.delete(name);
  };
}
export const ownOf = (name: string): OwnWidget | undefined => OWN.get(cleanName(name));
export const ownNames = (): string[] => [...OWN.keys()].sort();

/** The one part of a frame that is a whole frame of its own. */
export function ownFrameOf(uses: Array<{ widget: string }>): OwnWidget | undefined {
  const own = uses.length === 1 ? ownOf(uses[0].widget) : undefined;
  return own?.frame ? own : undefined;
}
