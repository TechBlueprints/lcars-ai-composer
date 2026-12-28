/**
 * Range net: things that reach. Points on a field, each with how far it
 * reaches drawn round it, joined by lines into a net, and a route that is
 * drawn heavy where it is within reach of one of them. What is off keeps
 * its place as an empty ring. It knows no subject: radio nodes, chargers,
 * weather stations, a storm and how far it will be in an hour.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/range-net.md. Data: guide/widgets/range-net.schema.json.
 */

import { useId, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { AWAY, refTo, Field, inView, linesOf, ScaleBar, smoothLine, useField, type FieldLines, type Ground, type Place, type View } from "./ground";
import { MapNames, type MapName } from "./names";
import "./RangeNet.css";

export interface NetNode {
  id: string;
  name?: string;
  at: Place;
  /** How far it reaches: up to three distances, in the view's own unit
   *  across, or in kilometres when the view is in degrees. */
  reach?: number[];
  /** The way it points, in degrees clockwise from up, and how wide. */
  beam?: { heading: number; width: number };
  rank?: "major" | "minor";
  /** Its state. `idle` is off: its reach is drawn as an empty ring. */
  state?: State;
  lines?: string[];
  /** The `id` of a picture panel on the same screen that shows it. On a
   *  screen that is touched it then has a ring to touch, and a touch lights
   *  that picture for a moment (link.ts). */
  picture?: string;
}

export interface NetLink {
  from: string;
  to: string;
  state?: State;
  /** It should be there and is not. */
  broken?: boolean;
}

export interface RangeNetData {
  /** What the positions mean (ground.tsx). A unit across and a unit down
   *  are drawn the same length, so a reach is a true circle; more ground
   *  than the view shows on either side where there is room. */
  view?: View;
  /** Hairlines, and the code at each crossing: the level line's label
   *  followed by the upright's. */
  lines?: FieldLines;
  nodes: NetNode[];
  links?: NetLink[];
  /** A way through the field: heavy where it is within reach. */
  route?: { points: Place[]; state?: State };
  scale?: { length: number; label: string };
  ground?: Ground;
  /** What a net with nothing in it says. */
  empty?: string;
}

/** The tint of each band of a reach, from the middle out, by how many
 *  bands it has: as measured on the designers' chart for three. */
const STRENGTH: Record<number, number[]> = { 1: [0.16], 2: [0.24, 0.1], 3: [0.3, 0.21, 0.09] };

/** The net, as a grid item of a frame's body. */
export function RangeNet({ row, data, under }: { row: string; data: RangeNetData; under?: ReactNode }) {
  const field = useField(data, under, true);
  const { w, h, vh, at } = field;
  const id = useId();
  const { levels, uprights, levelGap, uprightGap } = linesOf(field, data.lines);

  const nodes = (data.nodes ?? []).slice(0, 40).map((node) => {
    const [x, y] = at(node.at);
    const reach = [...(node.reach ?? [])].filter((n) => n > 0).slice(0, 3).sort((a, b) => a - b).map((n) => field.length(n));
    return { node, x, y, reach, seen: field.on(node.at), off: node.state === "idle" };
  });
  const byId = new Map(nodes.map((n) => [n.node.id, n]));
  const links = (data.links ?? []).slice(0, 60).flatMap((link) => {
    const [a, b] = [byId.get(link.from), byId.get(link.to)];
    return a && b && a !== b ? [{ link, a, b }] : [];
  });

  // The route, cut where it comes within reach of something that is on
  const way = smoothLine((data.route?.points ?? []).slice(0, 24).map(at), 24).at;
  const near = ([x, y]: Place) => nodes.some((n) => !n.off && n.reach.length > 0 && Math.hypot(x - n.x, y - n.y) <= n.reach[n.reach.length - 1]);
  const legs: Array<{ inside: boolean; at: Place[] }> = [];
  for (const p of way.length > 1 ? way : []) {
    const inside = near(p);
    const last = legs[legs.length - 1];
    if (last && last.inside === inside) last.at.push(p);
    else {
      last?.at.push(p);
      legs.push({ inside, at: [p] });
    }
  }

  const coded = levels.some(({ line }) => line.label) || uprights.some(({ line }) => line.label);
  const longest = Math.max(0, ...levels.map(({ line }) => [...(line.label ?? "")].length)) + Math.max(0, ...uprights.map(({ line }) => [...(line.label ?? "")].length));
  const codes =
    coded && levelGap > 5 * vh && uprightGap > (longest * 0.85 + 1.6) * vh
      ? levels.flatMap(({ line: a, y }) => uprights.map(({ line: d, x }) => ({ text: `${a.label ?? ""}${d.label ?? ""}`, x: x + 0.7 * vh, y: y - 0.55 * vh })))
      : [];
  const size = (n: NetNode) => (n.rank === "major" ? 1.2 : 0.65) * vh;
  const names: MapName[] = nodes.flatMap(({ node, x, y, seen }) =>
    seen && node.name ? [{ id: node.id, name: node.name, lines: node.lines, x, y, clear: size(node) + 0.9 * vh, rank: node.rank, state: node.state, keep: node.rank === "major" && Boolean(node.state), picture: node.picture }] : [],
  );
  const soft: Place[] = [
    ...links.flatMap(({ a, b }) => Array.from({ length: 12 }, (_, k): Place => [a.x + ((b.x - a.x) * k) / 11, a.y + ((b.y - a.y) * k) / 11])),
    ...way,
    // A code counts for three: a name should not lie on it if it can help it
    ...codes.flatMap(({ text, x, y }) => [0.15, 0.5, 0.85].map((k): Place => [x + [...text].length * 0.75 * k * vh, y - 0.7 * vh])),
  ];
  const reached = nodes.filter((n) => n.reach.length > 0);
  const shows = inView(field, way) || nodes.some((n) => inView(field, [-1, 1].map((k): Place => [n.x + k * (n.reach[n.reach.length - 1] ?? 0.1), n.y + k * (n.reach[n.reach.length - 1] ?? 0.1)])));

  return (
    <div className="lc-b lc-panel lw-room lw-net" style={{ gridRow: row }} role="img" aria-label={`${nodes.length} ${nodes.length === 1 ? "point" : "points"}, ${links.length} ${links.length === 1 ? "link" : "links"}`}>
      <Field field={field}>
        {/* Over a picture the drawing ends where the picture does; else at the panel's edge */}
        <svg className={`lw-draw ${field.shape ? "kept" : ""}`} viewBox={`0 0 ${w} ${h}`}>
          <g className="lw-net-reaches">
            {reached.map(({ node, x, y, reach, off }) => {
              const state = stateClass(node.state ?? "normal");
              if (off) return <circle key={node.id} className={`lw-net-off ${state}`} cx={x} cy={y} r={reach[reach.length - 1]} />;
              const rim = `${id}-${node.id}`;
              const strength = STRENGTH[reach.length];
              return (
                <g key={node.id} className={`lw-net-reach ${state}`}>
                  {reach.length === 1 ? (
                    <>
                      <radialGradient id={rim}>
                        <stop offset="0.55" className="in" />
                        <stop offset="1" className="out" />
                      </radialGradient>
                      <circle cx={x} cy={y} r={reach[0]} fill={refTo(rim)} />
                    </>
                  ) : (
                    [...reach.keys()].reverse().map((i) => (
                      // Laid one on the other from the outside in, so each
                      // band comes out at its own strength
                      <circle key={i} className="band" cx={x} cy={y} r={reach[i]} style={{ fillOpacity: 1 - (1 - strength[i]) / (1 - (strength[i + 1] ?? 0)) }} />
                    ))
                  )}
                  {node.beam && <path className="beam" d={wedge(x, y, reach[reach.length - 1], node.beam.heading, node.beam.width)} />}
                </g>
              );
            })}
          </g>
          <path className="lw-net-lines" d={[...levels.map(({ y }) => `M${-2 * vh} ${y.toFixed(1)}H${w + 2 * vh}`), ...uprights.map(({ x }) => `M${x.toFixed(1)} ${-2 * vh}V${h + 2 * vh}`)].join("")} />
          {reached.map(({ node, x, y, reach, off }) =>
            off ? null : (
              <g key={node.id} className={`lw-net-rings ${stateClass(node.state ?? "normal")}`}>
                {reach.map((r, i) => (
                  <circle key={i} cx={x} cy={y} r={r} />
                ))}
              </g>
            ),
          )}
          {links.map(({ link, a, b }, i) => (
            <line key={i} className={`lw-net-link ${link.state ? `stated ${stateClass(link.state)}` : ""} ${link.broken ? "broken" : ""}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          ))}
          {legs.map((leg, i) => (
            <polyline key={i} className={`lw-net-route ${stateClass(data.route?.state ?? "active")} ${leg.inside ? "inside" : ""}`} points={leg.at.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} />
          ))}
          {legs.slice(1).map((leg, i) => (
            <circle key={i} className={`lw-net-edge ${stateClass(data.route?.state ?? "active")}`} cx={leg.at[0][0]} cy={leg.at[0][1]} r={0.55 * vh} />
          ))}
        </svg>
        {codes.map(({ text, x, y }, i) => (
          <span key={i} className="lw-net-code" data-label="1" style={{ left: x, top: y }}>
            {text}
          </span>
        ))}
        <svg className="lw-draw" viewBox={`0 0 ${w} ${h}`}>
          {nodes.map(({ node, x, y, seen, off }) =>
            seen ? <circle key={node.id} className={`lw-net-node ${node.rank === "major" ? "major" : ""} ${node.state ? `stated ${stateClass(node.state)}` : ""} ${off ? "off" : ""}`} cx={x} cy={y} r={size(node)} /> : null,
          )}
        </svg>
        <MapNames names={names} lines={soft} w={w} h={h} />
        {data.scale && <ScaleBar field={field} length={data.scale.length} label={data.scale.label} />}
        {nodes.length === 0 ? <span className="lw-nothing" data-label="fixed">{data.empty ?? "No net"}</span> : !shows && <span className="lw-nothing" data-label="fixed">{AWAY}</span>}
      </Field>
    </div>
  );
}

/** A slice of a circle, its middle `heading` degrees clockwise from up. */
function wedge(x: number, y: number, r: number, heading: number, width: number): string {
  const wide = Math.min(359, Math.max(1, width));
  const p = (deg: number) => `${(x + r * Math.sin((deg * Math.PI) / 180)).toFixed(1)} ${(y - r * Math.cos((deg * Math.PI) / 180)).toFixed(1)}`;
  return `M${x.toFixed(1)} ${y.toFixed(1)}L${p(heading - wide / 2)}A${r.toFixed(1)} ${r.toFixed(1)} 0 ${wide > 180 ? 1 : 0} 1 ${p(heading + wide / 2)}Z`;
}
