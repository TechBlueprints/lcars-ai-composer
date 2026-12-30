// The screen: a row of frames on the ground. It has no title stripe and no
// base rail of its own. The title and the clock are set into the frames' top
// bars (RailTitle, RailClock), which together make the screen's top rail. A
// place in the row can hold a column of frames instead of one (LcarsStack).
//
// The structure is lcars.css. A theme is a stylesheet beside it
// (themes/<theme>.css), which whoever uses the kit imports for each theme they
// draw. Both must be loaded: without a theme a screen has no colour.

import { Children, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stackHeights } from "./allocate";
import { ClockContext, useNow, type Clock } from "./clock";
import "./lcars.css";

/** How large a second display draws its screen, of the size a screen at arm's
 *  length has. That one is 1080 px tall. A display with more pixels than that
 *  is a television across the room, where the same share of its height would be
 *  giant. So a block is as many pixels tall on both: half the share at
 *  2160 px. A second display no taller than the first is still not touched and
 *  not read up close: 0.7. */
export const displayScale = (height = window.innerHeight): number => Math.max(0.4, Math.min(0.7, 1080 / height));

/** displayScale, followed as the display's size changes. */
export function useDisplayScale(): number {
  const [scale, setScale] = useState(() => displayScale());
  useEffect(() => {
    const look = () => setScale(displayScale());
    look();
    window.addEventListener("resize", look);
    return () => window.removeEventListener("resize", look);
  }, []);
  return scale;
}

export function LcarsScreen({
  theme,
  columns,
  scale = 1,
  clock,
  children,
}: {
  /** The name of the theme whose stylesheet colours the screen. */
  theme: string;
  /** The widths of the columns: a number is a share of the width, and words
   *  are a CSS width. Left out: one for each frame, all as wide. */
  columns?: (number | string)[];
  /** How large the screen is drawn, of the size one at arm's length has. A
   *  television across a room is far larger than it needs to be to be read, so
   *  at 0.5 every bar, block and letter is half as tall and the screen holds
   *  twice as much each way. Every size in the stylesheet is in vh, and the
   *  browser's zoom scales them all; a frame's height is then 100 / scale of
   *  them. A column of frames in it is given its heights (LcarsStack,
   *  `heights`): sharing rows out is worked out for a screen 100 vh tall. */
  scale?: number;
  /** What time it is, if not the machine's own. */
  clock?: Clock;
  children: ReactNode;
}) {
  const style = {
    ...(columns && { gridTemplateColumns: columns.map((width) => (typeof width === "number" ? `minmax(0, ${width}fr)` : width)).join(" ") }),
    ...(scale !== 1 && { zoom: scale, "--frame-h": `calc(${(100 / scale).toFixed(3)}vh - 2 * var(--pad))` }),
  } as CSSProperties;
  const screen = (
    <div className="lcars-screen" data-lcars-theme={theme} style={style}>
      {children}
    </div>
  );
  return clock ? <ClockContext.Provider value={clock}>{screen}</ClockContext.Provider> : screen;
}

/** A column of frames in one place of the row. `frames` gives each frame's
 *  rows (n) and the breaks between its clusters of rows (k): the heights
 *  follow, such that every row in the column is the same height, and a change
 *  of rows moves the edge the frames share over a moment. Frames whose rows
 *  have nothing to do with each other are given their `heights` instead, in
 *  vh: together columnHeight of them (allocate.ts), at whatever scale the
 *  screen is drawn. */
export function LcarsStack({
  children,
  ...by
}: ({ frames: { n: number; k: number }[] } | { heights: number[] }) & { children: ReactNode }) {
  const heights = "heights" in by ? by.heights : stackHeights(by.frames);
  return (
    <div className="lc-stack" style={{ gridTemplateRows: heights.map((height) => `${height}vh`).join(" ") }}>
      {Children.toArray(children).map((child, i) => (
        <div key={i} style={{ "--frame-h": `${heights[i]}vh` } as CSSProperties}>
          {child}
        </div>
      ))}
    </div>
  );
}

/** How much bar runs straight out of a corner before a title set into it:
 *  with less, the bar reads as a stub on the corner and not as a bar. */
export const RAIL_LEAD = "14vh";
/** The same run after a clock, before the corner on the right. A narrow
 *  frame that has a clock keeps room for its own name. */
export const RAIL_END = "9vh";
/** The block that closes a bar's open end beyond a title or a clock standing
 *  there, away from the corner: about one bar's height (0.66 to 1.5 bar
 *  heights on eleven title bars of the looks' own screens). */
export const RAIL_CAP = "5vh";

/** Whether a bar has too little room: it runs over its end, or the words of
 *  one of its blocks stand out of the block, to either side. */
function overfull(bar: HTMLElement): boolean {
  if (bar.scrollWidth > bar.clientWidth) return true;
  return [...bar.querySelectorAll<HTMLElement>(".lc-seg .lc-cap")].some((cap) => {
    const block = cap.closest(".lc-seg")!.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(cap);
    const words = range.getBoundingClientRect();
    return words.width > 0 && (words.left < block.left || words.right > block.right);
  });
}

/** Words of a title, drawn smaller where their bar has too little room for
 *  all of them and for the words beside them; never cut. */
function FitWords({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const words = ref.current;
    const bar = words?.closest<HTMLElement>(".lc-bar");
    if (!words || !bar) return;
    const fit = () => {
      words.style.fontSize = "";
      for (let share = 0.96; overfull(bar) && share > 0.4; share -= 0.04) words.style.fontSize = `${share}em`;
    };
    fit();
    void document.fonts.ready.then(fit);
    const seen = new ResizeObserver(fit);
    seen.observe(bar);
    // And the title's block: another theme, set while the screen stands,
    // changes the title's size and not the bar's
    const block = words.closest(".lc-rail-title");
    if (block) seen.observe(block);
    return () => seen.disconnect();
  }, [children]);
  return <span ref={ref}>{children}</span>;
}

/** The screen's title, set into a top bar. `fit`: it comes from data and may
 *  be long, so it is drawn smaller where the bar has too little room. */
export function RailTitle({ fit = false, children }: { fit?: boolean; children: ReactNode }) {
  return (
    <h1 className="lc-rail-title">
      <span>{fit ? <FitWords>{children}</FitWords> : children}</span>
    </h1>
  );
}

/** Today as a bar says it: WED DEC 23. */
const railDate = (now: Date) => now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }).replace(",", "");

/** The time and the date, set into a top bar. The only clock on a screen. */
export function RailClock() {
  const now = useNow();
  return (
    <span className="lc-rail-clock">
      <span className="lc-rail-time">{now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span>
      <span className="lc-rail-date">{railDate(now)}</span>
    </span>
  );
}
