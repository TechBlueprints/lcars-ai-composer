// A check of a drawn screen, for what a look at the code cannot settle. It
// reads the page as it is laid out and says what is wrong:
//
// - "touch": two pieces of different colours meet with no gap. Pieces that
//   touch are one piece, and one colour (a bar and its corner; a segment at
//   the corner's end of a bar).
// - "colour": a piece is not the colour the theme's rules give it, or words in
//   a bar are in no piece.
// - "clip": words do not fit where they are set, or are cut off at either end
//   by the box around them.
// - "arm": a frame's arm is less than twice as wide as its top bar is high
//   (ARM_LEAST, chrome.tsx), or more than four times (ARM_MOST). The arm
//   is wide and the bars are thin, a quarter to a third of it.
// - "band": a frame whose arm is two bands (Frame, `bands`) draws the wider
//   less than 1.8 times the narrower (BAND_LEAST, chrome.tsx) and no person
//   said so (a frame's bandBy), or its inner band is not the frame's own
//   colour drawn half way down to the ground. The "arm" rule holds each band
//   of such a frame to its own bar.
//
// It takes the theme's rules (themes/<theme>.rules.json), so it holds in every
// theme, and knows no colour itself.

import {
  FRAME_SHADES,
  PIECES,
  STATES,
  STRIP,
  SUBJECTS,
  colourFor,
  type Piece,
  type PieceAsk,
  type State,
  type Subject,
  type ThemeRules,
} from "./colourRules";
import { ARM_LEAST, ARM_MOST, BAND_LEAST } from "./chrome";
import { PLACES, type Shown } from "./pieces";

export interface AuditFinding {
  rule: "touch" | "colour" | "clip" | "arm" | "band";
  what: string;
}

/** Every filled shape of a frame, and every block. */
const SHAPES =
  ".lc-elbow, .lc-bar > .lc-seg, :is(.lc-bar, .lc-ends) > .lc-rail-title, :is(.lc-bar, .lc-ends) > .lc-rail-clock, .lc-keys > i, .lc-armfill, .lc-blk";
/** Words that must fit their box. */
const WORDS = ".lc-blk, .lc-line, .lc-readout, .lc-gauge-readout, .lc-scale-readout, .lc-gauge-foot, .lc-cap";
/** What a bar is made of. Words in anything else in it are in no piece. */
const IN_A_BAR = ".lc-seg, .lc-keys, .lc-rail-title, .lc-rail-clock";
/** A bar, or the line of words that stands in its place at a frame's open end. */
const BARS = ".lc-bar, .lc-ends";
/** Pieces closer than this many pixels are touching. */
const TOUCH_PX = 1.5;
const CLEAR = "rgba(0, 0, 0, 0)";

const name = (el: Element) => {
  const words = (el.textContent ?? "").trim().slice(0, 24);
  return `${el.className.toString().split(/\s+/).slice(0, 4).join(".")}${words ? ` "${words}"` : ""}`;
};

/** What a piece says it is about, or the nearest thing around it does. */
function aboutOf(el: Element): Subject | undefined {
  for (let at: Element | null = el; at; at = at.parentElement) {
    for (const subject of Object.keys(SUBJECTS) as Subject[]) if (at.classList.contains(`s-${subject}`)) return subject;
  }
  return undefined;
}

/** What a piece says of itself, as a question to the rules. */
function askOf(el: Element, piece: Piece): PieceAsk {
  const says = (word: string) => el.classList.contains(word);
  const place = PLACES[piece];
  const frame = el.closest(".lc-frame");
  const inFrame = Math.max(0, FRAME_SHADES.findIndex((shade) => frame?.classList.contains(`frame-${shade}`)));
  const shade = [...el.classList].find((word) => /^shade-\d+$/.test(word));
  const takes: readonly State[] = PIECES[piece];
  return {
    piece,
    state: takes.length > 0 ? STATES.find((state) => says(`t-${state}`)) : undefined,
    shade:
      place.by === "frame" ? inFrame : place.by === "strip" ? STRIP.findIndex((subject) => says(`k-${subject}`)) : Number(shade?.slice(6) ?? 0),
    about: aboutOf(el),
    lit: place.lights && says("lit"),
    frame: inFrame,
  };
}

