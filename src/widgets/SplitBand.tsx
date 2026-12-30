/**
 * Split band: a long band that stands for one whole thing, cut by
 * hairlines into parts as long as their share of it. Each part can carry
 * a small name, which is never cut and never left out: drawn smaller, then
 * on lines, and where its part has no room for it at all, as a number
 * whose name stands in a key under the band. Small tabs on the band's
 * outer edge mark points along it;
 * one dark callout rides that edge at the point that matters now. One
 * band, or two stacked with their outer edges apart. It knows no
 * particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/split-band.md. Data: guide/widgets/split-band.schema.json.
 */

import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useRemeasure } from "./remeasure";
import { startMark } from "./mark";
import "./SplitBand.css";

export interface SplitBandPart {
  /** What this part is. Left out, the part is a plain stretch. Always
   *  drawn: in the part, or under the band beside the part's number. */
  name?: string;
  /** How big it is, in any unit: a part's length is its share of the sum. */
  size: number;
  /** Its state. Default "normal". */
  state?: State;
}
export interface SplitBandTab {
  /** Where along the band, 0 to 1. The tab ends at this point. */
  at: number;
  /** A code or a short figure. */
  code: string;
}
export interface SplitBandCallout {
  /** Where along the band, 0 to 1. The callout starts at this point. */
  at: number;
  title: string;
  /** Up to three short lines of figures. */
  lines?: string[];
  /** Colours the title. Default: the theme's text colour. */
  state?: State;
}
export interface SplitBandRow {
  parts: SplitBandPart[];
  tabs?: SplitBandTab[];
  callout?: SplitBandCallout;
}
export interface SplitBandData {
  /** One band, or two: the second is drawn under the first, mirrored. */
  bands: SplitBandRow[];
  /** What the band is about, where that is not what its frame is about. */
  about?: Subject;
}

/** A name is drawn smaller to fit its part on one line, down to this; past
 *  it, on lines; and where no lines hold it, as a number with its name in
 *  the key under the band. The owner, 2026-12-26: words cut short are a
 *  fault; "It either needs to shrink text, wrap lines, or put a different
 *  bar around it". Until 2026-12-28 such a name was left out. */
const MIN = 0.6;
/** The sizes tried for a name on lines, largest first. */
const STEPS = [1, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4];
/** The least size of any letters, in hundredths of the screen's height. */
const LEAST = 1.25;
/** The sizes tried for the key's letters, largest first, in hundredths of
 *  the screen's height; and the most of the widget's height the key may
 *  take before a smaller size is tried. The smallest is drawn whatever it
 *  takes: no name is left out. */
const KEY_SIZES = [2.2, 1.9, 1.65, 1.4];
const KEY_SHARE = 0.36;

interface Lay {
  /** Each part's name, or its number: its scale (0: the part has no name);
   *  how wide its lines may be, or 0 for one line; and how far in it
   *  starts, past what a theme draws there. */
  fits: number[];
  wide: number[];
  starts: number[];
  /** The parts whose names stand in the key, in order. */
  keyed: number[];
  /** Each tab's left edge in pixels, or -1 for no room; and whether it
   *  starts where the tab before it ends. */
  tabs: number[];
  joined: boolean[];
  /** The callout's left edge, whether its lines are shown, and its title's scale. */
  callout: number;
  lines: boolean;
  title: number;
}
const same = (a: Lay | null, b: Lay) =>
  !!a &&
  a.callout === b.callout &&
  a.lines === b.lines &&
  a.title === b.title &&
  a.fits.length === b.fits.length &&
  a.fits.every((v, i) => v === b.fits[i]) &&
  a.wide.every((v, i) => v === b.wide[i]) &&
  a.keyed.length === b.keyed.length &&
  a.keyed.every((v, i) => v === b.keyed[i]) &&
  a.starts.every((v, i) => v === b.starts[i]) &&
  a.tabs.length === b.tabs.length &&
  a.tabs.every((v, i) => v === b.tabs[i]) &&
  a.joined.every((v, i) => v === b.joined[i]);
