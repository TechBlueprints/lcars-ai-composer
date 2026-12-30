/**
 * Bearing plot: what is round us, by which way it lies and how far. One
 * set of data, three looks. Round: seen from above, distance rings and a
 * ticked rim. Tilted: the same plane seen from the side, with what is
 * above it standing on thin lines, for things in the air and for bodies
 * on their orbits. Ahead: only what lies in front, on level lines that
 * close up with distance. It knows no subject.
 *
 * What it is, its limits and what to put in it:
 * guide/widgets/bearing-plot.md. Data: guide/widgets/bearing-plot.schema.json.
 */

import type { CSSProperties, ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { Field, GroundLayer, drawn, pathOf, useField, type Ground, type Place } from "./ground";
import { MapNames, grave, type MapName, type Taken } from "./names";
import "./BearingPlot.css";

export interface BearingContact {
  id: string;
  name?: string;
  /** Which way it lies, in degrees clockwise from north, or from ahead. */
  bearing: number;
  /** How far, in the same unit as the rings. */
  distance: number;
  /** How high it stands above the plane, in any unit: only how the
   *  heights compare is drawn. For the tilted look and the ahead look. */
  up?: number;
  /** The way it is going, in the same degrees as `bearing`: an arrowhead. */
  heading?: number;
  /** Its size as a body, 1 to 5. Left out, a point. */
  size?: number;
  /** Draw the ring it goes round on. */
  orbit?: boolean;
  state?: State;
  rank?: "major" | "minor";
  lines?: string[];
  /** The `id` of a picture panel on the same screen that shows it. On a
   *  screen that is touched it then has a ring to touch, and a touch lights
   *  that picture for a moment (link.ts). */
  picture?: string;
}

export interface BearingZone {
  id: string;
  name?: string;
  /** From one bearing clockwise to another. */
  from: number;
  to: number;
  /** From one distance to another. Left out, from the middle to the rim. */
  near?: number;
  far?: number;
  /** Its state. Left out, it is where we are looking: a finer net. */
  state?: State;
}

export interface BearingPlotData {
  look?: "round" | "tilted" | "ahead";
  /** The distance rings, 1 to 9, nearest first. The last is the rim. */
  rings: Array<{ at: number; label?: string }>;
  /** Rings the same way apart whatever their distances, for distances
   *  that grow fast (1, 5, 25, 100). Left out, true to scale. */
  even?: boolean;
  /** The bearing drawn at the top: 0 for north up, our heading for "ahead up". */
  top?: number;
  /** What the rim says and where: N, E, S, W, or degrees. */
  rim?: Array<{ at: number; label: string }>;
  zones?: BearingZone[];
  contacts?: BearingContact[];
  /** A line from the middle to the rim, thin on the other side of us. */
  course?: { bearing: number; state?: State };
  /** What stands in the middle. Left out, us: an arrowhead in a diamond. */
  centre?: { name?: string; state?: State; size?: number };
  /** A picture of the ground inside the rim (round look): square, with
   *  us in its middle and the rim at its edges. */
  ground?: Ground;
  empty?: string;
}

/** A body's radius for its size, in hundredths of the screen's height. */
const BODY = [0.6, 0.6, 0.95, 1.4, 2, 2.9];
/** How far the plane is tipped: an ellipse this much as high as wide. */
const TILT = 0.33;
const turn = (deg: number) => ((deg % 360) + 360) % 360;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** The plot, as a grid item of a frame's body. */
export function BearingPlot({ row, data, under }: { row: string; data: BearingPlotData; under?: ReactNode }) {
  const field = useField({});
  const { w, h, vh } = field;
  const look = data.look ?? "round";
  const top = data.top ?? 0;
  const contacts = (data.contacts ?? []).filter((c) => Number.isFinite(c.bearing) && c.distance >= 0).slice(0, 24);
  const rings = [...(data.rings ?? [])].filter((r) => r.at > 0).sort((a, b) => a.at - b.at).slice(0, 9);
  if (rings.length === 0) rings.push({ at: Math.max(1, ...contacts.map((c) => c.distance)) });
  const far = rings[rings.length - 1].at;

  /** A distance as a share of the way to the rim. */
  const share = (d: number) => {
    if (!data.even) return Math.min(1, d / far);
    const i = rings.findIndex((r) => d <= r.at);
    if (i < 0) return 1;
    const from = i === 0 ? 0 : rings[i - 1].at;
    return (i + (d - from) / (rings[i].at - from || 1)) / rings.length;
  };
  /** Degrees clockwise from the top of the plot, -180 to 180. */
  const rel = (bearing: number) => turn(bearing - top + 180) - 180;

  // --- Where a bearing and a distance fall, for each look ---
  const tallest = Math.max(0, ...contacts.map((c) => (look === "round" ? 0 : (c.up ?? 0))));
  const labelled = (data.rim ?? []).length > 0;
  const edge = (labelled ? 3.8 : 1.6) * vh;
  const radius = Math.max(1, Math.min(w, h) / 2 - edge);
  // Tilted: as wide as the room allows, lower down when something stands above it
  const rise = tallest > 0 ? 0.34 * h : 0;
  const lip = (labelled ? 2.8 : 1.4) * vh;
  const wide = Math.max(1, Math.min(w / 2 - (labelled ? 5 : 1.6) * vh, (h - rise - 2 * lip) / (2 * TILT)));
  // Ahead: the hoops above, the level lines below, us at the foot
  const hoopFoot = 0.44 * h;
  const hoopHigh = hoopFoot - (labelled ? 5 : 3) * vh;
  const levelTop = hoopFoot + 1.5 * vh;
  const levelFoot = h - 6.6 * vh;
  // Each gap is 0.8 of the one before it, and no smaller than that from the sixth on
  const gaps = rings.map((_, i) => 0.8 ** Math.min(i, 5));
  const all = gaps.slice(1).reduce((a, b) => a + b, 0) || 1;
  const levels = rings.map((_, i) => levelFoot - ((levelFoot - levelTop) * gaps.slice(1, i + 1).reduce((a, b) => a + b, 0)) / all);
  const levelAt = (d: number) => {
    const i = rings.findIndex((r) => d <= r.at);
    if (i < 0) return levels[levels.length - 1];
    const [from, y0] = i === 0 ? [0, h - 3.2 * vh] : [rings[i - 1].at, levels[i - 1]];
    return y0 + ((levels[i] - y0) * (d - from)) / (rings[i].at - from || 1);
  };
  const [cx, cy] = look === "ahead" ? [w / 2, h - 3.2 * vh] : look === "tilted" ? [w / 2, rise ? h - lip - wide * TILT : h / 2] : [w / 2, h / 2];
  const at = (bearing: number, distance: number): Place => {
    const a = rel(bearing);
    if (look === "ahead") return [cx + (a / 90) * (w / 2 - 1 * vh), levelAt(distance)];
    const r = share(distance) * (look === "tilted" ? wide : radius);
    return [cx + r * Math.sin(rad(a)), cy - r * Math.cos(rad(a)) * (look === "tilted" ? TILT : 1)];
  };
  const inFront = (bearing: number) => look !== "ahead" || Math.abs(rel(bearing)) <= 90;
  /** A point outside the rim: `out` in hundredths of the screen's height. */
  const outside = (a: number, out: number): Place => {
    if (look === "ahead") {
      const x = a / 90;
      const y = Math.sqrt(Math.max(0, 1 - x * x * 0.86));
      return [cx + x * (w / 2 - 1 * vh), hoopFoot - (hoopHigh + 1.2 * vh) * y - out * vh];
    }
    const [rx, ry] = look === "tilted" ? [wide, wide * TILT] : [radius, radius];
    return [cx + (rx + out * vh) * Math.sin(rad(a)), cy - (ry + out * vh * (look === "tilted" ? 0.7 : 1)) * Math.cos(rad(a))];
  };
  /** Along a distance from one bearing clockwise to another. */
  const along = (from: number, span: number, distance: number): Place[] => {
    const n = look === "ahead" ? 1 : Math.max(2, Math.ceil(span / 3));
    return Array.from({ length: n + 1 }, (_, i) => at(from + (span * i) / n, distance));
  };

  // --- The zones, cut to what the look shows ---
  const zones = (data.zones ?? []).slice(0, 6).flatMap((zone) => {
    const span = turn(zone.to - zone.from) || 360;
    const [near, reach] = [Math.max(0, zone.near ?? 0), Math.min(far, zone.far ?? far)];
    if (reach <= near) return [];
    const start = rel(zone.from);
    const parts =
      look !== "ahead"
        ? [[start, start + span]]
        : [-360, 0, 360].map((k) => [Math.max(-89.9, start + k), Math.min(89.9, start + span + k)]).filter(([a, b]) => b - a > 0.5);
    return parts.map(([a, b], i) => {
      const [from, wideness] = [a + top, b - a];
      const outline = [...along(from, wideness, reach), ...along(from, wideness, near).reverse()];
      // Where we look: two more rings between every two, a spoke every 5 degrees
      const slices = Math.max(1, Math.floor(wideness / 5));
      const between = rings.flatMap((r, k) => [1 / 3, 2 / 3].map((t) => (rings[k - 1]?.at ?? 0) + t * (r.at - (rings[k - 1]?.at ?? 0))));
      const fine = zone.state
        ? ""
        : pathOf(
            ...between.filter((d) => d > near && d < reach).map((d) => along(from, wideness, d)),
            ...Array.from({ length: slices }, (_, k) => {
              const b0 = from + ((k + 0.5) * wideness) / slices;
              return [at(b0, Math.max(near, rings[0].at * 0.5)), at(b0, reach)];
            }),
          );
      const spots = [0.62, 0.86, 0.36, 0.16].map((t) => at(from + wideness / 2, near + (reach - near) * t));
      return { zone, key: `${zone.id}-${i}`, outline, fine, spots, rim: reach >= far ? [a, b] : null, named: i === 0 };
    });
  });

  // --- The contacts, and how high each stands ---
  const placed = contacts
    .filter((c) => inFront(c.bearing))
    .map((c) => {
      const [x, y] = at(c.bearing, c.distance);
      const lift = look === "round" ? 0 : look === "ahead" ? 3.2 * vh + (tallest ? ((c.up ?? 0) / tallest) * 0.42 * h : 0) : tallest ? ((c.up ?? 0) / tallest) * rise * 0.86 : 0;
      const r = (c.size ? BODY[Math.min(5, Math.max(1, Math.round(c.size)))] : look === "ahead" ? 1 : c.rank === "major" ? 0.85 : 0.6) * vh;
      return { c, x, foot: y, y: y - lift, r, beyond: c.distance > far, state: c.state ? `stated ${stateClass(c.state)}` : c.rank === "major" ? "major" : "" };
    })
    // What is farther is drawn first, so what is nearer lies over it
    .sort((a, b) => a.foot - b.foot);

  const centre = data.centre;
  const middleTone = stateClass(centre?.state ?? "active");
  const middleSize = centre?.size ? BODY[Math.min(5, Math.max(1, Math.round(centre.size)))] * vh : 2.4 * vh;
  const names: MapName[] = [
    ...placed.flatMap(({ c, x, y, r }) => (c.name ? [{ id: c.id, name: c.name, lines: c.lines, x, y, clear: r + 0.9 * vh, rank: c.rank, state: c.state, picture: c.picture }] : [])),
    ...(centre?.name ? [{ id: "\u0000", name: centre.name, x: cx, y: cy, clear: middleSize + 0.8 * vh, rank: "major" as const, state: centre.state ?? ("active" as const), keep: true }] : []),
  ];
  // The gravest zone is named first. A name that would lie on another
  // or on the words that say nothing is near tries farther out and nearer
  // in, one in trouble also a line or two higher or lower, and is left out
  // when none is clear.
  const nothing = contacts.length === 0 ? (data.empty ?? "Nothing near") : "";
  // Long words that say so stand on more lines, each about as long as the others
  const inOne = [...nothing].length * 1.2 * vh;
  const lines = Math.max(1, Math.ceil(inOne / Math.max(w, 1)));
  const said = lines > 1 ? Math.min(w, (inOne / lines) * 1.1) : inOne;
  const held: Taken[] = nothing ? [{ x: (w - said) / 2, y: h / 2 + 3.9 * vh, w: said, h: (0.1 + 2.4 * lines) * vh }] : [];
  const zoneNames: Array<{ key: string; zone: BearingZone; x: number; y: number; box: Taken }> = [];
  for (const { zone, key, spots } of zones.filter((z) => z.named && z.zone.name).sort((p, q) => grave(q.zone.state) - grave(p.zone.state))) {
    const wideName = [...(zone.name ?? "")].length * 1.24 * vh;
    const rows = grave(zone.state) ? [0, -2.4 * vh, 2.4 * vh, -4.8 * vh, 4.8 * vh] : [0];
    for (const [spot, y] of rows.flatMap((by) => spots.map(([sx, sy]): Place => [sx, sy + by]))) {
      // Moved in from the edge
      const x = Math.max(wideName / 2, Math.min(w - wideName / 2, spot));
      const box = { x: x - wideName / 2, y: y - 1.1 * vh, w: wideName, h: 2.2 * vh };
      if (box.y < 0 || box.y + box.h > h) continue;
      if ([...held, ...zoneNames.map((o) => o.box)].some((o) => o.x < box.x + box.w && box.x < o.x + o.w && o.y < box.y + box.h && box.y < o.y + o.h)) continue;
      zoneNames.push({ key, zone, x, y, box });
      break;
    }
  }
  const rimNames = (data.rim ?? []).slice(0, 12).flatMap(({ at: bearing, label }) => {
    const a = rel(bearing);
    if (look === "ahead" && Math.abs(a) > 75) return [];
    const [x, y] = outside(a, look === "ahead" ? 2.9 : 2.8);
    return [{ label, x, y }];
  });
  const taken: Taken[] = [{ x: cx - middleSize, y: cy - middleSize, w: middleSize * 2, h: middleSize * 2 }];
  // The ring labels: up the line to the top, front right of a tilted
  // plane where the rings stand farthest apart, or down the side
  const ringLabels = rings.flatMap((ring, i) => {
    if (!ring.label) return [];
    const [x, y] = look === "ahead" ? [0, levels[i]] : at(top + (look === "tilted" ? 128 : 0), ring.at);
    return [{ ring, i, x, y }];
  });
  const ringGap = Math.min(...ringLabels.slice(1).map((r, i) => Math.max(Math.abs(r.y - ringLabels[i].y), Math.abs(r.x - ringLabels[i].x) / 2.2)), Infinity);
  const ringEvery = Math.max(1, Math.ceil((1.9 * vh) / Math.max(1, ringGap)));
  const course = data.course && inFront(data.course.bearing) ? data.course : undefined;
  const soft: Place[] = [
    ...(course ? Array.from({ length: 24 }, (_, i) => at(course.bearing, (far * (i + 1)) / 24)) : []),
    ...ringLabels.filter((r) => r.i % ringEvery === 0 && look !== "ahead").flatMap(({ x, y }): Place[] => [[x + 0.8 * vh, y + 1 * vh], [x + 2 * vh, y + 1 * vh], [x + 3 * vh, y + 1 * vh]]),
    ...placed.flatMap(({ x, y, foot }): Place[] => (foot - y > 2 * vh ? Array.from({ length: 6 }, (_, k) => [x, y + ((foot - y) * (k + 1)) / 7]) : [])),
  ];

  const sweep = Array.from({ length: 41 }, (_, i) => outside(-80 + i * 4, 0));
  const hoop: Place[] = [[sweep[0][0] - 0.8 * vh, sweep[0][1] - 0.7 * vh], ...sweep, [sweep[40][0] + 0.8 * vh, sweep[40][1] - 0.7 * vh]];
  const ticks = look === "ahead" ? Array.from({ length: 25 }, (_, i) => -60 + i * 5) : Array.from({ length: 72 }, (_, i) => i * 5 - 180);
  const spokes = look === "ahead" ? [] : Array.from({ length: 24 }, (_, i) => i * 15 - 180);
  const inner = rings.length > 1 ? rings[0].at : far * 0.18;
  const sided = look === "ahead" && ringLabels.length > 0;

  return (
    <div
      className={`lc-b lc-panel lw-room lw-bear ${look}`}
      style={{ gridRow: row, ...(sided ? { "--west": "9vh" } : {}) } as CSSProperties}
      role="img"
      aria-label={`${contacts.length} ${contacts.length === 1 ? "thing" : "things"} round us, out to ${rings[rings.length - 1].label ?? far}`}
    >
      <Field field={field}>
        {look === "round" && (data.ground?.src || under) && (
          <div className="lw-bear-ground" style={{ left: cx - radius, top: cy - radius, width: radius * 2, height: radius * 2 }}>
            {/* The picture has north up: it turns with the plot */}
            <div style={{ position: "absolute", inset: 0, transform: top ? `rotate(${-top}deg)` : undefined }}>
              <GroundLayer ground={data.ground} under={under} exact />
            </div>
          </div>
        )}
        <svg className="lw-draw kept" viewBox={`0 0 ${w} ${h}`}>
          {zones.map(({ zone, key, outline }) => (zone.state ? <polygon key={key} className={`lw-bear-zone ${stateClass(zone.state)}`} points={drawn(outline)} /> : null))}
          {look === "ahead" ? (
            <>
              <path className="lw-bear-net" d={levels.map((y) => `M0 ${y.toFixed(1)}H${w}`).join("")} />
              <path
                className="lw-bear-net"
                d={rings.map((_, i) => {
                  const [a, b] = [(w / 2 - 1 * vh) * 0.8 ** i, hoopHigh * 0.8 ** i];
                  return `M${cx - a} ${hoopFoot}A${a} ${b} 0 0 1 ${cx + a} ${hoopFoot}`;
                }).join("")}
              />
              {/* The heavy hoop, its ends turned out */}
              <path className="lw-bear-rim" d={pathOf(hoop)} />
            </>
          ) : (
            <>
              <path className="lw-bear-net" d={pathOf(...spokes.map((a) => [at(a + top, a % 45 === 0 ? inner * 0.5 : inner), at(a + top, far)]))} />
              {rings.slice(0, -1).map((ring, i) => (
                <polygon key={i} className="lw-bear-ring" points={drawn(along(top, 360, ring.at))} />
              ))}
              <polygon className="lw-bear-ring rim" points={drawn(along(top, 360, far))} />
            </>
          )}
          <path className="lw-bear-ticks" d={pathOf(...ticks.map((a) => [outside(a, 0.45), outside(a, a % 30 === 0 ? 1.7 : 1)]))} />
          {zones.map(({ zone, key, outline, fine, rim }) => (
            <g key={key} className={zone.state ? stateClass(zone.state) : "looking"}>
              {fine && <path className="lw-bear-fine" d={fine} />}
              <polygon className="lw-bear-outline" points={drawn(outline)} />
              {/* Where it meets the rim, the rim is thick */}
              {rim && <polyline className="lw-bear-band" points={drawn(Array.from({ length: 41 }, (_, i) => outside(rim[0] + ((rim[1] - rim[0]) * i) / 40, 0.4)))} />}
            </g>
          ))}
          {placed.map(({ c, state }) => (c.orbit && look !== "ahead" ? <polygon key={c.id} className={`lw-bear-orbit ${state}`} points={drawn(along(top, 360, c.distance))} /> : null))}
          {course && (
            <g className={`lw-bear-course ${stateClass(course.state ?? "active")}`}>
              {look !== "ahead" && <polyline className="behind" points={drawn([[cx, cy], at(course.bearing + 180, far)])} />}
              <polyline points={drawn([[cx, cy], ...(look === "ahead" ? rings.map((r) => at(course.bearing, r.at)) : [at(course.bearing, far)])])} />
            </g>
          )}
        </svg>
        {ringLabels.map(({ ring, i, x, y }) =>
          i % ringEvery === 0 ? (
            <span key={i} className="lw-bear-ring-name" data-label="2" style={{ left: x, top: y }}>
              {ring.label}
            </span>
          ) : null,
        )}
        {rimNames.map(({ label, x, y }, i) => (
          <span key={i} className="lw-bear-rim-name" data-label="1" style={{ left: x, top: y }}>
            {label}
          </span>
        ))}
        <svg className="lw-draw" viewBox={`0 0 ${w} ${h}`}>
          <g className={`lw-bear-middle ${middleTone}`} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)})`}>
            {centre?.size ? (
              <circle r={middleSize} />
            ) : (
              <g transform={`scale(${(vh * 0.92).toFixed(3)})`}>
                <path className="diamond" d="M0 -2.7L2.7 0L0 2.7L-2.7 0Z" />
                <path d="M0 -1.25L0.95 1.05L0 0.55L-0.95 1.05Z" />
              </g>
            )}
          </g>
          {placed.map(({ c, x, y, foot, r, beyond, state }) => (
            <g key={c.id} className={`lw-bear-thing ${state} ${beyond ? "beyond" : ""}`}>
              {foot - y > r + 0.6 * vh && <path className="drop" d={`M${x.toFixed(1)} ${(y + r + 0.5 * vh).toFixed(1)}V${foot.toFixed(1)}h${(-0.8 * vh).toFixed(1)}`} />}
              {look === "ahead" ? (
                <path d={`M${x - r * 1.2} ${y - r * 0.7}H${x + r * 1.2}L${x} ${y + r * 0.75}Z`} />
              ) : c.heading !== undefined ? (
                <path
                  transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${vh.toFixed(3)} ${(vh * (look === "tilted" ? 0.6 : 1)).toFixed(3)}) rotate(${rel(c.heading).toFixed(1)})`}
                  className="arrow"
                  d="M0 -1.25L0.95 1.05L0 0.55L-0.95 1.05Z"
                />
              ) : (
                <circle cx={x} cy={y} r={r} />
              )}
            </g>
          ))}
        </svg>
        {zoneNames.map(({ zone, key, x, y }) => (
          <span key={key} className={`lw-bear-zone-name ${zone.state ? `stated ${stateClass(zone.state)}` : ""}`} data-label="" style={{ left: x, top: y }}>
            {zone.name}
            <i className="lw-more" />
          </span>
        ))}
        <MapNames
          names={names}
          taken={taken}
          over={look === "ahead" ? undefined : { x: cx - middleSize * 0.8, y: cy - middleSize * 0.8, w: middleSize * 1.6, h: middleSize * 1.6 }}
          lines={soft}
          lost={zones.filter((z) => z.named && z.zone.name && !zoneNames.some((n) => n.zone === z.zone)).map(({ zone, spots }) => ({ name: zone.name, state: zone.state, x: spots[0]?.[0], y: spots[0]?.[1] }))}
          w={w}
          h={h}
        />
        {nothing && <span className="lw-bear-empty" data-label="fixed">{nothing}</span>}
      </Field>
    </div>
  );
}
