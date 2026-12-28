// A theme's colour rules: which colour a piece is, and which it may never be.
//
// The words here are the kit's, the same in every theme. A theme answers
// them in its own rules file (themes/<theme>.rules.json). The theme's
// stylesheet is written from that file, the audit checks a drawn screen
// against it, and the guide for a language model is written from it, so the
// three cannot disagree.
//
// Nobody names a colour when building a screen. They say what a piece is,
// what it is about and what state it is in, and the theme's rules give the
// colour.

import stateWords from "./state-words.json" with { type: "json" };

/**
 * The states a piece can be in. "concern", "warning", "serious" and "crisis"
 * are four steps of severity, mildest first. A theme with fewer steps folds
 * one into another (see ThemeRules.fold).
 */
export const STATES = ["normal", "active", "concern", "warning", "serious", "await", "crisis", "idle"] as const;
export type State = (typeof STATES)[number];

/** Another word for a state, as state-words.json has them. */
export type StateWord =
  | "fine"
  | "ok"
  | "in use"
  | "caution"
  | "attention"
  | "waiting"
  | "alert"
  | "error"
  | "danger"
  | "extreme attention"
  | "off";

/**
 * Other words people use for a state, and the state each one means
 * (state-words.json). A screen may be written in these; the rules are
 * written in the states.
 */
export const STATE_WORDS: Record<string, State> = stateWords as Record<StateWord, State>;

/** The state a word means: a state's own name, or another word for one. */
export function stateFor(word: string): State {
  const said = word.trim().toLowerCase();
  if ((STATES as readonly string[]).includes(said)) return said as State;
  const state = STATE_WORDS[said];
  if (!state) throw new Error(`"${word}" is not a state, or a word for one (${STATES.join(", ")})`);
  return state;
}

/**
 * What a piece can be about. A frame says what its contents are about, and a
 * block in it says so only where it is about something else. A theme gives
 * each of these a colour, or lets none of them change a colour.
 */
export const SUBJECTS = {
  generate: "What is made here: power made on the spot, and what the screen picks or works out itself.",
  load: "What is being used: power drawn, and the level of a store.",
  mission: "The plan: a booking, a schedule, a job that runs unasked.",
  link: "What comes from outside: fetched over the network, or plugged in.",
  talk: "What is said to the screen: a person's touch, and what a person or a device sends it.",
  tell: "The screen telling you something: a row in crisis.",
  wait: "Something waiting on a person.",
} as const;
export type Subject = keyof typeof SUBJECTS;

/** The strip in a bar has one square for each subject, in this order. */
export const STRIP: readonly Subject[] = ["tell", "load", "wait", "generate", "link", "talk", "mission"];

const EVERY: readonly State[] = STATES;
const NONE: readonly State[] = [];

