// The parts of a frame.
//
// A Frame is a C: a top bar, one wide arm, a bottom bar. The arm is the
// sidebar. It is solid at the corners and a column of blocks between them, one
// block for each row of content. Arm blocks and body cells are children of the
// same grid, so a row's label, its value and its content share a track.
//
// Sizes hang off --m, the height of one block, which each frame works out from
// its own number of rows: frames side by side share their top and bottom
// edges, not their rows.
//
// No part is told a colour. It is told what it is about and what state it is
// in, and says both in its classes. The theme's rules give the colour.

import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  SHADES,
  STRIP,
  stateFor,
  type FrameShade,
  type MarkState,
  type State,
  type StateWord,
  type Subject,
} from "./colourRules";

/** A state, or another word for one (state-words.json). */
export type StateName = State | StateWord;

export const cls = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ");

/** The class that says a piece's state. */
export const stateClass = (state: StateName) => `t-${stateFor(state)}`;

const aboutClass = (about: Subject | undefined) => about && `s-${about}`;
const shadeClass = (shade: number) =>
  `shade-${((shade % SHADES) + SHADES) % SHADES}`;

/** How strongly a piece is lit, 0 to 1, as a style. */
const litStyle = (lit?: boolean | number): CSSProperties | undefined =>
  typeof lit === "number"
    ? ({ "--lit": Math.max(0, Math.min(1, lit)).toFixed(2) } as CSSProperties)
    : undefined;

/** A reading as a strength: faint when it is just running, full at its most. */
export const litLevel = (fraction: number) =>
  0.25 + 0.75 * Math.max(0, Math.min(1, fraction));

/** What the frame around a piece is about: a piece with nothing of its own to
 *  say is about that. */
const AboutContext = createContext<Subject | undefined>(undefined);

/** What a piece is about: what it says itself, or else what its frame is. */
export function useAbout(own?: Subject): Subject | undefined {
  const around = useContext(AboutContext);
  return own ?? around;
}

/** The row tracks of a frame: clusters of rows with a small break between. */
export interface FrameRows {
  template: string;
  n: number;
  /** Breaks between clusters. */
  k: number;
  /** The grid row of the solid arm above the bottom corner; the bottom bar is
   *  the one after it. */
  tail: number;
  /** The grid row of content row i. */
  at(i: number): number;
  /** The grid-row value that covers content rows a to b. */
  span(a: number, b: number): string;
}

export function frameRows(clusters: number[]): FrameRows {
  const sizes = clusters.filter((size) => size > 0);
  const lines: number[] = [];
  let track = 3; // 1 is the top bar, 2 the solid arm under the corner
  sizes.forEach((size, cluster) => {
    if (cluster > 0) track += 1; // the break
    for (let i = 0; i < size; i++) lines.push(track++);
  });
  const template = [
    "var(--bar)",
    "var(--lead)",
    sizes.map((size) => `repeat(${size}, var(--m))`).join(" var(--brk) "),
    "var(--tail)",
    "var(--foot)",
  ].join(" ");
  return {
    template,
    n: lines.length,
    k: Math.max(0, sizes.length - 1),
    tail: track,
    at: (i) => lines[i],
    span: (a, b) => `${lines[a]} / ${lines[b] + 1}`,
  };
}

/** The least a frame's arm is wide, in heights of its own top bar. The arm is
 *  wide and the bars are thin: an arm nearer its bar's height than that reads
 *  as a second bar stood on end. The check of a drawn screen holds every
 *  frame to it (audit.ts, "arm"). */
export const ARM_LEAST = 2;
/** The most it is wide, in the same measure: the bars are about a quarter to
 *  a third of the arm. Both are against the frame's own bar as it is drawn,
 *  at whatever scale its screen is: a screen drawn smaller draws bar and arm
 *  smaller together. An arm kept at its width while its bar was made
 *  smaller was 4.1 and 5.1 of its bar; the owner, 2026-12-25: "the bars now
 *  look way too wide". */
export const ARM_MOST = 4;
/** The width of every arm on a screen, unless its author says another: the
 *  arms of one screen are alike, whatever each holds (rules/frames.md,
 *  rule 12). It is 2.5 of a 4.4vh bar, and the arm of a described screen
 *  (ARM_UNITS, composer/geometry.ts). The owner, 2026-12-26: "I've said many
 *  times they should be the same width". */
