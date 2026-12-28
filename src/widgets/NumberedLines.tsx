/**
 * Numbered lines: a list read in order. A large numeral, a short slanted
 * tick, then a line of words, one to a row.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/numbered-lines.md. Data: guide/widgets/numbered-lines.schema.json.
 */

import { stateClass, type FrameRows } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import { kept, matter } from "./worst";
import "./NumberedLines.css";

export interface NumberedLine {
  id: string;
  /** The line, as it is to be read. */
  text: string;
  /** A short figure at the line's end: a time, a distance. */
  note?: string;
  /** Dealt with: drawn dark. */
  done?: boolean;
  /** The one being done now. */
  current?: boolean;
  state?: State;
}

export interface NumberedLinesData {
  lines: NumberedLine[];
  /** The first line's number. Default 1. */
  start?: number;
  /** False: the lines stand without numeral and tick, for words that have no
   *  order: what a system reports, or the one reading under a picture. */
  numbers?: boolean;
  /** What an empty list says. */
  empty?: string;
}

function Line({ gridRow, n, text, note, state, wide }: { gridRow: number | string; n: string | null; text: string; note?: string; state: string; wide: number }) {
  const end = useWords<HTMLSpanElement>(note ?? "");
  const words = useWords<HTMLDivElement>(`${text} ${n} ${note ?? ""}`, { high: "parent" });
  return (
    <div className={`lc-b lw-numline ${state}`} style={{ gridRow }}>
      {n !== null && (
        <span className="lw-numline-n" style={{ minWidth: `${wide * 0.46}em` }}>
          {n}
        </span>
      )}
      {n !== null && <i className="lw-numline-tick" />}
      <div ref={words} className={`lc-line ${state}`}>
        <span className="lw-fit">{text}</span>
      </div>
      {note && (
        <span ref={end} className="lw-numline-note">
          <span className="lw-fit">{note}</span>
        </span>
      )}
    </div>
  );
}

/** Numbered lines in a frame's body, over the frame's rows `from` to `to`
 *  (default: all of them), one line to a row. Lines past the room are
 *  counted in the last row. */
export function NumberedLines({ rows, from = 0, to, data }: { rows: FrameRows; from?: number; to?: number; data: NumberedLinesData }) {
  const last = Math.max(from, Math.min(rows.n - 1, to ?? rows.n - 1));
  const room = last - from + 1;
  const over = data.lines.length > room;
  // The line being done now and one in a state are shown before the others
  const shown = kept(data.lines, room, (line) => (line.current ? 100 : line.done ? 0 : matter(line.state)));
  const numbered = data.numbers !== false;
  const start = Number.isFinite(data.start) ? Math.round(data.start as number) : 1;
  const wide = String(start + Math.max(0, data.lines.length - 1)).length;
  return (
    <>
      {shown.map((line, i) => (
        <Line
          key={line.id}
          gridRow={rows.at(from + i)}
          n={numbered ? String(start + data.lines.indexOf(line)) : null}
          text={line.text}
          note={line.note}
          state={line.done ? "t-idle" : stateClass(line.current ? "active" : (line.state ?? "normal"))}
          wide={wide}
        />
      ))}
      {over && <Line gridRow={rows.at(from + shown.length)} n={numbered ? "+" : null} text={`${numbered ? "" : "+"}${data.lines.length - shown.length} more`} state="t-idle" wide={wide} />}
      {data.lines.length === 0 && <Line gridRow={rows.at(from)} n={numbered ? "-" : null} text={data.empty ?? "Nothing listed"} state="t-idle" wide={wide} />}
    </>
  );
}