/** The colours a piece is seen to have in one CSS property. None: the property
 *  draws nothing now. */
function coloursSeen(el: Element, shown: Shown): string[] {
  const style = getComputedStyle(el);
  switch (shown.seen) {
    case "background-color":
      return [style.backgroundColor];
    case "color":
      return [style.color];
    case "border-color":
      return (["Top", "Right", "Bottom", "Left"] as const)
        .filter((side) => parseFloat(style[`border${side}Width`]) > 0)
        .map((side) => style[`border${side}Color`]);
    case "box-shadow":
      // An outline is drawn inside its piece; what is drawn outside is light
      return style.boxShadow
        .split(/,(?![^(]*\))/)
        .filter((shadow) => /\binset\b/.test(shadow))
        .map((shadow) => shadow.trim().match(/^[a-z-]+\([^)]*\)|^\S+/)?.[0] ?? "");
  }
}

/** The part of a box its contents show in, inside its borders, in the window's
 *  pixels: a screen can be drawn zoomed, and a box gives its own widths
 *  unzoomed. */
function opening(el: HTMLElement): { left: number; right: number; zoom: number } {
  const box = el.getBoundingClientRect();
  // A drawing and what is in it have no box of the page's kind: a drawing is
  // as wide as it is drawn, at the scale of what it stands in. Counted as a
  // box of the page's, it was half as wide as drawn on a screen at twice the
  // size, and its words were called cut; on a smaller screen none ever was
  if (!(el instanceof HTMLElement)) {
    const around = (el as Element).closest<HTMLElement>(":not(svg, svg *)");
    return { left: box.left, right: box.right, zoom: around ? opening(around).zoom : 1 };
  }
  const zoom = el.offsetWidth ? box.width / el.offsetWidth : 1;
  const left = box.left + el.clientLeft * zoom;
  return { left, right: left + el.clientWidth * zoom, zoom };
}

/** Whether words of `el` run out of sight past either side of a box that cuts
 *  them: its own, or one around it (a caption is cut by its bar's segment).
 *  Words set to the right run out at their start, which a browser does not
 *  count as overflow, so the place of the words is measured. */
function wordsCut(el: HTMLElement, root: Element): boolean {
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let text = walk.nextNode(); text; text = walk.nextNode()) {
    const holder = text.parentElement;
    if (!holder || !(text.textContent ?? "").trim() || holder.closest(WORDS) !== el) continue;
    const style = getComputedStyle(holder);
    if (style.visibility !== "visible") continue; // a copy kept only to be measured
    const range = document.createRange();
    range.selectNodeContents(text);
    const words = range.getBoundingClientRect();
    if (!words.width) continue;
    // The space a spaced-out line has after its last letter may be cut
    const end = words.right - (parseFloat(style.letterSpacing) || 0) * opening(holder).zoom;
    for (let at: HTMLElement | null = holder; at; at = at === root ? null : at.parentElement) {
      const cuts = getComputedStyle(at);
      if (cuts.overflowX === "visible") continue;
      const { left, right } = opening(at);
      if (words.left < left - 1 || end > right + 1) return true;
      // A line that ends in an ellipsis gives up letters for it once it is a
      // 32nd of a pixel too wide
      if (cuts.textOverflow === "ellipsis" && words.right > right + 0.02) return true;
    }
  }
  return false;
}

