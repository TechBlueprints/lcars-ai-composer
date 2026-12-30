/**
 * Callout plan: one object in plan or side view, or both, stencilled from
 * plain shapes, with points on it named. Each point has a dot on the
 * object and a line that runs level from a label at the widget's edge,
 * turns once and runs upright to the dot. No two lines cross. A part of
 * the object can be tinted by its state, and so can a point, which may
 * also carry a reading.
 *
 * It knows no subject: the shapes, the parts and the points are data. It
 * has no modes: in a small frame it names a few points, and given a whole
 * screen it draws the object across it and names up to 44.
 *
 * What it is, how it is stencilled and what to put in it:
 * guide/widgets/callout-plan.md. Data:
 * guide/widgets/callout-plan.schema.json.
 */

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { linesWide, useFace } from "./face";
import { READ, useFit } from "./fit";
import "./CalloutPlan.css";

/** A plain shape, in the drawing's own units: a box [x, y, width, height]
 *  with its corners rounded by `round`; a circle [x, y, radius]; or a
 *  closed outline through points. */
export type PlanShape = { box: [number, number, number, number]; round?: number } | { circle: [number, number, number] } | { poly: [number, number][] };

export interface PlanPart {
  id: string;
  shape: PlanShape;
  /** A part in a state is tinted with that state's colour. */
  state?: State;
  /** "strong": drawn in the brighter of two line colours, to tell one kind
   *  of thing from another (what is fixed from what is fitted, say). */
  line?: "strong";
  /** A notice about this part, in a box joined to it by a line. */
  note?: string;
}

/** A stretch of the object, bracketed along its top or its foot. */
export interface PlanSpan {
  id: string;
  label: string;
  /** Where it begins and ends across the drawing, in its own units. */
  from: number;
  to: number;
  /** Default: the side with fewer lines to cross. */
  side?: "above" | "below";
  state?: State;
}

export interface PlanPoint {
  id: string;
  label: string;
  /** What it reads now, written after its name: 18%, 12.9 V, OPEN. */
  reading?: string;
  /** Where on the drawing, in its own units. */
  at: [number, number];
  state?: State;
  /** Which end of the edge its label is stacked from. Default: the nearer. */
  list?: "above" | "below";
  /** Its label stands in a thin box: a reading that belongs to a part. */
  box?: boolean;
}

/** One drawing of the object. */
export interface PlanView {
  /** The drawing's own width and height, in any units. */
  size: [number, number];
  /** The object's outline: the shapes are drawn as one, with one line round all of them. */
  body: PlanShape[];
  /** What is inside it: thin line work. */
  parts?: PlanPart[];
  points?: PlanPoint[];
  /** Stretches of it named by a bracket: a room, a bay, a zone. */
  spans?: PlanSpan[];
  /** What this view is, written under it: SIDE, FROM ABOVE. */
  name?: string;
}

export interface CalloutPlanData extends PlanView {
  /** A second view of the same object, drawn under the first to the same scale. */
  second?: PlanView;
  /** What it says when there is nothing to draw. */
  empty?: string;
}

const MAX_BODY = 16;
const MAX_PARTS = 40;
const MAX_SPANS = 4;
const MAX_POINTS = 44; // four lists of eleven, as on the designer's screen

// Sizes, in hundredths of the screen's height
const PITCH = 2.3; // one label's row
const PITCH_TWO = 2.9; // one label's row where a label stands on two lines
const TURN = 0.9; // the round of a line's one turn
const LEAD = 0.7; // between a label and its line
const LINE = 0.5; // the outline's weight
const NAME = 2.4; // the room of a view's name
const LANE = 3; // the room of one row of brackets
/** A label is not drawn under this share of its size while its column can be wider (arrangeAt): 1.2 of the screen's hundredths. */
const LABEL_LEAST = 0.75;
const APART = 1.2; // the least between two views
const BESIDE = 1; // the least between two lines that run upright side by side

/** Which points are named first when an edge is full: those in trouble, the
 *  worst first, then what has no word, then the rest in the order given. */
const FIRST: Partial<Record<State, number>> = { crisis: 0, serious: 1, warning: 2, concern: 3, await: 4 };
const rank = (p: PlanPoint) => (p.state && FIRST[p.state]) ?? 5;

