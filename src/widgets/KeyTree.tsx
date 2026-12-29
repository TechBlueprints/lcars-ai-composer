/**
 * Key tree: one thing that feeds several, each of which may feed more,
 * drawn as tiers of blocks joined by thin lines. A branch that can be
 * switched has a small gate in its line, closed or open; what is live is
 * joined by a bright line and what is cut off by a dim one. Roots can
 * stand at the top, or in the middle and feed both ways.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/key-tree.md. Data: guide/widgets/key-tree.schema.json.
 */

import type { CSSProperties, ReactNode } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { linesWide, useFace } from "./face";
import { READ, useWords } from "./fit";
import { useRoom } from "./room";
import "./KeyTree.css";

export interface TreeNode {
  id: string;
  label: string;
  /** A reading under its name. */
  value?: string;
  /** Given: this branch can be switched, and is on or off. */
  on?: boolean;
  state?: State;
  about?: Subject;
  /** What it feeds. */
  feeds?: TreeNode[];
}

export interface TreeRoot extends TreeNode {
  /** What it feeds upward, where the roots stand in the middle. */
  above?: TreeNode[];
}

export interface KeyTreeData {
  /** One to four sources, side by side. */
  roots: TreeRoot[];
  empty?: string;
}

const DEEP = 3; // tiers under a root
const NARROW = 6.2; // the least a block is wide, in vh
const WORDS = 2.1; // a block's words at their full size, in vh (KeyTree.css)
const LEAST = READ; // the least size they can be read at, in vh
/** What a block keeps free round its words, in vh: over and under them (an
 *  outline's is thicker), and beside them. */
const [FREE, FREE_OPEN, BESIDE] = [0.3, 1.1, 1.3];
const JOIN = 2.4; // the least the lines between two tiers are high, in vh
/** Whether a block is drawn as an outline: it can be switched, and is off. */
const isOpen = (node: TreeNode) => node.on === false && node.state !== "idle";

/** The least width at which a block's words can be read, in vh: its name
 *  and its value on as many lines as its height holds at the least size,
 *  the value on lines of its own. 0 where its height holds too few: no
 *  width would help it. `wide` is a text's width in its own size. */
function leastWide(node: TreeNode, high: number, wide: (text: string) => number): number {
  // fit.css: lines stand 1.05 of their size apart; KeyTree.css: a tenth of it under them
  const lines = Math.floor((high - (isOpen(node) ? FREE_OPEN : FREE) - 0.1 * LEAST) / (1.05 * LEAST));
  const value = node.value ? 1 : 0;
  if (lines < 1 + value) return 0;
  let need = Infinity;
  for (let name = 1; name <= lines - value; name++) need = Math.min(need, Math.max(linesWide(node.label, name, wide), value ? linesWide(node.value!, lines - name, wide) : 0));
  return need * LEAST + BESIDE + (isOpen(node) ? 0.6 : 0);
}

/** The least height at which a block's words can be read, in vh: a line for
 *  its name and one for its value. */
const leastHigh = (node: TreeNode) => (isOpen(node) ? FREE_OPEN : FREE) + (0.1 + 1.05 * (node.value ? 2 : 1)) * LEAST + 0.02;

interface Placed {
  node: TreeNode;
  x: number;
  y: number;
  w: number;
  h: number;
  live: boolean;
  more?: boolean;
}
interface Line {
  d: string;
  live: boolean;
  state?: State;
}
interface Gate {
  x: number;
  y: number;
  w: number;
  h: number;
  on: boolean;
  live: boolean;
  up: boolean;
  state?: State;
}

const depthOf = (nodes: TreeNode[] | undefined, d = 0): number => (d >= DEEP || !nodes?.length ? 0 : 1 + Math.max(...nodes.map((n) => depthOf(n.feeds, d + 1))));

/** The tree with at most `room` ends: a block that would go over gives way to one that counts them. */
function prune(nodes: TreeNode[], room: number, d: number): { nodes: TreeNode[]; ends: number } {
  const out: TreeNode[] = [];
  let used = 0;
  for (let i = 0; i < nodes.length; i++) {
    const later = nodes.length - i - 1;
    const free = room - used - (later > 0 ? 1 : 0);
    if (free < 1) {
      out.push({ id: `more-${nodes[i].id}`, label: `+${nodes.length - i}`, state: "idle" });
      return { nodes: out, ends: used + 1 };
    }
    const feeds = d < DEEP - 1 && nodes[i].feeds?.length ? prune(nodes[i].feeds!, free, d + 1) : undefined;
    out.push({ ...nodes[i], feeds: feeds?.nodes });
    used += Math.max(1, feeds?.ends ?? 1);
  }
  return { nodes: out, ends: Math.max(1, used) };
}

