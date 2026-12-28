// Where each kind of piece is on a drawn screen.
//
// Two things read this table. The script that writes a theme's stylesheet
// (tools/colours/stylesheet.mjs) reads it to know which elements to set a
// colour on, and in which custom property. The audit (audit.ts) reads it to
// know where on the screen that colour should then be seen. The structure
// (lcars.css) reads the custom properties and names no colour of its own.
//
// A piece says what it is on its own element, in classes: its state
// (t-warning), what it is about (s-link), its shade (shade-2), and whether
// it is lit.

import type { Piece, State } from "./colourRules";

/** One colour of a piece: the custom property a theme sets it in, and the
 *  CSS property it is then seen in. */
export interface Shown {
  set: `--${string}`;
  seen: "background-color" | "color" | "border-color" | "box-shadow";
}

export interface PiecePlace {
  /** The elements a theme sets the piece's colours on, as selectors inside
   *  the screen; "" is the screen itself. */
  on: readonly string[];
  /** The elements the colours are seen on, where those are not the same. */
  seenOn?: string;
  fill?: Shown;
  ink?: Shown;
  outline?: Shown;
  /** What says which of a rule's list of colours the element takes: its
   *  shade, the shade of its frame, or its place in the strip. */
  by?: "shade" | "frame" | "strip";
  /** The piece can be lit whatever its state (the class "lit"): what it names
   *  is happening now. */
  lights?: true;
}

const FILL: Shown = { set: "--piece-fill", seen: "background-color" };
const INK: Shown = { set: "--piece-ink", seen: "color" };
/** The words of a piece of a bar: they stand in a caption, which has an ink of
 *  its own wherever it is not in such a piece. */
const SEG_INK: Shown = { set: "--seg-ink", seen: "color" };
/** An outline drawn inside the piece, and one that is the piece's border. */
const INSET: Shown = { set: "--piece-edge", seen: "box-shadow" };
const BORDER: Shown = { set: "--piece-edge", seen: "border-color" };

const block = (kind: string): PiecePlace => ({ on: [`.lc-blk.${kind}`], fill: FILL, ink: INK, outline: INSET, by: "shade" });