export const SIDE_ARM = "11vh";
/** The width of an arm with nothing written on it: a little over ARM_LEAST of
 *  the top bar (4.4vh). An arm that holds a column of labels is as wide as
 *  they need, and wider than this. */
export const SOLID_ARM = "9vh";
/** A frame whose arm is two bands turning the corner together: the wider band
 *  is at least this many times the narrower. The owner, 2026-12-25: "The ratio
 *  should never be less than 1.8:1 unless specified by a person"; and the day
 *  after, asked whether that is about the two bands of one frame or about two
 *  frames' arms: "Two bands, one frame". The check of a drawn screen holds a
 *  two-band frame to it (audit.ts, "band"; rules/frames.md, rule 11). */
export const BAND_LEAST = 1.8;
/** A two-band arm beside a 4.4vh bar: a wide band of 13.5vh and a narrow one
 *  of 7.5vh with a hairline between them. Each band is between ARM_LEAST and
 *  ARM_MOST of its own bar (3.1 and 2.8), which leaves 15.1vh to 27.7vh. */
export const BAND_ARM = "21.3vh";
/** The inner band's bar, in heights of the outer band's (the bar that holds
 *  the names): in the one flat drawing of such a frame it is 11 px under 16. */
export const BAND_BAR = 0.6;

/** Whether the frame around a piece has two bands: its arm's blocks then each
 *  draw their own stretch of the inner band (ArmBlock, ArmFill). */
const BandContext = createContext(false);
/** The grid row of the frame's bottom corner (FrameRows.tail). */
const TailContext = createContext(0);

/** The inner band where it turns a corner: the ground cut out of the corner,
 *  and the band set a hairline inside the cut. */
function Band2() {
  return (
    <i className="lc-band2">
      <i className="lc-band-in" />
    </i>
  );
}

/** A frame. Its children are grid items, each with its own grid row: blocks of
 *  the arm (class lc-a) and cells of the body (class lc-b). */
export function Frame({
  arm,
  shade = "a",
  about,
  rows,
  armWidth = SIDE_ARM,
  bands,
  bandBy,
  side,
  open,
  top,
  bottom,
  children,
}: {
  /** Which side the arm is on. The frame is open on the other. */
  arm: "left" | "right";
  /** Frames beside each other have different shades, in a theme that has
   *  them. A shade says nothing. */
  shade?: FrameShade;
  /** What the frame's contents are about. Every piece in it that says nothing
   *  else is about that too. */
  about: Subject;
  rows: FrameRows;
  /** Left out: SIDE_ARM, the one width of a screen's arms. One given here is
   *  for all of that screen's frames, and never less than ARM_LEAST of the
   *  top bar's height. */
  armWidth?: string;
  /** The arm is two bands that turn the corner together: the frame's colour
   *  outside, and the same colour darker inside. `armWidth` is then both bands
   *  and the hairline between them (BAND_ARM). True draws the wider band
   *  BAND_LEAST times the narrower; a number is another proportion, and only a
   *  person gives one below BAND_LEAST (`bandBy`). The outer band is the wide
   *  one: it holds the arm's blocks, and its bar holds the names. Both bands
   *  break where the arm's blocks break. Not with `open`. */
  bands?: boolean | number;
  /** Who said this frame's bands are nearer than BAND_LEAST, and where. Only a
   *  person's word goes here; nothing that arranges screens sets it. */
  bandBy?: string;
  /** The width of the side area, for a frame with two areas side by side. */
  side?: string;
  /** The end that is left open, for a header over a body: two frames in one
   *  column that are one arm broken once (rules/frames.md, rule 5). The
   *  header is open at its "top", the body under it at its "foot"; their two
   *  bars run side by side between them. At an open end the arm runs on to
   *  the edge, and what the bar would hold stands there as words. A frame
   *  that is not half of such a pair closes at both ends. */
  open?: "top" | "foot";
  /** The segments of the top bar, left to right. */
  top: ReactNode;
  bottom: ReactNode;
  children: ReactNode;
}) {
  const style = {
    gridTemplateRows: rows.template,
    "--n": rows.n,
    "--k": rows.k,
    "--arm": armWidth,
    ...(bands
      ? {
          "--band-r": bands === true ? BAND_LEAST : bands,
          "--band-bar": BAND_BAR,
        }
      : null),
    ...(side ? { "--side": side } : null),
  } as CSSProperties;
  return (
    <section
      className={cls(
        "lc-frame",
        `arm-${arm}`,
        `frame-${shade}`,
        aboutClass(about),
        open && `open-${open}`,
        Boolean(bands) && "bands",
      )}
      style={style}
      data-band-by={bandBy}
    >
      <AboutContext.Provider value={about}>
        <BandContext.Provider value={Boolean(bands)}>
          <TailContext.Provider value={rows.tail}>
            <div className="lc-elbow top">
              <i className="lc-notch" />
              {bands && <Band2 />}
            </div>
            <div className={open === "top" ? "lc-ends top" : "lc-bar top"}>
              {top}
            </div>
            {bands && open !== "top" && <div className="lc-bar2 top" />}
            {children}
            <div
              className="lc-elbow bottom"
              style={{ gridRow: `${rows.tail} / ${rows.tail + 2}` }}
            >
              {bands && <Band2 />}
            </div>
            <div
              className={open === "foot" ? "lc-ends bottom" : "lc-bar bottom"}
              style={{ gridRow: rows.tail + 1 }}
            >
              {bottom}
            </div>
            {bands && open !== "foot" && (
              <div
                className="lc-bar2 bottom"
                style={{ gridRow: `${rows.tail} / ${rows.tail + 2}` }}
              />
            )}
          </TailContext.Provider>
        </BandContext.Provider>
      </AboutContext.Provider>
    </section>
  );
}

