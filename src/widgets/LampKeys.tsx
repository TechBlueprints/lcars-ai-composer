/**
 * Lamp keys: one row of small keys, each with a half-round lamp under it
 * that is filled while the key's thing is on and an outline while it is
 * off. The row is set into a bar of the frame, which can carry a word at
 * each end.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/lamp-keys.md. Data: guide/widgets/lamp-keys.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { BarWords } from "./BarWords";
import { useWords } from "./fit";
import { useRoom } from "./room";
import "./LampKeys.css";

export interface LampKey {
  id: string;
  /** Its name, one to five characters. */
  label: string;
  on: boolean;
  /** "idle": it cannot be used now. A state colours the lamp. */
  state?: State;
}

export interface LampKeysData {
  keys: LampKey[];
  /** A word in the bar at the start, and one at the end. */
  title?: string;
  note?: string;
  /** What an empty row says. */
  empty?: string;
}

const MOST = 18;

function One({ item, press }: { item: LampKey; press?: () => void }) {
  const ref = useWords<HTMLSpanElement>(item.label, { min: 0.5 });
  const dead = item.state === "idle";
  const trouble = item.state && item.state !== "normal" && item.state !== "active" && !dead ? item.state : undefined;
  const lamp = trouble ? `lc-blk value shade-2 ${stateClass(trouble)}` : dead ? "lc-blk label shade-0 t-idle" : `lc-blk lc-key s-talk ${item.on ? "t-active" : "t-normal"}`;
  return (
    <button type="button" className="lw-lamp-one" aria-pressed={item.on} aria-label={item.label} disabled={dead || !press} onClick={press}>
      <span ref={ref} className={`lw-lamp-key lc-blk lc-key s-talk ${dead ? "t-idle" : "t-normal"}`}>
        <span className="lw-fit">{item.label}</span>
      </span>
      <span className={`lw-lamp-lamp ${lamp} ${item.on ? "on" : "off"}`}>{!item.on && <i />}</span>
    </button>
  );
}

/** Lamp keys in a frame's body: two rows of the frame, the keys in the
 *  first and the lamps in the second. `row` is a span over both
 *  (rows.span(a, a + 1)). */
export function LampKeys({ row, data, onPress }: { row: number | string; data: LampKeysData; onPress?: (id: string, on: boolean) => void }) {
  const [ref, room] = useRoom<HTMLDivElement>();
  // As many keys as stand at three quarters of a square or more; the last place counts the rest
  const least = 3.9 * room.vh;
  const words = Number(!!data.title) + Number(!!data.note);
  const places = room.w > 0 ? Math.max(1, Math.min(MOST, Math.floor((room.w - words * 9 * room.vh) / least))) : MOST;
  const over = data.keys.length > places;
  const shown = over ? data.keys.slice(0, Math.max(0, places - 1)) : data.keys;
  const left = data.keys.length - shown.length;
  return (
    <div ref={ref} className="lc-b lw-lamp" style={{ gridRow: row, "--n": shown.length + (over ? 1 : 0) } as CSSProperties}>
      <span className={`lw-lamp-rail ${data.title ? "said" : ""}`}><BarWords text={data.title} /></span>
      {shown.map((item) => (
        <One key={item.id} item={item} press={onPress && (() => onPress(item.id, !item.on))} />
      ))}
      {over && <span className="lw-lamp-more">+{left}</span>}
      {data.keys.length === 0 && <span className="lw-lamp-more none">{data.empty ?? "None"}</span>}
      <span className={`lw-lamp-rail end ${data.note ? "said" : ""}`}><BarWords text={data.note} /></span>
    </div>
  );
}