function Block({ placed, press }: { placed: Placed; press?: () => void }) {
  const { node, live } = placed;
  // On one line down to the least size that can be read, then on more lines
  const ref = useWords<HTMLSpanElement>(`${node.label}|${node.value ?? ""}`, { min: LEAST / WORDS, stacked: true, high: (el) => el.parentElement!.clientHeight - ((el.parentElement!.matches(".open") ? FREE_OPEN : FREE) * window.innerHeight) / 100 });
  const can = node.on !== undefined && node.state !== "idle";
  // One that can be switched is a touch block, filled while on; one that is cut off from its source is off
  const trouble = node.state !== undefined && !["normal", "active", "idle"].includes(node.state);
  const kind = can && press && !trouble ? "lc-key s-talk" : `label shade-0 ${node.about ? `s-${node.about}` : ""}`;
  const state = node.state && node.state !== "normal" ? node.state : live ? "normal" : "idle";
  const open = can && node.on === false;
  const classes = `lw-tree-blk lc-blk ${kind} ${stateClass(can && press && state === "idle" ? "normal" : state)} ${open ? "open" : ""} ${node.value ? "two" : ""}`;
  const style: CSSProperties = { left: placed.x - placed.w / 2, top: placed.y, width: placed.w, height: placed.h };
  const inside: ReactNode = (
    <>
      {open && <i />}
      <span ref={ref} className="lw-tree-words">
        <span className="lw-fit">
          {node.label}
          {node.value && <b>{node.value}</b>}
        </span>
      </span>
    </>
  );
  return can && press ? (
    <button type="button" className={classes} style={style} aria-pressed={node.on} onClick={press}>
      {inside}
    </button>
  ) : (
    <div className={classes} style={style}>
      {inside}
    </div>
  );
}

