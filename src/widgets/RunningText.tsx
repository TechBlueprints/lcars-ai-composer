/**
 * Running text: words that are still being written, shown as they come. A
 * block stands after the last one while more is coming. The letters begin
 * large and get smaller, in steps, as the text needs more room; at the
 * smallest that is read across a room the lines move up instead, a whole
 * line at a time, and none before there was time to read it: a model writes
 * many times faster than anyone reads.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/running-text.md. Data: guide/widgets/running-text.schema.json.
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import "./RunningText.css";

export interface RunningTextData {
  /** The words so far. A line break begins a new line. */
  text: string;
  /** Whether more is coming, it is whole, or it stopped before its end. Left out: whole. */
  state?: "growing" | "done" | "broken";
}

/** The letters' sizes, in vh, largest first: each about four fifths of the one before. */
const SIZES = [9, 7, 5.6, 4.4];
/** A line's height, in heights of its letters' size. */
const LINE = 1.3;
/** Characters a person reads in a second, capitals across a room. */
const READ_PER_SECOND = 16;

/** Running text over the frame's rows it is given (`row`, a span such as
 *  rows.span(0, 5)). Give each new text a `key` of its own: within one, the
 *  letters only ever get smaller, so that the words do not jump about. */
export function RunningText({ row, data }: { row: number | string; data: RunningTextData }) {
  const area = useRef<HTMLDivElement>(null);
  const step = useRef(0);
  const state = data.state ?? "done";
  // The last word and the block after it stay on one line
  const [, before, last] = /^([^]*?)(\S*)\s*$/.exec(data.text)!;

  const fit = useRef(() => {});
  fit.current = () => {
    const el = area.current;
    if (!el) return;
    const room = (el.parentElement as HTMLElement).clientHeight;
    const vh = window.innerHeight / 100;
    for (; ; step.current++) {
      const smallest = step.current >= SIZES.length - 1;
      const size = SIZES[Math.min(step.current, SIZES.length - 1)] * vh;
      // Whole pixels, and as many whole lines as there is room for: no line
      // is ever cut at its top or its foot
      const line = Math.round(size * LINE);
      el.style.fontSize = `${size}px`;
      el.style.lineHeight = `${line}px`;
      el.style.height = `${Math.max(1, Math.floor(room / line)) * line}px`;
      // Only a word longer than the whole line is broken, at the smallest
      el.style.overflowWrap = smallest ? "anywhere" : "normal";
      if (smallest || (el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth)) break;
    }
    moveUp.current();
  };

  // Lines that have been read make room for the ones below the foot
  const began = useRef(0);
  const held = useRef(false); // a finger has moved the text: it stays where it was put
  const moveUp = useRef(() => {});
  moveUp.current = () => {
    const el = area.current;
    const words = el?.firstChild;
    if (!el || !words || held.current || el.scrollHeight <= el.clientHeight) return;
    began.current ||= performance.now();
    const read = Math.floor(((performance.now() - began.current) / 1000) * READ_PER_SECOND);
    const at = document.createRange();
    const node = words.nodeType === Node.TEXT_NODE ? words : null;
    let top = el.scrollHeight;
    if (node && read < (node.textContent ?? "").length) {
      at.setStart(node, read);
      at.setEnd(node, read + 1);
      const box = el.getBoundingClientRect();
      const line = parseFloat(el.style.lineHeight);
      // The window's pixels are not the page's own on a screen drawn smaller
      top = el.scrollTop + ((at.getBoundingClientRect().top - box.top) * el.offsetHeight) / box.height;
      top = Math.floor(top / line + 0.01) * line;
    }
    if (top > el.scrollTop + 1) el.scrollTo({ top, behavior: "smooth" });
  };

  useLayoutEffect(() => fit.current(), [data.text, state]);
  useEffect(() => {
    began.current = performance.now();
    const timer = window.setInterval(() => moveUp.current(), 400);
    return () => window.clearInterval(timer);
  }, []);
  useLayoutEffect(() => {
    // Another room, or the typeface has arrived: from the largest again
    const again = () => {
      step.current = 0;
      fit.current();
    };
    const seen = new ResizeObserver(again);
    if (area.current?.parentElement) seen.observe(area.current.parentElement);
    document.fonts?.addEventListener("loadingdone", again);
    return () => {
      seen.disconnect();
      document.fonts?.removeEventListener("loadingdone", again);
    };
  }, []);

  return (
    <div className="lc-b lw-runtext" style={{ gridRow: row }}>
      <div ref={area} className="lw-runtext-area" role="log" aria-busy={state === "growing"}
        onTouchMove={() => (held.current = true)} onWheel={() => (held.current = true)}>
        {before}
        <span className="lw-runtext-last">
          {last}
          {state === "growing" && <i className="lw-runtext-more" />}
        </span>
        {state === "broken" && <span className="lw-runtext-broken t-warning">Message incomplete</span>}
      </div>
    </div>
  );
}
