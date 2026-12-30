/**
 * The names on a map. Every map widget has marks close together, and
 * words that come from data; set beside their marks they would run over
 * each other and off the edge. So each name is measured and put where it
 * is clear: to the right of its mark if it can be, as the designers' own
 * charts have it, then to the left, then above or below. With no clear
 * place a name first loses the lines under it, then stands on two lines,
 * then in smaller letters, down to the least that can be read, on one line
 * and on two. Only then is it left out, and its mark stays. (One in trouble
 * is not drawn smaller: it is combined with another, below.) One that comes first (in trouble, or the thing being read)
 * tries eight more places against its mark before that.
 *
 * What is in trouble is named first, the gravest first: a map that names
 * what is well and not what is wrong misleads. Then the thing being read
 * (`keep`), then major marks, marks with another state, and the rest.
 * Where names are missing the map says how many, and how many of those
 * are in trouble. That count stands in a corner where no name in trouble
 * has its place, and where it grows the names are laid out around it
 * again. A name in trouble that found no place is given the first turn
 * and all are laid out again, a few times over.
 *
 * One in trouble that still has no place for its name is combined with
 * the nearest name in trouble that has one: that name says how many more
 * it stands for ("+2"), and the count then says only how many are unnamed.
 * Its own mark stays where it is, in its own colour. An area's own name
 * in trouble (a bare `data-label` with a child of class lw-more) can say
 * so too: an area in trouble may lie wholly inside a graver one, whose
 * name then covers its own.
 *
 * No two names ever lie on each other. A name in trouble, or one to be
 * kept, may lie on marks and lines, and the widget's own labels make way
 * for it.
 *
 * Those labels (a ring's distance, a zone's name, a scale) carry
 * `data-label`. They are measured as drawn. A bare one names a thing on
 * the map, a room or a zone: it counts as a name, and in trouble it makes
 * way only for something graver. One with a number is a value of the map's
 * own, and where two meet the lower number stays; of two alike, the one
 * that stands first in the page. `data-label="fixed"` never makes way.
 */

import { useEffect, useLayoutEffect, useRef } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useRemeasure } from "./remeasure";
import { RING_CLEAR, TouchRings, useKeyed } from "./rings";

export interface MapName {
  id: string;
  name: string;
  /** Up to three short lines under it. */
  lines?: string[];
  /** Too long for the field on one line at any size that can be read: it
   *  stands on two, or on as many as its words need. For one in trouble,
   *  which is never left without its name for its length. */
  wraps?: boolean;
  /** The mark's middle, in the field's pixels. */
  x: number;
  y: number;
  /** How far the words keep from the mark's middle, in the same. */
  clear: number;
  rank?: "major" | "minor";
  state?: State;
  /** The thing being read: placed before all but what is in trouble. */
  keep?: boolean;
  /** The `id` of a picture panel that shows it: on a screen that is touched
   *  the mark has a ring to touch, which lights that picture (rings.tsx). */
  picture?: string;
}

/** A place names keep off: a tag, a plate, another mark. */
export interface Taken {
  x: number;
  y: number;
  w: number;
  h: number;
}

type Side = "to-right" | "to-left" | "over" | "under";

/** How grave a state is, 0 for one that is no trouble. */
const GRAVE: Partial<Record<State, number>> = { crisis: 4, serious: 3, warning: 2, concern: 1 };
export const grave = (state?: State) => (state && GRAVE[state]) || 0;
/** The smallest an area's name is drawn to say "+1" as well, in hundredths of the screen's height. */
const LEAST = 1.2;

interface Label extends Taken {
  el: HTMLElement;
  fixed: boolean;
  /** It names a thing on the map. */
  thing: boolean;
  grave: number;
  rank: number;
  /** Its box when it also says how many more it stands for ("+1"), where
   *  it can say so, and how much smaller its words are then. */
  grown?: Taken;
  scale?: number;
}

/** How small a name is drawn before it is left out, in hundredths of the
 *  screen's height: a major one in the others' size first. */
const SMALLER = [1.7, 1.3];