interface View {
  name?: string;
  body: PlanShape[];
  parts: PlanPart[];
  points: PlanPoint[];
  spans: { span: PlanSpan; side: "above" | "below"; lane: number }[];
  dw: number;
  dh: number;
}

/** A point, placed. Lengths are in pixels. */
interface Placed {
  point: PlanPoint;
  /** Its dot. */
  x: number;
  y: number;
  /** Which edge its label is at, and from which end of the edge it is stacked. */
  left: boolean;
  above: boolean;
  /** Its label's height, or none when its edge was full. */
  row?: number;
}

/** A label column: its width, and the width its readings share in ems. */
interface Column {
  width: number;
  reads: number;
}

/** A bracket, placed: its line's height, its two ends, and its label's middle and room. */
interface Bracket {
  span: PlanSpan;
  y: number;
  from: number;
  to: number;
  /** Which way its ends turn: 1 down toward the object, -1 up toward it. */
  turn: 1 | -1;
  labelX: number;
  labelW: number;
}

interface Arranged {
  scale: number;
  /** One label's row, in hundredths of the screen's height, before `big`. */
  pitch: number;
  /** How much larger than small print the labels are. */
  big: number;
  /** A label is wider than its column may be. */
  tight: boolean;
  left: Column;
  right: Column;
  views: { x: number; y: number; nameX: number; nameY: number; placed: Placed[]; spans: Bracket[] }[];
}

/** The middle of a shape. */
function middle(s: PlanShape): [number, number] {
  if ("box" in s) return [s.box[0] + s.box[2] / 2, s.box[1] + s.box[3] / 2];
  if ("circle" in s) return [s.circle[0], s.circle[1]];
  const n = Math.max(1, s.poly.length);
  return [s.poly.reduce((a, p) => a + p[0], 0) / n, s.poly.reduce((a, p) => a + p[1], 0) / n];
}

/** Which side each bracket is on, and in which row there: brackets that
 *  overlap stand in rows of their own. */
function lanes(v: PlanView, points: PlanPoint[]): View["spans"] {
  const upper = (p: PlanPoint) => (p.list ?? (p.at[1] < v.size[1] / 2 ? "above" : "below")) === "above";
  const taken: { side: string; lane: number; from: number; to: number }[] = [];
  return (v.spans ?? []).slice(0, MAX_SPANS).map((given) => {
    const span = { ...given, from: Math.min(given.from, given.to), to: Math.max(given.from, given.to) };
    const over = points.filter((p) => p.at[0] >= span.from && p.at[0] <= span.to);
    const up = over.filter(upper).length;
    const side = span.side ?? (up <= over.length - up ? "above" : "below");
    let lane = 0;
    while (taken.some((t) => t.side === side && t.lane === lane && t.from < span.to && t.to > span.from)) lane++;
    taken.push({ side, lane, from: span.from, to: span.to });
    return { span, side, lane };
  });
}

/** The views there are to draw, each held to its limits. A part's notice
 *  is a point of its own, first in the order. */
function viewsOf(data: CalloutPlanData): View[] {
  return [data as PlanView, data.second]
    .filter((v): v is PlanView => !!v && v.body.length > 0)
    .map((v) => {
      const parts = (v.parts ?? []).slice(0, MAX_PARTS);
      const notes = parts.flatMap((p): PlanPoint[] => (p.note ? [{ id: `note-${p.id}`, label: p.note, at: middle(p.shape), state: p.state, box: true }] : []));
      const points = [...notes, ...(v.points ?? [])].slice(0, MAX_POINTS);
      return {
      name: v.name,
      body: v.body.slice(0, MAX_BODY),
      parts,
      points,
      spans: lanes(v, points),
      dw: Math.max(1e-6, v.size[0]),
      dh: Math.max(1e-6, v.size[1]),
      };
    });
}

const within = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

/** Sets dots whose uprights would lie on each other `gap` apart, between lo
 *  and hi, each moved as little as it can be. (The places less k gaps must
 *  not fall from one dot to the next; where they do, they share their mean.) */
