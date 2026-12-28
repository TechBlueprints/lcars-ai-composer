/**
 * What is wrong with a described screen as drawn, read from the page as laid out:
 * the screen's own audit (lcars/audit.ts) and what it does not look for.
 *
 * - "crash": a widget threw, or there is none of that name.
 * - "cut": words run out of the box that clips them; or end in "…", a
 *   text that was cut before it was drawn; or a text of the widget's data
 *   is begun on the screen and not finished (said.ts).
 * - "spill": something is drawn outside its widget's cell.
 * - "over": two runs of words lie over each other.
 * - "small": words under the least size that can be read.
 * - "thin": the rows are lower than a row that can be read.
 * - "bare": a cell with nothing drawn in it.
 * - "untitled": a frame whose name did not fit its bar.
 * - "nameless": a map leaves out the name of a thing in trouble.
 * - "unnamed": a part that has a name and draws it nowhere (a split band's
 *   part: in the part, or in the key under the band).
 * - "unseen": a frame whose name can hardly be told from what it stands on.
 *
 * `counted` is what widgets say they left out ("+4", "3 more"): not wrong,
 * but not shown either.
 */

import { auditLcars } from "../audit";
import type { ThemeRules } from "../colourRules";
import { LEAST_TEXT } from "./dense";
import { allSaidBy, saidBy } from "./said";
import { LEAST_ROW } from "./geometry";

export interface Finding {
  rule: string;
  widget?: string;
  what: string;
}
export interface CheckResult {
  found: Finding[];
  counted: Array<{ widget: string; n: number }>;
  /** Each widget as drawn: rows it had, the height of one, its cell in
   *  units, the share of the cell that has something drawn in it, and how
   *  far its words were drawn smaller to fit (1: not at all). */
  cells: Array<{ widget: string; rows: number; m: number; w: number; h: number; full: number; fit: number }>;
  /** Every run of words that can be seen, and the frame it is in; a frame's
   *  own name first, with no widget. */
  words: Array<{ text: string; frame?: string; widget?: string; /** Which of the screen's widgets, counted from 0. */ cell?: number }>;
}


type Box = { left: number; top: number; right: number; bottom: number };
const boxOf = (r: DOMRect | Box): Box => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
const meet = (a: Box, b: Box): Box => ({ left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) });
const area = (b: Box) => Math.max(0, b.right - b.left) * Math.max(0, b.bottom - b.top);