const round = (n: number) => Math.round(n * 1000) / 1000;

/** The largest of STEPS at which a name stands whole on lines in a room,
 *  or 0. Measured on its hidden twin, which is left as it was. */
function onLines(twin: HTMLElement, font: number, room: number, tall: number, least: number): number {
  const was = twin.getAttribute("style");
  let got = 0;
  for (const share of [...STEPS.filter((x) => x > least), least]) {
    twin.style.cssText = `font-size:${font * share}px;width:${room}px;white-space:normal;line-height:1.05;text-wrap:balance;align-self:flex-start;`;
    if (twin.scrollWidth <= Math.ceil(room) + 1 && twin.offsetHeight <= tall) {
      got = round(share);
      break;
    }
  }
  if (was === null) twin.removeAttribute("style");
  else twin.setAttribute("style", was);
  return got;
}

function Band({ band, edge, from, onKeyed }: { band: SplitBandRow; edge: "top" | "bottom"; /** How many names of the band before this one are in the key. */ from: number; onKeyed: (parts: number[]) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [lay, setLay] = useState<Lay | null>(null);
  // The parts given a number stay numbered while the data and the room are
  // the same: the key under the band lowers the band, and a name that was
  // let back into its part would take the key away again
  const stuck = useRef<{ at: string; parts: Set<number> }>({ at: "", parts: new Set() });
  const mark = useRef(0);
  const parts = band.parts.filter((p) => p.size > 0).slice(0, 8);
  const tabs = [...(band.tabs ?? [])].sort((a, b) => a.at - b.at).slice(0, 6);
  const callout = band.callout;
  const within = (n: number) => Math.min(1, Math.max(0, n));
  const total = parts.reduce((n, p) => n + p.size, 0);
  // The part a point lies on. A point on a cut belongs to the part that
  // ends there: a tab ends at its point
  const partAt = (at: number) => {
    let run = 0;
    for (let i = 0; i < parts.length; i++) {
      run += parts[i].size / total;
      if (within(at) <= run + 1e-9) return i;
    }
    return parts.length - 1;
  };
  const home = tabs.map((t) => partAt(t.at));
  // What the measuring depends on, as text: data built afresh on every draw is not new data
  const key = JSON.stringify([parts, tabs, callout]);
  const again = useRef<() => void>(() => {});
  useRemeasure(() => {
    stuck.current.at = "";
    again.current();
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      const high = el.clientHeight;
      const letters = (LEAST * window.innerHeight) / 100;
      const blocks = parts.map((_, i) => el.querySelector<HTMLElement>(`[data-part="${i}"]`));
      // What a theme draws at a part's start. A part that shows a number
      // now has none, and is given what its neighbours have: what a name
      // would have to clear does not depend on what is drawn at the moment
      const marks = blocks.map((b) => (b && !b.classList.contains("keyed") ? startMark(b) : -1));
      if (marks.some((m) => m >= 0)) mark.current = Math.max(...marks);
      const starts = marks.map((m) => (m >= 0 ? m : mark.current));
      // The callout starts at its point and is kept inside the band. Too
      // wide for the band, it gives up its lines, then draws its title
      // smaller. Worked out from the twins, so the answer does not depend
      // on what is drawn now
      let at = 0;
      let lines = false;
      let title = 1;
      let wide = 0;
      const box = el.querySelector<HTMLElement>(".lw-split-box");
      if (callout && box) {
        const style = getComputedStyle(box);
        const pad = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
        const gap = parseFloat(style.columnGap) || 0;
        const words = el.querySelector<HTMLElement>("[data-twin-title]")?.offsetWidth ?? 0;
        const small = el.querySelector<HTMLElement>("[data-twin-lines]")?.offsetWidth ?? 0;
        const tall = el.querySelector<HTMLElement>("[data-twin-lines]")?.offsetHeight ?? 0;
        lines = small > 0 && pad + words + gap + small <= width && tall <= high * 0.7;
        wide = pad + words + (lines ? gap + small : 0);
        if (wide > width && words > 0) {
          title = round(Math.max(0.5, (width - pad) / words));
          wide = pad + words * title;
        }
        at = Math.round(Math.max(0, Math.min(within(callout.at) * width, width - wide)));
      }
      const here = el.getBoundingClientRect();
      // On a screen drawn at another scale a rect is in the screen's pixels, every other size in the band's
      const scale = here.width / el.offsetWidth || 1;
      const edges = blocks.map((b) => (b ? (b.getBoundingClientRect().left - here.left) / scale + b.clientLeft : 0));
      const whole = el.closest<HTMLElement>(".lw-split");
      const room = `${key}|${whole?.clientWidth} ${whole?.clientHeight}|${window.innerHeight}`;
      if (stuck.current.at !== room) stuck.current = { at: room, parts: new Set() };
      const digit = el.querySelector<HTMLElement>("[data-twin-digit]")?.offsetWidth ?? 0;
      const spans = parts.map(() => 0);
      const fits = parts.map((_, i) => {
        const part = blocks[i];
        const twin = el.querySelector<HTMLElement>(`[data-twin="${i}"]`);
        if (!part || !twin || !twin.offsetWidth) return 0;
        // A name's padding, as SplitBand.css gives it: read from the part it
        // would be none where the part shows a number now
        const pad = high * 0.12;
        const room = part.clientWidth - 2 * pad - starts[i] - 1;
        const font = parseFloat(getComputedStyle(twin).fontSize);
        const least = Math.min(1, letters / font);
        // Under the band's edge there has to be height for it, too
        if (!stuck.current.parts.has(i) && high * 0.7 >= letters && room > 0) {
          const k = Math.min(1, room / twin.offsetWidth);
          if (k >= Math.max(MIN, least)) return round(k);
          // Between the outer strip with its hairline and the inner edge;
          // under the callout, which covers the outer 0.62 of the band,
          // what is left along the inner edge
          const begins = edges[i] + pad + starts[i];
          const under = !!callout && wide > 0 && begins < at + wide && begins + room > at;
          const lined = onLines(twin, font, room, under ? high * 0.28 : high * 0.72 - 1, least);
          if (lined) {
            spans[i] = Math.floor(room);
            return lined;
          }
          if (k >= least) return round(k);
        }
        // No room in the part: its number, and its name in the key
        stuck.current.parts.add(i);
        return 0;
      });
      const keyed = parts.map((_, i) => i).filter((i) => stuck.current.parts.has(i));
      // A number has the whole part, without its padding
      for (const i of keyed) {
        const part = blocks[i]!;
        const digits = String(from + keyed.indexOf(i) + 1).length;
        starts[i] = 0;
        fits[i] = round(Math.max(0.3, Math.min(1, (part.clientWidth - 2) / Math.max(1, digit * digits))));
      }
      // A tab is a piece of the part it lies on, and ends at its point.
      // One that would cover the tab before it starts where that one
      // ends; the row is then kept inside the part from its far end; a
      // tab left with no room is not drawn. Lefts are from the part's edge
      const rooms = blocks.map((b) => (b ? b.clientWidth : 0));
      const widths = tabs.map((_, i) => el.querySelector<HTMLElement>(`[data-twin-tab="${i}"]`)?.offsetWidth ?? 0);
      const lefts = tabs.map(() => 0);
      parts.forEach((_, k) => {
        const mine = tabs.map((_, i) => i).filter((i) => home[i] === k);
        let from = 0;
        for (const i of mine) {
          lefts[i] = Math.max(within(tabs[i].at) * width - edges[k] - widths[i], from);
          from = lefts[i] + widths[i];
        }
        let to = rooms[k];
        for (const i of [...mine].reverse()) {
          lefts[i] = Math.min(lefts[i], to - widths[i]);
          to = lefts[i];
        }
      });
      // A tab is 0.32 of the band high: too low for letters, there are none
      const drawn = lefts.map((l) => (l < -0.5 || high * 0.32 < letters ? -1 : Math.round(Math.max(0, l))));
      const joined = lefts.map((l, i) => i > 0 && home[i] === home[i - 1] && drawn[i - 1] >= 0 && Math.abs(l - (lefts[i - 1] + widths[i - 1])) < 0.5);
      // The callout rides the same edge as the tabs: a tab it would
      // cover, wholly or in part, is not drawn
      if (callout && box) {
        drawn.forEach((left, i) => {
          const x = edges[home[i]] + left;
          if (left >= 0 && x < at + wide && x + widths[i] > at) drawn[i] = -1;
        });
      }
      const next: Lay = { fits, wide: spans, keyed, starts: starts.map((n, i) => (fits[i] ? n : 0)), tabs: drawn, joined, callout: at, lines, title };
      setLay((prev) => (same(prev, next) ? prev : next));
      onKeyed(keyed);
    };
    again.current = measure;
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => {
      again.current = () => {};
      seen.disconnect();
    };
    // `key` is the parts, the tabs and the callout as text (see where it is
    // made); `home` follows from them
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, from]);

  const state = (p: SplitBandPart) => p.state ?? "normal";
  /** The number a part has in the key, or 0. */
  const numbered = (i: number) => (lay && lay.keyed.includes(i) ? from + lay.keyed.indexOf(i) + 1 : 0);

  return (
    <div ref={ref} className={`lw-split-band edge-${edge}`}>
      <div className="lw-split-parts">
        {parts.map((p, i) => (
          // Each part is alone in its cell: a theme that steps the colour
          // of neighbouring blocks then gives every part the same one
          <span key={i} className={`lw-split-cell ${i > 0 ? (state(parts[i - 1]) === state(p) ? "cut" : "gap") : ""}`} style={{ flexGrow: p.size }}>
            <span
              data-part={i}
              title={p.name}
              className={`lc-blk value shade-0 lw-split-part ${numbered(i) ? "keyed" : ""} ${stateClass(state(p))}`}
              style={lay?.starts[i] ? ({ "--start": `${lay.starts[i]}px` } as CSSProperties) : undefined}
            >
              <i className="lw-split-rule" />
              {p.name && !!lay?.fits[i] && (
                <span
                  className={`lw-split-name ${numbered(i) ? "num" : lay.wide[i] ? "lines" : ""}`}
                  data-key={numbered(i) || undefined}
                  style={{ "--fit": lay.fits[i], ...(lay.wide[i] ? { width: lay.wide[i] } : {}) } as CSSProperties}
                >
                  {numbered(i) || p.name}
                </span>
              )}
              {tabs.map(
                (t, j) =>
                  home[j] === i &&
                  !!lay &&
                  lay.tabs[j] >= 0 && (
                    <span key={j} className={`lw-split-tab ${lay.joined[j] ? "joined" : ""}`} style={{ left: lay.tabs[j] }}>
                      {t.code}
                    </span>
                  ),
              )}
            </span>
          </span>
        ))}
      </div>
      {callout && (
        <div className="lw-split-callout" style={{ left: lay?.callout ?? 0, visibility: lay ? undefined : "hidden" }}>
          <i className="lw-split-cap" />
          <div className={`lw-split-box ${callout.state ? `stated ${stateClass(callout.state)}` : ""}`}>
            <span className="lw-split-title" style={{ "--fit": lay?.title ?? 1 } as CSSProperties}>
              {callout.title}
            </span>
            {lay?.lines && (
              <span className="lw-split-lines">
                {callout.lines!.slice(0, 3).map((l, i) => (
                  <span key={i}>{l}</span>
                ))}
              </span>
            )}
          </div>
        </div>
      )}
      {/* Measured, never seen: each name and tab, the callout's title and its lines, at full size */}
      <div className="lw-split-twins" aria-hidden>
        {parts.map((p, i) => (
          <span key={i} data-twin={i} className="lw-split-name">
            {p.name}
          </span>
        ))}
        <span data-twin-digit className="lw-split-name">
          0
        </span>
        {tabs.map((t, i) => (
          <span key={i} data-twin-tab={i} className="lw-split-tab">
            {t.code}
          </span>
        ))}
        {callout && (
          <span data-twin-title className="lw-split-title">
            {callout.title}
          </span>
        )}
        {callout?.lines?.length ? (
          <span data-twin-lines className="lw-split-lines">
            {callout.lines.slice(0, 3).map((l, i) => (
              <span key={i}>{l}</span>
            ))}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/** The band, or the pair, as a grid item of a frame's body. `row` is a
 *  span of rows: two for one band, three or four for a pair. Every size
 *  follows the height it is given. The names that have no room in their
 *  parts stand in a key under the bands, each after its part's number on a
 *  block of that part's colour; the bands are then as much lower as the
 *  key is high. */
export function SplitBand({ row, data }: { row: number | string; data: SplitBandData }) {
  const bands = data.bands.slice(0, 2);
  const [keyed, setKeyed] = useState<number[][]>([]);
  const [keyHigh, setKeyHigh] = useState(0);
  const keyRef = useRef<HTMLDivElement>(null);
  const heard = useCallback((band: number, parts: number[]) => {
    setKeyed((was) => {
      if (JSON.stringify(was[band] ?? []) === JSON.stringify(parts)) return was;
      const next = [...was];
      next[band] = parts;
      return next;
    });
  }, []);
  const shown = (b: SplitBandRow) => b.parts.filter((p) => p.size > 0).slice(0, 8);
  const entries = bands.flatMap((b, n) => (keyed[n] ?? []).map((i) => shown(b)[i]).filter((p): p is SplitBandPart => !!p?.name));
  const any = entries.length > 0;
  const said = JSON.stringify(entries.map((p) => p.name));
  const again = useRef<() => void>(() => {});
  useRemeasure(() => again.current());
  useLayoutEffect(() => {
    const el = keyRef.current;
    const whole = el?.closest<HTMLElement>(".lw-split");
    if (!el || !whole) {
      again.current = () => {};
      setKeyHigh(0);
      return;
    }
    // The largest letters at which the key leaves the bands their height.
    // It goes by the widget's own height, never by the bands', which
    // follow the key's
    const read = () => {
      for (const size of KEY_SIZES) {
        el.style.setProperty("--letters", `${size}vh`);
        if (el.offsetHeight <= whole.clientHeight * KEY_SHARE) break;
      }
      const high = el.offsetHeight;
      setKeyHigh((was) => (was === high ? was : high));
    };
    again.current = read;
    read();
    const seen = new ResizeObserver(read);
    seen.observe(el);
    seen.observe(whole);
    return () => {
      again.current = () => {};
      seen.disconnect();
    };
  }, [any, said]);
  return (
    <div className={`lc-b lw-split ${data.about ? `s-${data.about}` : ""}`} style={{ gridRow: row }}>
      <div className="lw-split-in" style={{ "--n": bands.length, ...(any ? { "--key": `${keyHigh}px` } : {}) } as CSSProperties}>
        {bands.map((b, i) => (
          <Band key={i} band={b} edge={i === 0 ? "top" : "bottom"} from={i === 0 ? 0 : (keyed[0] ?? []).length} onKeyed={(parts) => heard(i, parts)} />
        ))}
        {any && (
          <div ref={keyRef} className="lw-split-key">
            {entries.map((p, n) => (
              <span key={n} data-key={n + 1} className={`lw-split-keyed ${p.state && p.state !== "normal" ? `stated ${stateClass(p.state)}` : ""}`}>
                <b className={`lc-blk value shade-0 lw-split-no ${stateClass(p.state ?? "normal")}`}>{n + 1}</b>
                <span>{p.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
