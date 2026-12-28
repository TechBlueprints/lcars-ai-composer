/**
 * Arm stack: a frame's arm cut into blocks of unequal height. Each block
 * spans as many rows as the section it names, and a block can set a large
 * figure beside itself, in the body, on its first row.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/arm-stack.md. Data: guide/widgets/arm-stack.schema.json.
 */

import { Fragment } from "react";
import { ArmBlock, stateClass, type FrameRows } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import "./ArmStack.css";

export interface ArmStackBlock {
  id: string;
  /** The section's name or code. */
  label: string;
  /** How many rows it stands beside, 1 to 12. */
  rows: number;
  /** The section's state. */
  state?: State;
  /** What the section is about, where that is not what its frame is about. */
  about?: Subject;
  /** A figure set large beside the block, on its first row: two to four
   *  characters. */
  figure?: string;
  /** A word or two in the block that closes the figure. */
  figureNote?: string;
}

export interface ArmStackData {
  blocks: ArmStackBlock[];
}

/** The rows each block gets when `have` rows are free: its own number
 *  where there is room, never less than one, and the last block takes
 *  whatever is left so that the arm has no hole. Blocks that have no row
 *  at all are counted in `left`. */
export function fitArmStack(blocks: ArmStackBlock[], have: number): { spans: number[]; left: number } {
  const shown = blocks.slice(0, Math.max(0, have));
  const spans: number[] = [];
  let free = have;
  shown.forEach((block, i) => {
    const after = shown.length - i - 1;
    const want = Math.max(1, Math.min(12, Math.round(block.rows) || 1));
    const span = after === 0 ? free : Math.max(1, Math.min(want, free - after));
    spans.push(span);
    free -= span;
  });
  return { spans, left: blocks.length - shown.length };
}

function Figure({ block, row }: { block: ArmStackBlock; row: number }) {
  const ref = useWords<HTMLSpanElement>(`${block.figureNote ?? ""} ${block.figure}`);
  return (
    <div className="lc-b lw-armfig" style={{ gridRow: row }}>
      <span className="lw-armfig-n">{block.figure}</span>
      <span ref={ref} className={`lc-blk label shade-0 lw-armfig-note ${stateClass(block.state ?? "normal")} ${block.about ? `s-${block.about}` : ""}`}>
        <span className="lw-fit">{block.figureNote}</span>
      </span>
    </div>
  );
}

/** A block's name, never cut. One too wide for its arm is drawn smaller,
 *  then stands on two or more lines: soon in a tall block, which has the
 *  height for them, and from 0.55 of its size in a block of one row. */
export function ArmLabel({ text, tall = false }: { text: string; tall?: boolean }) {
  const ref = useWords<HTMLSpanElement>(text, { min: tall ? 0.75 : 0.55, high: "parent" });
  return (
    <span ref={ref} className="lw-arm-label">
      <span className="lw-fit">{text}</span>
    </span>
  );
}

/** The arm of a frame, as blocks. It fills rows `from` to `to` of the
 *  frame (default all of them); the caller places the body's own cells on
 *  the same rows. Returns grid items of the frame. */
export function ArmStack({ rows, from = 0, to, data }: { rows: FrameRows; from?: number; to?: number; data: ArmStackData }) {
  const last = Math.min(to ?? rows.n - 1, rows.n - 1);
  const have = last - from + 1;
  const { spans, left } = fitArmStack(data.blocks, have);
  let at = from;
  return (
    <>
      {spans.map((span, i) => {
        const block = data.blocks[i];
        const first = at;
        at += span;
        const more = left > 0 && i === spans.length - 1;
        return (
          <Fragment key={block.id}>
            <ArmBlock row={rows.span(first, first + span - 1)} kind="label" state={block.state} shade={i} tall={span > 1} about={block.about}>
              <ArmLabel text={more ? `+${left + 1}` : block.label} tall={span > 1} />
            </ArmBlock>
            {block.figure && !more && <Figure block={block} row={rows.at(first)} />}
          </Fragment>
        );
      })}
    </>
  );
}
