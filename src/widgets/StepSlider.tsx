/**
 * Step slider: a bar a finger sets in steps. Tick marks stand at each
 * step, the bar is filled from its start up to a round knob, a label block
 * names it and a value block says where it stands.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/step-slider.md. Data: guide/widgets/step-slider.schema.json.
 */

import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import "./StepSlider.css";

export interface StepSliderData {
  /** How many places the knob can stand at, 2 to 13. */
  steps: number;
  /** The place it stands at, counted from 0. */
  at: number;
  /** What it sets, in a word or two. */
  label?: string;
  /** Where it stands, as it is to be read: "70 %", "Low". */
  value?: string;
  /** It cannot be set now. */
  disabled?: boolean;
  state?: State;
}

/** A step slider on one row of a frame's body. With `onChange` it is a
 *  control: a touch or a drag anywhere along it sets the nearest step, and
 *  the arrow keys move it a step. Without, it only shows. */
export function StepSlider({ row, data, onChange }: { row: number | string; data: StepSliderData; onChange?: (at: number) => void }) {
  const steps = Math.max(2, Math.min(13, Math.round(data.steps) || 2));
  const at = Math.max(0, Math.min(steps - 1, Math.round(data.at) || 0));
  const live = !!onChange && !data.disabled;
  const state = data.disabled ? "t-idle" : stateClass(data.state ?? "normal");
  // The knob is a block in use. On a slider that is in a state it is in
  // that state, as the fill it stands in is: the two are one piece, and a
  // theme that hands a block's colour down to what is in it draws them so
  const inState = !!data.state && !["normal", "active", "idle"].includes(data.state);
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLElement>(null);
  const label = useWords<HTMLSpanElement>(data.label ?? "");
  const value = useWords<HTMLSpanElement>(data.value ?? "");
  const share = at / (steps - 1);

  /** The step nearest a touch: the knob's middle runs from half a knob in
   *  at one end to half a knob in at the other. */
  const nearest = (x: number) => {
    const box = track.current?.getBoundingClientRect();
    const k = knob.current?.offsetWidth ?? 0;
    if (!box || box.width <= k) return at;
    return Math.max(0, Math.min(steps - 1, Math.round(((x - box.left - k / 2) / (box.width - k)) * (steps - 1))));
  };
  const touch = (e: PointerEvent<HTMLDivElement>) => {
    if (!live || (e.type === "pointermove" && !e.currentTarget.hasPointerCapture(e.pointerId))) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    const to = nearest(e.clientX);
    if (to !== at) onChange(to);
  };
  const key = (e: KeyboardEvent) => {
    if (!live) return;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowUp"
        ? at + 1
        : e.key === "ArrowLeft" || e.key === "ArrowDown"
          ? at - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? steps - 1
              : at;
    if (to === at || to < 0 || to > steps - 1) return;
    e.preventDefault();
    onChange(to);
  };
  const place = (i: number) => `calc(var(--k) / 2 + (100% - var(--k)) * ${(i / (steps - 1)).toFixed(4)})`;
  const sets = { role: "slider", "aria-label": data.label, "aria-valuemin": 0, "aria-valuemax": steps - 1, "aria-valuenow": at, "aria-valuetext": data.value } as const;
  return (
    <div className={`lc-b lw-slider ${live ? "live" : ""}`} style={{ gridRow: row }}>
      {data.label && (
        <span ref={label} className={`lc-blk label shade-0 lw-slider-label ${data.disabled ? "t-idle" : "t-normal"}`}>
          <span className="lw-fit">{data.label}</span>
        </span>
      )}
      <div ref={track} className="lw-slider-track" onPointerDown={touch} onPointerMove={touch}>
        {Array.from({ length: steps }, (_, i) => (
          <i key={i} className="lw-slider-tick" style={{ left: place(i) }} />
        ))}
        <span className="lc-blk value shade-2 t-idle lw-slider-rail">
          <span className={`lc-blk value shade-2 ${state} lw-slider-fill`} style={{ width: `calc(var(--k) + (100% - var(--k)) * ${share.toFixed(4)})` } as CSSProperties}>
            {live ? (
              <button ref={knob as React.RefObject<HTMLButtonElement | null>} type="button" className="lc-blk lc-key s-talk t-active lw-slider-knob" onKeyDown={key} {...sets} />
            ) : (
              <span ref={knob} className={`lc-blk value shade-2 ${data.disabled ? "t-idle" : inState ? state : "t-active"} lw-slider-knob`} {...sets} aria-disabled={data.disabled || undefined} />
            )}
          </span>
        </span>
      </div>
      {data.value && (
        <span ref={value} className={`lc-blk value shade-2 lw-slider-value ${state}`}>
          <span className="lw-fit">{data.value}</span>
        </span>
      )}
    </div>
  );
}
