/**
 * Runs a function again when what a measure depends on has changed
 * without a new drawing: the typeface arriving, or a new theme.
 */

import { useEffect, useRef } from "react";

export function useRemeasure(again: () => void) {
  const now = useRef(again);
  now.current = again;
  useEffect(() => {
    let live = true;
    const go = () => {
      if (live) now.current();
    };
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(go);
    // A screen names its theme, and so may a part of it (LcarsScreen.tsx)
    const theme = new MutationObserver(go);
    theme.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-lcars-theme"] });
    return () => {
      live = false;
      theme.disconnect();
    };
  }, []);
}
