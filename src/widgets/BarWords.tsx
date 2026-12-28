/**
 * A caption in a frame's bar, never cut: on one line, smaller where the bar
 * is too short for it, then on two (fit.ts). For a widget that draws its own
 * bars; a screen's own frames use Caption (chrome.tsx), which is shown whole
 * or not at all.
 */

import { useWords } from "./fit";
import "./BarWords.css";

export function BarWords({ text }: { text?: string }) {
  const ref = useWords<HTMLSpanElement>(text ?? "", { min: 0.5, high: "parent" });
  if (!text) return null;
  return (
    <span ref={ref} className="lc-cap lw-bar-words">
      <span className="lw-fit">{text}</span>
    </span>
  );
}