/** Every kind of piece, and the states that kind can be in. */
export const PIECES = {
  /** The ground everything sits on, and every gap. */
  screen: NONE,
  /** A frame's corners, bars and solid arm. */
  frame: NONE,
  /** The words in a bar. */
  caption: NONE,
  /** The squares of the strip in a frame's bar. "active": something of the
   *  square's kind is happening on the screen. */
  strip: ["normal", "active"],
  /** A short piece of a bar that stands for a source. "active": the source
   *  has just delivered. "idle": it has nothing. */
  lamp: ["normal", "active", "idle"],
  /** A piece of a bar that does something when touched. "active": pressed. */
  "bar-key": ["normal", "active"],
  /** A segment of a frame's bottom bar that says something of the whole frame:
   *  how long is left, a count, how old it is. */
  "bar-reading": NONE,
  /** A block after it, for an amount that runs down or fills. "idle": the
   *  amount does not come up to it. */
  "bar-step": ["normal", "idle"],
  /** The screen's title, in the top rail. */
  title: NONE,
  clock: NONE,
  date: NONE,
  /** A block that names a column or a group. */
  header: NONE,
  /** The near-black area that holds text and graphics. */
  panel: NONE,
  /** Running text in a panel. */
  text: NONE,
  /** Small print beside a line of words. */
  note: NONE,
  /** A gauge's empty channel, its ticks, its numbers and the cap on its level. */
  track: NONE,
  tick: NONE,
  "scale-label": NONE,
  cap: NONE,
  /** A lit dot in a row of dots. */
  dot: NONE,
  /** An arm block that names the row beside it. */
  label: EVERY,
  /** A block that holds a value. */
  value: EVERY,
  /** A block that does something when touched. "active": it is the one chosen.
   *  "idle": it cannot be pressed now. While it is pressed it is lit. */
  key: EVERY,
  /** The ring round a mark on a map that answers a touch. "active": it has
   *  just been touched. */
  "touch-ring": ["normal", "active"],
  /** A line of status text. */
  line: EVERY,
  /** A boxed figure on a row of its own words. */
  readout: EVERY,
  /** The filled part of a gauge. */
  level: EVERY,
  /** The block over a gauge that names it. */
  "gauge-head": EVERY,
  /** The boxed figure over a gauge. Its state is said by its square. */
  "gauge-readout": EVERY,
  /** The boxed figure under a zone scale. Its words say the state, and so does its square. */
  "scale-readout": EVERY,
  /** The small state square in either box. */
  square: EVERY,
  /** A second, quieter figure at the foot of a gauge. */
  "gauge-foot": NONE,
  /** A second set of data in a drawing, beside the set that is the reading. It has no state to show. */
  series: ["normal"],
  /** A block a widget builds with: the header of a table's column, a block of
   *  its own frame. Unlike a header it can show a state; unlike a label it is
   *  not the name of a row, and stays solid where a theme draws a label down. */
  plate: EVERY,
  /** A mark beside a scale, showing where a range begins. */
  mark: ["concern", "warning", "serious", "crisis"],

  // What a widget draws with, where it draws no block (ROLES in pieces.ts)

  /** A number drawn large, on the ground. */
  figure: NONE,
  /** The name of a drawing or a record, on the ground. */
  heading: NONE,
  /** A line ruled across a drawing, to read it by. */
  grid: NONE,
  /** A quiet line of a drawing: a dial's rim, a ring that says how far. */
  guide: NONE,
  /** A line from a thing to its name, or from one thing to the next. */
  leader: NONE,
  /** The outline of what is drawn, and its main line. */
  edge: NONE,
  /** The word in a key drawn as an outline, such as the choice not held. */
  "open-key": NONE,
  /** The place of something that is missing. */
  vacant: NONE,
  /** A line, a mark or an area that shows a state. */
  stroke: EVERY,
} as const satisfies Record<string, readonly State[]>;
export type Piece = keyof typeof PIECES;

/** The states a mark can be in: the steps of severity. */
export type MarkState = (typeof PIECES)["mark"][number];

/** Where something a theme says comes from. */
export const BASES = ["seen", "kept", "decided", "proposed"] as const;
export type Basis = (typeof BASES)[number];

/**
 * In place of a variable a rule may give one of these: the colour of what
 * the piece is about, in one of its three forms. Only a theme whose colours
 * follow what a piece is about has them.
 */
export const ABOUT_FORMS = { "@about": "solid", "@about-deep": "deep", "@about-words": "words" } as const;
export type AboutToken = keyof typeof ABOUT_FORMS;

/** Or this one: the colour of the frame the piece is set in. */
export const FRAME_COLOUR = "@frame";

/** A frame has one of three shades: a, b, c. */
export const FRAME_SHADES = ["a", "b", "c"] as const;
export type FrameShade = (typeof FRAME_SHADES)[number];

/**
 * A block has a shade too, a number that says nothing. A rule's list of
 * colours is walked by it, over and over; the number goes round after this
 * many, so a list has a number of colours that divides it.
 */
export const SHADES = 12;

/** What stands behind something a theme says. */
export interface Grounds {
  basis: Basis;
  /** For something that was seen: where. */
  seen?: string;
  /** For something that was decided: by whom, when, and in what words. */
  decided?: string;
}

