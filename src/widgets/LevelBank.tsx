/**
 * Level bank: a bank of thin upright sliders side by side in one frame,
 * one for each of many readings of one kind. Each slider is a stem with
 * a foot, a cap that stands at the reading's level, and a small lamp in
 * the cap that takes the reading's state. One slider can be the chosen
 * one. It knows no particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/level-bank.md. Data: guide/widgets/level-bank.schema.json.
 */

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import "./LevelBank.css";

export interface LevelBankLevel {
  /** The reading, between min and max. null: no reading. */
  value: number | null;
  /** One to three characters under the slider. */
  label?: string;
  /** The reading's state: the lamp takes its colour. Default "normal". */
  state?: State;
}
export interface LevelBankData {
  levels: LevelBankLevel[];
  /** The reading at the foot of a slider. Default 0. */
  min?: number;
  /** The reading at the top. Default 100. */
  max?: number;
  /** Which slider is the chosen one, counted from 0. */
  chosen?: number;
  /** What the readings are about, where that is not what their frame is about. */
  about?: Subject;
}

/** The least size of a label's letters, in hundredths of the screen's height. */
const LEAST = 1.25;

/** The bank, as a grid item of a frame's body. `row` is a span of rows,
 *  three or more: every size follows the height it is given, and the
 *  frame is as long as its sliders need, up to the room it has. */
export function LevelBank({ row, data }: { row: number | string; data: LevelBankData }) {
  const ref = useRef<HTMLDivElement>(null);
  const [roomy, setRoomy] = useState(true);
  const levels = data.levels.slice(0, 32);
  const min = data.min ?? 0;
  const max = data.max ?? 100;
  const span = max > min ? max - min : 1;
  const labelled = levels.some((l) => l.label);
  const longest = Math.max(1, ...levels.map((l) => (l.label ?? "").slice(0, 3).length));

  // Labels need sliders far enough apart, and a bar high enough, for letters that can be read
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      // The stylesheet's own sums for a bank with labels: its well's height, and from that the rest
      const well = Math.min(el.clientHeight / 1.33, el.clientWidth * 1.1);
      const pitch = Math.min(well * 0.152, (el.clientWidth - well * 0.4) / Math.max(1, levels.length));
      const letters = (LEAST * window.innerHeight) / 100;
      setRoomy(pitch >= longest * 0.52 * letters + 1 && well * 0.2 >= letters * 1.08);
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [levels.length, longest]);

  const labels = labelled && roomy;
  return (
    <div ref={ref} className={`lc-b lw-bank ${data.about ? `s-${data.about}` : ""}`} style={{ gridRow: row }}>
      <div className={`lc-blk value shade-0 t-normal lw-bank-frame ${labels ? "labelled" : ""}`} style={{ "--n": Math.max(1, levels.length) } as CSSProperties}>
        <div className="lw-bank-well">
          {levels.map((l, i) => {
            const share = l.value === null ? 0 : Math.min(1, Math.max(0, (l.value - min) / span));
            return (
              <span
                key={i}
                title={l.label}
                className={`lw-bank-level ${stateClass(l.value === null ? "idle" : (l.state ?? "normal"))} ${l.value === null ? "none" : ""} ${data.chosen === i ? "chosen" : ""}`}
                style={{ "--v": share } as CSSProperties}
              >
                <i className="lw-bank-stem" />
                <i className="lw-bank-foot" />
                <i className="lw-bank-cap">
                  <b className="lw-bank-lamp" />
                </i>
              </span>
            );
          })}
        </div>
        {labels && (
          <div className="lw-bank-labels">
            {levels.map((l, i) => (
              <span key={i} className={data.chosen === i ? "chosen" : ""}>
                {(l.label ?? "").slice(0, 3)}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
