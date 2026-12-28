/**
 * Notice: a message cut into whatever is behind it. What it is, large; a
 * rule under it; who says so, where or until when, smaller and as wide;
 * and a ring beside them with a sign for the kind of message. All of it
 * is one colour. It knows no particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/notice.md. Data: guide/widgets/notice.schema.json.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import "./Notice.css";

export interface NoticeData {
  /** What is the matter, in two or three words. */
  title: string;
  /** Who says so, where, or until when. Left out: the title stands alone. */
  detail?: string;
  /** How bad it is. "crisis" can change the whole screen, so it is only ever
   *  drawn when it is asked for: from data that gives none, "warning". */
  state: State;
  /** One to three characters for the ring, instead of the sign its state
   *  gives it. Empty: no ring. */
  mark?: string;
}

/** The ring's sign where the data gives none: trouble, a person is waited for, anything else. */
const SIGN: Record<State, string> = { crisis: "!", serious: "!", warning: "!", concern: "!", await: "?", normal: "i", active: "i", idle: "i" };

/* Every size is a share of the title's letter height, as counted on film */
const RULE = 0.2;
const OVER_RULE = 0.13;
const UNDER_RULE = 0.18;
/** The second line's letters: these where that makes it as wide as the title, else the nearer end. */
const SECOND = [0.42, 0.72] as const;
const LEADING = 0.24;
const RING = 2.05;
const TO_RING = 0.4;
/** The ground cut out round it. */
const ABOVE = 0.6;
const BELOW = 0.45;
const ASIDE = 0.6;
/** The highest a title's letters get, in hundredths of the screen's height. */
const MOST = 8;

interface Line {
  text: string;
  /** How wide it is, in heights of its own letters. */
  wide: number;
}
interface Plan {
  title: Line[];
  detail: Line[];
  /** The second line's letters, in heights of the title's. */
  second: number;
  /** The words' width, and the whole drawing's width and height. */
  w: number;
  W: number;
  H: number;
  ring: number;
}

const widest = (lines: Line[]) => Math.max(...lines.map((l) => l.wide));

/** A text on one line, and on two as even as its words let them be. */
function ways(text: string, line: (text: string) => Line): Line[][] {
  const parts = text.split(/\s+/);
  let two: Line[] | null = null;
  for (let i = 1; i < parts.length; i++) {
    const next = [line(parts.slice(0, i).join(" ")), line(parts.slice(i).join(" "))];
    if (!two || widest(next) < widest(two)) two = next;
  }
  return two ? [[line(text)], two] : [[line(text)]];
}

/** How high lines of letters of one height stand. */
const stack = (lines: Line[]) => lines.length + (lines.length - 1) * LEADING;

/** Everything's place, in heights of the title's letters. */
function planOf(title: Line[], detail: Line[], ringed: boolean): Plan {
  const a = widest(title);
  const second = detail.length ? Math.max(SECOND[0], Math.min(SECOND[1], a / widest(detail))) : 0;
  const w = detail.length ? Math.max(a, widest(detail) * second) : a;
  const tall = stack(title) + (detail.length ? OVER_RULE + RULE + UNDER_RULE + stack(detail) * second : 0);
  const ring = detail.length && ringed ? Math.min(RING, tall) : 0;
  return { title, detail, second, w, ring, W: ASIDE * 2 + w + (ring ? TO_RING + ring : 0), H: ABOVE + tall + BELOW };
}

/** A line made as wide as `to` by opening its letters, where that is a little; else left as it is. */
function spread(line: Line, size: number, to: number): number | undefined {
  const more = to - line.wide * size;
  return more > 0.001 && more / Math.max(1, [...line.text].length - 1) <= 0.16 * size ? to : undefined;
}

/** The rule: thin, then from a slanted start thick and cut into pieces,
 *  each a share of the thick part as counted. */
function ruleOf(w: number, thin: number): string {
  const from = w * 0.43;
  const long = w - from;
  let d = `M0 ${RULE - thin}H${from + thin * 0.8}L${from + RULE * 0.8} 0H${from + long * 0.586}V${RULE}H0Z`;
  // A piece too slim to be seen is left out, with the ones after it
  for (const [at, part] of [[0.597, 0.172], [0.802, 0.132], [0.956, 0.015], [0.982, 0.018]] as const)
    if (long * part > thin * 0.9) d += `M${from + long * at} 0h${long * part}v${RULE}h${-long * part}z`;
  return d;
}

/** A notice over the frame's rows it is given (`row`, a span such as
 *  rows.span(1, 3)): in their middle, as large as they let it be. Put it
 *  after the part it is cut into, in the same rows. */
