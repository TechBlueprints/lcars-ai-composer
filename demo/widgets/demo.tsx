/**
 * What a widget's demo file gives the gallery, and a frame to show a
 * widget in. A demo file is `<Name>.demo.tsx` in this folder and exports
 * `demos`; the gallery finds it by its name (all.ts).
 */

import type { ReactNode } from "react";
import { ArmBlock, Caption, Frame, Seg, frameRows, type FrameRows, type Subject } from "lcars-ai-composer";

export interface Demo {
  /** What this demo shows: a state, a limit, a look. */
  name: string;
  /** The widget, drawn on made-up data with a subject of our own. */
  element: ReactNode;
  /** The stage it is drawn on, in vh: width and height. Default 62 by 44. */
  size?: [number, number];
  /** The data the element was drawn from, as the widget's schema describes
   *  it (guide/widgets/<name>.schema.json). A test holds it to that schema. */
  data?: unknown;
}

/** A C frame for a demo: `rows` rows (or clusters of rows), an arm of
 *  numbered label blocks, and the demo's name in its top bar. The child
 *  is given the frame's rows and returns grid items (class lc-b, or arm
 *  cells of class lc-a), as a pane does. */
export function DemoFrame({
  title,
  rows,
  about = "link",
  arm = "left",
  armWidth = "13vh",
  shade = "a",
  labels,
  children,
}: {
  title: string;
  rows: number | number[];
  about?: Subject;
  arm?: "left" | "right";
  armWidth?: string;
  shade?: "a" | "b" | "c";
  /** The arm's label for each row; false leaves the arm to the child. */
  labels?: string[] | false;
  children: (rows: FrameRows) => ReactNode;
}) {
  const r = frameRows(typeof rows === "number" ? [rows] : rows);
  const cap = (
    <Seg grow>
      <Caption>{title}</Caption>
    </Seg>
  );
  return (
    <Frame arm={arm} shade={shade} about={about} rows={r} armWidth={armWidth} top={cap} bottom={<Seg grow />}>
      {labels !== false &&
        Array.from({ length: r.n }, (_, i) => (
          <ArmBlock key={i} row={r.at(i)} kind="label" shade={i}>
            {labels?.[i] ?? String(i + 1).padStart(2, "0")}
          </ArmBlock>
        ))}
      {children(r)}
    </Frame>
  );
}
