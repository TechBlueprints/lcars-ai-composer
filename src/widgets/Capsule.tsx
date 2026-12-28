/**
 * Capsule: a block with round ends. As a key it does one thing when
 * touched and can stay selected; without a press it is a tag, a reading
 * in the colour of its level. CapsuleGroup lays a list of them out in
 * columns and holds its shape for any list.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/capsule.md. Data: guide/widgets/capsule.schema.json.
 */

import { useEffect, useRef, useState } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import { kept, matter } from "./worst";
import "./Capsule.css";

/** How long a key stays lit after a press (as controls.tsx). */
const PRESS_LIT_MS = 600;

export type CapsuleEnds = "round" | "flat-right" | "flat-left";

export interface CapsuleItem {
  id: string;
  label: string;
  /** A tag's level, or a key's shown. */
  state?: State;
  /** A key that is chosen. */
  selected?: boolean;
  /** A key that cannot be pressed now, or a tag that is off. */
  disabled?: boolean;
}

export interface CapsuleGroupData {
  /** 1 to 4 columns. */
  columns?: number;
  ends?: CapsuleEnds;
  items: CapsuleItem[];
  /** What an empty list says. */
  empty?: string;
}

/** One capsule. With `onPress` it is a key (a touch is a person talking to
 *  the screen, so it is that colour); without, a tag. */
export function Capsule({
  label,
  ends = "round",
  state = "normal",
  selected,
  disabled,
  about,
  onPress,
}: {
  label: string;
  ends?: CapsuleEnds;
  state?: State;
  selected?: boolean;
  disabled?: boolean;
  /** What a tag is about, where that is not what its frame is about. */
  about?: Subject;
  onPress?: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const ref = useWords<HTMLElement>(label);
  const shown = disabled ? "idle" : selected ? "active" : state;
  const shape = `lw-capsule lc-blk ${ends} ${stateClass(shown)}`;
  if (!onPress) {
    return (
      <span ref={ref} className={`${shape} value shade-2 ${about ? `s-${about}` : ""}`}>
        <span className="lw-fit">{label}</span>
      </span>
    );
  }
  return (
    <button
      ref={ref as React.RefObject<HTMLButtonElement | null>}
      type="button"
      className={`${shape} lc-key s-talk ${pressed ? "lit" : ""}`}
      disabled={disabled}
      aria-pressed={selected ?? undefined}
      onClick={() => {
        window.clearTimeout(timer.current);
        setPressed(true);
        timer.current = window.setTimeout(() => setPressed(false), PRESS_LIT_MS);
        onPress();
      }}
    >
      <span className="lw-fit">{label}</span>
    </button>
  );
}

/** A list of capsules in columns, in a frame's body. It spans `rows` rows
 *  of the frame from grid row `row`, one line of capsules a row. A list
 *  too long for that room ends in a tag that counts the rest; an empty
 *  list is one tag that says so. With `onPress` they are keys. */
export function CapsuleGroup({
  row,
  rows,
  data,
  onPress,
}: {
  row: number | string;
  rows: number;
  data: CapsuleGroupData;
  onPress?: (id: string) => void;
}) {
  const columns = Math.max(1, Math.min(4, Math.round(data.columns ?? 2)));
  const room = Math.max(1, rows) * columns;
  const over = data.items.length > room;
  // The chosen key and one in a shown are never among those only counted, while there is a place for them
  const shown = kept(data.items, room, (item) => (item.selected ? 100 : matter(item.state)));
  return (
    <div className="lc-b lw-capsules" style={{ gridRow: row, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {shown.map((item) => (
        <Capsule
          key={item.id}
          label={item.label}
          ends={data.ends}
          state={item.state}
          selected={item.selected}
          disabled={item.disabled}
          onPress={onPress && (() => onPress(item.id))}
        />
      ))}
      {over && <Capsule label={`+${data.items.length - shown.length}`} ends={data.ends} disabled />}
      {data.items.length === 0 && <Capsule label={data.empty ?? "None"} ends={data.ends} disabled />}
    </div>
  );
}
