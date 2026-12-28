/**
 * Progress run: jobs under way, one to a row. A pill names the job, a
 * figure says how far it is, a run of dots fills from the start, and a
 * second pill names the figure at the end: the time left.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/progress-run.md. Data: guide/widgets/progress-run.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import { useRoom } from "./room";
import "./ProgressRun.css";

export interface ProgressItem {
  id: string;
  /** The job, in one or two words. */
  name: string;
  /** How far it is, 0 to 1. */
  level: number;
  /** The figure for how far: 62%, 12.7, 3 OF 8. */
  value?: string;
  /** The figure at the end: 00:08:34, 1 H 20. */
  left?: string;
  state?: State;
  about?: Subject;
}

export interface ProgressRunData {
  runs: ProgressItem[];
  /** What the figure at the end is. Default LEFT. */
  leftName?: string;
  /** What an empty list says. */
  empty?: string;
}

function Fit({ className, text }: { className: string; text: string }) {
  const ref = useWords<HTMLSpanElement>(text, { min: 0.5, high: "parent" });
  return (
    <span ref={ref} className={className}>
      <span className="lw-fit">{text}</span>
    </span>
  );
}

/** Progress runs in a frame's body: `rows` rows of the frame, a job to
 *  each, from grid row `row` (rows.span(a, b)). */
export function ProgressRun({ row, rows, data }: { row: number | string; rows: number; data: ProgressRunData }) {
  const [ref, room] = useRoom<HTMLDivElement>();
  const high = Math.max(1, Math.round(rows));
  const over = data.runs.length > high;
  const shown = over ? data.runs.slice(0, high - 1) : data.runs;
  const hidden = data.runs.length - shown.length;
  const longest = (texts: (string | undefined)[]) => Math.max(0, ...texts.map((t) => t?.length ?? 0));
  const figure = longest(shown.map((r) => r.value));
  const end = longest(shown.map((r) => r.left));
  const endName = data.leftName ?? "Left";

  // The columns every row shares, in vh; a narrow room gives up the second pill, then the figures shrink to fit
  const wide = room.w / room.vh;
  const name = Math.min(wide * 0.24, longest(shown.map((r) => r.name)) * 1.12 + 3.4);
  const v = figure ? Math.min(wide * 0.14, figure * 1.45 + 0.4) : 0;
  const e = end ? Math.min(wide * 0.18, end * 1.3 + 0.5) : 0;
  const tag = end && wide > 56 ? endName.length * 1.12 + 3.4 : 0;
  const run = wide - name - v - e - tag - [v, e, tag].filter(Boolean).length - 1 - 3.6;
  // A dot is 1.7 vh and its pitch 1.5 of that, as measured
  const count = Math.max(run < 9 ? 2 : 4, Math.min(40, Math.floor((run + 0.85) / 2.55)));

  return (
    <div ref={ref} className="lc-b lw-prog" style={{ gridRow: row, "--name": `${name}vh`, "--v": `${v}vh`, "--e": `${e}vh`, "--tag": `${tag}vh` } as CSSProperties}>
      {room.w > 0 &&
        shown.map((item) => {
          const state = stateClass(item.state ?? "normal");
          const level = Number.isFinite(item.level) ? Math.max(0, Math.min(1, item.level)) : 0;
          // Any start shows a dot, and no run is full before it is done
          const lit = level <= 0 ? 0 : level >= 1 ? count : Math.max(1, Math.min(count - 1, Math.round(level * count)));
          return (
            <div key={item.id} className={`lw-prog-row ${state} ${item.about ? `s-${item.about}` : ""}`}>
              <Fit className={`lw-prog-name lc-blk label shade-0 ${state}`} text={item.name} />
              {v > 0 && <Fit className={`lw-prog-value lc-line ${state}`} text={item.value ?? ""} />}
              <i className="lw-prog-stop" />
              <span className="lw-prog-dots" role="progressbar" aria-label={item.name} aria-valuemin={0} aria-valuemax={1} aria-valuenow={level}>
                {Array.from({ length: count }, (_, i) => (
                  <i key={i} className={i < lit ? "on" : ""} />
                ))}
              </span>
              <i className="lw-prog-stop" />
              {e > 0 && <Fit className={`lw-prog-value end lc-line ${state}`} text={item.left ?? ""} />}
              {tag > 0 && <Fit className={`lw-prog-tag lc-blk label shade-0 ${state}`} text={endName} />}
            </div>
          );
        })}
      {over && <span className="lw-prog-note">+{hidden} more</span>}
      {data.runs.length === 0 && <span className="lw-prog-note">{data.empty ?? "Nothing under way"}</span>}
    </div>
  );
}