/** One segment of a bar, in the frame's colour: a bar and its corner are one
 *  piece. The segment at the corner's end of a bar is always one of these,
 *  never a lamp or a key; the audit sees where it is not. */
export function Seg({
  width,
  grow,
  fit,
  children,
}: {
  width?: string;
  grow?: boolean;
  /** Show the caption whole or not at all, where it would be cut short. */
  fit?: boolean;
  children?: ReactNode;
}) {
  return (
    <span
      className={cls("lc-seg", grow && "grow", fit && "fit")}
      style={width ? { flexBasis: width } : undefined}
    >
      {children}
    </span>
  );
}

/** How long a lamp stays lit after its source last delivered. */
const FRESH_MS = 90_000;

function useFresh(delivered: Date | number | null | undefined): State {
  const at = delivered == null ? NaN : Number(delivered);
  const [, look] = useState(0);
  useEffect(() => {
    const left = at + FRESH_MS - Date.now();
    if (!(left > 0)) return;
    const timer = window.setTimeout(() => look((n) => n + 1), left + 50);
    return () => window.clearTimeout(timer);
  }, [at]);
  if (delivered === null) return "idle";
  const age = Date.now() - at;
  return age >= 0 && age < FRESH_MS ? "active" : "normal";
}

/** A lamp: a short segment of a bar that stands for a source, and is lit for
 *  90 seconds after it delivers. It goes at the open end of a bar. */
export function Lamp({
  about,
  delivered,
  width = "3.4vh",
}: {
  about: Subject;
  /** When the source last delivered. null: it has nothing. Left out: it has
   *  something, and nobody knows since when. */
  delivered?: Date | number | null;
  width?: string;
}) {
  return (
    <span
      className={cls(
        "lc-seg lamp",
        aboutClass(about),
        stateClass(useFresh(delivered)),
      )}
      style={{ flexBasis: width }}
    />
  );
}

/** What makes a piece count as lit: it is in use, or it says it is lit and no
 *  other state is drawn in place of that. */
const LIT = ":is(.t-active, .lit:not(.t-await, .t-crisis, .t-idle))";

/** What lights each square of the strip, anywhere on the screen. */
const LIGHTS: Record<Subject, string> = {
  tell: ".lc-blk.t-crisis",
  wait: ".t-await",
  load: `.s-load${LIT}`,
  generate: `.s-generate${LIT}`,
  link: `.s-link${LIT}`,
  talk: `.s-talk${LIT}`,
  mission: `.s-mission${LIT}`,
};

