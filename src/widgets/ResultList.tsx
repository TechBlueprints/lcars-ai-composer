/**
 * Result list: a large status word over a short list. Each row is a small
 * code cell and a plate with one round end; a dot is punched near that
 * end, and fills when the row is done. For what a search, a scan or a
 * plan has found.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/result-list.md. Data: guide/widgets/result-list.schema.json.
 */

import { stateClass, type FrameRows } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import "./ResultList.css";

export interface ResultItem {
  id: string;
  /** A short code in the cell: up to three characters. */
  code?: string;
  /** What was found. */
  label: string;
  /** A figure that goes with it: a distance, a time. */
  note?: string;
  /** Dealt with: its dot is filled in. */
  done?: boolean;
  /** The one chosen. */
  selected?: boolean;
  state?: State;
}

export interface ResultListData {
  /** The status in a word or two, drawn large. */
  status: string;
  /** The state of the whole. */
  state?: State;
  items: ResultItem[];
  /** What an empty list says. */
  empty?: string;
}

function Row({
  gridRow,
  code,
  label,
  note,
  state,
  dot,
  selected,
  onPress,
}: {
  gridRow: number | string;
  code?: string;
  label: string;
  note?: string;
  state: string;
  dot?: "open" | "done";
  selected?: boolean;
  onPress?: () => void;
}) {
  const words = useWords<HTMLSpanElement>(`${label} ${note ?? ""}`, { high: "parent" });
  const end = useWords<HTMLSpanElement>(note ?? "", { high: "parent" });
  const mark = useWords<HTMLSpanElement>(code ?? "", { lines: false });
  const inner = (
    <span className="lw-result-in">
      <span ref={words} className="lw-result-label">
        <span className="lw-fit">{label}</span>
      </span>
      {note && (
        <span ref={end} className="lw-result-note">
          <span className="lw-fit">{note}</span>
        </span>
      )}
      {dot && <i className={`lw-result-dot ${dot}`} />}
    </span>
  );
  return (
    <div className="lc-b lw-result" style={{ gridRow }}>
      <span ref={mark} className={`lc-blk label shade-0 lw-result-code ${state}`}>
        <span className="lw-fit">{code}</span>
      </span>
      {onPress ? (
        <button type="button" className={`lc-blk lc-key s-talk lw-result-plate ${selected ? "t-active" : state}`} aria-pressed={!!selected} onClick={onPress}>
          {inner}
        </button>
      ) : (
        <span className={`lc-blk value shade-2 lw-result-plate ${selected ? "t-active" : state}`}>{inner}</span>
      )}
    </div>
  );
}

/** A result list in a frame's body, over the frame's rows `from` to `to`
 *  (default: all of them). The status word takes the first row, or the
 *  first two when there is room; each result takes one row; results past
 *  the room are counted in the last row. With `onPress` the plates are
 *  keys. */
export function ResultList({
  rows,
  from = 0,
  to,
  data,
  onPress,
}: {
  rows: FrameRows;
  from?: number;
  to?: number;
  data: ResultListData;
  onPress?: (id: string) => void;
}) {
  const last = Math.max(from, Math.min(rows.n - 1, to ?? rows.n - 1));
  const room = last - from + 1;
  const want = Math.max(1, data.items.length);
  const head = room >= want + 2 ? 2 : 1;
  const listRoom = room - head;
  const over = data.items.length > listRoom;
  const shown = over ? data.items.slice(0, Math.max(0, listRoom - 1)) : data.items;
  const status = data.status.trim() || "--";
  // Two lines in the word's own height are half its size: one line goes no further than that
  const word = useWords<HTMLSpanElement>(`${status} ${head}`, { min: 0.52, high: "parent" });
  const state = stateClass(data.state ?? "normal");
  return (
    <>
      <div className={`lc-b lw-result-status ${head === 2 ? "two" : ""} ${state}`} style={{ gridRow: head === 2 ? rows.span(from, from + 1) : rows.at(from) }}>
        <span ref={word} className="lw-result-word">
          <span className="lw-fit">{status}</span>
        </span>
      </div>
      {shown.map((item, i) => (
        <Row
          key={item.id}
          gridRow={rows.at(from + head + i)}
          code={item.code}
          label={item.label}
          note={item.note}
          state={stateClass(item.state ?? "normal")}
          dot={item.done ? "done" : "open"}
          selected={item.selected}
          onPress={onPress && (() => onPress(item.id))}
        />
      ))}
      {over && listRoom > 0 && (
        <Row gridRow={rows.at(from + head + shown.length)} label={`+${data.items.length - shown.length}`} state="t-idle" />
      )}
      {data.items.length === 0 && listRoom > 0 && <Row gridRow={rows.at(from + head)} label={data.empty ?? "Nothing found"} state="t-idle" />}
    </>
  );
}