/** A name as it is drawn: the room it takes, and how it comes to it. */
interface Drawn {
  w: number;
  h: number;
  /** How high its first line is, or its two lines of name: that stands level with its mark. */
  first: number;
  /** Its letters, in hundredths of the screen's height, where they are not the usual. */
  size?: number;
  /** On two lines: how wide it may be, in pixels. */
  two?: number;
}
const drawAs = (el: HTMLElement, as: Drawn | undefined) => {
  el.toggleAttribute("data-small", as?.size !== undefined);
  if (as?.size) el.style.setProperty("--small", `${as.size}vh`);
  el.toggleAttribute("data-two", as?.two !== undefined);
  if (as?.two) el.style.setProperty("--two", `${as.two.toFixed(1)}px`);
};

/** What a label says, as drawn, in the field's pixels. */
function wordsOf(el: HTMLElement, from: DOMRect, k: number): Taken {
  // What a box says, where the box itself is as wide as the field or the
  // patch, or narrower than its words, as a short scale is
  const range = document.createRange();
  range.selectNodeContents(el);
  const wide = el.querySelector(":scope > .lw-fit") ?? (el.classList.contains("lw-nothing") ? range : null);
  // A child that is not shown (an empty "+1") has a box of nothing at the
  // screen's corner, which would stretch the label's to there
  const boxes = wide ? [wide.getBoundingClientRect()] : [el, ...el.children].map((e) => e.getBoundingClientRect()).filter((b, i) => i === 0 || b.width > 0 || b.height > 0);
  const r = { left: Math.min(...boxes.map((b) => b.left)), top: Math.min(...boxes.map((b) => b.top)), right: Math.max(...boxes.map((b) => b.right)), bottom: Math.max(...boxes.map((b) => b.bottom)) };
  return { x: (r.left - from.left) * k, y: (r.top - from.top) * k, w: (r.right - r.left) * k, h: (r.bottom - r.top) * k };
}

/** The labels a widget sets on the field itself, in the field's pixels,
 *  what matters most first. */
function labelsOn(box: HTMLElement): Label[] {
  const from = box.getBoundingClientRect();
  // A screen may be drawn smaller than it is laid out
  const k = from.width > 0 ? box.offsetWidth / from.width : 1;
  const least = (LEAST * window.innerHeight) / 100;
  return [...(box.parentElement?.querySelectorAll<HTMLElement>("[data-label]") ?? [])]
    .map((el) => {
      const [fixed, thing] = [el.dataset.label === "fixed", !el.dataset.label];
      // stateClass gives the two finer states a second class: the finer one says it
      const state = (["serious", "concern", "crisis", "warning"] as const).find((t) => el.classList.contains(`t-${t}`));
      const label: Label = { el, fixed, thing, grave: thing ? grave(state) : 0, rank: fixed ? -1 : Number(el.dataset.label) || 0, ...wordsOf(el, from, k) };
      // An area's name in trouble can stand for more that is ("+1"). How
      // much room that takes is measured once, with the widest it may say.
      // In a box of its own width the words are drawn smaller until they
      // are whole again, and where that would be too small to read the
      // name stands for itself only
      const says = label.grave ? el.querySelector<HTMLElement>(".lw-more") : null;
      if (says) {
        says.textContent = "+9";
        const words = el.querySelector<HTMLElement>(":scope > .lw-fit");
        let scale = 1;
        for (let turn = 0; words && turn < 4 && words.offsetWidth > el.clientWidth; turn++) {
          scale = (scale * (el.clientWidth - 1)) / words.offsetWidth;
          el.style.setProperty("--more", scale.toFixed(3));
        }
        if ((!words || words.offsetWidth <= el.clientWidth) && parseFloat(getComputedStyle(el).fontSize) >= least) Object.assign(label, { grown: wordsOf(el, from, k), scale });
        says.textContent = "";
        el.style.removeProperty("--more");
      }
      return label;
    })
    .sort((a, b) => Number(b.fixed) - Number(a.fixed) || b.grave - a.grave || a.rank - b.rank);
}
/** Whether two boxes of words touch; a line of words is a little lower than its box. */
const meet = (a: Taken, b: Taken) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.12 * Math.min(a.h, b.h);
/** What it costs to lie on these: so much for each, and more the more is covered. */
export const costOf = (box: Taken, list: Taken[], each: number) => {
  let cost = 0;
  for (const t of list) {
    const [ox, oy] = [Math.min(box.x + box.w, t.x + t.w) - Math.max(box.x, t.x), Math.min(box.y + box.h, t.y + t.h) - Math.max(box.y, t.y)];
    if (ox > 0.5 && oy > 0.5) cost += each + (ox * oy) / 10;
  }
  return cost;
};

