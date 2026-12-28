/**
 * The room a widget has, in pixels, for one that works out its own places
 * (a dial, a tree, a fan of keys). It is measured again when the box or
 * the window changes size.
 */

import { useLayoutEffect, useRef, useState, type RefObject } from "react";

export interface Room {
  /** The box's own width and height; 0 until it is measured. */
  w: number;
  h: number;
  /** One hundredth of the screen's height. */
  vh: number;
}

export function useRoom<T extends HTMLElement>(): [RefObject<T | null>, Room] {
  const ref = useRef<T>(null);
  const [room, setRoom] = useState<Room>({ w: 0, h: 0, vh: 10.8 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () =>
      setRoom((was) => {
        const now = { w: el.clientWidth, h: el.clientHeight, vh: window.innerHeight / 100 };
        return was.w === now.w && was.h === now.h && was.vh === now.vh ? was : now;
      });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    window.addEventListener("resize", read);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", read);
    };
  }, []);
  return [ref, room];
}

/** A point on a circle: `deg` clockwise from the top. */
export function onCircle(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
}

const n = (v: number) => v.toFixed(2);

/** The outline of a slice of a ring, from `a0` to `a1` degrees clockwise
 *  from the top, between the radii `r0` and `r1`. Each side gives up half
 *  of `gap`, measured along the edge, so that neighbours stand the same
 *  distance apart at the inside as at the outside. */
export function slice(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, gap = 0): string {
  const off = (r: number) => Math.min((a1 - a0) / 2 - 0.01, ((gap / 2 / Math.max(r, 0.001)) * 180) / Math.PI);
  const large = (r: number) => (a1 - a0 - 2 * off(r) > 180 ? 1 : 0);
  const [ax, ay] = onCircle(cx, cy, r1, a0 + off(r1));
  const [bx, by] = onCircle(cx, cy, r1, a1 - off(r1));
  const [dx, dy] = onCircle(cx, cy, r0, a1 - off(r0));
  const [ex, ey] = onCircle(cx, cy, r0, a0 + off(r0));
  return `M${n(ax)} ${n(ay)} A${n(r1)} ${n(r1)} 0 ${large(r1)} 1 ${n(bx)} ${n(by)} L${n(dx)} ${n(dy)} A${n(r0)} ${n(r0)} 0 ${large(r0)} 0 ${n(ex)} ${n(ey)} Z`;
}
