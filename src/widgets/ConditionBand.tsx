/**
 * Condition band: a band across a frame that states one condition the
 * whole screen is under, in a few words. The words stand in the band;
 * ticks spread from them to both ends, one at a time and thinner as they
 * go, then clear and start again. It knows no particular condition.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/condition-band.md. Data: guide/widgets/condition-band.schema.json.
 */

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useFit } from "./fit";
import { useRemeasure } from "./remeasure";
import { startMark } from "./mark";
import "./ConditionBand.css";

export interface ConditionBandData {
  /** The condition, in a few words. */
  text: string;
  /** How grave it is. "crisis" can turn the whole screen red, so it is only
   *  ever drawn when it is asked for: from data that gives none, "warning". */
  state: State;
  /** "spread": the ticks run out from the words and start again (default).
   *  "still": every tick shown, nothing moves. "none": words only. */
  ticks?: "spread" | "still" | "none";
  /** How far along something is, 0 to 1. Given, the ticks do not cycle:
   *  they stand filled to this share of the way to each end. */
  progress?: number;
  /** Where the words stand. Default "centre". */
  at?: "centre" | "start";
  /** What the condition is about, where that is not what its frame is about. */
  about?: Subject;
}

/** A tick's pitch, as a share of the band's height. */
const PITCH = 0.33;
const MOST = 60;
/** How wide tick i is, as a share of its pitch (0 is the one nearest the
 *  words). Measured: 0.88 at the words, 0.048 thinner with each tick to
 *  0.29 at the thirteenth, then 0.017 thinner with each to 0.11. */
const width = (i: number) => Math.max(0.11, i <= 12 ? 0.88 - 0.048 * i : 0.3 - 0.017 * (i - 12));

/** One side's ticks. It counts how many whole pitches fit its room. */
function Ticks({ side, mode, progress }: { side: "start" | "end"; mode: "spread" | "still"; progress?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    const band = el?.parentElement;
    if (!el || !band) return;
    const measure = () => {
      const pitch = band.clientHeight * PITCH;
      setCount(pitch > 0 ? Math.max(0, Math.min(MOST, Math.floor(el.clientWidth / pitch))) : 0);
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    seen.observe(band);
    return () => seen.disconnect();
  }, []);
  const shown = progress === undefined ? count : Math.round(Math.min(1, Math.max(0, progress)) * count);
  return (
    <span ref={ref} className={`lw-cond-side ${side}`} aria-hidden>
      <span className={`lw-cond-run ${progress === undefined ? mode : "still"}`} style={{ "--n": Math.max(1, count) } as CSSProperties}>
        {Array.from({ length: shown }, (_, i) => (
          <i key={i} style={{ "--w": width(i) } as CSSProperties} />
        ))}
      </span>
    </span>
  );
}

/** The band, as a grid item of a frame's body. `row` is one row, or a span
 *  of two for a tall band: the words and ticks grow with it. Given more,
 *  it stays two rows high, in their middle. */
export function ConditionBand({ row, data }: { row: number | string; data: ConditionBandData }) {
  // A tall band in a narrow frame: its letters may have to be a small part of its height
  const [ref, fit] = useFit<HTMLSpanElement>(data.text, 0.15);
  const mode = data.ticks ?? "spread";
  const state: State = data.state ?? "warning";
  // Words, ticks and hairlines keep clear of what a theme draws at the band's start
  const band = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState(0);
  const look = () => band.current && setStart(startMark(band.current));
  useLayoutEffect(() => void look());
  useRemeasure(look);
  useLayoutEffect(() => {
    if (!band.current) return;
    const seen = new ResizeObserver(() => void look());
    seen.observe(band.current);
    return () => seen.disconnect();
  }, []);
  const vars = { gridRow: row, "--pitch": PITCH, "--start": `${start}px` } as CSSProperties;
  return (
    <div
      ref={band}
      className={`lc-b lc-blk value shade-0 lw-cond ${data.at === "start" ? "at-start" : ""} ${stateClass(state)} ${data.about ? `s-${data.about}` : ""}`}
      style={vars}
      role="status"
    >
      <i className="lw-cond-line" />
      <i className="lw-cond-line low" />
      {mode !== "none" && data.at !== "start" && <Ticks side="start" mode={mode} progress={data.progress} />}
      <span ref={ref} className="lw-cond-words" style={fit}>
        {data.text}
      </span>
      {mode !== "none" && <Ticks side="end" mode={mode} progress={data.progress} />}
    </div>
  );
}
