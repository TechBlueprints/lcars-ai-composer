/**
 * Key fan: groups and what is in them, cut as slices of rings round a
 * dial. The inner ring is the groups; what a group holds stands outside
 * it, over the same angle, and what that holds outside again. The dial in
 * the middle carries one reading, and small keys can stand on the curve in
 * a gap at the foot.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/key-fan.md. Data: guide/widgets/key-fan.schema.json.
 */

import type { KeyboardEvent, ReactNode } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useBlockPaint } from "./blockPaint";
import { READ, useWords } from "./fit";
import { onCircle, slice, useRoom } from "./room";
import "./KeyFan.css";

export interface FanKey {
  id: string;
  label: string;
  /** How much of its group's angle it takes, against its neighbours. Default 1. */
  share?: number;
  /** "active" is the one in use; "idle" cannot be used now. */
  state?: State;
  about?: Subject;
  /** What it holds: the next ring out. Two rings deep at most. */
  items?: FanKey[];
}

export interface KeyFanData {
  groups: FanKey[];
  /** The reading in the middle. */
  centre?: { value: string; label?: string; state?: State };
  /** Small keys on the curve at the foot, each lit while on. */
  foot?: { id: string; label: string; on: boolean }[];
  /** What it says with no groups. */
  empty?: string;
}

const MOST = 36; // leaves
const LEAST = 7; // degrees a leaf is given at least
const HUB = 0.42; // the dial, of the outer radius
const FOOT = 84; // degrees of the gap at the foot

interface Placed {
  key: FanKey;
  depth: number;
  a0: number;
  a1: number;
  leaf: boolean;
  about?: Subject;
}

/** Every slice with its angles. A leaf runs out to the edge. */
function place(groups: FanKey[], from: number, to: number): { slices: Placed[]; depth: number; hidden: number } {
  const slices: Placed[] = [];
  let depth = 1;
  let leaves = 0;
  let hidden = 0;
  const count = (k: FanKey, d: number): number => (d < 2 && k.items?.length ? k.items.reduce((n, i) => n + count(i, d + 1), 0) : 1);
  const weigh = (k: FanKey) => Math.max(0.05, Number.isFinite(k.share) ? k.share! : 1);
  const walk = (keys: FanKey[], a0: number, a1: number, d: number, about?: Subject) => {
    // Each has the least its leaves need, and shares the rest
    const need = keys.map((k) => count(k, d) * LEAST);
    const spare = Math.max(0, a1 - a0 - need.reduce((x, y) => x + y, 0));
    const tight = Math.min(1, (a1 - a0) / need.reduce((x, y) => x + y, 0.001));
    const weights = keys.map((k) => weigh(k) * (k.share === undefined ? count(k, d) : 1));
    const total = weights.reduce((x, y) => x + y, 0);
    let a = a0;
    keys.forEach((k, i) => {
      const wide = need[i] * tight + (spare * weights[i]) / total;
      const leaf = d === 2 || !k.items?.length;
      depth = Math.max(depth, d + 1);
      if (leaf) leaves += 1;
      slices.push({ key: k, depth: d, a0: a, a1: a + wide, leaf, about: k.about ?? about });
      if (!leaf) walk(k.items!, a, a + wide, d + 1, k.about ?? about);
      a += wide;
    });
  };
  // Groups past the most leaves are counted, not drawn
  const kept: FanKey[] = [];
  let n = 0;
  for (const g of groups) {
    const c = count(g, 0);
    if (n + c > MOST) hidden += 1;
    else {
      kept.push(g);
      n += c;
    }
  }
  if (kept.length) walk(kept, from, to, 0);
  return { slices, depth, hidden };
}

/** The words on one line, or on two of like length. */
function lines(text: string): string[][] {
  const parts = text.trim().split(/\s+/);
  let best: string[] | undefined;
  for (let i = 1; i < parts.length; i++) {
    const two = [parts.slice(0, i).join(" "), parts.slice(i).join(" ")];
    if (!best || Math.max(two[0].length, two[1].length) < Math.max(best[0].length, best[1].length)) best = two;
  }
  return best ? [[text], best] : [[text]];
}

/** Words in a slice: level, on two lines, or along the radius, whichever
 *  lets them be largest. Where all of these are under `read`, the least
 *  size that can be read, they stand across the radius, along the ring: at
 *  the dial's side a slice is as deep as level words are long, and a short
 *  ring that is wide has its room the other way. */
