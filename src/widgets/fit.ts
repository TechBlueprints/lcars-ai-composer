/**
 * Text that is drawn smaller until it fits its box, for a widget whose
 * words come from data: a label a model wrote may be longer than the
 * widget was drawn for. The same rule as FitLine (chrome.tsx): never cut
 * short, never smaller than `min` of its size.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import "./fit.css";

/** A ref for the element and the style that scales its text. The element's
 *  font-size must be multiplied by var(--fit, 1) in its stylesheet. Where
 *  the element sets its words to the right or the centre, put them in a
 *  child span of class lw-fit.
 *
 *  `lines`: the words stand on as many lines as they need, and are drawn
 *  smaller only when those lines are higher than the box, or one word is
 *  wider than it. The box must have a height of its own (a flex child
 *  that may shrink), hide what runs out of it, and hold its words in a
 *  child of class lw-fit that is a block. */
export function useFit<T extends HTMLElement>(text: string, min = 0.6, lines = false): [RefObject<T | null>, CSSProperties | undefined] {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(1);
  // Counts the times it was asked to measure again: a scale that is
  // already 1 would not draw again by being set to 1
  const [, setAsked] = useState(0);
  // How many times this text has been drawn smaller
  const tries = useRef(0);
  // A new text starts from the usual size
  useLayoutEffect(() => {
    tries.current = 0;
    setScale(1);
  }, [text]);
  // After every drawing, with no list, on purpose: the room is the box's, and whoever
  // draws the box can change it with nothing here changing. It ends by
  // itself: nothing is set once the words fit, or at the least size
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || scale <= min) return;
    if (lines) {
      // The lines are measured on a child of class lw-fit that is a block:
      // the box's own scroll height counts the typeface's room over and
      // under each line, which is more than the line is high
      const inner = el.querySelector<HTMLElement>(":scope > .lw-fit");
      if (!inner) return;
      const type = getComputedStyle(el);
      const room = el.clientHeight - parseFloat(type.paddingTop) - parseFloat(type.paddingBottom);
      const [need, wide] = [inner.offsetHeight, inner.scrollWidth];
      if (need <= room + 1 && wide <= el.clientWidth + 1) return;
      tries.current += 1;
      // Smaller letters make fewer lines as well as lower ones
      const by = Math.min(Math.sqrt(Math.max(1, room) / need), el.clientWidth / Math.max(wide, el.clientWidth));
      setScale(Math.max(min, Math.min(scale - 0.02, scale * by)));
      return;
    }
    // The words are in a child of class lw-fit where the box sets them to
    // one side: what runs out of a box on its start side cannot be
    // scrolled to, so the box's own scroll width would not show it
    const words = el.querySelector<HTMLElement>(":scope > .lw-fit");
    const style = getComputedStyle(el);
    const room = el.clientWidth - (words ? parseFloat(style.paddingLeft) + parseFloat(style.paddingRight) : 0);
    const need = words ? words.offsetWidth : el.scrollWidth;
    // A box that is only as wide as its words gives way as they do, and on
    // a screen drawn smaller the two widths round apart by a pixel: that
    // pixel is not a word too long, and after a few small steps the steps
    // grow, or it would take more of them than a drawing is allowed
    // (one of the display's: two of the element's own on a screen drawn at
    // half its size)
    const shown = el.getBoundingClientRect().width;
    const pixel = shown > 0 ? Math.max(1, Math.ceil(el.offsetWidth / shown - 0.05)) : 1;
    if (need <= room + (words ? pixel : 0)) return;
    tries.current += 1;
    const step = tries.current > 8 ? 0.05 : 0.01;
    setScale(Math.max(min, Math.min(scale - step, (scale * (room - 1)) / need)));
  });
  // Measured before the typeface arrived, or before a theme or a new size
  // changed the room: measure again from the usual size
  useEffect(() => {
    let live = true;
    const again = () => {
      if (!live) return;
      tries.current = 0;
      setScale(1);
      setAsked((n) => n + 1);
    };
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(again);
    const theme = new MutationObserver(again);
    const themed = ref.current?.closest("[data-lcars-theme]");
    if (themed) theme.observe(themed, { attributes: true, attributeFilter: ["data-lcars-theme"] });
    // The room is the parent's: the element's own width can follow its
    // words, and watching that would undo every fit
    const box = ref.current?.parentElement;
    let width = box?.clientWidth ?? 0;
    const size = new ResizeObserver(() => {
      if (!box || box.clientWidth === width) return;
      width = box.clientWidth;
      again();
    });
    if (box) size.observe(box);
    return () => {
      live = false;
      theme.disconnect();
      size.disconnect();
    };
  }, []);
  return [ref, scale < 1 ? ({ "--fit": scale.toFixed(3) } as CSSProperties) : undefined];
}