/** One thing a piece can be about, and its colour: solid, drawn down, and as words. */
export interface Meaning {
  means: string;
  solid: string;
  deep: string;
  words: string;
}

export interface ColourRule extends Grounds {
  id: string;
  piece: Piece;
  /** The states the rule covers, or "any" for a piece that has no states. */
  state: State[] | "any";
  /** A variable, or one per shade. */
  fill?: string | string[];
  /** The colour of the words on the piece. */
  ink?: string | string[];
  outline?: string;
  /** For a fill that is a run of colour: the colour it runs to. */
  runsTo?: string;
  /** The piece is lit: what it is about is happening. */
  lit?: boolean;
  /** Its light goes out for a moment, over and over. */
  blinks?: boolean;
  /** How its surface is drawn (ThemeRules.finishes). A lit piece that names
   *  none has the finish called "lit". */
  finish?: string;
  /** The rule, in a sentence. */
  says: string;
  /** What a reader should know that the rule itself does not say. */
  note?: string;
  /** The open choice this rule depends on, if any. */
  open?: string;
}

export interface ColourUse {
  means: string;
  /** If given, the only kinds of piece this colour may be on. */
  pieces?: Piece[];
  /** If given, the only states this colour may show. */
  states?: State[];
}

/**
 * How a surface is drawn beyond its flat colour, as CSS. In it
 * var(--piece-fill) is the piece's own colour, and var(--lit) how strongly
 * the piece is lit, 0 to 1. White and black may be laid over the colour, as
 * light and shade; no other colour may be named.
 */
export interface Finish extends Grounds {
  says: string;
  /** Laid over the piece's colour: a CSS image. */
  image?: string;
  /** Spilling past its edges: a CSS shadow. */
  glow?: string;
  /** How a piece with this surface blinks, where its rule says it does. Left
   *  out: its light goes out for a moment (the image and the glow). "dim":
   *  the whole piece is drawn down for a moment, for a surface that is flat. */
  blink?: "dim";
}

export interface ThemeRules {
  theme: string;
  status: string;
  /** Whether what a piece is about changes its colour in this theme. */
  about: Grounds & {
    used: boolean;
    says: string;
    /** If used: each thing a piece can be about, and its colour. */
    meanings?: Record<string, Meaning>;
  };
  /** Steps this theme does not have, and the state each is drawn as. */
  fold?: (Grounds & { state: State; as: State; says: string })[];
  /** What marks a piece that can be pressed, and the colour of the outline
   *  round one that has the focus. */
  control: Grounds & { mark: string; pressed: string; focus: string; ring: string; open?: string };
  /** Surfaces that are not flat. A theme without this is flat all over. */
  finishes?: Record<string, Finish>;
  /** States a lit piece keeps in this theme, beyond the kit's three (OVER_LIGHT):
   *  a theme where a warning must not be hidden by a piece being in use. */
  overLight?: (Grounds & { states: State[]; says: string });
  colours: Record<string, ColourUse>;
  rules: ColourRule[];
  limits: (Grounds & { id: string; says: string })[];
  /** Choices that still wait for the owner. */
  open: { id: string; question: string; today: string; options: string[]; recommended: string }[];
  /** Choices the owner has made: what was asked, what was chosen, and in what words. */
  settled?: { id: string; question: string; chose: string; decided: string }[];
  /** What the theme draws that the rules above cannot say. */
  own?: Own[];
}

export const OWN_KINDS = ["shape", "colour", "motion", "mode"] as const;

/**
 * Something a theme draws in a stylesheet written by hand, because a rule
 * cannot say it: the shape of a piece, a colour for something that is no piece
 * of the kit's, or a state of the whole screen. It is on record here so that
 * whoever reads the rules knows of it, and it says on what grounds, like a
 * rule. The check of a drawn screen (audit.ts) leaves alone a piece that such
 * a stylesheet marks with --lcars-own.
 */