/** The strip: seven small squares side by side in a bar, one for each thing a
 *  piece can be about. A square is lit while a piece about its thing is, in a
 *  theme that lights things. */
export function KeyStrip() {
  const ref = useRef<HTMLSpanElement>(null);
  const [lit, setLit] = useState("");
  useEffect(() => {
    const look = () => {
      const screen = ref.current?.closest(".lcars-screen");
      if (screen)
        setLit(
          STRIP.filter((subject) => screen.querySelector(LIGHTS[subject])).join(
            " ",
          ),
        );
    };
    look();
    const timer = window.setInterval(look, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const on = lit.split(" ");
  return (
    <span className="lc-keys" ref={ref}>
      {STRIP.map((subject) => (
        <i
          key={subject}
          className={`k-${subject} ${stateClass(on.includes(subject) ? "active" : "normal")}`}
        />
      ))}
    </span>
  );
}

/** A name, set inside a bar. */
export function Caption({ children }: { children: ReactNode }) {
  return <span className="lc-cap">{children}</span>;
}

/** A row of dots inside a bar: one for each unit, lit while it is on. */
export function Dots({ on }: { on: boolean[] }) {
  return (
    <span className="lc-dots">
      {on.map((lit, i) => (
        <i key={i} className={lit ? "on" : undefined} />
      ))}
    </span>
  );
}

/** A block of the arm: a row's label, or its value. A thing that takes several
 *  rows (FrameRows.span) has one tall block. */
export function ArmBlock({
  row,
  kind,
  state = "normal",
  shade = 0,
  tall,
  slab,
  about,
  lit,
  children,
}: {
  row: number | string;
  kind: "label" | "value";
  state?: StateName;
  /** Which of its rule's colours the block takes, in a theme that gives
   *  several. It says nothing. */
  shade?: number;
  /** Set the words at the foot of a tall block. */
  tall?: boolean;
  /** This block names a whole part of the frame, not one row: it is the arm
   *  itself with a name on it, and a theme may give it the frame's own
   *  colour. */
  slab?: boolean;
  /** What the block is about, where that is not what its frame is about. */
  about?: Subject;
  /** What the block names is happening now; a number says how strongly
   *  (litLevel). Not every theme shows it. */
  lit?: boolean | number;
  children?: ReactNode;
}) {
  const banded = useContext(BandContext);
  const block = cls(
    "lc-a lc-blk",
    kind,
    shadeClass(shade),
    stateClass(state),
    aboutClass(useAbout(about)),
    tall && "tall",
    slab && "slab",
    Boolean(lit) && "lit",
  );
  const style = { gridRow: row, ...litStyle(lit) };
  return (
    <>
      <span className={block} style={style}>
        {children}
      </span>
      {/* Its stretch of the inner band: the block again, without its words, drawn half way down */}
      {banded && (
        <i className={cls(block, "lc-a2")} style={style} aria-hidden />
      )}
    </>
  );
}

/** A solid stretch of arm, for a part of the frame that has no rows. It runs
 *  from a corner: from grid row 2 (under the top corner, where it takes over
 *  the small square the solid arm ends with), or down to FrameRows.tail + 1
 *  (into the bottom corner). */
export function ArmFill({
  from,
  to,
  notch,
}: {
  from: number;
  to: number;
  notch?: boolean;
}) {
  const banded = useContext(BandContext);
  const tail = useContext(TailContext);
  return (
    <>
      <span
        className={cls(
          "lc-a lc-armfill",
          from === 2 && "from-corner",
          to === tail + 1 && "to-corner",
        )}
        style={{ gridRow: `${from} / ${to}` }}
      >
        {notch && !banded && <i className="lc-notch" />}
      </span>
      {banded && (
        <i
          className="lc-a lc-armfill lc-a2"
          style={{ gridRow: `${from} / ${to}` }}
          aria-hidden
        />
      )}
    </>
  );
}

/** A line of status words, one for each row of the arm. */
export function StatusLine({
  state = "normal",
  style,
  children,
}: {
  state?: StateName;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div className={cls("lc-line", stateClass(state))} style={style}>
      {children}
    </div>
  );
}

/** Words too long for the piece they are in are drawn smaller until they fit,
 *  down to `min` of their size, and are not cut short. The size is settled
 *  before the piece is first painted. */
export function useFit<E extends HTMLElement>(
  min: number,
): [ref: RefObject<E | null>, scale: number] {
  const [scale, setScale] = useState(1);
  const ref = useRef<E>(null);
  // After every drawing, with no list, on purpose: the room is the box's, and whoever
  // draws the box can change it with nothing here changing. It ends by
  // itself: nothing is set once the words fit, or at the least size
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || scale <= min) return;
    // Measured in parts of a pixel: a line ends in an ellipsis once it is a
    // 32nd of one too wide, and scrollWidth, a whole number, does not say so
    const words = document.createRange();
    words.selectNodeContents(el);
    const need = words.getBoundingClientRect().width;
    const box = el.getBoundingClientRect();
    const zoom = el.offsetWidth ? box.width / el.offsetWidth : 1;
    const style = getComputedStyle(el);
    const room =
      box.width -
      (parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)) * zoom;
    if (need - room < 0.02) return;
    setScale(
      Math.max(min, Math.min(scale - 0.01, (scale * (room - 1)) / need)),
    );
  });
  // Measured before the typeface arrived: measure again from the usual size
  useEffect(() => {
    if (!document.fonts || document.fonts.status === "loaded") return;
    let live = true;
    document.fonts.ready.then(() => live && setScale(1));
    return () => {
      live = false;
    };
  }, []);
  return [ref, scale];
}