function spread(dots: Placed[], lo: number, hi: number, gap: number) {
  const order = [...dots].sort((a, b) => a.x - b.x || a.y - b.y);
  const step = Math.min(gap, (hi - lo) / Math.max(1, order.length - 1));
  const runs: { sum: number; n: number }[] = [];
  order.forEach((p, k) => {
    let run = { sum: p.x - k * step, n: 1 };
    while (runs.length && runs[runs.length - 1].sum / runs[runs.length - 1].n > run.sum / run.n) {
      const before = runs.pop()!;
      run = { sum: before.sum + run.sum, n: before.n + run.n };
    }
    runs.push(run);
  });
  let k = 0;
  for (const run of runs) for (let i = 0; i < run.n; i++, k++) order[k].x = within(run.sum / run.n, lo, hi - (order.length - 1) * step) + k * step;
}

/** A level edge of the drawing: its height, its two ends and its weight. */
interface Edge {
  y: number;
  from: number;
  to: number;
  weight: number;
}

/** The level edges of a view's boxes, in pixels: what a label's line could
 *  run along and be lost in. The outline is the heavier line; an edge of it
 *  that lies inside another of its shapes is not drawn. */
function edgesOf(v: View, x: number, y: number, scale: number): Edge[] {
  const boxes = (shapes: PlanShape[]) => shapes.flatMap((s) => ("box" in s ? [{ at: s.box, round: s.round ?? 0 }] : []));
  const body = boxes(v.body);
  const inside = (px: number, py: number) => body.some(({ at: [bx, by, bw, bh] }) => px > bx && px < bx + bw && py > by && py < by + bh);
  const level = (list: typeof body, weight: number, drawn: (px: number, py: number) => boolean) =>
    list.flatMap(({ at: [bx, by, bw, bh], round }) =>
      [by, by + bh]
        .filter((edge) => drawn(bx + bw / 2, edge))
        .map((edge) => ({ y: y + edge * scale, from: x + (bx + round) * scale, to: x + (bx + bw - round) * scale, weight })),
    );
  return [...level(body, 2, (px, py) => !inside(px, py)), ...level(boxes(v.parts.map((p) => p.shape)), 1, () => true)];
}

/** How much of the points' level runs lies along such an edge, or nearer to it than `near`. */
function along(told: Placed[], edges: Edge[], near: number): number {
  let sum = 0;
  for (const p of told)
    for (const e of edges) {
      const run = p.left ? Math.min(p.x, e.to) - e.from : e.to - Math.max(p.x, e.from);
      if (run > 0) sum += run * e.weight * Math.max(0, 1 - Math.abs(p.row! - e.y) / near);
    }
  return sum;
}

/** Whether the lines of a and b cross. Each runs level at its row from the
 *  edge to its dot's upright, then along that upright to the dot. */
function cross(a: Placed, b: Placed): boolean {
  const over = (p: Placed, q: Placed) => {
    // q's upright stands between the edge and p's dot, and p's level run is at a height q's upright covers
    const between = p.left ? q.x < p.x : q.x > p.x;
    return between && p.row! >= Math.min(q.row!, q.y) && p.row! <= Math.max(q.row!, q.y);
  };
  return over(a, b) || over(b, a);
}

/** Any two lines of one edge that cross change rows, until none do. Each
 *  change makes the lines shorter taken together, so it comes to an end. */
function untangle(told: Placed[]) {
  for (let pass = 0, moved = true; moved && pass < 200; pass++) {
    moved = false;
    for (let a = 0; a < told.length; a++)
      for (let b = a + 1; b < told.length; b++)
        if (cross(told[a], told[b])) {
          [told[a].row, told[b].row] = [told[b].row, told[a].row];
          moved = true;
        }
  }
}

/** The labels are drawn as large as they can be without costing the object more than a twentieth
 *  of its size, a label its place or its whole width, or a stretch the room for its name: a plan with
 *  six names has room for larger ones than one with forty. */
const SIZES = [1.6, 1.45, 1.3, 1.15];
/** How wide a label is at the least size that can be read, in hundredths of the screen's height, on so many lines,
 *  where the readings of its edge share a width of `reads` ems. */
