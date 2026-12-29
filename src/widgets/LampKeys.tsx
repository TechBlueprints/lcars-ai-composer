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
import { linesWide, useFace } from "./face";
import { READ, useWords } from "./fit";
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
  const face = useFace(ref);
  // A key is no narrower than its name needs at the least size that can be
  // read, the same for every key: five wide letters need more than a key
  // as wide as a low row is high. In vh, with what a key keeps free beside its word
  const key = Math.max(2.9, ...data.keys.map((k) => face(k.label, 0.04) * READ + 1));
  // A word in the bar has the width it needs at that size, on two lines where the row holds two
  const said = (text?: string) => (text ? Math.max(8, linesWide(text, 2, (run) => face(run, 0.09)) * READ + 3) : 0);
  // As many keys as stand at that width or more (at three quarters of a
  // square where their names allow); the last place counts the rest
  const least = (key + 1) * room.vh;
  const ends = [said(data.title), said(data.note)];
  const places = room.w > 0 ? Math.max(1, Math.min(MOST, Math.floor((room.w - ends.reduce((sum, wide) => sum + (wide ? wide + 1 : 0), 0) * room.vh) / least))) : MOST;
  const over = data.keys.length > places;
  const shown = over ? data.keys.slice(0, Math.max(0, places - 1)) : data.keys;
  const left = data.keys.length - shown.length;
  return (
    <div ref={ref} className="lc-b lw-lamp" style={{ gridRow: row, "--n": shown.length + (over ? 1 : 0), "--key": `${key.toFixed(2)}vh` } as CSSProperties}>
      <span className={`lw-lamp-rail ${data.title ? "said" : ""}`} style={ends[0] ? { minWidth: `${ends[0].toFixed(2)}vh` } : undefined}><BarWords text={data.title} /></span>
      {shown.map((item) => (
        <One key={item.id} item={item} press={onPress && (() => onPress(item.id, !item.on))} />
      ))}
      {over && <span className="lw-lamp-more">+{left}</span>}
      {data.keys.length === 0 && <span className="lw-lamp-more none">{data.empty ?? "None"}</span>}
      <span className={`lw-lamp-rail end ${data.note ? "said" : ""}`} style={ends[1] ? { minWidth: `${ends[1].toFixed(2)}vh` } : undefined}><BarWords text={data.note} /></span>
    </div>
  );
}