// ---- never cut: one line, then lines, then smaller still ----

/** The least a hard-pressed text is drawn: it stays whole, and is too small
 *  to read; whoever gave it the room is told so (the "small" of src/composer/check.ts). */
const LAST = 0.1;
/** The least size words can be read at, in hundredths of the screen's
 *  height (LEAST_TEXT in src/composer/dense.ts), and a little over: a size
 *  is found to a hundredth of the full one. */
export const READ = 1.2 * 1.04;

/** How words are fitted (fitWords). */
export interface Fitting {
  /** One line is drawn no smaller than this share of its size while there is
   *  another way. 1: lines first. Whatever the share, one line is drawn no
   *  smaller than can be read (READ) while lines would let it be larger. */
  min?: number;
  /** The height the words may fill, in the element's pixels, its own padding
   *  counted in. Default the element's own; "parent" is what is inside its
   *  parent. */
  high?: "parent" | ((el: HTMLElement) => number);
  /** False: a code or a figure, which has no second line. */
  lines?: boolean;
  /** The words stand on lines of their own already (a name over its figure),
   *  so they are held to the height as well before any more are made. */
  stacked?: boolean;
}

const px = (v: string) => parseFloat(v) || 0;
const inside = (el: HTMLElement) => {
  const s = getComputedStyle(el);
  return { w: el.clientWidth - px(s.paddingLeft) - px(s.paddingRight), h: el.clientHeight - px(s.paddingTop) - px(s.paddingBottom) };
};

/** Draws boxes at a share of their size, on one line or on several, and
 *  forgets what an earlier fit left on them. */
export function drawWords(boxes: Iterable<HTMLElement>, share = 1, wrap = false) {
  for (const el of boxes) {
    if (share < 1) el.style.setProperty("--fit", share.toFixed(3));
    else el.style.removeProperty("--fit");
    el.toggleAttribute("data-lines", wrap);
    const words = el.querySelector<HTMLElement>(":scope > .lw-fit");
    for (const p of ["width", "max-width", "text-align", "align-self"]) words?.style.removeProperty(p);
  }
}

/** How far a block's round ends reach into its words, past the padding: the
 *  first and the last of a few lines stand where the end is already curving. */
function curved(el: HTMLElement, words: HTMLElement): number {
  const block = el.matches(".lc-blk") ? el : el.parentElement;
  if (!block?.matches(".lc-blk")) return 0;
  const s = getComputedStyle(block);
  const [b, w] = [block.getBoundingClientRect(), words.getBoundingClientRect()];
  const k = b.height / Math.max(1, block.offsetHeight) || 1;
  // A capital starts a sixth of its size under the top of its line
  const y = Math.max(0, Math.min(w.top - b.top, b.bottom - w.bottom) / k + px(getComputedStyle(words).fontSize) * 0.16);
  const past = (radii: string[], pad: string) => {
    const r = Math.min(Math.max(...radii.map(px)), block.offsetHeight / 2);
    const d = Math.max(0, r - y);
    return Math.max(0, r - Math.sqrt(r * r - d * d) - px(pad));
  };
  return past([s.borderTopLeftRadius, s.borderBottomLeftRadius], s.paddingLeft) + past([s.borderTopRightRadius, s.borderBottomRightRadius], s.paddingRight);
}

/** Whether a line of words is wider than its room. Measured as laid out and
 *  as drawn, in parts of a pixel: `offsetWidth` and `clientWidth` are whole
 *  numbers, each rounded its own way, and a line that is half a pixel too long
 *  ends in "…" all the same where its box says so. A box that is as wide as
 *  its words is exactly that, so nothing has to be let pass for it but the
 *  sixty-fourths a browser lays out in. Words that do not lie level have no
 *  such measure: for them a pixel is not a word too long. */
