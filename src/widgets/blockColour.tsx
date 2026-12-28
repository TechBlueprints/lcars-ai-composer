/**
 * The colours a theme gives its blocks, for a widget that draws with
 * strokes or dots instead of blocks. A theme colours a block by its
 * classes, which a stroke cannot wear; so the widget keeps one unseen
 * block of each kind it needs, and this reads their colours into
 * variables on the widget: `--lw-<name>`. A widget that uses them has no
 * colour of its own, and follows every theme.
 */

import { useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { useRepaint } from "./repaint";

/** `blocks` maps a name to a block's classes, such as
 *  `{ lit: "lc-blk value shade-2 t-normal", unlit: "lc-blk value shade-2 t-idle" }`.
 *  Returns a ref for the widget's element and the unseen blocks to put
 *  directly inside it. */
export function useBlockColours<T extends HTMLElement>(blocks: Record<string, string>): [RefObject<T | null>, ReactNode] {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    for (const probe of el.querySelectorAll<HTMLElement>(":scope > [data-lw-colour]")) {
      const colour = getComputedStyle(probe).backgroundColor;
      const name = `--lw-${probe.dataset.lwColour}`;
      // No colour of its own: the stylesheet's fallback stands
      if (!colour || colour === "rgba(0, 0, 0, 0)" || colour === "transparent") el.style.removeProperty(name);
      else el.style.setProperty(name, colour);
    }
  });
  useRepaint(ref, ":scope > [data-lw-colour]");
  const probes = Object.entries(blocks).map(([name, classes]) => (
    <i key={name} data-lw-colour={name} className={classes} style={{ display: "none" }} aria-hidden="true" />
  ));
  return [ref, probes];
}