function words(text: string, R: number, r0: number, r1: number, a0: number, a1: number, most: number, read: number) {
  const r = (r0 + r1) / 2;
  const mid = (a0 + a1) / 2;
  const arc = (r * (a1 - a0) * Math.PI) / 180;
  const deep = r1 - r0;
  const em = 0.54;
  // Level words of size z are long·z by high·z: seen along the radius and across it they must stay inside the slice
  const t = (mid * Math.PI) / 180;
  const [s, c] = [Math.abs(Math.sin(t)), Math.abs(Math.cos(t))];
  const top = Math.min(most, R * 0.09);
  const level = lines(text).map((set) => {
    const long = Math.max(1, ...set.map((l) => l.length)) * em;
    const high = 0.8 + (set.length - 1) * 1.15;
    return { set, size: Math.min(top, (deep * 0.88) / (long * s + high * c), (arc * 0.88) / (long * c + high * s)) };
  });
  const best = level.reduce((a, b) => (b.size > a.size * 1.1 ? b : a));
  const radial = Math.min(top, (deep * 0.88) / (Math.max(1, text.length) * em), (arc * 0.72) / 0.8);
  const along = radial > best.size * 1.25;
  const at = ((mid % 360) + 360) % 360;
  const size = along ? radial : best.size;
  if (size < read) {
    // Straight words on a ring: their ends stand nearer its outer edge than
    // their middle, by long squared over eight times the radius
    const across = lines(text).map((set) => {
      const long = Math.max(1, ...set.map((l) => l.length)) * em;
      const high = 0.8 + (set.length - 1) * 1.15;
      let size = Math.min(top, (arc * 0.8) / long, (deep * 0.88) / high);
      while (size > 0.1 && size * high + (size * long) ** 2 / (8 * r) > deep * 0.88) size *= 0.96;
      return { set, size };
    });
    const ring = across.reduce((a, b) => (b.size > a.size * 1.1 ? b : a));
    // Never upside down: at the foot they are read from the other side
    if (ring.size > size) return { r, mid, size: ring.size, set: ring.set, turn: at > 89.9 && at < 269.9 ? mid + 180 : mid };
  }
  const turn = !along ? 0 : at < 180 ? mid - 90 : mid + 90;
  return { r, mid, size, set: along ? [text] : best.set, turn };
}

/** A key fan in a frame's body, over the rows `row` spans. It is as large
 *  as the smaller of its room's two sides. */