function wider(el: HTMLElement, words: HTMLElement, room: number): boolean {
  const s = getComputedStyle(el);
  const round = px(s.paddingLeft) + px(s.paddingRight) + px(s.borderLeftWidth) + px(s.borderRightWidth);
  const own = px(s.width) + (s.boxSizing === "border-box" ? 0 : round);
  const [box, drawn] = [el.getBoundingClientRect().width, words.getBoundingClientRect().width];
  // How much larger or smaller the screen is drawn than it is laid out
  const k = own > 0 ? box / own : 0;
  if (k > 0 && Math.abs(drawn / k - words.offsetWidth) <= 1) return drawn > (own - round + 1 / 32) * k;
  return words.offsetWidth > room + 1;
}

/** Fits the words of a few boxes together, at one size, so that none is cut.
 *  Each box has its words in a child of class lw-fit, and its font-size, or
 *  the child's, is multiplied by var(--fit, 1). In turn:
 *
 *  1. one line, smaller, down to `min`;
 *  2. as many lines as they need, as large as the box's height allows
 *     (attribute data-lines, fit.css);
 *  3. where that would be smaller than the one line: one line, as small as
 *     it must be.
 *
 *  It writes to the elements and asks for no new drawing: a chain of
 *  drawings would be stopped by React after fifty. */
export function fitWords(boxes: HTMLElement[], { min = 0.6, high, lines = true, stacked = false }: Fitting = {}) {
  const all = boxes.flatMap((el) => {
    const words = el.querySelector<HTMLElement>(":scope > .lw-fit");
    return words && words.textContent ? [{ el, words }] : [];
  });
  if (!all.length) return;
  const draw = (share: number, wrap: boolean) => drawWords(all.map(({ el }) => el), share, wrap);
  draw(1, false);
  // On a screen drawn smaller one of the display's pixels is two of the
  // element's own: a pixel is not a word too long
  const shown = all[0].el.getBoundingClientRect().width;
  const pixel = shown > 0 ? Math.max(1, Math.ceil(all[0].el.offsetWidth / shown - 0.05)) : 1;

  const tall = (el: HTMLElement) => {
    if (!high) return inside(el).h;
    const s = getComputedStyle(el);
    return (high === "parent" ? inside(el.parentElement!).h : high(el)) - px(s.paddingTop) - px(s.paddingBottom);
  };

  // ---- one line ----
  let one = 1;
  for (let i = 0; i < 12; i++) {
    let next = one;
    for (const { el, words } of all) {
      const room = inside(el).w;
      if (wider(el, words, room)) next = Math.min(next, one - 0.005, (one * (room - pixel)) / words.offsetWidth);
      if (stacked && words.offsetHeight > tall(el) + pixel) next = Math.min(next, one - 0.005, (one * tall(el)) / words.offsetHeight);
    }
    if (next === one) break;
    one = Math.max(LAST, next);
    draw(one, false);
    if (one === LAST) break;
  }
  // A share of its size says nothing of what can be read: words of 1.8
  // at half their size are under it. One line that small gives way to lines too
  const full = px(getComputedStyle(all[0].words).fontSize) / one;
  const read = full > 0 ? Math.min(1, (READ * window.innerHeight) / 100 / full) : 0;
  if (one >= Math.max(min, read) || !lines) return;

  // ---- lines: the largest size at which none is higher or wider than its box ----
  const holds = (share: number) => {
    draw(share, true);
    return all.every(({ el, words }) => {
      const room = inside(el);
      // Stretched to its box it would never be higher than it
      if (/normal|stretch/.test(getComputedStyle(el).alignItems)) words.style.alignSelf = "center";
      const lost = curved(el, words);
      if (lost > 0) words.style.maxWidth = `${Math.max(1, room.w - lost)}px`;
      return words.offsetHeight <= tall(el) + pixel && words.scrollWidth <= words.clientWidth && words.offsetWidth <= room.w + 1;
    });
  };
  let [lo, hi] = [one, 1];
  let found = holds(1);
  if (found) lo = 1;
  for (let i = 0; i < 7 && lo < hi && hi - lo > 0.008; i++) {
    const mid = (lo + hi) / 2;
    if (holds(mid)) [lo, found] = [mid, true];
    else hi = mid;
  }
  if (!found) return draw(one, false);
  holds(lo);

  // A box is as wide as its widest line, and its lines keep to the side its
  // words stand at
  const widths = all.map(({ el, words }) => {
    const range = document.createRange();
    range.selectNodeContents(words);
    const s = getComputedStyle(words);
    const k = words.getBoundingClientRect().width / Math.max(1, words.offsetWidth);
    // The lines stand at one side, so the widest is as wide as all of them
    const rects = [...range.getClientRects()].filter((r) => r.width > 0);
    const widest = (Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left))) / (k || 1);
    const box = getComputedStyle(el);
    const side = box.display.includes("flex") ? (/end|right/.test(box.justifyContent) ? "right" : box.justifyContent.includes("center") ? "center" : "") : "";
    return { side, width: Math.ceil(widest + px(s.paddingLeft) + px(s.paddingRight)) + pixel };
  });
  all.forEach(({ words }, i) => {
    // (left alone where it would be no narrower: part of a pixel less, and they would break again)
    if (widths[i].width < words.offsetWidth) words.style.width = `${widths[i].width}px`;
    if (widths[i].side) words.style.textAlign = widths[i].side;
  });
}