export interface Own extends Grounds {
  id: string;
  kind: (typeof OWN_KINDS)[number];
  /** What it is, in a few words. */
  what: string;
  says: string;
  /** For a mode: what brings it. */
  when?: string;
  /** What it changes, thing by thing. */
  changes?: Record<string, string>;
  /** The stylesheet that draws it: themes/<theme>.<in>.css. Left out, it is
   *  on record only and nothing draws it. */
  in?: "own" | "alerts";
}

/** What is known about a piece when its colour is asked for. */
export interface PieceAsk {
  piece: Piece;
  state?: State | StateWord | (string & {});
  shade?: number;
  about?: string;
  /** What the piece names is happening now. */
  lit?: boolean;
  /** The shade of the frame the piece is in: 0, 1, 2 for a, b, c. */
  frame?: number;
}

export interface PieceColour {
  fill?: string;
  ink?: string;
  outline?: string;
  runsTo?: string;
  lit?: boolean;
  blinks?: boolean;
  finish?: string;
  /** The id of the rule that decided. */
  rule: string;
}

/** The states a piece keeps, lit or not: off, waiting on a person, a crisis. */
export const OVER_LIGHT: readonly State[] = ["await", "crisis", "idle"];

const covers = (rule: ColourRule, state: State | undefined) =>
  rule.state === "any" ? state === undefined : state !== undefined && rule.state.includes(state);

const pick = (value: string | string[] | undefined, shade: number) =>
  Array.isArray(value) ? value[((shade % value.length) + value.length) % value.length] : value;

const isAbout = (value: string): value is AboutToken => value in ABOUT_FORMS;

/** The state a theme draws a state as: itself, unless the theme folds it into another. */
export const drawnAs = (rules: ThemeRules, state: State): State => rules.fold?.find((item) => item.state === state)?.as ?? state;

/** The states a piece keeps in this theme, lit or not. */
export const overLight = (rules: ThemeRules): readonly State[] => [...OVER_LIGHT, ...(rules.overLight?.states ?? [])];

/** Whether a theme lights this kind of piece while what it names is happening. */
export const lightsUp = (rules: ThemeRules, piece: Piece): boolean =>
  rules.rules.some((rule) => rule.piece === piece && rule.lit === true && covers(rule, "active"));

/** The finish a rule draws its piece with, if it is not flat. */
export const finishOf = (rule: Pick<ColourRule, "finish" | "lit">): string | undefined => rule.finish ?? (rule.lit ? "lit" : undefined);

function resolve(rules: ThemeRules, value: string | undefined, what: PieceAsk, rule: string): string | undefined {
  if (value === undefined) return undefined;
  if (value === FRAME_COLOUR) return colourFor(rules, { piece: "frame", shade: what.frame, about: what.about }).fill;
  if (!isAbout(value)) return value;
  const meanings = rules.about.meanings ?? {};
  if (what.about === undefined) throw new Error(`${rules.theme}: ${rule} colours a piece by what it is about; say what that is`);
  const meaning = meanings[what.about];
  if (!meaning) throw new Error(`${rules.theme}: a piece cannot be about "${what.about}" (one of ${Object.keys(meanings).join(", ")})`);
  return meaning[ABOUT_FORMS[value]];
}

/**
 * The colour of one piece. Exactly one rule must answer; anything else is
 * a fault in the theme's rules, or a piece in a state its kind does not have.
 *
 * In a theme that lights pieces, one that is lit is drawn as one in use,
 * unless it is off, waits on a person or is in crisis. So the block that
 * names a running load keeps its own colour through a concern and a warning:
 * those are read from the line or the gauge beside it.
 */
