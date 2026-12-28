/**
 * Switch rows: things that are each on or off, one to a row. A row is the
 * thing's name and mark, then a pair of keys: the one that holds is
 * filled, the other is an outline with its word in the same colour. A
 * thin line leaves each row and joins a rail, which ends in one key that
 * switches them all.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/switch-rows.md. Data: guide/widgets/switch-rows.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { fitWords, useMeasured, useWords } from "./fit";
import "./SwitchRows.css";

export interface SwitchItem {
  id: string;
  /** What is switched: one or two words. */
  name: string;
  /** A mark of one to three characters in a small box: its kind or place. */
  code?: string;
  on: boolean;
  /** Its level, where it is not fine; "idle" cannot be switched now. */
  state?: State;
}

export interface SwitchRowsData {
  /** What the things are about, where that is not what the frame is about. */
  about?: Subject;
  items: SwitchItem[];
  /** The two keys' words. Default ON and OFF. */
  words?: [string, string];
  /** The key at the rail's end that switches every row off. */
  all?: string;
  /** The most columns the rows may split into, 1 to 3. Default 1. */
  columns?: number;
  /** What an empty list says. */
  empty?: string;
}

function Key({ word, holds, dead, press }: { word: string; holds: boolean; dead: boolean; press?: () => void }) {
  const ref = useWords<HTMLButtonElement>(word, { lines: false });
  const held = dead ? "idle" : holds ? "active" : "normal";
  return (
    <button
      ref={ref}
      type="button"
      className={`lw-switch-key lc-blk lc-key s-talk ${stateClass(held)} ${holds ? "holds" : "open"}`}
      aria-pressed={holds}
      disabled={dead || !press}
      onClick={press}
    >
      {!holds && <i />}
      <span className="lw-fit">{word}</span>
    </button>
  );
}

/** Switch rows in a frame's body. They span `rows` rows of the frame from
 *  grid row `row`; the key that switches all takes the last of them. */
export function SwitchRows({
  row,
  rows,
  data,
  onSwitch,
  onAll,
}: {
  row: number | string;
  rows: number;
  data: SwitchRowsData;
  onSwitch?: (id: string, on: boolean) => void;
  onAll?: () => void;
}) {
  const most = Math.max(1, Math.min(3, Math.round(data.columns ?? 1)));
  const [onWord, offWord] = data.words ?? ["On", "Off"];
  const all = data.all && rows > 1 ? data.all : undefined;
  // The key is as wide as a row's two keys: twelve letters can be wider, and are then drawn smaller
  const allRef = useWords<HTMLButtonElement>(all ?? "");
  const high = Math.max(1, rows - (all ? 1 : 0));
  // As few columns as hold the rows; past the most, the last row counts the rest
  const count = Math.min(most, Math.max(1, Math.ceil(data.items.length / high)));
  const room = count * high;
  const over = data.items.length > room;
  const shown = over ? data.items.slice(0, room - 1) : data.items;
  const left = data.items.length - shown.length;
  const columns = Array.from({ length: count }, (_, c) => shown.slice(c * high, (c + 1) * high));

  // A column's names are one size, and none is cut: smaller together, and
  // where that is under 0.6 the long ones stand on two lines of their row
  const root = useMeasured<HTMLDivElement>([count, high, left, data.empty, ...shown.map((i) => `${i.name} ${i.code ?? ""}`)].join("|"), (el) => {
    for (const col of el.querySelectorAll(".lw-switch-col")) fitWords([...col.querySelectorAll<HTMLElement>(".lw-switch-name")], { high: "parent" });
    for (const code of el.querySelectorAll<HTMLElement>(".lw-switch-code")) fitWords([code], { lines: false });
  });

  const s = data.about ? `s-${data.about}` : "";
  const style = { gridRow: row, "--n": count, "--rail": all ? 1 : 0, "--chars": Math.max([...onWord].length, [...offWord].length) } as CSSProperties;
  return (
    <div ref={root} className={`lc-b lw-switch ${s} ${all ? "railed" : ""}`} style={style}>
      <div className="lw-switch-cols">
        {columns.map((column, c) => (
          <div key={c} className={`lw-switch-col ${c === count - 1 ? "last" : ""}`}>
            {column.map((item) => {
              const state = item.state ?? "normal";
              return (
                <div key={item.id} className="lw-switch-row">
                  <span className={`lw-switch-name ${stateClass(state)}`} data-c={c}>
                    <span className="lw-fit">{item.name}</span>
                  </span>
                  {item.code !== undefined && <span className={`lw-switch-code ${stateClass(state)}`}><span className="lw-fit">{item.code.slice(0, 3)}</span></span>}
                  <i className="lw-switch-tick" />
                  <Key word={onWord} holds={item.on} dead={state === "idle"} press={onSwitch && (() => onSwitch(item.id, true))} />
                  <Key word={offWord} holds={!item.on} dead={state === "idle"} press={onSwitch && (() => onSwitch(item.id, false))} />
                  {all && <i className="lw-switch-tap" />}
                </div>
              );
            })}
            {over && c === count - 1 && (
              <div className="lw-switch-row">
                <span className="lw-switch-name t-idle" data-c={c}>
                  <span className="lw-fit">+{left} more</span>
                </span>
              </div>
            )}
            {data.items.length === 0 && (
              <div className="lw-switch-row">
                <span className="lw-switch-name t-idle" data-c={c}>
                  <span className="lw-fit">{data.empty ?? "None"}</span>
                </span>
              </div>
            )}
            {all && column.length > 0 && <i className="lw-switch-rail" style={{ "--taps": column.length } as CSSProperties} />}
          </div>
        ))}
      </div>
      {all && (
        <div className="lw-switch-foot">
          {count > 1 && <i className="lw-switch-bus" />}
          <button type="button" className="lw-switch-all lc-blk lc-key s-talk t-normal" disabled={!onAll || !data.items.some((i) => i.on)} onClick={onAll} ref={allRef}>
            <span className="lw-fit">{all}</span>
          </button>
        </div>
      )}
    </div>
  );
}