type LabelWide = (point: PlanPoint, lines: number, reads: number) => number;
function arrange(views: View[], W: number, H: number, vh: number, long: LabelWide): Arranged {
  const usual = arrangeAt(views, W, H, vh, 1);
  const spans = (a: Arranged) => Math.min(Infinity, ...a.views.flatMap((v) => v.spans.map((s) => s.labelW)));
  const told = (a: Arranged) => a.views.reduce((n, v) => n + v.placed.filter((p) => p.row !== undefined).length, 0);
  for (const big of SIZES) {
    const larger = arrangeAt(views, W, H, vh, big);
    if (!larger.tight && larger.scale >= usual.scale * 0.95 && told(larger) === told(usual) && spans(larger) >= spans(usual) * 0.95) return larger;
  }
  // A label too long for its column at the least size that can be read:
  // higher rows, with such a label on two lines, while every label keeps its
  // place; then wider columns, whatever that costs the object; then both
  const holds = (a: Arranged) =>
    a.views.every((v) => v.placed.every((p) => p.row === undefined || long(p.point, a.pitch > PITCH ? 2 : 1, (p.left ? a.left : a.right).reads) * vh <= (p.left ? a.left : a.right).width));
  if (holds(usual)) return usual;
  const others = [
    { pitch: PITCH_TWO },
    { pitch: PITCH, need: (p: PlanPoint, reads: number) => long(p, 1, reads) * vh },
    { pitch: PITCH_TWO, need: (p: PlanPoint, reads: number) => long(p, 2, reads) * vh },
  ].map(({ pitch, need }) => arrangeAt(views, W, H, vh, 1, pitch, need));
  return others.find((a) => holds(a) && told(a) === told(usual)) ?? others[1];
}

/** Where everything is, in a room of W by H pixels on a screen 100 `vh` high, with labels `big` times small print
 *  in rows `row` high. `need`: how wide a label must be, in pixels; its column is then that wide, up to the most a
 *  column may have, whatever that costs the object. */