/** Fits a text that shares its line with others. It gives way first, down to
 *  `floor` of its size; while it would be smaller than that, the others give
 *  way with it, a step at a time. Where even that does not do, the step at
 *  which the smallest of them is largest. Each one's font-size is multiplied
 *  by var(--fit, 1); the line starts at its left, so that what runs out of it
 *  can be measured. The others are drawn no smaller than `least` of theirs. */
export function shareWords(main: HTMLElement, others: HTMLElement[], how: Fitting = {}, floor = 0.45, least = 0) {
  const line = main.parentElement!;
  /** How large the main text is with the others at a share; 0: it does not fit. */
  const at = (share: number) => {
    drawWords(others, share);
    fitWords([main], how);
    const inner = main.querySelector<HTMLElement>(":scope > .lw-fit");
    if (line.scrollWidth > line.clientWidth + 1 || (inner && inner.offsetWidth > main.clientWidth + 1)) return 0;
    return px(main.style.getPropertyValue("--fit")) || 1;
  };
  let best = { share: 1, least: -1 };
  for (const share of [...[1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2, 0.1].filter((s) => s > least), ...(least > 0 ? [least] : [])]) {
    const size = at(share);
    if (size >= Math.min(floor, share) - 0.01) return;
    if (Math.min(size, share) >= best.least) best = { share, least: Math.min(size, share) };
  }
  at(best.share);
}

/** The nearest box round an element: a parent may have none of its own. */
function boxOf(el: HTMLElement): HTMLElement | null {
  let box = el.parentElement;
  while (box && getComputedStyle(box).display === "contents") box = box.parentElement;
  return box;
}

/** Calls `measure` when the element is drawn with a new `key`, and again
 *  when the typeface arrives, the theme changes, or the room does. The room
 *  is the parent's: the element's own can follow its words. */
export function useMeasured<T extends HTMLElement>(key: string, measure: (el: T) => void): RefObject<T | null> {
  const ref = useRef<T>(null);
  const how = useRef(measure);
  how.current = measure;
  const last = useRef<{ el: T; at: string } | null>(null);
  const watch = useRef<ResizeObserver | null>(null);
  const read = useRef((el: T, words: string) => {
    const box = boxOf(el);
    return `${words}|${box?.clientWidth} ${box?.clientHeight}|${el.clientWidth} ${el.clientHeight}`;
  });
  const now = useRef(key);
  now.current = key;
  const look = useRef((anew: boolean) => {
    const el = ref.current;
    if (!el || (!anew && last.current?.el === el && last.current.at === read.current(el, now.current))) return;
    how.current(el);
    if (last.current?.el !== el) {
      watch.current?.disconnect();
      watch.current ??= new ResizeObserver(() => look.current(false));
      const box = boxOf(el);
      if (box) watch.current.observe(box);
    }
    last.current = { el, at: read.current(el, now.current) };
  });
  useLayoutEffect(() => look.current(false));
  useEffect(() => {
    let live = true;
    const again = () => live && look.current(true);
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(again);
    const theme = new MutationObserver(again);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      live = false;
      theme.disconnect();
      watch.current?.disconnect();
      watch.current = null;
      last.current = null;
    };
  }, []);
  return ref;
}

/** A ref for one box whose words are never cut (fitWords says how). `text`
 *  is what it is measured anew for: the words, and what stands beside them. */
export function useWords<T extends HTMLElement>(text: string, how: Fitting = {}): RefObject<T | null> {
  return useMeasured<T>(text, (el) => fitWords([el], how));
}