const fitStyle = (scale: number, style?: CSSProperties) =>
  scale < 1
    ? ({ ...style, "--fit": scale.toFixed(3) } as CSSProperties)
    : style;

/** A status line for words that come from data, such as a name: too long for
 *  its row, it is drawn smaller. Give it the words as its key, so that new
 *  words start from the usual size. */
export function FitLine({
  state = "normal",
  min = 0.6,
  style,
  children,
}: {
  state?: StateName;
  min?: number;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const [ref, scale] = useFit<HTMLDivElement>(min);
  return (
    <div
      ref={ref}
      className={cls("lc-line", stateClass(state))}
      style={fitStyle(scale, style)}
    >
      {children}
    </div>
  );
}

/** The near-black area that holds words and graphics. */
export function Panel({
  row,
  lines,
  children,
}: {
  row: number | string;
  /** It holds status lines, one for each row of the arm beside it. */
  lines?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={cls("lc-b lc-panel", lines && "lc-rowgrid")}
      style={{ gridRow: row }}
    >
      {children}
    </div>
  );
}

/** A row of the body that is in no panel: a line of words, then its notes and
 *  its boxed figures. In a RowPair it is given no row of its own. */
export function Row({
  row,
  children,
}: {
  row?: number | string;
  children: ReactNode;
}) {
  return (
    <div
      className={cls(row !== undefined && "lc-b", "lc-row")}
      style={row !== undefined ? { gridRow: row } : undefined}
    >
      {children}
    </div>
  );
}

/** Two rows for one thing: its name over its notes. */
export function RowPair({
  row,
  children,
}: {
  row: string;
  children: ReactNode;
}) {
  return (
    <div className="lc-b lc-next" style={{ gridRow: row }}>
      {children}
    </div>
  );
}

/** Small print beside a name, part by part. The parts that fit show, whole;
 *  the rest are left out, from the end. */
export function Notes({
  parts,
  lead,
}: {
  parts: string[];
  /** The notes have the row to themselves, and start where a name would. */
  lead?: boolean;
}) {
  return (
    <span className={cls("lc-notes", lead && "lead")}>
      {parts.filter(Boolean).map((part, i) => (
        <span key={i}>{part}</span>
      ))}
    </span>
  );
}

/** A boxed figure on a row: a countdown, or what the row needs. */
export function Readout({
  state = "normal",
  children,
}: {
  state?: StateName;
  children: ReactNode;
}) {
  return (
    <span className={cls("lc-readout", stateClass(state))}>{children}</span>
  );
}

/** A picture under its strip, as one piece in a frame's body: give it a
 *  `Strip` and then the picture (a `MovingPicture`), neither with a row of
 *  its own. Its two top corners are rounded as the inside of a frame's corner
 *  is, and the strip is one row of the frame high. `about` is whose picture
 *  it is, for a theme whose outline says so. */
export function PictureCard({
  row,
  about,
  children,
}: {
  /** The rows it takes: the strip's and the picture's together. */
  row: number | string;
  about?: Subject;
  children: ReactNode;
}) {
  return (
    <div
      className={cls("lc-b lc-card", aboutClass(useAbout(about)))}
      style={{ gridRow: row }}
    >
      {children}
    </div>
  );
}

/** A strip of blocks over a picture or a list. It has a row of the frame,
 *  but in a `PictureCard` none. */
export function Strip({
  row,
  children,
}: {
  row?: number | string;
  children: ReactNode;
}) {
  return (
    <div className="lc-b lc-strip" style={row === undefined ? undefined : { gridRow: row }}>
      {children}
    </div>
  );
}

/** The block that names what a strip is over. It has the room the others
 *  leave; a name too long for it is drawn smaller, down to `min` of its size.
 *  Give it the name as its key. */
export function StripName({
  about,
  min = 0.72,
  lit,
  wrap,
  onFull,
  children,
}: {
  about?: Subject;
  min?: number;
  /** Given, for a name that can light: true while what it names is happening
   *  now (a display a picture is sent to). The block is then a plate, the
   *  solid block that lights, in place of a header, which has no states. */
  lit?: boolean;
  /** A name still too wide at its smallest goes on to two lines: for a narrow
   *  strip, a card's. Give the name as the key then, so that each name starts
   *  from the usual size. */
  wrap?: boolean;
  /** With `wrap`: called when the name is not whole even on closed-up lines
   *  at its smallest, so that whoever draws the strip can give it more room
   *  (leave a lesser block out). */
  onFull?: () => void;
  children: ReactNode;
}) {
  const kind =
    lit === undefined
      ? "head grow"
      : cls("plate grow shade-0", stateClass("normal"), lit && "lit");
  const block = cls("lc-blk", kind, aboutClass(useAbout(about)));
  if (wrap)
    return (
      <WrappedName block={block} min={min} onFull={onFull}>
        {children}
      </WrappedName>
    );
  return (
    <FittedName block={block} min={min}>
      {children}
    </FittedName>
  );
}

function FittedName({
  block,
  min,
  children,
}: {
  block: string;
  min: number;
  children: ReactNode;
}) {
  const [ref, scale] = useFit<HTMLSpanElement>(min);
  return (
    <span ref={ref} className={block} style={fitStyle(scale)}>
      {children}
    </span>
  );
}

/** The smallest the two lines of a wrapped name are drawn, as a share of
 *  their own size. */
const WRAP_MIN = 0.7;

/** A name that is drawn smaller until it fits and then, still too wide, on
 *  two lines, and is never cut off or shortened. The size is settled before
 *  the block is first painted. */
function WrappedName({
  block,
  min,
  onFull,
  children,
}: {
  block: string;
  min: number;
  onFull?: () => void;
  children: ReactNode;
}) {
  const [scale, setScale] = useState(1);
  const [wrapped, setWrapped] = useState(false);
  const [wrapScale, setWrapScale] = useState(1);
  const [tight, setTight] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  // After each drawing: still too wide, so smaller. The block's padding does
  // not shrink with the words, hence a step and another look
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (wrapped) {
      // Two lines are not enough either, or one word is wider than the
      // block: smaller again until they are
      const line = parseFloat(getComputedStyle(el).lineHeight);
      const over = el.scrollHeight - el.clientHeight;
      const wide = el.scrollWidth - el.clientWidth;
      if (wrapScale > WRAP_MIN && (over > line / 2 || wide > 1))
        setWrapScale(wrapScale - 0.05);
      // As small as it gets and its last line still runs out at the foot (a
      // third line does): the lines close up
      else if (!tight && over > 2) setTight(true);
      // Closed up and still not whole: whoever gave it the room is told
      else if (over > 2 || wide > 1) onFull?.();
      return;
    }
    if (el.scrollWidth <= el.clientWidth) return;
    if (scale <= min) {
      setWrapped(true);
      return;
    }
    setScale(
      Math.max(
        min,
        Math.min(scale - 0.01, (scale * el.clientWidth) / el.scrollWidth),
      ),
    );
  });
  // Measured before the typeface arrived: measure again from the usual size
  useEffect(() => {
    if (!document.fonts || document.fonts.status === "loaded") return;
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      setWrapped(false);
      setWrapScale(1);
      setTight(false);
      setScale(1);
    });
    return () => {
      live = false;
    };
  }, []);
  return (
    <span
      ref={ref}
      className={cls(block, wrapped && "wrapped", tight && "tight")}
      style={
        scale < 1
          ? ({
              "--fit": scale.toFixed(3),
              "--wrap-scale": wrapScale.toFixed(2),
            } as CSSProperties)
          : undefined
      }
    >
      {children}
    </span>
  );
}