export const PLACES: Record<Piece, PiecePlace> = {
  screen: { on: [""], fill: { set: "--ground", seen: "background-color" } },
  text: { on: [""], ink: { set: "--text", seen: "color" } },
  // A bar, its corner and the solid arm are one piece, in several elements
  frame: {
    on: [".lc-frame"],
    seenOn: ".lc-elbow, .lc-armfill, .lc-bar > .lc-seg:not(.lamp, .lc-key, .reading, .run)",
    fill: { set: "--frame", seen: "background-color" },
    by: "frame",
  },
  // At a frame's open end a caption stands on the ground, as a heading does (lcars.css, .lc-ends);
  // in a piece of a bar that has words of its own it takes that piece's ink
  caption: { on: [".lc-cap"], seenOn: ".lc-cap:not(.lc-ends .lc-cap, .reading > .lc-cap, .run > .lc-cap)", ink: INK },
  strip: { on: [".lc-keys > i"], fill: FILL, by: "strip" },
  lamp: { on: [".lc-seg.lamp"], fill: FILL },
  "bar-key": { on: [".lc-seg.lc-key"], fill: FILL },
  "bar-reading": { on: [".lc-seg.reading"], fill: FILL, ink: SEG_INK },
  "bar-step": { on: [".lc-seg.run"], fill: FILL, ink: SEG_INK },
  title: { on: [".lc-rail-title"], fill: FILL, ink: INK },
  clock: { on: [".lc-rail-clock"], fill: FILL, ink: INK },
  date: { on: [".lc-rail-date"], ink: INK },
  header: block("head"),
  panel: { on: [".lc-panel"], fill: FILL, outline: INSET },
  note: { on: [".lc-notes"], ink: INK },
  track: { on: [".lc-hbar-track", ".lc-scale-track"], fill: FILL },
  tick: { on: [".lc-hbar-ticks", ".lc-scale-rule"], fill: { set: "--piece-fill", seen: "border-color" } },
  "scale-label": { on: [".lc-hbar-end", ".lc-hbar-labels", ".lc-scale-labels"], ink: INK },
  // The cap is the end of the level: one element, two pieces
  cap: { on: [".lc-level"], fill: { set: "--piece-cap", seen: "border-color" } },
  dot: { on: [".lc-dots > i.on"], fill: FILL },
  label: { ...block("label"), lights: true },
  value: { ...block("value"), lights: true },
  key: { ...block("lc-key:not(.lw-touch-ring)"), lights: true },
  // A key too, drawn as a ring round a mark on a map (widgets/rings.tsx)
  "touch-ring": { on: [".lc-blk.lw-touch-ring"], fill: FILL, lights: true },
  line: { on: [".lc-line"], ink: INK },
  readout: { on: [".lc-readout"], fill: FILL, ink: INK, outline: BORDER },
  level: { on: [".lc-level"], fill: FILL },
  "gauge-head": block("gauge-head"),
  "gauge-readout": { on: [".lc-gauge-readout"], fill: FILL, ink: INK, outline: BORDER },
  // The same box under a zone scale, where the figure says the state too
  "scale-readout": { on: [".lc-scale-readout"], fill: FILL, ink: INK, outline: BORDER },
  square: { on: [".lc-gauge-readout > i", ".lc-scale-readout > i"], fill: FILL },
  "gauge-foot": { on: [".lc-gauge-foot"], ink: INK, outline: BORDER },
  // A second set of data beside the reading. It is drawn by a widget, which
  // takes its colour from an unseen block of this kind (widgets/blockColour.tsx)
  series: { on: [".lc-blk.series"], fill: FILL },
  // A solid block a widget builds with: a table's header, a block of its own frame
  plate: { ...block("plate"), lights: true },
  mark: { on: [".lc-mark"], fill: FILL },
  // These are on no element of their own: a widget takes their colour (ROLES)
  figure: { on: [], ink: INK },
  heading: { on: [], ink: INK },
  grid: { on: [], fill: FILL },
  guide: { on: [], fill: FILL },
  leader: { on: [], fill: FILL },
  edge: { on: [], fill: FILL },
  "open-key": { on: [], ink: INK },
  vacant: { on: [], fill: FILL },
  stroke: { on: [], fill: FILL },
};

/** A colour a drawing may ask for by what it is for: the one a theme's rules
 *  give that kind of piece. A widget (src/widgets/) draws lines, marks and
 *  words that are no block, and takes their colours from here. It never names
 *  a theme's own. */
export interface Role {
  set: `--${string}`;
  piece: Piece;
  part: "fill" | "ink" | "outline";
  /** For a piece that has states: the one meant. */
  state?: State;
}

/** Set once, on the screen. (--ground and --text are set there too, by the
 *  screen's and the running text's own rules.) */
export const ROLES: readonly Role[] = [
  { set: "--panel-fill", piece: "panel", part: "fill" },
  { set: "--panel-edge", piece: "panel", part: "outline" },
  { set: "--track", piece: "track", part: "fill" },
  { set: "--grid", piece: "grid", part: "fill" },
  { set: "--guide", piece: "guide", part: "fill" },
  { set: "--tick", piece: "tick", part: "fill" },
  { set: "--leader", piece: "leader", part: "fill" },
  { set: "--edge", piece: "edge", part: "fill" },
  { set: "--vacant", piece: "vacant", part: "fill" },
  { set: "--bright", piece: "dot", part: "fill" },
  { set: "--figure", piece: "figure", part: "ink" },
  { set: "--heading", piece: "heading", part: "ink" },
  { set: "--reading", piece: "line", part: "ink", state: "normal" },
  { set: "--note", piece: "note", part: "ink" },
  { set: "--aside", piece: "gauge-foot", part: "ink" },
  { set: "--open-words", piece: "open-key", part: "ink" },
  { set: "--off-words", piece: "line", part: "ink", state: "idle" },
  { set: "--dark-words", piece: "caption", part: "ink" },
];

/** Set on whatever says a state, for all that is drawn in it. */
export const STATE_ROLES: readonly Omit<Role, "state">[] = [
  { set: "--state", piece: "stroke", part: "fill" },
  { set: "--state-words", piece: "line", part: "ink" },
];
