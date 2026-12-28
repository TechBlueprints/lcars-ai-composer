/**
 * Watch list: things being watched, one to a row. A row is the thing's
 * name in a half pill, its status in words on the ground, and a half-round
 * lamp that is filled while the thing is in play and an outline while it
 * is not. Rows of one kind stand together; a short block of the frame's
 * colour stands between kinds.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/watch-list.md. Data: guide/widgets/watch-list.schema.json.
 */

import { Fragment, useEffect, useRef, useState } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import "./WatchList.css";

export interface WatchItem {
  id: string;
  /** What is watched: one or two words. */
  name: string;
  /** What it is doing now, in a few words. */
  status?: string;
  /** True while it is running, open, connected or otherwise in play. */
  on?: boolean;
  /** Its level, where it is not fine; "idle" is switched off or absent. */
  state?: State;
}

export interface WatchGroup {
  /** What this kind of thing is about, where that is not what the frame
   *  is about: a colour theme gives each its own colour. */
  about?: Subject;
  items: WatchItem[];
}

export interface WatchListData {
  groups: WatchGroup[];
  /** The most columns the list may split into, 1 to 3. Default 1. */
  columns?: number;
  /** What an empty list says. */
  empty?: string;
}

/** What a break between two kinds costs, in rows. */
const BREAK = 0.5;

interface Run {
  about?: Subject;
  /** Where the run's first item stands in its group, so the tints go on
   *  stepping in a group that is split over two columns. */
  from: number;
  items: WatchItem[];
}

/** The list as columns of runs: a column holds `rows` rows, a break
 *  between two kinds costs half a row, and no column starts with a break.
 *  What does not fit in `most` columns is counted. */
function columnsOf(groups: WatchGroup[], rows: number, most: number): { columns: Run[][]; left: number } {
  const columns: Run[][] = [];
  let column: Run[] = [];
  let used = 0;
  let shown = 0;
  const total = groups.reduce((sum, g) => sum + g.items.length, 0);
  for (const group of groups) {
    let run: Run | null = null;
    for (let i = 0; i < group.items.length; i++) {
      let need = 1 + (run === null && column.length > 0 ? BREAK : 0);
      if (used + need > rows) {
        columns.push(column);
        column = [];
        used = 0;
        run = null;
        need = 1;
        if (columns.length === most) {
          // Out of room: the last row shown gives way to the count
          const last = columns[most - 1][columns[most - 1].length - 1];
          last.items.pop();
          return { columns, left: total - shown + 1 };
        }
      }
      if (run === null) {
        run = { about: group.about, from: i, items: [] };
        column.push(run);
      }
      run.items.push(group.items[i]);
      used += need;
      shown += 1;
    }
  }
  if (column.length > 0) columns.push(column);
  return { columns, left: 0 };
}

function Row({ item, about, step }: { item: WatchItem; about?: Subject; step: number }) {
  const state = item.state ?? "normal";
  const nameRef = useWords<HTMLSpanElement>(item.name);
  // The status has the row's height, which is the pill's beside it
  const statusRef = useWords<HTMLSpanElement>(item.status ?? "", { high: (el) => (el.previousElementSibling as HTMLElement).clientHeight });
  const s = about ? `s-${about}` : "";
  // A lamp that is on says the thing is in play: the block's "active"
  const lamp = item.on ? (state === "normal" ? "active" : state) : state;
  return (
    <>
      <span ref={nameRef} className={`lw-watch-name lc-blk label shade-${step % 3} ${stateClass(state)} ${s}`}>
        <span className="lw-fit">{item.name}</span>
      </span>
      <span ref={statusRef} className={`lw-watch-status ${stateClass(state)} ${s}`}>
        <span className="lw-fit">{item.status}</span>
      </span>
      <span className={`lw-watch-lamp lc-blk value shade-2 ${stateClass(lamp)} ${s} ${item.on ? "on" : "off"}`} role="img" aria-label={item.on ? "on" : "off"}>
        {!item.on && <i />}
      </span>
    </>
  );
}

/** A watch list in a frame's body. It spans `rows` rows of the frame from
 *  grid row `row`. */
export function WatchList({ row, rows, data }: { row: number | string; rows: number; data: WatchListData }) {
  const most = Math.max(1, Math.min(3, Math.round(data.columns ?? 1)));
  const groups = data.groups.filter((g) => g.items.length > 0);
  const { columns, left } = columnsOf(groups, Math.max(1, rows), most);
  if (groups.length === 0) columns.push([{ from: 0, items: [{ id: "empty", name: data.empty ?? "None", state: "idle" }] }]);
  // The rows measure their words when they are drawn (useFit). Draw them
  // again once the typeface has arrived and whenever the room changes, so
  // words that fitted a moment ago are measured in the room they have now
  const root = useRef<HTMLDivElement>(null);
  const [, draw] = useState(0);
  useEffect(() => {
    let live = true;
    const again = () => live && draw((n) => n + 1);
    document.fonts?.ready.then(again);
    const size = new ResizeObserver(again);
    if (root.current) size.observe(root.current);
    return () => {
      live = false;
      size.disconnect();
    };
  }, []);
  return (
    <div ref={root} className="lc-b lw-watch" style={{ gridRow: row, gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
      {columns.map((column, c) => (
        <div key={c} className="lw-watch-col">
          {column.map((run, r) => (
            <Fragment key={r}>
              {r > 0 && <i className="lw-watch-gap" />}
              <div className="lw-watch-group">
                {run.items.map((item, i) => (
                  <Row key={item.id} item={item} about={run.about} step={run.from + i} />
                ))}
                {left > 0 && c === columns.length - 1 && r === column.length - 1 && (
                  <Row item={{ id: "more", name: `+${left}`, state: "idle" }} step={run.from + run.items.length} />
                )}
              </div>
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