export function KeyFan({ row, data, onPick, onFoot }: { row: number | string; data: KeyFanData; onPick?: (id: string) => void; onFoot?: (id: string, on: boolean) => void }) {
  const [box, room] = useRoom<HTMLDivElement>();
  const { w, h, vh } = room;
  const foot = (data.foot ?? []).slice(0, 7);
  const half = foot.length ? 180 - FOOT / 2 : 180;
  const { slices, depth, hidden } = place(data.groups, -half, half);
  // What can be picked is a touch block; what only names its group is a label
  const classes = [
    ...slices.map((s) => {
      const calm = !s.key.state || s.key.state === "normal" || s.key.state === "active";
      // A state outranks a key's own colour: one in trouble is drawn as that, and can still be pressed
      return `lc-blk ${s.leaf && onPick && calm ? "lc-key s-talk" : `label shade-0 ${s.about ? `s-${s.about}` : ""}`} ${stateClass(calm ? "normal" : s.key.state!)}`;
    }),
    "lc-blk lc-key s-talk t-normal",
  ];
  const [ref, probes, paints] = useBlockPaint<HTMLDivElement>(classes);
  const figure = useWords<HTMLSpanElement>(data.centre?.value ?? "", { lines: false });
  const named = useWords<HTMLSpanElement>(data.centre?.label ?? "", { high: () => 3.2 * vh });

  const R = Math.max(0, Math.min(w, h) / 2 - 0.2 * vh);
  const [cx, cy] = [w / 2, h / 2];
  const gap = 0.9 * vh;
  const deep = (1 - HUB) / depth;
  const act = (go?: () => void) => ({
    role: go ? "button" : undefined,
    tabIndex: go ? 0 : undefined,
    onClick: go,
    onKeyDown: go
      ? (e: KeyboardEvent) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            go();
          }
        }
      : undefined,
  });

  const drawn: ReactNode[] = [];
  if (R > 0 && paints.length === classes.length) {
    slices.forEach((s, i) => {
      const paint = paints[i];
      const r0 = (HUB + s.depth * deep) * R;
      const r1 = (s.leaf ? 1 : HUB + (s.depth + 1) * deep) * R;
      const go = s.leaf && onPick && s.key.state !== "idle" ? () => onPick(s.key.id) : undefined;
      // A hollow slice's line lies inside its edge, so it is drawn a line's width in
      const line = paint.hollow ? 0.3 * vh : 0;
      // The one in use: a strip along its outer edge stands apart, as a lamp does
      const lit = s.key.state === "active" ? 1.1 * vh : 0;
      const edge = r1 - (r1 >= R - 0.01 ? 0 : gap / 2);
      const t = words(s.key.label, R, r0, r1 - (lit ? 1.7 * vh : 0), s.a0, s.a1, 2.4 * vh, READ * vh);
      const [x, y] = onCircle(cx, cy, t.r, t.mid);
      drawn.push(
        <g key={`${s.depth}-${s.key.id}`} className={`lw-fan-slice ${go ? "pick" : ""}`} aria-label={s.key.label} {...act(go)}>
          <path
            d={slice(cx, cy, r0 + (s.depth === 0 ? 0 : gap / 2) + line / 2, edge - (lit ? lit + 0.6 * vh : 0) - line / 2, s.a0, s.a1, gap + line)}
            fill={paint.fill}
            stroke={paint.hollow ? paint.ink : "none"}
            strokeWidth={line}
          />
          <text x={x} y={y} fontSize={t.size} fill={paint.ink} transform={t.turn ? `rotate(${t.turn.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})` : undefined}>
            {t.set.map((l, k) => (
              <tspan key={k} x={x} dy={k === 0 ? `${-(t.set.length - 1) * 0.575}em` : "1.15em"}>
                {l}
              </tspan>
            ))}
          </text>
          {lit > 0 && <path d={slice(cx, cy, edge - lit, edge, s.a0, s.a1, gap)} fill={paint.fill} />}
        </g>,
      );
    });
    // The keys at the foot stand on the dial's edge, each with its lamp outside it, read from left to right
    const each = Math.min(15, (FOOT - 8) / Math.max(1, foot.length));
    const key = paints[slices.length];
    foot.forEach((k, i) => {
      const mid = 180 + ((foot.length - 1) / 2 - i) * each;
      const [k0, k1, l1] = [HUB * R, (HUB + 0.17) * R, (HUB + 0.3) * R];
      const [x, y] = onCircle(cx, cy, (k0 + k1) / 2, mid);
      const wide = (((k0 + k1) / 2) * each * Math.PI) / 180 - gap;
      // Its word stands level; one too long to be read across a key that
      // narrow runs along the radius, as a piece's name does, and every
      // one of them outward from the dial
      const long = Math.max(2, k.label.length) * 0.5;
      const level = Math.min(2 * vh, wide / long, (k1 - k0) * 0.6);
      const turned = Math.min(2 * vh, ((k1 - k0) * 0.88) / long, wide * 0.85);
      const along = level < READ * vh && turned > level;
      // The lamp: flat side to its key, the round side out
      const off = (deg: number, r: number) => onCircle(cx, cy, r, deg);
      const b = ((wide / 2 / (k1 + gap)) * 180) / Math.PI;
      const [p, q] = [off(mid - b, k1 + gap), off(mid + b, k1 + gap)];
      drawn.push(
        <g key={`foot-${k.id}`} className={`lw-fan-slice ${onFoot ? "pick" : ""}`} aria-label={k.label} aria-pressed={k.on} {...act(onFoot && (() => onFoot(k.id, !k.on)))}>
          <path d={slice(cx, cy, k0, k1, mid - each / 2, mid + each / 2, gap)} fill={key.fill} />
          <text x={x} y={y} fontSize={along ? turned : level} fill={key.ink} transform={along ? `rotate(${(mid - 90).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})` : undefined}>
            {k.label}
          </text>
          <path
            d={`M${p[0]} ${p[1]} L${q[0]} ${q[1]} A${wide / 2} ${Math.min(wide / 2, l1 - k1)} ${(mid - 180).toFixed(1)} 0 0 ${p[0]} ${p[1]} Z`}
            fill={k.on ? key.fill : "none"}
            stroke={key.fill}
            strokeWidth={0.25 * vh}
          />
        </g>,
      );
    });
  }
  const state = stateClass(data.centre?.state ?? "normal");
  return (
    <div ref={ref} className="lc-b lw-fan" style={{ gridRow: row }}>
      {probes}
      <div ref={box} className="lw-fan-room">
        {R > 0 && data.groups.length > 0 && (
          <>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
              <circle className="lw-fan-dial" cx={cx} cy={cy} r={HUB * R - 1.6 * vh} strokeWidth={0.45 * vh} />
              <circle className="lw-fan-dial thin" cx={cx} cy={cy} r={HUB * R - 2.7 * vh} strokeWidth={0.18 * vh} />
              {drawn}
            </svg>
            {data.centre && (
              <div className={`lw-fan-centre ${state}`} style={{ width: Math.max(0, HUB * R - 2.7 * vh) * 1.6 }}>
                <span ref={figure} className="lw-fan-value">
                  <span className="lw-fit">{data.centre.value}</span>
                </span>
                {data.centre.label && (
                  <span ref={named} className="lw-fan-label">
                    <span className="lw-fit">{data.centre.label}</span>
                  </span>
                )}
              </div>
            )}
            {hidden > 0 && <span className="lw-fan-more">+{hidden} more</span>}
          </>
        )}
        {data.groups.length === 0 && <span className="lw-fan-none">{data.empty ?? "Nothing to choose"}</span>}
      </div>
    </div>
  );
}