/** A pill: a figure on a scale, in the colour of its state, set in a line of
 *  words, a boxed figure or a cell. A value block, so every theme colours it. */
export function Pill({ state = "normal", children }: { state?: StateName; children: ReactNode }) {
  return <span className={cls("lc-blk value shade-2 lc-pill", stateClass(state))}>{children}</span>;
}

/** A picture character beside a figure or in a line: a symbol or an emoji,
 *  drawn as it is and not in capitals. */
export function Glyph({ children }: { children: ReactNode }) {
  return <span className="lc-glyph">{children}</span>;
}

/** The number of one of several strips that are told apart by number: a
 *  picture among pictures, a place its mark on a map carries too. A plate, one
 *  block's height wide; `lit` while its thing is the one pointed at. */
export function StripNumber({
  about,
  lit,
  children,
}: {
  about?: Subject;
  lit?: boolean;
  children: ReactNode;
}) {
  return (
    <span
      className={cls(
        "lc-blk plate num shade-0",
        stateClass("normal"),
        lit && "lit",
        aboutClass(useAbout(about)),
      )}
    >
      {children}
    </span>
  );
}

/** What a strip says about the thing it is over, beside its name: who took a
 *  picture, what kind of place it is. It describes and cannot be pressed: a
 *  label at rest, so a theme that draws those down gives the strip a second
 *  tone. */