export function colourFor(rules: ThemeRules, what: PieceAsk): PieceColour {
  const takes: readonly State[] = PIECES[what.piece];
  if (takes === undefined) throw new Error(`"${what.piece}" is not a kind of piece`);
  const given = what.state === undefined ? undefined : stateFor(what.state);
  let state = takes.length === 0 ? undefined : (given ?? "normal");
  if (takes.length === 0 && given !== undefined && given !== "normal") {
    throw new Error(`a ${what.piece} has no states, so it cannot be "${given}"`);
  }
  if (state !== undefined && !takes.includes(state)) {
    throw new Error(`a ${what.piece} cannot be "${state}"`);
  }
  if (what.lit && state !== undefined && !overLight(rules).includes(state) && lightsUp(rules, what.piece)) state = "active";
  const drawn = state === undefined ? undefined : drawnAs(rules, state);
  const found = rules.rules.filter((rule) => rule.piece === what.piece && covers(rule, drawn));
  if (found.length !== 1) {
    throw new Error(`${rules.theme}: ${found.length} rules answer for a ${what.piece}${drawn ? ` that is ${drawn}` : ""}`);
  }
  const [rule] = found;
  const shade = what.shade ?? 0;
  const colour: PieceColour = { rule: rule.id };
  const fill = resolve(rules, pick(rule.fill, shade), what, rule.id);
  const ink = resolve(rules, pick(rule.ink, shade), what, rule.id);
  const finish = finishOf(rule);
  if (fill) colour.fill = fill;
  if (ink) colour.ink = ink;
  if (rule.outline) colour.outline = rule.outline;
  if (rule.runsTo) colour.runsTo = rule.runsTo;
  if (rule.lit) colour.lit = true;
  if (rule.blinks) colour.blinks = true;
  if (finish) colour.finish = finish;
  return colour;
}

/**
 * What a rule gives a piece before anyone says what the piece is about: a
 * variable, or one of a subject's forms ("@about-words"). A drawing takes its
 * colours this way, and reads a form where it stands, from the subject around it.
 */
export function givenFor(rules: ThemeRules, what: Pick<PieceAsk, "piece" | "state">, part: "fill" | "ink" | "outline"): string | undefined {
  const about = Object.keys(rules.about.meanings ?? {})[0];
  const { rule: id } = colourFor(rules, { ...what, about });
  const given = rules.rules.find((rule) => rule.id === id)?.[part];
  return Array.isArray(given) ? given[0] : given;
}

const list = (value: string | string[] | undefined) => (value === undefined ? [] : Array.isArray(value) ? value : [value]);

/**
 * Every variable a rule puts on a piece. Given the theme, a rule that
 * colours by what the piece is about, or by its frame, gives every colour
 * that could be.
 */
export function coloursOf(rule: ColourRule, theme?: ThemeRules): string[] {
  const whole = typeof theme === "object" ? theme : undefined;
  const meanings = Object.values(whole?.about.meanings ?? {});
  return [...list(rule.fill), ...list(rule.ink), ...list(rule.outline), ...list(rule.runsTo)].flatMap((value) => {
    if (value === FRAME_COLOUR) return (whole?.rules ?? []).filter((item) => item.piece === "frame").flatMap((item) => coloursOf(item, whole));
    return isAbout(value) ? meanings.map((meaning) => meaning[ABOUT_FORMS[value]]) : [value];
  });
}

/** A theme's rules, from what its file holds (themes/<theme>.rules.json). It
 *  throws when they leave a case open or give one two answers. */
export function readRules(file: unknown): ThemeRules {
  const rules = file as ThemeRules;
  const problems = rulesProblems(rules);
  if (problems.length > 0) throw new Error(`The rules of the theme "${rules.theme}" have ${problems.length} problem(s):\n${problems.join("\n")}`);
  return rules;
}

/**
 * What is wrong with a theme's rules, as sentences. An empty list means
 * every piece in every state it can be in gets exactly one colour, every
 * colour is used only where its own entry allows, and no colour is unused.
 */