function arrangeAt(views: View[], W: number, H: number, vh: number, big: number, row = PITCH, need?: (p: PlanPoint, reads: number) => number): Arranged {
  const pitch = row * vh * big;
  const onLeft = (v: View, p: PlanPoint) => p.at[0] < v.dw / 2;

  // ---- the label columns at the two edges ----
  // A column's width is guessed from its longest name and longest reading (a capital here is 0.45 of its
  // height wide, 0.5 with its spacing); a label that is wider is drawn smaller. An edge's readings share
  // one width, so its names end, or begin, at one upright.
  let tight = false;
  const want: number[] = [];
  const column = (left: boolean): Column => {
    const points = views.flatMap((v) => v.points.filter((p) => onLeft(v, p) === left));
    const name = Math.max(0, ...points.map((p) => p.label.length + (p.box ? 1.5 : 0)));
    const reads = Math.max(0, ...points.map((p) => p.reading?.length ?? 0)) * 0.5;
    const width = points.length ? (name * 0.45 + 0.6 + (reads ? reads + 0.7 : 0)) * 1.7 * vh * big : 0;
    if (width > W * 0.28) tight = true;
    want.push(Math.min(W * 0.4, need ? Math.max(0, ...points.map((p) => need(p, reads))) : width * LABEL_LEAST));
    return { reads, width: Math.min(W * 0.28, width) };
  };
  const left = column(true);
  const right = column(false);
  const inset = (c: Column) => (c.width ? c.width + (LEAD + 2 * TURN) * vh : LINE * vh);

  // ---- the views, one under the other, to one scale, as large as the room allows ----
  // The first view's name is under it and the second's over it, in the band between the two, where few lines run
  const names = views.map((v) => (v.name ? NAME * vh : 0));
  // Brackets stand against the object, over it and under it
  const band = (v: View, side: "above" | "below") => Math.max(0, ...v.spans.filter((s) => s.side === side).map((s) => s.lane + 1)) * LANE * vh;
  let over = views.map((v) => band(v, "above"));
  let under = views.map((v) => band(v, "below"));
  let bands = [...over, ...under].reduce((a, b) => a + b, 0);
  // Too low a room for them: the object and its points come first
  if (bands > 0.3 * H) {
    [bands, over, under] = [0, views.map(() => 0), views.map(() => 0)];
    views = views.map((v) => ({ ...v, spans: [] }));
  }
  const between = views.length > 1 ? APART * vh : 0;
  const roomH = Math.max(1, H - 2 * LINE * vh - between - bands - names.reduce((a, b) => a + b, 0));
  // Where a column at its usual most would draw its longest label under LABEL_LEAST, it takes what width
  // the object and the views' names can spare: up to a seventh of the object, and none of one with
  // brackets, whose names need its length
  const wide = Math.max(...views.map((v) => v.dw));
  const now = Math.min((W - inset(left) - inset(right)) / wide, roomH / views.reduce((a, v) => a + v.dh, 0));
  const keep = Math.max(now * wide * (views.some((v) => v.spans.length) ? 1 : 0.86), ...views.map((v) => (v.name ? (v.name.length * 0.6 * 1.6 + 6) * vh : 0)));
  const more = [left, right].map((c, i) => Math.max(0, want[i] - c.width));
  const spareW = need ? 1 : within((W - inset(left) - inset(right) - keep) / Math.max(1, more[0] + more[1]), 0, 1);
  [left, right].forEach((c, i) => (c.width += more[i] * spareW));
  const roomW = Math.max(1, W - inset(left) - inset(right));
  const scale = Math.min(roomW / Math.max(...views.map((v) => v.dw)), roomH / views.reduce((a, v) => a + v.dh, 0));
  const spare = roomH - views.reduce((a, v) => a + v.dh * scale, 0);
  // Height to spare goes round each view alike
  const top = LINE * vh + spare / (2 * views.length);
  const split = views.length > 1 ? top + over[0] + views[0].dh * scale + under[0] + names[0] + (between + spare / 2) / 2 : H;

  return {
    scale,
    pitch: row,
    big,
    tight,
    left,
    right,
    views: views.map((v, i) => {
      const [w, h] = [v.dw * scale, v.dh * scale];
      const x = inset(left) + (roomW - w) / 2;
      const y = i === 0 ? top + over[0] : H - top - under[i] - h;
      const nameY = i === 0 ? y + h + under[0] : y - over[i] - names[i];

      const placed: Placed[] = v.points.map((point) => ({
        point,
        x: x + within(point.at[0], 0, v.dw) * scale,
        y: y + within(point.at[1], 0, v.dh) * scale,
        left: onLeft(v, point),
        above: (point.list ?? (point.at[1] < v.dh / 2 ? "above" : "below")) === "above",
      }));
      for (const above of [true, false]) spread(placed.filter((p) => p.above === above), x, x + w, BESIDE * vh);

      // ---- which points are named at each edge: this view's labels keep to its share of the height ----
      const from = i === 0 ? 0 : split + pitch / 2;
      const to = views.length > 1 && i === 0 ? split - pitch / 2 : H;
      const rows = Math.max(0, Math.floor((to - from) / pitch));
      const edges = [true, false].map((side) =>
        placed
          .filter((p) => p.left === side)
          .sort((a, b) => rank(a.point) - rank(b.point))
          .slice(0, rows),
      );
      const most = (count: (told: Placed[]) => number) => Math.max(...edges.map(count));
      const all = most((told) => told.length);
      const up = most((told) => told.filter((p) => p.above).length);
      const down = most((told) => told.filter((p) => !p.above).length);

      // ---- the stacks: as near the object as they can stand, level with each other across it at their outer ends ----
      let first = Math.max(from, Math.min(y - over[i] - (up + 0.5) * pitch, to - all * pitch));
      let last = Math.min(to, Math.max(y + h + under[i] + (down + 0.5) * pitch, first + all * pitch));
      const drawn = edgesOf(v, x, y, scale);
      const stand = (first: number, last: number) => {
        for (const told of edges) {
          const stack = (above: boolean) => told.filter((p) => p.above === above).sort((a, b) => a.y - b.y);
          stack(true).forEach((p, k) => (p.row = first + (k + 0.5) * pitch));
          stack(false).reverse().forEach((p, k) => (p.row = last - (k + 0.5) * pitch));
          untangle(told);
        }
        return along(edges.flat(), drawn, 0.8 * vh);
      };
      // Where there is height to spare, each stack in turn moves inward by up to a row, to where the fewest of
      // its lines run along an edge of the object
      let least = stand(first, last);
      for (const end of [1, -1]) {
        const [a, b, free] = [first, last, last - first - all * pitch];
        for (let by = pitch / 8; by <= Math.min(pitch, free); by += pitch / 8) {
          const [tryFirst, tryLast] = end === 1 ? [a + by, b] : [a, b - by];
          const got = stand(tryFirst, tryLast);
          if (got < least - 1) [least, first, last] = [got, tryFirst, tryLast];
        }
      }
      stand(first, last);

      // ---- the brackets: each label stands in its bracket's line, where the fewest lines to points pass it ----
      const spans = v.spans.map(({ span, side, lane }): Bracket => {
        const [from, to] = [x + within(span.from, 0, v.dw) * scale, x + within(span.to, 0, v.dw) * scale];
        const level = side === "above" ? y - (lane + 0.5) * LANE * vh : y + h + (lane + 0.5) * LANE * vh;
        const labelW = Math.min(Math.max(0, to - from - 2.4 * vh), (span.label.length * 0.52 * 1.7 + 1.6) * vh);
        const passes = placed.filter((p) => p.row !== undefined && Math.min(p.row, p.y) < level + vh && Math.max(p.row, p.y) > level - vh).map((p) => p.x);
        const [lo, hi] = [from + 1.2 * vh + labelW / 2, to - 1.2 * vh - labelW / 2];
        const mid = (from + to) / 2;
        let best = { at: mid, hits: Infinity };
        for (let k = 0; k <= 40; k++) {
          const at = mid + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * ((hi - lo) / 40);
          const hits = passes.filter((p) => Math.abs(p - at) < labelW / 2 + 0.5 * vh).length;
          if (hits < best.hits) best = { at, hits };
        }
        return { span, y: level, from, to, turn: side === "above" ? 1 : -1, labelX: best.at, labelW };
      });

      // ---- the view's name: in the middle, unless a line that passes its height comes too near ----
      const half = ((v.name?.length ?? 0) * 0.57 * 1.6 * vh) / 2 + 3 * vh;
      const near = placed.filter((p) => p.row !== undefined && Math.max(p.row, p.y) > nameY && Math.min(p.row, p.y) < nameY + names[i]);
      const lo = Math.max(x, ...near.filter((p) => p.left).map((p) => p.x)) + half;
      const hi = Math.min(x + w, ...near.filter((p) => !p.left).map((p) => p.x)) - half;
      return { x, y, nameX: lo <= hi ? within(x + w / 2, lo, hi) : (lo + hi) / 2, nameY, placed, spans };
    }),
  };
}

