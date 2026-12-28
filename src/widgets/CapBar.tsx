/**
 * Cap bar: a title bar with round end caps, as a row of a frame's body. It
 * heads a part of a wide display that has no swept corner of its own: a
 * round cap, the title set into the bar on the ground, a run of bar that
 * can carry a small tag, and a second cap.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/cap-bar.md. Data: guide/widgets/cap-bar.schema.json.
 */

import type { CSSProperties } from "react";
import { useWords } from "./fit";
import "./CapBar.css";

export interface CapBarData {
  /** The name of what is under the bar. */
  title: string;
  /** A code or a short word in the bar itself. */
  tag?: string;
  /** Which end the title is at. Default "start". */
  titleAt?: "start" | "end";
  /** Which ends are round caps. Default "both". */
  caps?: "both" | "start" | "end" | "none";
}

/** A cap bar in a frame's body. `row` is its grid row (a span of two rows
 *  for a tall bar: pass tall as well, and the title grows with it). */
export function CapBar({ row, tall, data }: { row: number | string; tall?: boolean; data: CapBarData }) {
  // One line to 0.45 of its size; two lines in the bar's height are 0.41
  const ref = useWords<HTMLHeadingElement>(`${data.title} ${data.tag ?? ""}`, { min: 0.45 });
  const caps = data.caps ?? "both";
  const title = (
    <h3 ref={ref} className="lc-rail-title">
      <span className="lw-fit">{data.title}</span>
    </h3>
  );
  const end = data.titleAt === "end";
  return (
    <div className={`lc-b lc-bar lw-capbar ${tall ? "tall" : ""}`} style={{ gridRow: row } as CSSProperties}>
      {(caps === "both" || caps === "start") && <span className="lc-seg lw-cap start" />}
      {!end && title}
      <span className="lc-seg grow fit">{data.tag && <span className="lc-cap">{data.tag}</span>}</span>
      {end && title}
      {(caps === "both" || caps === "end") && <span className="lc-seg lw-cap end" />}
    </div>
  );
}
