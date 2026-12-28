/**
 * Round pad: four direction keys round a centre key on a disc, inside a
 * broken ring. For moving something a step at a time: a map, a camera, a
 * selection.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/round-pad.md. Data: guide/widgets/round-pad.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useBlockColours } from "./blockColour";
import { useWords } from "./fit";
import "./RoundPad.css";

export type PadKey = "up" | "right" | "down" | "left" | "centre";

export interface RoundPadData {
  /** What the pad moves, in a few words. */
  label?: string;
  /** A word on the centre key: up to three characters. */
  centre?: string;
  /** Keys that do nothing now: at an edge, at the last step. */
  off?: PadKey[];
  /** Where it stands among its steps: dot `at` of `of` is lit. */
  position?: { at: number; of: number };
  state?: State;
}

const DIRECTIONS = ["up", "right", "down", "left"] as const;

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`;
};

/** A round pad in a frame's body, `rows` rows high from grid row `row`
 *  (a span such as rows.span(0, 3) for four; three at the least). */
export function RoundPad({
  row,
  rows = 4,
  data,
  onPress,
}: {
  row: number | string;
  rows?: number;
  data: RoundPadData;
  onPress?: (key: PadKey) => void;
}) {
  const off = new Set(data.off ?? []);
  // As many lines as the words need, in the height the steps leave them
  const words = useWords<HTMLSpanElement>(`${data.label ?? ""} ${rows} ${data.position?.of ?? 0}`, {
    min: 1,
    high: (el) => {
      const steps = el.nextElementSibling as HTMLElement | null;
      return el.parentElement!.clientHeight - (steps ? steps.offsetHeight * 1.15 : 0);
    },
  });
  const centre = useWords<HTMLSpanElement>(`${data.centre ?? ""} ${rows}`, { lines: false });
  const state = stateClass(data.state ?? "normal");
  const high = Math.max(1, Math.round(rows));
  const of = data.position ? Math.max(2, Math.min(12, Math.round(data.position.of))) : 0;
  const at = data.position ? Math.max(1, Math.min(of, Math.round(data.position.at))) : 0;
  // The key that is drawn is smaller than the button that takes the touch
  const face = (k: PadKey) => `lc-blk lc-key s-talk ${off.has(k) ? "t-idle" : state}`;
  // The step it stands at is a block in use, the others blocks that are off
  const [pad, blocks] = useBlockColours<HTMLDivElement>({ lit: "lc-blk value shade-2 t-active", unlit: "lc-blk value shade-2 t-idle" });
  return (
    <div ref={pad} className={`lc-b lw-pad ${state}`} style={{ gridRow: row, "--h": `calc(${high} * var(--m) + ${high - 1} * var(--g))` } as CSSProperties}>
      {blocks}
      <div className="lw-pad-disc">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <circle className="lw-pad-ground" cx={50} cy={50} r={37} />
          {/* The ring is broken where each key points */}
          {[0, 90, 180, 270].map((a) => (
            <path key={a} className="lw-pad-arc" d={`M${point(a + 14, 45)} A45 45 0 0 1 ${point(a + 76, 45)}`} />
          ))}
        </svg>
        {DIRECTIONS.map((k) => (
          <button key={k} type="button" className={`lw-pad-hit ${k}`} aria-label={k} disabled={off.has(k)} onClick={() => onPress?.(k)}>
            <span className={`${face(k)} lw-pad-key`}>
              <i />
            </span>
          </button>
        ))}
        <button type="button" className="lw-pad-hit centre" aria-label={data.centre || "centre"} disabled={off.has("centre")} onClick={() => onPress?.("centre")}>
          <span ref={centre} className={`${face("centre")} lw-pad-key`}>
            <span className="lw-fit">{data.centre}</span>
          </span>
        </button>
      </div>
      {(data.label || of > 0) && (
        <div className="lw-pad-side">
          {data.label && (
            <span ref={words} className="lw-pad-label">
              <span className="lw-fit">{data.label}</span>
            </span>
          )}
          {of > 0 && (
            <span className="lw-pad-steps">
              <span className="lw-pad-dots">
                {Array.from({ length: of }, (_, i) => (
                  <i key={i} className={i + 1 === at ? "on" : ""} />
                ))}
              </span>
              <span className="lw-pad-count">
                {at} / {of}
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
