/**
 * A ring to touch round a mark on a map whose picture is on the screen
 * (link.ts). It is a touch control as any other: a block in the colour of
 * a touch, lit when pressed, as wide as a finger; its middle is cut out so
 * that the mark and the mark's own colour show.
 */

import { useContext } from "react";
import { cls, stateClass } from "../chrome";
import { light, Touched, useLinks } from "./link";

/** How wide the ring is, in units: 0.4 inches on a 15 inch touchscreen. */
export const RING = 5.2;
/** How far a name keeps from the middle of a mark that has a ring, in units. */
export const RING_CLEAR = RING / 2 + 0.5;

export interface RingMark {
  id: string;
  name?: string;
  /** The `id` of the picture panel that shows it. */
  picture?: string;
  /** The mark's middle, in the field's pixels. */
  x: number;
  y: number;
}

/** Which marks have a ring: on a screen that is touched, those whose picture is on it. */
export function useKeyed(): (mark: { picture?: string }) => boolean {
  const touched = useContext(Touched);
  const { shown } = useLinks();
  return (mark) => touched && !!mark.picture && shown.has(mark.picture);
}

/** The rings of the marks that have one, as children of the map's field.
 *  Of two marks closer together than a ring is wide only the first has
 *  one: two rings on each other are not two things to touch. */
export function TouchRings({ marks }: { marks: RingMark[] }) {
  const keyed = useKeyed();
  const { lit } = useLinks();
  const wide = (RING * (typeof window === "undefined" ? 1080 : window.innerHeight)) / 100;
  const rings: RingMark[] = [];
  for (const mark of marks) if (keyed(mark) && !rings.some((r) => Math.hypot(r.x - mark.x, r.y - mark.y) < wide)) rings.push(mark);
  return (
    <>
      {rings.map(({ id, name, picture, x, y }) => (
        <button
          key={id}
          type="button"
          className={cls("lc-blk lc-key s-talk lw-touch-ring", stateClass(lit.has(picture!) ? "active" : "normal"), lit.has(picture!) && "lit")}
          style={{ left: x, top: y, width: `${RING}vh`, height: `${RING}vh` }}
          aria-label={`Show the picture of ${name ?? "this place"}`}
          onClick={() => light(picture!)}
        />
      ))}
    </>
  );
}
