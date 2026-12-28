/**
 * What a theme does to a block, for a widget that draws many pieces that
 * cannot be blocks (slices of a ring, say): the fill, the colour of the
 * words on it, and whether the theme draws it hollow. One unseen block is
 * kept for each piece, in order, so a theme that steps its tints from one
 * block to the next steps them here too. For one or two colours read into
 * a stylesheet, use blockColour.tsx.
 */

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useRepaint } from "./repaint";

export interface Paint {
  fill: string;
  ink: string;
  /** The ground inside an outline: the outline is drawn in the ink. */
  hollow: boolean;
}

/** `classes` is one block's classes for each piece, `lc-blk` included.
 *  Returns a ref for the element that holds the unseen blocks, the blocks
 *  themselves, and each piece's paint. */
export function useBlockPaint<T extends HTMLElement>(classes: string[]): [RefObject<T | null>, ReactNode, Paint[]] {
  const ref = useRef<T>(null);
  const [paints, setPaints] = useState<Paint[]>([]);
  // After every drawing, with no list, on purpose: a theme changes the paint with
  // nothing here changing. It ends by itself: the paints are set only when
  // one of them differs
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const next = [...el.querySelectorAll<HTMLElement>("[data-lw-paint]")].map((probe) => {
      const style = getComputedStyle(probe);
      const fill = style.backgroundColor;
      const ground = style.getPropertyValue("--ground").trim();
      probe.style.setProperty("outline-color", ground);
      const hollow = fill === "rgba(0, 0, 0, 0)" || fill === getComputedStyle(probe).outlineColor;
      return { fill, ink: style.color, hollow };
    });
    if (next.length !== paints.length || next.some((p, i) => p.fill !== paints[i].fill || p.ink !== paints[i].ink || p.hollow !== paints[i].hollow)) setPaints(next);
  });
  useRepaint(ref, "[data-lw-paint]");
  const probes = (
    <span style={{ display: "none" }} aria-hidden="true">
      {classes.map((c, i) => (
        <i key={i} data-lw-paint={i} className={c} />
      ))}
    </span>
  );
  return [ref, probes, paints];
}