export function StripLabel({
  about,
  shade = 0,
  children,
}: {
  about?: Subject;
  shade?: number;
  children: ReactNode;
}) {
  return (
    <span
      className={cls(
        "lc-blk label",
        shadeClass(shade),
        "t-normal",
        aboutClass(useAbout(about)),
      )}
    >
      {children}
    </span>
  );
}

/** A plain reading on a strip: opening hours, a distance. */
export function StripValue({
  state = "normal",
  shade = 2,
  children,
}: {
  state?: StateName;
  shade?: number;
  children: ReactNode;
}) {
  return (
    <span className={cls("lc-blk value", shadeClass(shade), stateClass(state))}>
      {children}
    </span>
  );
}

const within = (pct: number) => Math.max(0, Math.min(100, pct));

/** A bar gauge: a level along a row, over a scale. */
export function BarGauge({
  row,
  pct,
  state = "normal",
  ticks = 10,
  end,
  mark,
}: {
  row: number;
  pct: number;
  state?: StateName;
  ticks?: number;
  /** Small words at the end of the scale: its most. */
  end?: string;
  /** Where on the scale, in percent, a range begins that matters. It shows as
   *  a warning, unless it says otherwise. */
  mark?: number | { at: number; state: MarkState };
}) {
  const level = within(pct);
  const from =
    typeof mark === "number"
      ? { at: mark, state: "warning" as MarkState }
      : mark;
  return (
    <div className="lc-b lc-hbar" style={{ gridRow: row }}>
      <span className="lc-hbar-scale">
        <span className="lc-hbar-track">
          {level > 0 && (
            <span
              className={cls("lc-level", stateClass(state))}
              style={{ width: `${level}%` }}
            />
          )}
          {from && (
            <i
              className={cls("lc-mark", stateClass(from.state))}
              style={{ left: `${from.at}%` }}
            />
          )}
        </span>
        <span
          className="lc-hbar-ticks"
          style={{ "--ticks": ticks } as CSSProperties}
        />
      </span>
      <span className="lc-hbar-end">{end}</span>
    </div>
  );
}

/** One set of numbers for a cluster of bars that share a scale, under the
 *  last of them. */
