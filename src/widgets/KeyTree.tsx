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
import { useWords } from "./fit";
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
  const ref = useWords<HTMLSpanElement>(`${node.label}|${node.value ?? ""}`, { min: 0.5, stacked: true, high: (el) => el.parentElement!.clientHeight - ((el.parentElement!.matches(".open") ? 1.1 : 0.3) * window.innerHeight) / 100 });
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
  const roots = data.roots.slice(0, 4);
  const blocks: Placed[] = [];
  const lines: Line[] = [];
  const gates: Gate[] = [];

  if (w > 0 && h > 0 && roots.length > 0) {
    const gap = vh;
    const ends = Math.max(roots.length, Math.floor((w + gap) / (NARROW * vh + gap)));
    // Each root has the ends it needs, and no more than its share when there are too many
    const wants = roots.map((r) => Math.max(prune(r.above ?? [], 99, 0).ends, prune(r.feeds ?? [], 99, 0).ends));
    let shares = [...wants];
    while (shares.reduce((a, b) => a + b, 0) > ends) shares[shares.indexOf(Math.max(...shares))] -= 1;
    const total = shares.reduce((a, b) => a + b, 0);
    const slot = Math.min((w + gap) / total, 26 * vh);
    const left = (w + gap - slot * total) / 2;

    // Tiers: a root is half as high again as the rest; the lines between take what is left, within reason
    const up = Math.max(...roots.map((r) => depthOf(r.above)));
    const down = Math.max(...roots.map((r) => depthOf(r.feeds)));
    const joins = up + down;
    const two = [...roots, ...roots.flatMap((r) => [...(r.above ?? []), ...(r.feeds ?? [])])].some((n) => n.value);
    const tall = Math.min((two ? 6.4 : 4.4) * vh, h / (1.5 + joins * 1.9));
    const join = joins ? Math.min(8 * vh, (h - tall * (1.5 + joins)) / joins) : 0;
    const high = tall * (1.5 + joins) + join * joins;
    const top = (h - high) / 2;
    const mid = top + up * (tall + join);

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
