/**
 * Redraws a widget when the colours of its unseen blocks change
 * (blockColour.tsx, blockPaint.tsx). A theme may colour a block by what
 * stands anywhere on the screen: a condition band in a crisis turns the
 * whole screen red. So this watches every class and every piece that
 * comes or goes, looks again once a frame at most, and asks for a redraw
 * only when a colour is not what it was.
 */

import { useEffect, useState, type RefObject } from "react";

export function useRepaint(ref: RefObject<HTMLElement | null>, probes: string) {
  const [, setAsked] = useState(0);
  useEffect(() => {
    const read = () =>
      [...(ref.current?.querySelectorAll<HTMLElement>(probes) ?? [])]
        .map((probe) => {
          const style = getComputedStyle(probe);
          return `${style.backgroundColor} ${style.color}`;
        })
        .join("|");
    let last = read();
    let frame = 0;
    const seen = new MutationObserver(() => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        const now = read();
        if (now === last) return;
        last = now;
        setAsked((n) => n + 1);
      });
    });
    seen.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ref, probes]);
}
