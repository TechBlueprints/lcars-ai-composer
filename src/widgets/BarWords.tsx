/**
 * A caption in a frame's bar, never cut: on one line, smaller where the bar
 * is too short for it, then on two (fit.ts), and not drawn at all in a bar
 * with no room for it at any size. For a widget that draws its own
 * bars; a screen's own frames use Caption (chrome.tsx), which is shown whole
 * or not at all.
 */

import { fitWords, useMeasured } from "./fit";
import "./BarWords.css";

export function BarWords({ text }: { text?: string }) {
  const ref = useMeasured<HTMLSpanElement>(text ?? "", (el) => {
    delete el.dataset.off;
    fitWords([el], { min: 0.5, high: "parent" });
    // A bar shorter than its caption at any size, which happens only where
    // the widget is given less than its least room: then none of it is
    // drawn, since part of it would be. It keeps its place, unseen, so the
    // bar is as long as before and the next measure finds the same
    const words = el.firstElementChild;
    const bar = el.parentElement;
    if (!words || !bar) return;
    const [w, e, b] = [words, el, bar].map((one) => one.getBoundingClientRect());
    if (w.right > e.right + 0.5 || w.left < e.left - 0.5 || e.width > b.width + 0.5) el.dataset.off = "";
  });
  if (!text) return null;
  return (
    <span ref={ref} className="lc-cap lw-bar-words">
      <span className="lw-fit">{text}</span>
    </span>
  );
}