export function rulesProblems(rules: ThemeRules): string[] {
  const problems: string[] = [];
  const ids = new Set<string>();
  const opens = new Set(rules.open.map((item) => item.id));
  const used = new Set<string>();

  // Whatever a theme says, it says on what grounds
  const grounds = (who: string, what: Grounds) => {
    if (!BASES.includes(what.basis)) problems.push(`${who}: the basis is one of ${BASES.join(", ")}`);
    if (what.basis === "seen" && !what.seen) problems.push(`${who}: what was seen says where`);
    if (what.basis === "decided" && !what.decided) problems.push(`${who}: what was decided says by whom and when`);
  };
  grounds("about", rules.about);
  grounds("control", rules.control);
  for (const item of rules.fold ?? []) grounds(`fold: ${item.state}`, item);
  for (const item of rules.limits) grounds(item.id, item);
  for (const [name, item] of Object.entries(rules.finishes ?? {})) {
    grounds(`finish "${name}"`, item);
    if (!item.image && !item.glow && !item.blink) problems.push(`finish "${name}": it draws nothing`);
    if (item.blink !== undefined && item.blink !== "dim") problems.push(`finish "${name}": a surface blinks as the structure can, which is "dim" or not said`);
  }

  if (rules.control.open && !opens.has(rules.control.open)) problems.push(`control: ${rules.control.open} is not an open choice`);
  if (rules.colours[rules.control.ring]) used.add(rules.control.ring);
  else problems.push(`control: the outline of a piece with the focus, ${rules.control.ring}, has no entry saying what it means`);
  if (rules.overLight) {
    grounds("overLight", rules.overLight);
    for (const state of rules.overLight.states) {
      if (!(STATES as readonly string[]).includes(state) || state === "active" || state === "normal") problems.push(`overLight: "${state}" is not a state a lit piece can keep`);
      if (OVER_LIGHT.includes(state)) problems.push(`overLight: every theme keeps "${state}" already`);
    }
  }
  for (const item of rules.own ?? []) {
    grounds(item.id, item);
    if (ids.has(item.id)) problems.push(`${item.id}: two entries have this id`);
    ids.add(item.id);
    if (!OWN_KINDS.includes(item.kind)) problems.push(`${item.id}: what a theme draws of its own is one of ${OWN_KINDS.join(", ")}`);
    if (!item.what || typeof item.says !== "string" || item.says.length < 12) problems.push(`${item.id}: say what it is, and the rule in a sentence`);
    if (item.kind === "mode" && item.in && !item.when) problems.push(`${item.id}: a state of the whole screen says what brings it`);
    if (item.in === "alerts" && item.kind !== "mode") problems.push(`${item.id}: only a state of the whole screen is in the alerts' stylesheet`);
  }
  for (const item of rules.settled ?? []) {
    if (opens.has(item.id)) problems.push(`${item.id}: a choice is open or settled, not both`);
    if (!item.chose || !item.decided) problems.push(`${item.id}: a settled choice says what was chosen, by whom and when`);
  }

  const folds = new Map((rules.fold ?? []).map((item) => [item.state, item.as]));
  for (const [state, as] of folds) {
    if (folds.has(as) || state === as) problems.push(`fold: "${state}" is drawn as "${as}", which is not a state this theme draws`);
  }
  if (rules.about.used) {
    const given = Object.keys(rules.about.meanings ?? {});
    for (const subject of Object.keys(SUBJECTS)) if (!given.includes(subject)) problems.push(`about: this theme has no colour for a piece about "${subject}"`);
    for (const subject of given) if (!(subject in SUBJECTS)) problems.push(`about: "${subject}" is not something a piece can be about`);
  }

  const finishes = new Set(Object.keys(rules.finishes ?? {}));
  const drawn = new Set<string>();

  for (const rule of rules.rules) {
    if (ids.has(rule.id)) problems.push(`${rule.id}: two rules have this id`);
    ids.add(rule.id);
    const takes: readonly State[] | undefined = PIECES[rule.piece];
    if (takes === undefined) {
      problems.push(`${rule.id}: "${rule.piece}" is not a kind of piece`);
      continue;
    }
    grounds(rule.id, rule);
    if (rule.open && !opens.has(rule.open)) problems.push(`${rule.id}: ${rule.open} is not an open choice`);
    if (typeof rule.says !== "string" || rule.says.length < 12) problems.push(`${rule.id}: say the rule in a sentence`);
    const tokens = [...list(rule.fill), ...list(rule.ink)].filter(isAbout);
    if (tokens.length > 0 && !rules.about.used) problems.push(`${rule.id}: ${tokens[0]} needs a theme that colours by what a piece is about`);
    if (coloursOf(rule, rules).length === 0) problems.push(`${rule.id}: the rule gives no colour`);
    const finish = finishOf(rule);
    if (finish !== undefined) {
      if (!finishes.has(finish)) problems.push(`${rule.id}: this theme has no finish called "${finish}"`);
      drawn.add(finish);
    }
    if (rule.blinks && !rule.lit) problems.push(`${rule.id}: a piece blinks when its light goes out, so it is lit`);
    for (const several of [rule.fill, rule.ink]) {
      if (!Array.isArray(several)) continue;
      const count = several.length;
      if (rule.piece === "frame") {
        if (count > FRAME_SHADES.length) problems.push(`${rule.id}: a frame has ${FRAME_SHADES.length} shades, and the rule ${count} colours`);
      } else if (rule.piece === "strip") {
        if (count !== STRIP.length) problems.push(`${rule.id}: the strip has ${STRIP.length} squares, and the rule ${count} colours`);
      } else if (count === 0 || SHADES % count !== 0) {
        problems.push(`${rule.id}: ${SHADES} shades cannot be shared evenly among ${count} colours`);
      }
    }
    if (rule.state !== "any") for (const state of rule.state) if (folds.has(state)) problems.push(`${rule.id}: this theme has no "${state}"; it is drawn as "${folds.get(state)}"`);
    if (takes.length === 0 && rule.state !== "any") problems.push(`${rule.id}: a ${rule.piece} has no states; its rule covers "any"`);
    if (takes.length > 0) {
      if (rule.state === "any") problems.push(`${rule.id}: a ${rule.piece} has states; its rule names them`);
      else for (const state of rule.state) if (!takes.includes(state)) problems.push(`${rule.id}: a ${rule.piece} cannot be "${state}"`);
    }
    for (const variable of coloursOf(rule, rules)) {
      used.add(variable);
      const use = rules.colours[variable];
      if (!use) {
        problems.push(`${rule.id}: ${variable} has no entry saying what it means`);
        continue;
      }
      if (use.pieces && !use.pieces.includes(rule.piece)) problems.push(`${rule.id}: ${variable} is never on a ${rule.piece}`);
      if (use.states) {
        const states = rule.state === "any" ? [] : rule.state;
        if (rule.state === "any") problems.push(`${rule.id}: ${variable} shows a state, and a ${rule.piece} has none`);
        for (const state of states) if (!use.states.includes(state)) problems.push(`${rule.id}: ${variable} never shows "${state}"`);
      }
    }
  }

  for (const piece of Object.keys(PIECES) as Piece[]) {
    const takes: readonly State[] = PIECES[piece];
    const cases: (State | undefined)[] = takes.length === 0 ? [undefined] : takes.filter((state) => !folds.has(state));
    for (const state of cases) {
      const count = rules.rules.filter((rule) => rule.piece === piece && covers(rule, state)).length;
      if (count !== 1) problems.push(`${count} rules answer for a ${piece}${state ? ` that is ${state}` : ""}; exactly one must`);
    }
  }

  for (const variable of Object.keys(rules.colours)) {
    if (!used.has(variable)) problems.push(`${variable} is in the theme and no rule uses it`);
  }
  for (const name of finishes) if (!drawn.has(name)) problems.push(`the finish "${name}" is in the theme and no rule uses it`);
  return problems;
}

/**
 * Whether a colour may be on this piece in this state: the question to ask
 * of a screen that was written by hand.
 */
export function mayBe(rules: ThemeRules, variable: string, what: { piece: Piece; state?: State }): boolean {
  const use = rules.colours[variable];
  if (!use) return false;
  if (use.pieces && !use.pieces.includes(what.piece)) return false;
  if (use.states && (what.state === undefined || !use.states.includes(what.state))) return false;
  return true;
}