export function Notice({ row, data }: { row: number | string; data: NoticeData }) {
  const root = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number; vh: number } | null>(null);
  const title = data.title.trim() || "--";
  const detail = data.detail?.trim() || "";
  const state: State = data.state ?? "warning";
  const mark = data.mark === undefined ? SIGN[state] : data.mark.trim();

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight, vh: window.innerHeight / 100 };
      setBox((was) => (was && was.w === next.w && was.h === next.h && was.vh === next.vh ? was : next));
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  // How wide each line is: read from the typeface, again once it has arrived
  const [face, setFace] = useState<{ cap: number; wide: (text: string) => number } | null>(null);
  useEffect(() => {
    let live = true;
    const read = () => {
      const pen = document.createElement("canvas").getContext("2d");
      if (!live || !pen || !words.current) return;
      const style = getComputedStyle(words.current);
      pen.font = `${style.fontWeight} 200px ${style.fontFamily}`;
      const cap = pen.measureText("H").actualBoundingBoxAscent || 160;
      setFace({ cap: cap / 200, wide: (text) => pen.measureText(text).width / cap });
    };
    read();
    document.fonts?.ready.then(read);
    document.fonts?.addEventListener("loadingdone", read);
    return () => {
      live = false;
      document.fonts?.removeEventListener("loadingdone", read);
    };
  }, []);

  let plan: Plan | null = null;
  let unit = 0;
  if (box && face && box.w > 0 && box.h > 0) {
    const line = (text: string): Line => ({ text: text.toLocaleUpperCase(), wide: Math.max(0.1, face.wide(text.toLocaleUpperCase())) });
    // One line each, as filmed; more only where that makes the letters, both sizes taken together, a quarter larger
    let best = 0;
    for (const a of ways(title, line))
      for (const b of detail ? ways(detail, line) : [[]]) {
        const next = planOf(a, b, mark !== "");
        const size = Math.min(box.w / next.W, box.h / next.H, MOST * box.vh);
        const worth = (size * Math.sqrt(next.second || 1)) / (a.length + b.length > 1 + Number(b.length > 0) ? 1.25 : 1);
        if (worth <= best) continue;
        best = worth;
        plan = next;
        unit = size;
      }
  }

  let y = ABOVE;
  return (
    <div ref={root} className="lc-b lw-notice" style={{ gridRow: row }} role={state === "crisis" || state === "serious" ? "alert" : "status"} aria-label={detail ? `${title}. ${detail}` : title}>
      {/* The ground is a piece of its own: a theme may let the words of a state fade */}
      <div className="lw-notice-ground" style={plan ? { width: plan.W * unit, height: plan.H * unit } : undefined} />
      <div ref={words} className={`lc-line lw-notice-words ${stateClass(state)}`}>
        {plan && face && (
          <svg width={plan.W * unit} height={plan.H * unit} viewBox={`0 0 ${plan.W} ${plan.H}`} aria-hidden="true">
            {plan.title.map((l, i) => {
              y += i ? 1 + LEADING : 1;
              return (
                <text key={`t${i}`} x={ASIDE} y={y} fontSize={1 / face.cap} textLength={plan.title.length === 1 ? spread(l, 1, plan.w) : undefined}>
                  {l.text}
                </text>
              );
            })}
            {plan.detail.length > 0 && <path d={ruleOf(plan.w, Math.max(0.055, 1.5 / unit))} transform={`translate(${ASIDE} ${y + OVER_RULE})`} />}
            {plan.detail.map((l, i) => {
              y += i ? plan.second * (1 + LEADING) : OVER_RULE + RULE + UNDER_RULE + plan.second;
              return (
                <text key={`d${i}`} x={ASIDE} y={y} fontSize={plan.second / face.cap} textLength={plan.detail.length === 1 ? spread(l, plan.second, plan.w) : undefined}>
                  {l.text}
                </text>
              );
            })}
            {plan.ring > 0 && (
              <g transform={`translate(${ASIDE + plan.w + TO_RING + plan.ring / 2} ${ABOVE + (plan.H - ABOVE - BELOW) / 2})`}>
                <circle className="lw-notice-ring" r={plan.ring / 2 - 0.08} strokeWidth={0.16} />
                {/* One sign as high as the title's letters; two or three a little smaller */}
                <text className="lw-notice-sign" y={[0, 0.5, 0.42, 0.35][Math.min(3, [...mark].length)]} fontSize={[0, 1, 0.84, 0.7][Math.min(3, [...mark].length)] / face.cap}>
                  {[...mark].slice(0, 3).join("")}
                </text>
              </g>
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