export function auditLcars(rules: ThemeRules, root: Element | null = document.querySelector(".lcars-screen")): AuditFinding[] {
  if (!root) return [];
  const found: AuditFinding[] = [];

  // ---- touch: no two colours meet without a gap ----
  const shapes = [...root.querySelectorAll<HTMLElement>(SHAPES)]
    .map((el) => ({ el, box: el.getBoundingClientRect(), colour: getComputedStyle(el).backgroundColor }))
    .filter((shape) => shape.colour !== CLEAR && shape.box.width > 0.5 && shape.box.height > 0.5);
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      const a = shapes[i];
      const b = shapes[j];
      if (a.colour === b.colour || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const apart = Math.max(
        a.box.left - b.box.right,
        b.box.left - a.box.right,
        a.box.top - b.box.bottom,
        b.box.top - a.box.bottom,
      );
      if (apart < TOUCH_PX) found.push({ rule: "touch", what: `${name(a.el)} (${a.colour}) meets ${name(b.el)} (${b.colour})` });
    }
  }

  // ---- colour: a piece is what its rule says ----
  const theme = root.closest("[data-lcars-theme]")?.getAttribute("data-lcars-theme");
  if (theme !== rules.theme) {
    found.push({ rule: "colour", what: `the screen is drawn in ${theme ?? "no theme"}, and these are the rules of ${rules.theme}` });
    return found;
  }
  // A variable, as the browser writes its colour
  const probe = document.createElement("i");
  root.appendChild(probe);
  const written = new Map<string, string>();
  const write = (variable: string) => {
    if (!written.has(variable)) {
      probe.style.backgroundColor = `var(${variable})`;
      written.set(variable, getComputedStyle(probe).backgroundColor);
    }
    return written.get(variable)!;
  };
  for (const piece of Object.keys(PLACES) as Piece[]) {
    const place = PLACES[piece];
    if (place.on.length === 0) continue; // on no element of its own
    const where = place.seenOn ?? place.on.join(", ");
    const elements = where === "" ? [root] : [...root.querySelectorAll(where)];
    for (const el of elements) {
      // In a theme's alert that changes the whole screen the colours are the alert's
      if (getComputedStyle(el).getPropertyValue("--lcars-whole-screen").trim()) continue;
      // What a theme's own stylesheet colours past its rules says so (Own in colourRules.ts)
      if (getComputedStyle(el).getPropertyValue("--lcars-own").trim()) continue;
      // A block's stretch of a second band is the block again, drawn down and without its outline
      if (el.classList.contains("lc-a2")) continue;
      let rule;
      try {
        rule = colourFor(rules, askOf(el, piece));
      } catch (fault) {
        found.push({ rule: "colour", what: `${name(el)}: ${(fault as Error).message}` });
        continue;
      }
      for (const [part, shown, variable] of [
        ["is", place.fill, rule.fill],
        ["has words that are", place.ink, rule.ink],
        ["has an outline that is", place.outline, rule.outline],
      ] as const) {
        if (!shown || (part === "has words that are" && !variable)) continue;
        // A piece that blinks shows no shadow at all while its light is out
        const wanted = variable ? write(variable) : CLEAR;
        const seen = coloursSeen(el, shown);
        if (variable && shown === place.outline && seen.length === 0 && getComputedStyle(el).animationName === "none") {
          found.push({ rule: "colour", what: `${name(el)} has no outline, and should have one that is ${variable} (${rule.rule})` });
        }
        for (const colour of seen) {
          if (colour !== wanted) found.push({ rule: "colour", what: `${name(el)} ${part} ${colour}, not ${variable ?? "clear"} (${rule.rule})` });
        }
      }
    }
  }
  // A second band is its frame's own colour, drawn half way down to the ground
  for (const el of root.querySelectorAll<HTMLElement>(".lc-band-in, .lc-bar2")) {
    const corner = el.closest(".lc-frame")?.querySelector<HTMLElement>(":scope > .lc-elbow");
    if (!corner || !el.offsetWidth || getComputedStyle(el).getPropertyValue("--lcars-whole-screen").trim()) continue;
    probe.style.backgroundColor = `color-mix(in srgb, ${getComputedStyle(corner).backgroundColor} 50%, var(--ground))`;
    const want = getComputedStyle(probe).backgroundColor;
    const is = getComputedStyle(el).backgroundColor;
    if (is !== want) found.push({ rule: "band", what: `${name(el)} is ${is}: a second band is its frame's colour half way down (${want})` });
  }
  probe.remove();
  for (const el of root.querySelectorAll(`:is(${BARS}) > *`)) {
    if (!el.matches(IN_A_BAR) && (el.textContent ?? "").trim()) found.push({ rule: "colour", what: `${name(el)} is words in a bar, in no piece of it` });
  }

  // ---- arm: wide beside a thin bar ----
  for (const frame of root.querySelectorAll<HTMLElement>(".lc-frame")) {
    const corner = frame.querySelector<HTMLElement>(":scope > .lc-elbow.top");
    // At an open top the line of words is as high as the bar would be
    const bar = frame.querySelector<HTMLElement>(`:scope > :is(${BARS}).top`);
    if (!corner?.offsetWidth || !bar?.offsetHeight) continue;
    // The top corner is as wide as the arm and one pixel of the page over the
    // bar; measured in parts of a pixel, on a screen drawn at any scale
    const box = corner.getBoundingClientRect();
    const px = box.width / corner.offsetWidth;
    const inner = frame.classList.contains("bands") ? corner.querySelector<HTMLElement>(".lc-band-in") : null;
    const strip = frame.querySelector<HTMLElement>(":scope > .lc-bar2.top");
    if (inner && strip?.offsetHeight) {
      // Two bands: each against its own bar. The inner one is drawn a page
      // pixel over the bar with the corner; the cut for it starts where the
      // outer band ends
      const cut = (inner.parentElement as HTMLElement).getBoundingClientRect();
      const outerW = frame.classList.contains("arm-right") ? box.right - cut.right : cut.left - box.left;
      const innerW = inner.getBoundingClientRect().width - px;
      const each: [string, number][] = [
        ["outer", outerW / bar.getBoundingClientRect().height],
        ["inner", innerW / strip.getBoundingClientRect().height],
      ];
      for (const [which, of] of each) {
        if (of < ARM_LEAST - 0.02 || of > ARM_MOST + 0.02)
          found.push({ rule: "arm", what: `${name(frame)}: its ${which} band is ${of.toFixed(2)} of its bar, ${of < ARM_LEAST ? `less than ${ARM_LEAST}` : `more than ${ARM_MOST}`}` });
      }
      const ratio = Math.max(outerW, innerW) / Math.min(outerW, innerW);
      if (ratio < BAND_LEAST - 0.01 && !frame.dataset.bandBy)
        found.push({ rule: "band", what: `${name(frame)}: its two bands are ${ratio.toFixed(2)} to 1 (${Math.round(outerW)} and ${Math.round(innerW)} px), less than ${BAND_LEAST}` });
      continue;
    }
    const arm = (box.width - px) / bar.getBoundingClientRect().height;
    if (arm < ARM_LEAST - 0.02)
      found.push({ rule: "arm", what: `${name(frame)}: its arm is ${arm.toFixed(2)} of its bar, less than ${ARM_LEAST}` });
    else if (arm > ARM_MOST + 0.02)
      found.push({ rule: "arm", what: `${name(frame)}: its arm is ${arm.toFixed(2)} of its bar, more than ${ARM_MOST}` });
  }

  // ---- clip: words fit where they are set ----
  for (const el of root.querySelectorAll<HTMLElement>(WORDS)) {
    if (el.closest(".lc-seg.fit")) continue; // shown whole or not at all
    // A piece with no words has none to cut: a theme's own mark on it (a cap
    // on what is in use) may be wider than a very narrow block
    if (!(el.textContent ?? "").trim() && !el.querySelector("svg, img, canvas")) continue;
    if (el.scrollWidth > el.clientWidth + 1 || wordsCut(el, root)) found.push({ rule: "clip", what: name(el) });
  }
  return found;
}

/** Make the check callable from the browser's console, as lcarsAudit(), and
 *  with `watch` run it as the screen changes and log what it finds as errors.
 *  Returns what undoes that. */
export function installAudit(rules: ThemeRules, { watch = false }: { watch?: boolean } = {}): () => void {
  const page = window as unknown as { lcarsAudit?: () => AuditFinding[] };
  const audit = () => auditLcars(rules);
  page.lcarsAudit = audit;
  let last = "";
  const timer = watch
    ? window.setInterval(() => {
        const found = audit();
        const words = found.map((finding) => `${finding.rule}: ${finding.what}`).join("\n");
        if (words && words !== last) console.error(`LCARS audit, ${found.length} wrong:\n${words}`);
        last = words;
      }, 5000)
    : 0;
  return () => {
    window.clearInterval(timer);
    if (page.lcarsAudit === audit) delete page.lcarsAudit;
  };
}