function shape(s: PlanShape, key: number | string, className?: string): ReactNode {
  if ("box" in s) {
    const [x, y, w, h] = s.box;
    return <rect key={key} className={className} x={x} y={y} width={Math.max(0, w)} height={Math.max(0, h)} rx={s.round ?? 0} />;
  }
  if ("circle" in s) return <circle key={key} className={className} cx={s.circle[0]} cy={s.circle[1]} r={Math.max(0, s.circle[2])} />;
  return <polygon key={key} className={className} points={s.poly.map((p) => p.join(",")).join(" ")} />;
}

/** A bracket's name is never drawn smaller than this share of its size:
 *  1.2 of the screen's hundredths, the least that is read across a room. */
const SPAN_LEAST = 0.75;
let pen: CanvasRenderingContext2D | null | undefined; // for measuring a name before it is placed

/** A name on two lines, broken at the space that leaves the longer line shortest. */
function twoLines(name: string): [string, string] | null {
  const words = name.trim().split(/\s+/);
  if (words.length < 2) return null;
  let best: [string, string] | null = null;
  for (let i = 1; i < words.length; i++) {
    const pair: [string, string] = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    if (!best || Math.max(pair[0].length, pair[1].length) < Math.max(best[0].length, best[1].length)) best = pair;
  }
  return best;
}

/** A bracket's name, in a box set into its line. A name too long for that
 *  box at its least size takes the bracket's whole length instead, with its
 *  letters closed up: the box then stands for the stretch. Longer still, it
 *  stands on two lines in a higher box; and a name that is too long even so
 *  has a box as wide as its words, wider than its stretch, kept inside the
 *  widget. It is never cut: the owner, 2026-12-26, "It either needs to
 *  shrink text, wrap lines, or put a different bar around it." (Its letters
 *  are already the least that is read, so they are not drawn smaller.) */