/** What it costs the count to lie on words that do not make way, at the least (`price` below). */
const ON_WORDS = 200;

/** Writes how many names are missing, and how many of those are in
 *  trouble, and finds the corner where that costs least. `lost` holds how
 *  grave each missing one is, `price` says what a box would cover.
 *
 *  `whose` is the names of the missing ones in trouble. Up to three are
 *  written out in place of their number, where the count then lies on no
 *  words that stay: a thing in trouble that nothing names is the one fault
 *  a full map must not have, and its count alone does not say which.
 *  `beyond` is room of the widget's own outside the map, in the map's
 *  measures: the count stands there when the names fit nowhere on the map. */
export function tally(count: HTMLElement, lost: number[], w: number, h: number, price: (box: Taken) => number, whose: string[] = [], beyond?: Taken): Taken & { cost: number } {
  const inset = window.innerHeight / 100;
  const [some, wrong] = [document.createElement("span"), document.createElement("b")];
  const trouble = lost.filter(Boolean).length;
  some.textContent = `${lost.length} unnamed`;
  wrong.textContent = `${trouble} in trouble`;
  wrong.className = stateClass((Object.keys(GRAVE) as State[]).find((t) => GRAVE[t] === Math.max(...lost)) ?? "normal");
  count.replaceChildren(some, ...(trouble ? [wrong] : []));
  const find = () => {
    const [cw, ch] = [count.offsetWidth, count.offsetHeight];
    const [right, foot] = [w - inset - cw, h - inset - ch];
    const cheapest = (places: Array<[number, number]>) =>
      places
        .map(([x, y]) => {
          const me = { x, y, w: cw, h: ch };
          return { ...me, cost: (x < 0 || y < 0 || x + cw > w || y + ch > h ? 1000 : 0) + price(me) };
        })
        .sort((a, b) => a.cost - b.cost)[0];
    const across = [inset, right, (w - cw) / 2];
    const edge = cheapest([
      [inset, foot],
      [right, foot],
      [right, inset],
      [inset, inset],
      [(w - cw) / 2, foot],
      [(w - cw) / 2, inset],
    ]);
    // Each of those lies on words: then anywhere between them, where it lies on none
    if (edge.cost < ON_WORDS || edge.cost >= 1000 || ch <= 0) return edge;
    const between = Array.from({ length: Math.max(0, Math.floor(((foot - inset) / ch) * 2) - 1) }, (_, i) => inset + ((i + 1) * ch) / 2);
    const free = between.length ? cheapest(between.flatMap((y) => across.map((x): [number, number] => [x, y]))) : edge;
    return free.cost < ON_WORDS ? free : edge;
  };
  const lay = () => {
    delete count.dataset.stacked;
    const spot = find();
    if (spot.cost < 1000 || !trouble) return spot;
    // In a narrow field its two parts stand over each other
    count.dataset.stacked = "";
    return find();
  };
  if (trouble && trouble <= 3 && whose.length === trouble) {
    wrong.textContent = `In trouble: ${whose.join(", ")}`;
    const spot = lay();
    if (spot.cost < ON_WORDS) return spot;
    if (beyond) {
      delete count.dataset.stacked;
      const [cw, ch] = [count.offsetWidth, count.offsetHeight];
      if (cw <= beyond.w && ch <= beyond.h) return { x: Math.min(Math.max(beyond.x, (w - cw) / 2), beyond.x + beyond.w - cw), y: beyond.y, w: cw, h: ch, cost: 0 };
    }
    wrong.textContent = `${trouble} in trouble`;
  }
  return lay();
}
/** Shows it there. Its number may have grown since: at the right it grows to the left. */
export function showTally(count: HTMLElement, spot: Taken, wide: number, w: number) {
  delete count.dataset.off;
  count.style.transform = `translate(${(spot.x > w / 2 ? spot.x + spot.w - wide : spot.x).toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
}

/** A thing whose name the widget itself found no place for. One in trouble
 *  whose middle is given is combined with another name, as a mark's is. */
export interface LostName {
  /** Said by the count where it is in trouble and nothing else names it. */
  name?: string;
  state?: State;
  x?: number;
  y?: number;
}

/** `taken` is what else the widget has drawn there, from its top left
 *  corner; a value of the map's own under `over` is left out, since that is
 *  drawn over it; `lines` are points along lines worth keeping clear of;
 *  `lost` is the things whose names the widget itself left out. `words` is what the widget has written there itself and placed
 *  already (a tag, a plate, a name it set beside its tag): no name lies on
 *  those, not even one in trouble, which may lie on what is in `taken`. */
export function MapNames({ names: given, taken = [], words = [], over, lines = [], lost: before = [], beyond, w, h }: { names: MapName[]; taken?: Taken[]; words?: Taken[]; over?: Taken; /** Room outside the map for its count (tally). */ beyond?: Taken; lines?: Array<[number, number]>; lost?: LostName[]; w: number; h: number }) {
  const ref = useRef<HTMLDivElement>(null);
  // A mark with a ring to touch is wider than it was, and names keep clear of the ring
  const keyed = useKeyed();
  const ring = (RING_CLEAR * (typeof window === "undefined" ? 1080 : window.innerHeight)) / 100;
  const names = given.map((n) => (keyed(n) ? { ...n, clear: Math.max(n.clear, ring) } : n));
  const place = () => {
    const box = ref.current;
    const count = box?.lastElementChild as HTMLElement | null;
    if (!box || !count) return;
    const els = names.map((_, i) => box.children[i] as HTMLElement);

    // Every size once, whole and as the name alone
    for (const el of els) {
      delete el.dataset.off;
      delete el.dataset.short;
      el.style.removeProperty("--fit");
      el.classList.remove("to-left", "over", "under");
      drawAs(el, undefined);
    }
    // A name longer than the field has room for is drawn smaller
    const most = names.map((n) => Math.max(w - n.clear * 2, 1));
    els.map((el) => el.offsetWidth).forEach((wide, i) => {
      if (wide > most[i]) els[i].style.setProperty("--fit", Math.max(0.6, most[i] / wide).toFixed(3));
    });
    // One on more lines is drawn smaller where that saves it a line
    els.forEach((el, i) => {
      const words = names[i].wraps ? (el.firstElementChild as HTMLElement | null) : null;
      if (!words) return;
      const rows = () => Math.round(words.offsetHeight / (parseFloat(getComputedStyle(el).fontSize) || 1));
      const full = rows();
      if (full < 3) return;
      for (const fit of [0.94, 0.88, 0.8, 0.7, 0.6]) {
        el.style.setProperty("--fit", String(fit));
        if (rows() < full) return;
      }
      el.style.removeProperty("--fit");
    });
    const whole = els.map((el) => ({ w: el.offsetWidth, h: el.offsetHeight, first: (el.firstElementChild as HTMLElement | null)?.offsetHeight ?? el.offsetHeight }));
    for (const el of els) el.dataset.short = "";
    const alone = els.map((el, i) => ({ w: el.offsetWidth, h: el.offsetHeight, first: whole[i].first }));
    /** The name alone on two lines, then smaller on one and on two: each
     *  measured once, when a name first has need of it. */
    const tighter = els.map((): Drawn[] | null => null);
    const tight = (i: number): Drawn[] => {
      if (tighter[i]) return tighter[i];
      const el = els[i];
      const name = el.firstElementChild as HTMLElement;
      const own = (parseFloat(getComputedStyle(el).fontSize) / window.innerHeight) * 100;
      const out: Drawn[] = [];
      const wraps = !names[i].wraps && /\S\s+\S/.test(names[i].name.trim());
      for (const size of [undefined, ...SMALLER.filter((s) => s < own - 0.05)]) {
        const now: Drawn = { w: 0, h: 0, first: 0, size };
        drawAs(el, now);
        Object.assign(now, { w: el.offsetWidth, h: el.offsetHeight, first: name.offsetHeight });
        if (size) out.push(now);
        if (!wraps) continue;
        // As narrow as two lines can be: a word is never broken
        for (const share of [0.52, 0.58, 0.65, 0.75, 0.85]) {
          const two: Drawn = { ...now, two: now.w * share };
          drawAs(el, two);
          Object.assign(two, { w: el.offsetWidth, h: el.offsetHeight, first: name.offsetHeight });
          if (two.h > now.h * 2.5 || name.scrollWidth > two.two! + 1) continue;
          out.push(two);
          break;
        }
      }
      drawAs(el, undefined);
      return (tighter[i] = out);
    };
    // How much wider a name in trouble is when it also stands for others
    const mores = els.map((el) => el.querySelector<HTMLElement>(".lw-more"));
    const extra = els.map((el, i) => {
      if (!grave(names[i].state) || !mores[i]) return 0;
      mores[i].textContent = "+9";
      const wide = el.offsetWidth - alone[i].w;
      mores[i].textContent = "";
      return wide;
    });

    // What an area's name said for others the last time is taken off before it is measured
    for (const says of box.parentElement?.querySelectorAll<HTMLElement>("[data-label] .lw-more") ?? []) {
      says.textContent = "";
      says.closest<HTMLElement>("[data-label]")?.style.removeProperty("--more");
    }
    const all = labelsOn(box);
    // What the panel round the field would cut off is not shown
    const [panel, field] = [(box.closest(".lw-room") ?? box).getBoundingClientRect(), box.getBoundingClientRect()];
    const k = field.width > 0 ? box.offsetWidth / field.width : 1;
    const cut = (l: Taken) => l.x < (panel.left - field.left) * k - 0.5 || l.x + l.w > (panel.right - field.left) * k + 0.5;
    const dots: Taken[] = names.map((n) => ({ x: n.x - n.clear * 0.6, y: n.y - n.clear * 0.6, w: n.clear * 1.2, h: n.clear * 1.2 }));
    const weight = (n: MapName) => (grave(n.state) ? 4 - grave(n.state) : n.keep ? 4 : n.rank === "major" ? 5 : n.state ? 6 : 7);
    const order = names.map((_, i) => i).sort((a, b) => weight(names[a]) - weight(names[b]) || a - b);

    /** All names in their places. `brief`: those in trouble without the
     *  lines under them, so that more of them find one. */
    const layOut = (brief: boolean, count: Taken | null, order: number[]) => {
      const labels: Label[] = [];
      const hidden = new Set<Label>();
      for (const label of all) {
        if (!label.fixed && (cut(label) || (over && !label.thing && meet(over, label)) || (count && meet(count, label)) || labels.some((l) => meet(l, label)))) hidden.add(label);
        else labels.push(label);
      }
      const put: Taken[] = count ? [count] : [];
      const mine = new Map<number, Taken>();
      const at = new Map<number, { x: number; y: number; w: number; h: number; side: Side; short: boolean; as?: Drawn }>();
      // What is in trouble and found no place for its name is combined with
      // the nearest name in trouble that has one: that name says how many
      // more it stands for ("+2"), where it has the room to say so. The
      // owner, 2026-12-26: "it should combine the targets that are in trouble"
      const more = new Map<number, number>();
      const said = new Map<Label, number>();
      const join = (x: number, y: number) => {
        // An area's own name in trouble can say so as well as a mark's name:
        // one area in trouble may lie wholly inside a graver one, whose
        // name covers its own
        const hosts = [
          ...[...at.keys()].filter((p) => grave(names[p].state)).map((p) => ({ p, l: null, far: Math.hypot(names[p].x - x, names[p].y - y) })),
          ...labels.filter((l) => l.grown).map((l) => ({ p: -1, l, far: Math.hypot(l.x + l.w / 2 - x, l.y + l.h / 2 - y) })),
        ].sort((a, b) => a.far - b.far);
        for (const { p, l } of hosts) {
          if (l) {
            if (said.has(l)) {
              said.set(l, said.get(l)! + 1);
              return true;
            }
            const grown = l.grown!;
            if (Math.max(-grown.x, grown.x + grown.w - w, -grown.y, grown.y + grown.h - h) > 0.5 || cut(grown) || costOf(grown, [...put, ...words], 1) > 0 || labels.some((o) => o !== l && meet(o, grown))) continue;
            put.push(grown);
            said.set(l, 1);
            return true;
          }
          if (more.has(p)) {
            more.set(p, more.get(p)! + 1);
            return true;
          }
          const [spot, box] = [at.get(p)!, mine.get(p)!];
          const shift = spot.side === "to-left" ? extra[p] : spot.side === "to-right" ? 0 : extra[p] / 2;
          const grown = { x: Math.max(0, Math.min(w - spot.w - extra[p], spot.x - shift)), y: box.y, w: spot.w + extra[p], h: box.h };
          // No more than the name itself may it lie on what the widget wrote there (`words`)
          if (grown.w > w || costOf(grown, [...put.filter((o) => o !== box), ...words, ...labels.filter((l) => l.fixed || l.grave > 0)], 1) > 0) continue;
          spot.x = grown.x;
          spot.w = grown.w;
          Object.assign(box, { x: grown.x - 3, w: grown.w + 6 });
          more.set(p, 1);
          return true;
        }
        return false;
      };
      // How grave each name in trouble is that no other could speak for.
      // They are combined before the names of what is well are placed, which
      // would else stand where a "+2" has to go
      const lone = new Map<number, number>();
      const combine = () => {
        for (const i of order) if (grave(names[i].state) && !at.has(i) && !lone.has(i)) lone.set(i, join(names[i].x, names[i].y) ? 0 : grave(names[i].state));
      };
      for (const i of order) {
        const n = names[i];
        const gravity = grave(n.state);
        if (!gravity) combine();
        const first = Boolean(n.keep || gravity);
        // A label that does not make way for this name
        const firm = (l: Label) => l.fixed || (l.grave > 0 && l.grave >= gravity);
        const find = ({ w: ew, h: eh, first: line }: Drawn, more = false) => {
          const c = n.clear;
          const level = n.y - line / 2;
          // The last places tried, for a name that comes first and has found
          // none: still against its mark, but over or under it and slid to
          // one side, or beside it a whole line higher or lower
          const last: Array<[Side, number, number]> = [
            ["over", n.x - ew * 0.15, n.y - c - eh],
            ["over", n.x - ew * 0.85, n.y - c - eh],
            ["under", n.x - ew * 0.15, n.y + c],
            ["under", n.x - ew * 0.85, n.y + c],
            ["to-right", n.x + c, level - line * 1.2],
            ["to-right", n.x + c, level + line * 1.2],
            ["to-left", n.x - c - ew, level - line * 1.2],
            ["to-left", n.x - c - ew, level + line * 1.2],
          ];
          const usual: Array<[Side, number, number]> = [
            ["to-right", n.x + c, level],
            ["to-left", n.x - c - ew, level],
            ["to-right", n.x + c * 0.8, n.y - c * 0.8 - eh],
            ["to-right", n.x + c * 0.8, n.y + c * 0.8],
            ["to-left", n.x - c * 0.8 - ew, n.y - c * 0.8 - eh],
            ["to-left", n.x - c * 0.8 - ew, n.y + c * 0.8],
            ["over", n.x - ew / 2, n.y - c - eh],
            ["under", n.x - ew / 2, n.y + c],
            // Beside it, but a little higher or lower
            ["to-right", n.x + c, level - line * 0.6],
            ["to-right", n.x + c, level + line * 0.6],
            ["to-left", n.x - c - ew, level - line * 0.6],
            ["to-left", n.x - c - ew, level + line * 0.6],
          ];
          const spots = more ? last : usual;
          // One that comes first is moved in from the edge
          const on = (at: number, long: number, most: number) => (first ? Math.max(0, Math.min(most - long, at)) : at);
          return spots
            .map(([side, sx, sy], k) => {
              const me = { x: on(sx, ew, w), y: on(sy, eh, h), w: ew, h: eh };
              const wide = labels.map((l) => ({ l, box: { x: l.x - 3, y: l.y, w: l.w + 6, h: l.h } }));
              // Never on another name, and never off the field's edge
              const never = Math.max(-me.x, me.x + ew - w, -me.y, me.y + eh - h) > 0.5 || costOf(me, [...put, ...words, ...wide.filter((o) => firm(o.l)).map((o) => o.box)], 1) > 0;
              const crossed = lines.filter(([lx, ly]) => lx > me.x - 3 && lx < me.x + ew + 3 && ly > me.y - 3 && ly < me.y + eh + 3).length;
              const cost = k * 1.5 + costOf(me, [...taken, ...dots, ...wide.filter((o) => !firm(o.l) && !o.l.grave).map((o) => o.box)], 100) + costOf(me, wide.filter((o) => !firm(o.l) && o.l.grave).map((o) => o.box), 600) + Math.min(60, crossed * 4);
              return { ...me, side, never, cost };
            })
            .sort((a, b) => Number(a.never) - Number(b.never) || a.cost - b.cost)[0];
        };
        // One that comes first may lie on marks, however many they are
        const clear = (spot: { never: boolean; cost: number }) => !spot.never && (first || spot.cost < 100);
        let short = brief && gravity > 0;
        let best = find(short ? alone[i] : whole[i]);
        if (!clear(best) && !short && n.lines?.length) {
          // The name alone, before no name
          short = true;
          best = find(alone[i]);
        }
        if (!clear(best) && first) {
          // Before a thing in trouble, or the thing being read, goes without its name
          if (n.lines?.length) short = true;
          best = find(short ? alone[i] : whole[i], true);
        }
        let as: Drawn | undefined;
        if (!clear(best) && !gravity) {
          // On two lines, then smaller, before no name
          for (const now of tight(i)) {
            const spot = [find(now), ...(first ? [find(now, true)] : [])].find(clear);
            if (!spot) continue;
            [best, as, short] = [spot, now, true];
            break;
          }
        }
        if (!clear(best)) continue;
        at.set(i, { x: best.x, y: best.y, w: best.w, h: best.h, side: best.side, short, as });
        const box = { x: best.x - 3, y: best.y - 2, w: best.w + 6, h: best.h + 4 };
        put.push(box);
        mine.set(i, box);
        if (first)
          for (const l of labels.filter((l) => !firm(l) && meet(l, box))) {
            hidden.add(l);
            labels.splice(labels.indexOf(l), 1);
          }
      }
      combine();
      const unplaced = order.filter((i) => !at.has(i));
      const missing = unplaced.map((i) => lone.get(i) ?? 0);
      const under = [...hidden].filter((l) => l.thing);
      const covered = under.map((l) => (l.grave && join(l.x + l.w / 2, l.y + l.h / 2) ? 0 : l.grave));
      // What the widget itself left out, the gravest first: where a "+1" costs room, that one has it
      const own = [...before].sort((a, b) => grave(b.state) - grave(a.state));
      const left = own.map(({ state, x, y }) => (grave(state) && x !== undefined && y !== undefined && join(x, y) ? 0 : grave(state)));
      const lost = [...left, ...missing, ...covered];
      // The names of those in trouble that nothing names, for the count to say
      const whose = [...own.flatMap((b, k) => (left[k] && b.name ? [b.name] : [])), ...unplaced.flatMap((i, k) => (missing[k] && names[i].name ? [names[i].name] : [])), ...under.flatMap((l, k) => (covered[k] && l.el.textContent?.trim() ? [l.el.textContent.trim()] : []))];
      const joined = [...more.values(), ...said.values()].reduce((sum, n) => sum + n, 0);
      return { at, hidden, lost, whose, more, said, joined, wrong: lost.filter(Boolean).length, worst: Math.max(0, ...lost) };
    };
    type Laid = ReturnType<typeof layOut>;
    /** Fewer in trouble without a name, then fewer that share another's,
     *  then a less grave one without. */
    const better = (a: Laid, b: Laid) => a.wrong < b.wrong || (a.wrong === b.wrong && (a.joined < b.joined || (a.joined === b.joined && a.worst < b.worst)));
    const best = (count: Taken | null) => {
      let found: Laid | null = null;
      let turn = order;
      // Each name takes the best place left when its turn comes, so one in
      // trouble may find none only because others took theirs first. Then
      // it is given the first turn and all are laid out again, a few times
      // over, and what names most of what is in trouble stays
      for (let round = 0; round < 4; round++) {
        const [full, brief] = [false, true].map((b) => layOut(b, count, turn));
        const now = better(brief, full) ? brief : full;
        if (!found || better(now, found)) found = now;
        const missed = turn.filter((i) => grave(names[i].state) && !now.at.has(i));
        if (!(found.wrong + found.joined) || !missed.length) break;
        turn = [...missed, ...turn.filter((i) => !missed.includes(i))];
      }
      return found!;
    };

    let now = best(null);
    count.dataset.off = "";
    count.replaceChildren();
    if (now.lost.length) {
      // How many are missing, in a corner; the names then keep off it, and
      // one more may go. The corner is not one where a name in trouble, or
      // the thing being read, has found its place: the count of what is
      // missing must not be what takes such a name away
      const say = () =>
        tally(
          count,
          now.lost,
          w,
          h,
          (me) =>
            names.reduce((sum, n, i) => sum + costOf(me, [dots[i]], grave(n.state) ? 200 : 20), 0) +
            [...now.at].reduce((sum, [i, spot]) => sum + costOf(me, [spot], grave(names[i].state) || names[i].keep ? 400 : 8), 0) +
            costOf(me, taken, 60) +
            costOf(me, words, 300) +
            all.reduce((sum, l) => sum + costOf(me, [l], l.fixed ? 1000 : l.grave ? 300 : 30), 0),
          now.whose,
          beyond,
        );
      let spot = say();
      if (spot.cost < 1000) {
        // The names laid out again around it. A name that goes makes the
        // count longer, by a digit or by its second part: then the names
        // are laid out around the longer one, so that it lies on none
        let wide = spot.w;
        for (let round = 0; round < 4; round++) {
          now = best(spot);
          const grown = say();
          wide = grown.w;
          if (grown.w <= spot.w + 0.5 && grown.h <= spot.h + 0.5) break;
          spot = grown;
          if (round === 3) now = best(spot);
        }
        showTally(count, spot, wide, w);
      }
    }

    for (const l of all) {
      l.el.toggleAttribute("data-hid", now.hidden.has(l));
      const stands = now.said.get(l);
      if (!stands) continue;
      l.el.querySelector<HTMLElement>(".lw-more")!.textContent = `+${stands}`;
      if (l.scale! < 1) l.el.style.setProperty("--more", l.scale!.toFixed(3));
    }
    els.forEach((el, i) => {
      const spot = now.at.get(i);
      el.toggleAttribute("data-off", !spot);
      el.toggleAttribute("data-short", Boolean(spot?.short));
      drawAs(el, spot?.as);
      if (mores[i]) mores[i].textContent = now.more.has(i) ? `+${now.more.get(i)}` : "";
      if (spot && spot.side !== "to-right") el.classList.add(spot.side);
      el.style.transform = spot ? `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)` : "none";
    });
  };
  useLayoutEffect(place);
  useRemeasure(place);
  // A label that is drawn smaller to fit (fit.ts) settles after this
  const now = useRef(place);
  now.current = place;
  useEffect(() => {
    const seen = new ResizeObserver(() => now.current());
    for (const el of ref.current?.parentElement?.querySelectorAll("[data-label] > .lw-fit") ?? []) seen.observe(el);
    return () => seen.disconnect();
  });
  return (
    <>
      <TouchRings marks={names} />
      <div ref={ref} className="lw-names">
        {names.map((n) => (
          <span key={n.id} className={`lw-mapname ${n.rank === "major" ? "major" : ""} ${n.wraps ? "wraps" : ""} ${n.state ? `stated ${stateClass(n.state)}` : ""}`} style={n.wraps ? { maxWidth: Math.max(w - n.clear * 2, 1) } : undefined}>
            <b>
              {n.name}
              <i className="lw-more" />
            </b>
            {(n.lines ?? []).slice(0, 3).map((line, i) => (
              <small key={i}>{line}</small>
            ))}
          </span>
        ))}
        {/* How many names there was no place for: written by place() */}
        <span className="lw-unnamed" data-off="" />
      </div>
    </>
  );
}