export function BarLabels({
  row,
  marks,
  unit,
}: {
  row: number;
  marks: (string | number)[];
  unit?: string;
}) {
  return (
    <div className="lc-b lc-hbar-labels" style={{ gridRow: row }}>
      <span>
        {marks.map((mark) => (
          <span key={mark}>{mark}</span>
        ))}
      </span>
      <span>{unit}</span>
    </div>
  );
}

export interface GaugeSpec {
  name: string;
  /** Its level, 0 to 100. */
  pct: number;
  value: string;
  state?: StateName;
  /** A second figure, at its foot. */
  foot?: string;
  /** A range that matters, in percent, drawn beside the level. It shows as a
   *  crisis, unless it says otherwise. */
  range?: { from: number; to: number; state?: MarkState };
}

/** A band of upright gauges. Each cluster is named by a header as wide as its
 *  gauges, and each gauge by a block as wide as itself. */
export function GaugeBand({
  row,
  clusters,
  about = "load",
}: {
  row: string;
  clusters: { name: string; gauges: GaugeSpec[] }[];
  /** What the gauges are about: a store's level is about what is used. */
  about?: Subject;
}) {
  const shown = clusters.filter((cluster) => cluster.gauges.length > 0);
  const total = shown.reduce((sum, cluster) => sum + cluster.gauges.length, 0);
  const withFoot = shown.some((cluster) =>
    cluster.gauges.some((gauge) => gauge.foot),
  );
  let column = 1;
  return (
    <div
      className={cls(
        "lc-b lc-band",
        aboutClass(about),
        withFoot && "with-foot",
      )}
      style={{
        gridRow: row,
        gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`,
      }}
    >
      {shown.map((cluster) => {
        const first = column;
        column += cluster.gauges.length;
        return [
          <span
            key={cluster.name}
            className={cls("lc-blk head", aboutClass(about))}
            style={{
              gridRow: 1,
              gridColumn: `${first} / span ${cluster.gauges.length}`,
            }}
          >
            {cluster.name}
          </span>,
          ...cluster.gauges.map((gauge, i) => (
            <ScaleGauge
              key={`${cluster.name}-${i}`}
              column={first + i}
              gauge={gauge}
              about={about}
            />
          )),
        ];
      })}
    </div>
  );
}

/** A gauge's figure has the room its state square leaves, and is drawn smaller
 *  where that is too narrow: 100% must not push the square out. */
function GaugeValue({ children }: { children: string }) {
  const [ref, scale] = useFit<HTMLSpanElement>(0.6);
  return (
    <span ref={ref} className="lc-gauge-value" style={fitStyle(scale)}>
      {children}
    </span>
  );
}

function ScaleGauge({
  column,
  gauge,
  about,
}: {
  column: number;
  gauge: GaugeSpec;
  about: Subject;
}) {
  const level = within(gauge.pct);
  const state = stateClass(gauge.state ?? "normal");
  return (
    <>
      <span
        className={cls("lc-blk gauge-head", state, aboutClass(about))}
        style={{ gridRow: 2, gridColumn: column }}
      >
        {gauge.name}
      </span>
      <span
        className={cls("lc-gauge-readout", state)}
        style={{ gridRow: 3, gridColumn: column }}
      >
        <i className={state} />
        <GaugeValue key={gauge.value}>{gauge.value}</GaugeValue>
      </span>
      <span className="lc-scale" style={{ gridRow: 4, gridColumn: column }}>
        <span className="lc-scale-labels">
          {["100", "75", "50", "25", "00"].map((mark) => (
            <span key={mark}>{mark}</span>
          ))}
        </span>
        <span className="lc-scale-rule" />
        <span className="lc-scale-track">
          {level > 0 && (
            <span
              className={cls("lc-level", state)}
              style={{ height: `${level}%` }}
            />
          )}
        </span>
        <span className="lc-scale-range">
          {gauge.range && (
            <i
              className={cls(
                "lc-mark",
                stateClass(gauge.range.state ?? "crisis"),
              )}
              style={{
                bottom: `${gauge.range.from}%`,
                height: `${gauge.range.to - gauge.range.from}%`,
              }}
            />
          )}
        </span>
      </span>
      {gauge.foot && (
        <span
          className="lc-gauge-foot"
          style={{ gridRow: 5, gridColumn: column }}
        >
          {gauge.foot}
        </span>
      )}
    </>
  );
}
