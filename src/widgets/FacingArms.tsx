/**
 * Facing arms: a frame in two halves that face each other. Each half is an
 * arm with a short bar at its head and a longer one at its foot, and each
 * bar ends in a half-round cap well before it reaches the other. What is
 * being shown stands between them, in the open: a plan, a map, a picture.
 *
 * It stands where a Frame stands and gives its child the same rows. It is
 * two of the kit's frames laid over each other, so a theme colours it as
 * it colours any frame.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/facing-arms.md. Data: guide/widgets/facing-arms.schema.json.
 */

import type { ReactNode } from "react";
import { Frame, type FrameRows } from "../chrome";
import type { Subject, State } from "../colourRules";
import { ArmStack, type ArmStackBlock } from "./ArmStack";
import { BarWords } from "./BarWords";
import "./FacingArms.css";

export interface FacingArmsBlock {
  id: string;
  /** The part's name or code. */
  label: string;
  /** How many rows it is high. */
  rows: number;
  state?: State;
  /** What the part is about, where that is not what the whole is about. */
  about?: Subject;
}

export interface FacingArmsData {
  /** What is shown between the arms. */
  title?: string;
  /** One line at the foot: when, how old, whose. */
  note?: string;
  left: FacingArmsBlock[];
  /** Left out, the right arm is cut as the left one, without its words. */
  right?: FacingArmsBlock[];
}

const blocks = (list: FacingArmsBlock[]): ArmStackBlock[] =>
  list.map(({ id, label, rows, state, about }) => ({ id, label, rows, state, about }));

/** `rows` are the rows both arms and the child share (frameRows). The
 *  child returns grid items of class lc-b, as it does in a Frame. */
export function FacingArms({
  rows,
  about,
  shade = "a",
  armWidth = "12vh",
  data,
  right: own,
  children,
}: {
  rows: FrameRows;
  about: Subject;
  shade?: "a" | "b" | "c";
  armWidth?: string;
  data: FacingArmsData;
  /** What stands in the right arm in place of the data's blocks: keys, as
   *  grid items of class lc-a on the same rows. */
  right?: ReactNode;
  children?: ReactNode;
}) {
  const cap = <span className="lc-seg lw-facing-cap" />;
  const right = data.right ?? data.left.map((b) => ({ ...b, label: "" }));
  return (
    <div className="lw-facing">
      <Frame
        arm="left"
        shade={shade}
        about={about}
        rows={rows}
        armWidth={armWidth}
        top={
          <>
            <span className="lc-seg lw-facing-bar">
              <BarWords text={data.title} />
            </span>
            {cap}
          </>
        }
        bottom={
          <>
            <span className="lc-seg lw-facing-first" />
            <span className="lc-seg lw-facing-bar">
              <BarWords text={data.note} />
            </span>
            {cap}
          </>
        }
      >
        <ArmStack rows={rows} data={{ blocks: blocks(data.left) }} />
        {children}
      </Frame>
      <Frame
        arm="right"
        shade={shade}
        about={about}
        rows={rows}
        armWidth={armWidth}
        top={
          <>
            {cap}
            <span className="lc-seg lw-facing-bar" />
          </>
        }
        bottom={
          <>
            {cap}
            <span className="lc-seg lw-facing-bar" />
            <span className="lc-seg lw-facing-first" />
          </>
        }
      >
        {own ?? <ArmStack rows={rows} data={{ blocks: blocks(right) }} />}
      </Frame>
    </div>
  );
}
