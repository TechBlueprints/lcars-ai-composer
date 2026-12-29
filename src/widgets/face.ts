/**
 * How wide words will be drawn, read from the typeface before they are
 * drawn: for a widget that works out its own places and has to know what
 * room a name needs.
 */

import { useLayoutEffect, useState, type RefObject } from "react";
import { useRemeasure } from "./remeasure";

let canvas: HTMLCanvasElement | null = null;

/** How wide a text is set in capitals, in its own font size, with its
 *  letters `gap` further apart: read from the typeface of the element. */
export function useFace(ref: RefObject<HTMLElement | null>) {
  const [font, setFont] = useState("");
  const [, setAsked] = useState(0);
  const read = () => {
    if (!ref.current) return;
    const style = getComputedStyle(ref.current);
    setFont(`${style.fontWeight} 100px ${style.fontFamily}`);
    setAsked((n) => n + 1);
  };
  useLayoutEffect(read, [ref]);
  useRemeasure(read);
  // Where there is no page to measure on, a letter is taken as half its height wide
  const pen = typeof document === "undefined" ? null : (canvas ??= document.createElement("canvas")).getContext("2d");
  return (text: string, gap: number) => {
    if (!pen || !font) return text.length * 0.5;
    pen.font = font;
    return pen.measureText(text.toLocaleUpperCase()).width / 100 + text.length * gap;
  };
}

/** The widest line of a text set on at most `lines` lines, where the lines
 *  are broken so that it is as narrow as it can be. `wide` is a run of
 *  words' width; a word is never broken. */
export function linesWide(text: string, lines: number, wide: (run: string) => number): number {
  const words = text.trim().split(/\s+/);
  const run = (from: number, to: number) => wide(words.slice(from, to + 1).join(" "));
  // The first words on one line; then on one more line, time after time
  let best = words.map((_, i) => run(0, i));
  for (let k = 2; k <= Math.min(lines, words.length); k++) best = words.map((_, i) => Math.min(best[i], ...words.slice(0, i).map((_, j) => Math.max(best[j], run(j + 1, i)))));
  return best[words.length - 1];
}