/** How light an rgb() is, 0 to 1, as WCAG counts it. */
const light = (colour: string) => {
  const [r, g, b] = (colour.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function checkDrawn(rules: ThemeRules, root: Element | null = document.querySelector(".lcars-screen")): CheckResult {
  const found: Finding[] = [];
  const counted: CheckResult["counted"] = [];
  const cells: CheckResult["cells"] = [];
  if (!root) return { found: [{ rule: "crash", what: "no screen" }], counted, cells, words: [] };
  const unit = root.getBoundingClientRect().height / parseFloat(getComputedStyle(root).height) * (window.innerHeight / 100);
  // Less than the space between two letters is not a cut
  const SLACK = Math.max(1.5, unit * 0.22);
  const styles = new Map<Element, CSSStyleDeclaration>();
  const styleOf = (el: Element) => styles.get(el) ?? (styles.set(el, getComputedStyle(el)), styles.get(el)!);
  /** What is left of a box inside every box around it that clips. */
  const clips = new Map<Element, Box>();
  const clipOf = (el: Element): Box => {
    const had = clips.get(el);
    if (had) return had;
    const up = el === root || !el.parentElement ? { left: -1e6, top: -1e6, right: 1e6, bottom: 1e6 } : clipOf(el.parentElement);
    const s = styleOf(el);
    let box = up;
    if (!(el instanceof SVGElement) || el instanceof SVGSVGElement) {
      const r = el.getBoundingClientRect();
      if (s.overflowX !== "visible") box = { ...box, left: Math.max(box.left, r.left), right: Math.min(box.right, r.right) };
      if (s.overflowY !== "visible") box = { ...box, top: Math.max(box.top, r.top), bottom: Math.min(box.bottom, r.bottom) };
    }
    clips.set(el, box);
    return box;
  };
  const seen = (el: Element) => {
    for (let at: Element | null = el; at && at !== root; at = at.parentElement) {
      const s = styleOf(at);
      if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) return false;
    }
    return true;
  };
  const widgetOf = (el: Element) => (el.closest(".la-cell") as HTMLElement | null)?.dataset.widget;

  for (const el of root.querySelectorAll<HTMLElement>("[data-crash]")) found.push({ rule: "crash", widget: widgetOf(el), what: el.dataset.crash ?? "" });
  // Which widget a finding of the audit is in: it names a piece by its
  // first classes and words
  const audited = auditLcars(rules, root);
  if (audited.length) {
    const whose = new Map<string, string>();
    for (const el of root.querySelectorAll(".la-cell *")) {
      const text = (el.textContent ?? "").trim().slice(0, 24);
      whose.set(`${(el.getAttribute("class") ?? "").split(/\s+/).slice(0, 4).join(".")}${text ? ` "${text}"` : ""}`, widgetOf(el) ?? "");
    }
    for (const f of audited) {
      const at = [...whose.entries()].find(([piece]) => piece.length > 6 && f.what.includes(piece));
      found.push({ rule: f.rule, widget: at?.[1], what: f.what });
    }
  }

  // What a map says of the names it left out (widgets/names.tsx)
  for (const el of root.querySelectorAll<HTMLElement>(".lw-unnamed:not([data-off])")) {
    const n = (el.textContent ?? "").match(/(\d+) in trouble/i);
    if (n) found.push({ rule: "nameless", widget: widgetOf(el), what: `${n[1]} in trouble without a name` });
  }

  // A split band's part that has a name (its title) has it drawn: in the
  // part, or after the part's number in the key under the band
  const plain = (t: string | null | undefined) => (t ?? "").replace(/\s+/g, " ").trim().toLowerCase();
  for (const part of root.querySelectorAll<HTMLElement>(".lw-split-part[title]")) {
    const name = plain(part.getAttribute("title"));
    if (!name) continue;
    const own = part.querySelector<HTMLElement>(".lw-split-name");
    const n = own?.dataset.key;
    const said = n ? part.closest(".lw-split")?.querySelector<HTMLElement>(`.lw-split-keyed[data-key="${n}"] > span`) : own;
    const drawn = !!said && plain(said.textContent) === name && said.getClientRects().length > 0 && styleOf(said).visibility !== "hidden";
    if (!drawn) found.push({ rule: "unnamed", widget: widgetOf(part), what: `"${name.slice(0, 40)}" is drawn nowhere` });
  }

  // ---- every run of words: whole, readable, and on no other ----
  /** Where a typeface's capitals stand in the box of a run of its letters:
   *  the box is as high as the face rises and falls, the capitals stand on
   *  the line and are as high as an H. Measured once for each face. Until
   *  2026-12-28 the capitals were taken as the middle seven tenths of the
   *  box, which for this screen's face ends a sixth of the size above the
   *  line: a second line that lost its feet to its box was not seen. */
  const faces = new Map<string, { rise: number; fall: number; cap: number } | null>();
  const pen = document.createElement("canvas").getContext("2d");
  const faceOf = (s: CSSStyleDeclaration) => {
    const key = `${s.fontStyle} ${s.fontWeight} ${s.fontStretch} ${s.fontFamily}`;
    if (!faces.has(key)) {
      let got: { rise: number; fall: number; cap: number } | null = null;
      if (pen) {
        pen.font = `${s.fontStyle} ${s.fontWeight} 100px ${s.fontFamily}`;
        const m = pen.measureText("H");
        if (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent > 0 && m.actualBoundingBoxAscent > 0) got = { rise: m.fontBoundingBoxAscent / 100, fall: m.fontBoundingBoxDescent / 100, cap: m.actualBoundingBoxAscent / 100 };
      }
      faces.set(key, got);
    }
    return faces.get(key) ?? null;
  };
  /** The box that hides what runs out of an element, where it marks the
   *  cut with an ellipsis and has something to hide. */
  const dotted = (el: Element): boolean => {
    for (let up: Element | null = el; up && up !== root; up = up.parentElement) {
      const s = styleOf(up);
      if (s.overflowX === "visible") continue;
      return s.textOverflow === "ellipsis" && up.scrollWidth > up.clientWidth + 1;
    }
    return false;
  };
  const lines: Array<{ box: Box; el: Element; text: string }> = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const text = (n.textContent ?? "").trim();
    const el = n.parentElement;
    if (!text || !el || !seen(el) || el.closest(".lc-seg.fit")) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rects = [...range.getClientRects()].filter((r) => r.width > 0.5);
    if (!rects.length) continue;
    const s = styleOf(el);
    let px = parseFloat(s.fontSize);
    if (el instanceof SVGGraphicsElement) {
      const m = el.getScreenCTM();
      if (m) px *= Math.hypot(m.b, m.d) / (root.getBoundingClientRect().height / parseFloat(getComputedStyle(root).height));
    }
    const units = px / (window.innerHeight / 100);
    const widget = widgetOf(el);
    // The record sheet's side codes are a texture, as small as the designers' own
    if (units < LEAST_TEXT - 0.01 && !el.closest(".lw-record .lc-blk.plate")) found.push({ rule: "small", widget, what: `"${text.slice(0, 24)}" is ${units.toFixed(2)} high` });
    const clip = clipOf(el);
    let short = false;
    const face = faceOf(s);
    for (const r of rects) {
      // The letters themselves: capitals, seven tenths of the type's size
      const mid = (r.top + r.bottom) / 2;
      const half = units * unit * 0.35;
      const box = { left: r.left, right: r.right, top: mid - half, bottom: mid + half };
      // For the cut, where the capitals really stand, if the run's box is the face's own (a run that is turned is not)
      const size = units * unit;
      const own = !!face && Math.abs(r.height - size * (face.rise + face.fall)) < size * 0.12;
      const caps = own ? { top: r.top + (face.rise - face.cap) * size, bottom: r.top + face.rise * size } : box;
      // Above and below, where the capitals' place is known, a twentieth of
      // the type's size is all a box may hide, and never less than the
      // page's own rounding: the slack of a screen's unit is a quarter of a
      // small letter, and a title that lost that much of its second line
      // passed (a record sheet in a narrow column, 2026-12-28)
      const spare = own ? Math.max(0.6, size / 20) : Math.max(SLACK, half * 0.25);
      if (box.left < clip.left - SLACK || box.right > clip.right + SLACK || Math.max(clip.top - caps.top, caps.bottom - clip.bottom) > spare) short = true;
      const shown = meet(box, clip);
      if (area(shown) > 1) lines.push({ box: shown, el, text });
    }
    if (short) found.push({ rule: "cut", widget, what: `"${text.slice(0, 40)}"` });
    // Cut before it was drawn, or by a box that marks its cut: the owner,
    // 2026-12-26, words ending in "…" are a fault wherever they stand
    else if (/(…|\.\.\.)$/.test(text) || dotted(el)) found.push({ rule: "cut", widget, what: `"${text.slice(-40)}" ends in an ellipsis` });
    const more = text.match(/^\+\s?(\d+)( more)?$/i) ?? text.match(/^(\d+) more$/i) ?? text.match(/^(\d+)(?: rooms?)? unnamed$/i);
    if (more && widget) counted.push({ widget, n: Number(more[1]) });
  }
  /** One of the two is under a plate the other stands on: a callout over a
   *  band hides what is behind it, and the two do not run together. */
  const covered = (a: Element, b: Element, at: Box) => {
    const stack = document.elementsFromPoint((at.left + at.right) / 2, (at.top + at.bottom) / 2);
    const [i, k] = [stack.indexOf(a), stack.indexOf(b)];
    if (i < 0 || k < 0) return false;
    const lower = i > k ? a : b;
    return stack.slice(Math.min(i, k), Math.max(i, k)).some((el) => !el.contains(lower) && /^rgb\(|^color\(srgb [\d. ]+\)$/.test(styleOf(el).backgroundColor));
  };
  for (let i = 0; i < lines.length; i++) {
    for (let k = i + 1; k < lines.length; k++) {
      const a = lines[i];
      const b = lines[k];
      if (a.el === b.el) continue;
      const both = meet(a.box, b.box);
      if (area(both) > 0.12 * Math.min(area(a.box), area(b.box)) && !covered(a.el, b.el, both)) found.push({ rule: "over", widget: widgetOf(a.el) ?? widgetOf(b.el), what: `"${a.text.slice(0, 20)}" and "${b.text.slice(0, 20)}"` });
    }
  }

  // ---- every widget: inside its cell, and something in it ----
  for (const cell of root.querySelectorAll<HTMLElement>(".la-cell")) {
    const widget = cell.dataset.widget ?? "";
    const c = boxOf(cell.getBoundingClientRect());
    const boxes: Box[] = [];
    let out = 0;
    let who = "";
    for (const el of cell.querySelectorAll<HTMLElement | SVGElement>("*")) {
      const s = styleOf(el);
      const svg = el instanceof SVGElement;
      if (svg && (el instanceof SVGSVGElement || el instanceof SVGGElement || el instanceof SVGDefsElement || el.closest("defs, clipPath, mask, pattern"))) continue;
      const words = [...el.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
      const painted =
        svg ? s.fill !== "none" || s.stroke !== "none" : s.backgroundColor !== "rgba(0, 0, 0, 0)" || s.backgroundImage !== "none" || ["Top", "Right", "Bottom", "Left"].some((side) => parseFloat(s[`border${side}Width` as "borderTopWidth"]) > 0 && s[`border${side}Style` as "borderTopStyle"] !== "none") || el.tagName === "IMG";
      if ((!painted && !words) || !seen(el)) continue;
      const r = boxOf(el.getBoundingClientRect());
      const shown = meet(r, clipOf(el));
      if (area(shown) < 0.5 && !(svg && (shown.right - shown.left > 2 || shown.bottom - shown.top > 2))) continue;
      // Words count by their letters, below, not by the taller box they stand in
      const by = !painted ? 0 : Math.max(c.left - shown.left, shown.right - c.right, c.top - shown.top, shown.bottom - c.bottom);
      // Into the gap between two rows is not yet out of place
      if (by > unit * 1.05 && by > out) {
        out = by;
        who = `${el.getAttribute("class") ?? el.tagName} by ${by.toFixed(0)} px`;
      }
      if (words || painted) boxes.push(meet(shown, c));
    }
    for (const { box, el, text } of lines) {
      if (!cell.contains(el)) continue;
      const by = Math.max(c.left - box.left, box.right - c.right, c.top - box.top, box.bottom - c.bottom);
      if (by > unit * 1.05 && by > out) {
        out = by;
        who = `"${text.slice(0, 24)}" by ${by.toFixed(0)} px`;
      }
    }
    if (out > 0) found.push({ rule: "spill", widget, what: who });
    // How much of the cell has something in it: a sieve of 24 by 12
    let full = 0;
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 24; x++) {
        const b = { left: c.left + ((c.right - c.left) * x) / 24, right: c.left + ((c.right - c.left) * (x + 1)) / 24, top: c.top + ((c.bottom - c.top) * y) / 12, bottom: c.top + ((c.bottom - c.top) * (y + 1)) / 12 };
        if (boxes.some((box) => area(meet(box, b)) > 0)) full++;
      }
    if (!full && !cell.querySelector("[data-crash]")) found.push({ rule: "bare", widget, what: "nothing drawn" });
    const m = Number(cell.dataset.m);
    if (m < LEAST_ROW - 0.01) found.push({ rule: "thin", widget, what: `rows ${m} high` });
    cells.push({ widget, rows: Number(cell.dataset.rows), m, w: Number(((c.right - c.left) / unit).toFixed(1)), h: Number(((c.bottom - c.top) / unit).toFixed(1)), full: Number((full / 288).toFixed(2)), fit: Math.min(1, ...[...cell.querySelectorAll<HTMLElement>("[style*='--fit']")].map((el) => parseFloat(el.style.getPropertyValue("--fit")) || 1)) });
  }

  // ---- every frame says its name ----
  const names: CheckResult["words"] = [];
  for (const cap of root.querySelectorAll<HTMLElement>(".lc-bar.top .lc-seg.fit .lc-cap")) {
    const bar = cap.parentElement!.getBoundingClientRect();
    const r = cap.getBoundingClientRect();
    if (r.top >= bar.bottom - 2 || r.width > bar.width + 1) found.push({ rule: "untitled", what: (cap.textContent ?? "").slice(0, 40) });
    else {
      const own = styleOf(cap.parentElement!).backgroundColor;
      const under = own === "rgba(0, 0, 0, 0)" && styleOf(cap.parentElement!).backgroundImage === "none" ? "rgb(0, 0, 0)" : own;
      const [a, b] = [light(styleOf(cap).color), light(under)].sort((x, y) => y - x);
      if ((a + 0.05) / (b + 0.05) < 1.6) found.push({ rule: "unseen", what: (cap.textContent ?? "").slice(0, 40) });
      else names.push({ text: (cap.textContent ?? "").trim(), frame: (cap.closest(".lc-frame")?.querySelector("[data-frame]") as HTMLElement | null)?.dataset.frame });
    }
  }
  const all = [...root.querySelectorAll(".la-cell")];
  // ---- a text from the data that is begun and not finished ----
  // The runs of words in each cell, in the order they stand in the page; a
  // run on several lines is one run
  const runs = new Map<Element, string[]>();
  let last: Element | null = null;
  for (const { el, text } of lines) {
    const cell = el.closest(".la-cell");
    const had = runs.get(cell ?? root) ?? [];
    if (!cell || (last === el && had[had.length - 1] === plain(text))) continue;
    last = el;
    runs.set(cell, [...had, plain(text)]);
  }
  for (const [cell, drawn] of runs) {
    const joined = ` ${drawn.join(" ")} `;
    const every = allSaidBy(cell);
    // The runs that are a text of the data, alone or as its lines: none of
    // them is the start of another text
    const whole = drawn.map(() => false);
    for (let at = 0; at < drawn.length; at++) {
      let [spaced, tight] = ["", ""];
      for (let k = at; k < Math.min(drawn.length, at + 5); k++) {
        [spaced, tight] = [k === at ? drawn[k] : `${spaced} ${drawn[k]}`, tight + drawn[k]];
        if (every.has(spaced) || every.has(tight)) for (let n = at; n <= k; n++) whole[n] = true;
      }
    }
    const missing = saidBy(cell).filter((text) => !joined.includes(` ${text} `));
    for (const text of missing) {
      // A run that is the start of this text and of no other that is
      // missing; the runs after it may be its next lines
      const at = drawn.findIndex((run, n) => !whole[n] && run.length >= 8 && text.startsWith(run) && missing.filter((other) => other.startsWith(run)).length === 1);
      if (at < 0) continue;
      let got = drawn[at];
      for (let k = at + 1; k < drawn.length && got !== text; k++) {
        if (text.startsWith(`${got} ${drawn[k]}`)) got = `${got} ${drawn[k]}`;
        else if (text.startsWith(got + drawn[k])) got += drawn[k];
        else break;
      }
      if (got !== text) found.push({ rule: "cut", widget: (cell as HTMLElement).dataset.widget, what: `"${text.slice(0, 48)}" is begun and not finished: "${got.slice(-32)}" is its last` });
    }
  }
  const words = [...names, ...lines.map(({ el, text }) => ({ text, frame: (el.closest("[data-frame]") as HTMLElement | null)?.dataset.frame, widget: widgetOf(el), cell: all.indexOf(el.closest(".la-cell")!) }))];
  return { found, counted, cells, words };
}
