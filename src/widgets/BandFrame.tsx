/**
 * Two-band frame: a frame whose arm is two bands that turn each corner
 * together, the frame's colour outside and the same colour darker inside,
 * a hairline apart. The outer band is cut into blocks, one for each part
 * of what the frame holds, and the inner band breaks where they break.
 *
 * It stands where a Frame stands and gives its child the same rows. It is
 * the kit's own frame with its second band drawn (Frame, `bands`), so a
 * theme colours it as it colours any frame.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/band-frame.md. Data: guide/widgets/band-frame.schema.json.
 */

import type { ReactNode } from "react";
import { BAND_ARM, Frame, Seg, type FrameRows } from "../chrome";
import type { Subject, State } from "../colourRules";
import { ArmStack, type ArmStackBlock } from "./ArmStack";
import { BarWords } from "./BarWords";

export interface BandFrameBlock {
  id: string;
  /** The part's name or code. */
  label: string;
  /** How many rows it is high. */
  rows: number;
  state?: State;
  /** What the part is about, where that is not what the whole is about. */
  about?: Subject;
}

export interface BandFrameData {
  /** What the frame holds, in its top bar. */
  title?: string;
  /** One line in the bottom bar: when, how old, whose. */
  note?: string;
  /** The arm, from its head to its foot. */
  blocks: BandFrameBlock[];
}

/** `rows` are the rows the arm and the child share (frameRows). The child
 *  returns grid items of class lc-b, as it does in a Frame. The proportion
 *  of the two bands is not data: it is BAND_LEAST unless a person gave
 *  another (`ratio` with `ratioBy`). */
export function BandFrame({
  rows,
  about,
  arm = "left",
  shade = "a",
  armWidth = BAND_ARM,
  ratio,
  ratioBy,
  data,
  children,
}: {
  rows: FrameRows;
  about: Subject;
  arm?: "left" | "right";
  shade?: "a" | "b" | "c";
  armWidth?: string;
  ratio?: number;
  ratioBy?: string;
  data: BandFrameData;
  children?: ReactNode;
}) {
  const blocks: ArmStackBlock[] = data.blocks.map(({ id, label, rows: high, state, about: own }) => ({ id, label, rows: high, state, about: own }));
  return (
    <Frame
      arm={arm}
      shade={shade}
      about={about}
      rows={rows}
      armWidth={armWidth}
      bands={ratio ?? true}
      bandBy={ratioBy}
      top={
        <Seg grow>
          <BarWords text={data.title} />
        </Seg>
      }
      bottom={
        <Seg grow>
          <BarWords text={data.note} />
        </Seg>
      }
    >
      <ArmStack rows={rows} data={{ blocks }} />
      {children}
    </Frame>
  );
}