/** A key tree in a frame's body, over the rows `row` spans. */
export function KeyTree({ row, data, onSwitch }: { row: number | string; data: KeyTreeData; onSwitch?: (id: string, on: boolean) => void }) {
  const [box, { w, h, vh }] = useRoom<HTMLDivElement>();
  const face = useFace(box);
  const roots = data.roots.slice(0, 4);
  let blocks: Placed[] = [];
  let lines: Line[] = [];
  let gates: Gate[] = [];

  if (w > 0 && h > 0 && roots.length > 0) {
    const gap = vh;
    // Each root has the ends it needs, and no more than its share when there are too many
    const wants = roots.map((r) => Math.max(prune(r.above ?? [], 99, 0).ends, prune(r.feeds ?? [], 99, 0).ends));

    // Tiers: a root is half as high again as the rest; the lines between take what is left, within reason
    const up = Math.max(...roots.map((r) => depthOf(r.above)));
    const down = Math.max(...roots.map((r) => depthOf(r.feeds)));
    const joins = up + down;
    const two = [...roots, ...roots.flatMap((r) => [...(r.above ?? []), ...(r.feeds ?? [])])].some((n) => n.value);
    const usual = Math.min((two ? 6.4 : 4.4) * vh, h / (1.5 + joins * 1.9));
    // In a low room that leaves a block too low for its lines at the least
    // size that can be read, the lines between give way to it, down to JOIN
    const words = (nodes: TreeNode[] | undefined, d = 0): number => (d >= DEEP || !nodes?.length ? 0 : Math.max(...nodes.map((n) => Math.max(leastHigh(n), words(n.feeds, d + 1)))));
    const need = Math.max(...roots.flatMap((r) => [leastHigh(r) / 1.5, words(r.above), words(r.feeds)])) * vh;
    const tall = need > usual && need * (1.5 + joins) + joins * JOIN * vh <= h ? need : usual;
    const join = joins ? Math.min(8 * vh, (h - tall * (1.5 + joins)) / joins) : 0;
    const high = tall * (1.5 + joins) + join * joins;
    const top = (h - high) / 2;
    const mid = top + up * (tall + join);

    /** The tree with room for `ends` ends side by side. */
    const lay = (ends: number) => {
      const blocks: Placed[] = [];
      const lines: Line[] = [];
      const gates: Gate[] = [];
      let shares = [...wants];
      while (shares.reduce((a, b) => a + b, 0) > ends) shares[shares.indexOf(Math.max(...shares))] -= 1;
      const total = shares.reduce((a, b) => a + b, 0);
      const slot = Math.min((w + gap) / total, 26 * vh);
      const left = (w + gap - slot * total) / 2;

      const branch = (nodes: TreeNode[], from: number, slots: number, parent: Placed, d: number, dir: 1 | -1) => {
        const cut = prune(nodes, slots, d);
        const each = (slots / cut.ends) * slot;
        const wide = Math.min(each, 26 * vh);
        let at = from + (slots * slot - wide * cut.ends) / 2;
        const y = dir === 1 ? parent.y + parent.h + join : parent.y - join - tall;
        const near = dir === 1 ? parent.y + parent.h + 0.5 * vh : parent.y - 0.5 * vh;
        const bus = near + dir * join * 0.26;
        const far = dir === 1 ? y - 0.5 * vh : y + tall + 0.5 * vh;
        const placed = cut.nodes.map((node) => {
          const n = Math.max(1, node.feeds?.length ? prune(node.feeds, 99, d + 1).ends : 1);
          const p: Placed = { node, x: at + (n * wide - gap) / 2, y, w: n * wide - gap, h: tall, live: parent.live && node.on !== false && node.state !== "idle", more: node.id.startsWith("more-") };
          at += n * wide;
          if (node.feeds?.length) branch(node.feeds, p.x - p.w / 2, n * (wide / slot), p, d + 1, dir);
          return p;
        });
        // The bus under a parent, bright as far as the farthest live branch on each side
        const reach = (some: Placed[], live: boolean, state?: State) => {
          if (!some.length) return;
          const xs = [parent.x, ...some.map((p) => p.x)];
          lines.push({ d: `M${parent.x} ${near} V${bus} M${Math.min(...xs)} ${bus} H${Math.max(...xs)}`, live, state });
        };
        reach(placed, false);
        reach(placed.filter((p) => p.live), true);
        placed.forEach((p) => {
          blocks.push(p);
          const [a, b] = [bus, far];
          const worry = p.node.state && !["normal", "active", "idle"].includes(p.node.state) ? p.node.state : undefined;
          if (p.node.on === undefined) lines.push({ d: `M${p.x} ${a} V${b}`, live: p.live, state: worry });
          else {
            // The gate stands in the drop, joined above and below
            const g = Math.min(Math.abs(b - a) * 0.62, 3.4 * vh);
            const c = (a + b) / 2;
            lines.push({ d: `M${p.x} ${a} V${c - (dir * g) / 2}`, live: parent.live, state: worry }, { d: `M${p.x} ${c + (dir * g) / 2} V${b}`, live: p.live, state: worry });
            gates.push({ x: p.x, y: c, w: Math.min(g * 1.2, p.w), h: g, on: p.node.on, live: parent.live, up: dir === -1, state: worry });
          }
        });
      };

      let at = left;
      roots.forEach((root, i) => {
        const wide = shares[i] * slot;
        const p: Placed = { node: root, x: at + (wide - gap) / 2, y: mid, w: Math.min(wide - gap, 34 * vh), h: tall * 1.5, live: root.on !== false && root.state !== "idle" };
        blocks.push(p);
        if (root.above?.length) branch(root.above, at, shares[i], p, 0, -1);
        if (root.feeds?.length) branch(root.feeds, at, shares[i], p, 0, 1);
        at += wide;
      });
      return { blocks, lines, gates };
    };

    // As many ends as blocks of the least width allow. Where a name could
    // not be read in a block that narrow, fewer: as many as leave every
    // block the width its words need at the least size that can be read,
    // and the ends left out are counted ("+4"). Where no number of ends
    // does that (the room is too low for the lines, or narrower than one
    // name), all that fit stay, and their words are as small as they must be
    const most = Math.max(roots.length, Math.floor((w + gap) / (NARROW * vh + gap)));
    const widths = new Map<string, number>();
    const wide = (text: string) => widths.get(text) ?? (widths.set(text, face(text, 0.04)), widths.get(text)!);
    const needs = new Map<TreeNode, number>();
    // No block is wider than 26, or a root than 34: a name that needs more is drawn smaller at any number of ends
    const read = (p: Placed) => p.more || p.w + 0.5 >= Math.min(needs.get(p.node) ?? (needs.set(p.node, leastWide(p.node, p.h / vh, wide)), needs.get(p.node)!), 25) * vh;
    let laid = lay(most);
    for (let ends = most; ends >= roots.length; ends--) {
      const now = ends === most ? laid : lay(ends);
      if (!now.blocks.every(read)) continue;
      laid = now;
      break;
    }
    ({ blocks, lines, gates } = laid);
  }
  // Bright lines lie over dim ones, and what is in trouble over both
  const order = (l: Line) => (l.state ? 2 : l.live ? 1 : 0);
  return (
    <div className="lc-b lw-tree" style={{ gridRow: row }}>
      <div ref={box} className="lw-tree-room">
        {w > 0 && (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
            {[...lines].sort((a, b) => order(a) - order(b)).map((l, i) => (
              <path key={i} className={`lw-tree-line ${l.live ? "live" : ""} ${l.state ? stateClass(l.state) : ""}`} d={l.d} />
            ))}
            {gates.map((g, i) => {
              const [a, b] = [g.y - g.h / 2, g.y + g.h / 2];
              // Open: the blade hangs from the side the feed comes from, off the line
              const hinge = g.up ? b : a;
              const tip = g.up ? a : b;
              return (
                <g key={i} className={`lw-tree-gate ${g.on ? "on" : ""} ${g.live ? "live" : ""} ${g.state ? stateClass(g.state) : ""}`}>
                  <rect x={g.x - g.w / 2} y={a} width={g.w} height={g.h} rx={0.35 * vh} />
                  <path d={g.on ? `M${g.x} ${a} V${b}` : `M${g.x} ${hinge} L${g.x + g.w * 0.34} ${hinge + (tip - hinge) * 0.72}`} />
                </g>
              );
            })}
          </svg>
        )}
        {blocks.map((p) => (
          <Block key={p.node.id} placed={p} press={onSwitch && p.node.on !== undefined ? () => onSwitch(p.node.id, !p.node.on) : undefined} />
        ))}
        {roots.length === 0 && <span className="lw-tree-none">{data.empty ?? "Nothing to show"}</span>}
      </div>
    </div>
  );
}