function SpanName({ at, vh, wide }: { at: Bracket; vh: number; wide: number }) {
  const [tight, setTight] = useState(false);
  const [lines, setLines] = useState(false);
  const [shift, setShift] = useState(0);
  // The fit starts again from the usual size when the box changes: its text is only what it goes by
  const [ref, fit] = useFit<HTMLSpanElement>(`${at.span.label}${tight ? " (whole bracket)" : ""}`, SPAN_LEAST);
  // After every drawing, with no list, on purpose: the box is fitted by another
  // hook, and what that leaves is read here. It ends by itself: each of the
  // three is set only when it differs
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (pen === undefined) pen = document.createElement("canvas").getContext("2d");
    const type = getComputedStyle(el);
    const size = 1.6 * vh * SPAN_LEAST;
    let need = at.span.label.length * 0.52 * size;
    if (pen) {
      pen.font = `${type.fontWeight} ${size}px ${type.fontFamily}`;
      need = pen.measureText(at.span.label.toLocaleUpperCase()).width;
    }
    // Its letters' spacing and the box's padding, as the stylesheet sets them
    const now = need + at.span.label.length * 0.04 * size + vh > Math.max(0, at.to - at.from - 2.4 * vh);
    if (now !== tight) setTight(now);
    // Closed up over the whole bracket and still too long (0.4 vh is that box's padding)
    const over = now && need + 0.4 * vh + 2 > at.to - at.from;
    if (over !== lines) setLines(over);
    // A box wider than its bracket is kept inside the widget
    const half = el.offsetWidth / 2;
    const mid = (at.from + at.to) / 2;
    const moved = over ? Math.max(half - mid, 0) + Math.min(wide - half - mid, 0) : 0;
    if (Math.abs(moved - shift) > 0.5) setShift(moved);
  });
  const pair = lines ? twoLines(at.span.label) : null;
  const place = lines
    ? { left: (at.from + at.to) / 2 + shift, minWidth: at.to - at.from }
    : tight
      ? { left: (at.from + at.to) / 2, width: at.to - at.from }
      : { left: at.labelX, width: at.labelW };
  return (
    <span ref={ref} className={`lw-cp-span ${tight ? "tight" : ""} ${lines ? "lines" : ""} ${at.span.state ? stateClass(at.span.state) : ""}`} style={{ ...place, top: at.y, ...fit }}>
      <span className="lw-fit">
        {pair ? (
          <>
            {pair[0]}
            <br />
            {pair[1]}
          </>
        ) : (
          at.span.label
        )}
      </span>
    </span>
  );
}

/** `two`: too long for its column on one line, and its row is high enough for two. */
function Label({ point, style, reads, two }: { point: PlanPoint; style: CSSProperties; reads: number; two: boolean }) {
  const [ref, fit] = useFit<HTMLSpanElement>(`${point.label} ${point.reading ?? ""}${two ? " (two lines)" : ""}`, 0.1); // never cut
  const pair = two ? twoLines(point.label) : null;
  return (
    <span ref={ref} className={`lw-cp-label ${two ? "two" : ""} ${style.right === 0 ? "at-right" : ""} ${point.box ? "boxed" : ""} ${point.state ? stateClass(point.state) : ""}`} style={{ ...style, ...fit }}>
      <span className="lw-fit">
        {pair ? (
          <span>
            {pair[0]}
            <br />
            {pair[1]}
          </span>
        ) : (
          point.label
        )}
        {point.reading && <b style={{ minWidth: `${reads}em` }}>{point.reading}</b>}
      </span>
    </span>
  );
}

/** The object and its callouts, in a frame's body at grid row `row`. */
export function CalloutPlan({ row, data }: { row: number | string; data: CalloutPlanData }) {
  const box = useRef<HTMLDivElement>(null);
  // The box's width and height and the window's height, in pixels: every place is worked out from these three
  const [size, setSize] = useState<[number, number, number]>([0, 0, 1080]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () =>
      setSize((was) => (was[0] === el.clientWidth && was[1] === el.clientHeight && was[2] === window.innerHeight ? was : [el.clientWidth, el.clientHeight, window.innerHeight]));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    window.addEventListener("resize", read);
    return () => {
      watch.disconnect();
      window.removeEventListener("resize", read);
    };
  }, []);

  const [W, H] = size;
  const vh = size[2] / 100;
  const views = useMemo(() => viewsOf(data), [data]);
  const face = useFace(box);
  /** The box round a boxed label is 0.9 of its size wider, the space before a reading 0.7. */
  const long: LabelWide = (p, lines, shared) => {
    const run = (text: string) => face(text, 0.05);
    const reads = p.reading ? Math.max(shared, run(p.reading)) + 0.75 : 0;
    return ((lines > 1 ? linesWide(p.label, lines, run) : run(p.label)) + reads + (p.box ? 0.9 : 0)) * READ + 0.1;
  };
  // What the typeface gives changes when it arrives: the longest label's width says that it has
  const longest = Math.max(0, ...views.flatMap((v) => v.points.map((p) => long(p, 1, 0))));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const plan = useMemo(() => (W > 0 && H > 0 && views.length > 0 ? arrange(views, W, H, vh, long) : null), [views, W, H, vh, longest]);

  let drawing: ReactNode = null;
  let labels: ReactNode = null;
  if (plan) {
    const placed = plan.views.flatMap((v) => v.placed);

    /** Level from the label, one round turn, upright to the dot. */
    const path = (p: Placed): string => {
      const from = p.left ? plan.left.width + LEAD * vh : W - plan.right.width - LEAD * vh;
      const r = Math.min(TURN * vh, Math.abs(p.y - p.row!) / 2, Math.abs(p.x - from) / 2);
      const toward = p.x > from ? 1 : -1;
      const down = p.y > p.row! ? 1 : -1;
      return r < 0.5 ? `M${from},${p.row} H${p.x} V${p.y}` : `M${from},${p.row} H${p.x - toward * r} Q${p.x},${p.row} ${p.x},${p.row! + down * r} V${p.y}`;
    };

    drawing = (
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
        {views.map((v, i) => (
          <g key={i} transform={`translate(${plan.views[i].x} ${plan.views[i].y}) scale(${plan.scale})`}>
            <g className="lw-cp-edge">{v.body.map((s, k) => shape(s, k))}</g>
            <g className="lw-cp-fill">{v.body.map((s, k) => shape(s, k))}</g>
            {v.parts.map((part) => shape(part.shape, part.id, `lw-cp-part ${part.line === "strong" ? "strong" : ""} ${part.state ? stateClass(part.state) : ""}`))}
          </g>
        ))}
        {plan.views.flatMap((v, i) =>
          v.spans.map((b) => (
            <path
              key={`span-${i}-${b.span.id}`}
              className={`lw-cp-bracket ${b.span.state ? stateClass(b.span.state) : ""}`}
              d={`M${b.from} ${b.y + b.turn * 1.1 * vh} V${b.y} H${b.to} V${b.y + b.turn * 1.1 * vh}`}
            />
          )),
        )}
        {/* What is in trouble is drawn last, over the rest */}
        {[...placed]
          .sort((a, b) => rank(b.point) - rank(a.point))
          .map((p, k) => (
            <g key={k} className={`lw-cp-call ${p.point.state ? stateClass(p.point.state) : ""}`}>
              {p.row !== undefined && <path d={path(p)} />}
              <circle cx={p.x} cy={p.y} r={0.45 * vh} />
            </g>
          ))}
      </svg>
    );
    labels = (
      <>
        {placed.map(
          (p, k) =>
            p.row !== undefined && (
              <Label
                key={k}
                point={p.point}
                reads={p.left ? plan.left.reads : plan.right.reads}
                two={plan.pitch > PITCH && long(p.point, 1, (p.left ? plan.left : plan.right).reads) * vh > (p.left ? plan.left : plan.right).width}
                style={{
                  top: p.row - (plan.pitch * vh * plan.big) / 2,
                  height: plan.pitch * vh * plan.big,
                  ["--big" as string]: plan.big,
                  ...(p.left ? { left: 0, width: plan.left.width, justifyContent: "flex-end" } : { right: 0, width: plan.right.width, justifyContent: "flex-start" }),
                }}
              />
            ),
        )}
        {plan.views.flatMap((v, i) => v.spans.map((b) => <SpanName key={`span-${i}-${b.span.id}`} at={b} vh={vh} wide={W} />))}
        {views.map(
          (v, i) =>
            v.name && (
              <span key={`name-${i}`} className="lw-cp-view" style={{ left: plan.views[i].nameX, top: plan.views[i].nameY, height: NAME * vh }}>
                <span>{v.name}</span>
              </span>
            ),
        )}
      </>
    );
  }

  return (
    <div ref={box} className="lc-b lw-cp" style={{ gridRow: row }}>
      {drawing}
      {labels}
      {views.length === 0 && <span className="lc-line t-idle lw-cp-none">{data.empty ?? "Nothing to show"}</span>}
    </div>
  );
}
