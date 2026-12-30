/**
 * Flow diagram: a system drawn as its parts and what runs between them.
 * The parts stand in stages, left to right; each is a plain shape that
 * says its kind (a round-ended tank, a ribbed unit, a block, a six-sided
 * node) with its name inside and a note under it; heavy lines with round
 * turns join one stage to the next; small six-sided taps hang off a thin
 * bus line along the foot. A part, a line or a tap in a state takes that
 * state's colour.
 *
 * It fills the box it is given.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/flow-diagram.md. Data:
 * guide/widgets/flow-diagram.schema.json.
 */

import type { CSSProperties, ReactNode } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import "./FlowDiagram.css";

export type FlowKind = "tank" | "unit" | "block" | "node";

export interface FlowPart {
  id: string;
  /** tank: something that holds. unit: something that works on what
   *  passes. block: anything else. node: a small junction or device, with
   *  a code of up to four characters for a name. */
  kind: FlowKind;
  name: string;
  /** A reading or a state in words, under the part. */
  note?: string;
  state?: State;
}

export interface FlowLink {
  /** What runs in the lines to the next stage. */
  label?: string;
  /** active: flowing now. idle: shut. A trouble state: the fault is in
   *  the line. */
  state?: State;
}

export interface FlowStage {
  /** One to three parts, side by side in the flow. */
  parts: FlowPart[];
  /** The lines from this stage to the next. Ignored on the last stage. */
  link?: FlowLink;
}

export interface FlowTap {
  /** Up to four characters. */
  code: string;
  state?: State;
}

export interface FlowDiagramData {
  /** Up to five stages, in the order things flow. */
  stages: FlowStage[];
  /** Small things that hang off the system: sensors, breakers, valves. */
  taps?: FlowTap[];
  /** What the taps are, a word or two. */
  tapsLabel?: string;
  /** What to say when there are no stages. Default NO PARTS. */
  empty?: string;
  about?: Subject;
}

export const FLOW_LIMITS = { stages: 5, parts: 3, taps: 10 } as const;

/** Sizes in part heights: a stage's least width, the gap between two
 *  stages, a tap's pitch, the room the taps' label takes. */
const STAGE = 3.6;
const GAP = 1.6;
const PITCH = 1.7;
const LABEL = 2.4;
/** The most a node's six-sided shape holds: a code. A longer name is never
 *  cut (rules/frames.md, no words are cut): it has a different box. */
const CODE = 4;
/** How many places on the bus a tap takes: one for a code, two for a
 *  longer name, three for one longer still. */
const placesOf = (code: string) => { const n = [...code].length; return n <= CODE ? 1 : n <= 10 ? 2 : 3; };

/** Where k parts stand in a stage, as fractions of its height. */
const lanes = (k: number) => Array.from({ length: k }, (_, i) => (i + 0.5) / k);

const at = (y: number, more?: CSSProperties) => ({ "--y": y, ...more }) as CSSProperties;

/** How high a part's note may be, in its element's pixels. One line has 0.46
 *  of a part's height; one of several lines may fill what is empty under it:
 *  the space over the next lane, or under the last one where the drawing is
 *  lower than its room (the taps then stand lower by as much). */
function noteHigh(el: HTMLElement): number {
  const [p, all] = [el.parentElement!.clientHeight, el.closest<HTMLElement>(".lw-flow")!];
  const inside = all.querySelector<HTMLElement>(".lw-flow-in")!;
  const stage = el.closest<HTMLElement>(".lw-flow-stage")!;
  const last = el.parentElement!.offsetTop + p * 1.6 > stage.clientHeight;
  // The taps' own height, not where they stand: that follows from the note's lines
  const taps = inside.querySelector<HTMLElement>(".lw-flow-taps")?.offsetHeight ?? 0;
  const spare = !last ? p : Math.max(0, inside.clientHeight - stage.clientHeight - taps);
  return p * 0.46 + Math.min(p * 0.4, spare);
}

/** And a line's label over its line: up to the drawing's top edge. */
const linkHigh = (el: HTMLElement) => (el.closest<HTMLElement>(".lw-flow-stages")!.querySelector<HTMLElement>(".lw-flow-part")?.clientHeight ?? 0) * 0.7;

function Words({ className, text, min = 0.5, y, high }: { className: string; text: string; min?: number; y?: number; high?: (el: HTMLElement) => number }) {
  const ref = useWords<HTMLSpanElement>(text, { min, high });
  return (
    <span ref={ref} className={className} style={y == null ? undefined : at(y)}>
      <span className="lw-fit">{text}</span>
    </span>
  );
}

function Ribs({ under }: { under?: boolean }) {
  return (
    <span className={`lw-flow-ribs ${under ? "under" : ""}`}>
      {Array.from({ length: 12 }, (_, i) => (
        <i key={i} />
      ))}
    </span>
  );
}

function Part({ part, y, first, last, into, out }: { part: FlowPart; y: number; first: boolean; last: boolean; into: string; out: string }) {
  const state = stateClass(part.state ?? "normal");
  // A node whose name is more than a code is drawn as a block, with its name whole
  const kind = part.kind === "node" && [...part.name].length > CODE ? "block" : part.kind;
  const name = <Words className={`lc-blk value shade-2 lw-flow-shape ${kind} ${state}`} text={part.name} />;
  return (
    <>
      {/* the lines run on behind the part, so one narrower than its stage is still joined */}
      {!first && <i className={`lw-flow-pipe through in ${into}`} style={at(y)} />}
      {!last && <i className={`lw-flow-pipe through out ${out}`} style={at(y)} />}
      <div className="lw-flow-part" style={at(y)}>
        {part.kind === "unit" ? (
          <span className="lw-flow-unit">
            <Ribs />
            {name}
            <Ribs under />
          </span>
        ) : (
          name
        )}
        {part.note && <Words className={`lw-flow-note ${state}`} text={part.note} high={noteHigh} />}
      </div>
    </>
  );
}

/** The lines between two stages. Equal counts run straight across, each
 *  part to its own; unequal counts join in one upright line, whose ends
 *  turn round into the outermost lines. The outermost are always those of
 *  the side with more parts. */
function Gap({ a, b, link }: { a: number[]; b: number[]; link?: FlowLink }) {
  const state = stateClass(link?.state ?? "normal");
  const all = [...new Set([...a, ...b])].sort((p, q) => p - q);
  const top = all[0];
  const bottom = all[all.length - 1];
  const pieces: ReactNode[] = [];
  const side = a.length > b.length ? "left" : "right";
  if (a.length === b.length) a.forEach((y) => pieces.push(<i key={`r${y}`} className={`lw-flow-pipe run ${state}`} style={at(y)} />));
  else {
    for (const y of all) {
      if (y === top || y === bottom) pieces.push(<i key={`t${y}`} className={`lw-flow-pipe turn ${y === top ? "top" : "bottom"} ${side} ${state}`} style={at(y)} />);
      else {
        if (a.includes(y)) pieces.push(<i key={`l${y}`} className={`lw-flow-pipe stub left ${state}`} style={at(y)} />);
        if (b.includes(y)) pieces.push(<i key={`s${y}`} className={`lw-flow-pipe stub right ${state}`} style={at(y)} />);
      }
    }
    pieces.push(<i key="bar" className={`lw-flow-pipe bar ${side} ${state}`} style={{ "--y0": top, "--y1": bottom } as CSSProperties} />);
  }
  return (
    <div className="lw-flow-gap">
      {pieces}
      {link?.label && <Words className={`lw-flow-link ${state}`} text={link.label} y={top} high={linkHigh} />}
    </div>
  );
}

export function FlowDiagram({ data }: { data: FlowDiagramData }) {
  const stages = data.stages.slice(0, FLOW_LIMITS.stages).map((s) => ({ ...s, parts: s.parts.slice(0, FLOW_LIMITS.parts) })).filter((s) => s.parts.length > 0);
  const n = Math.max(1, stages.length);
  const deep = Math.max(1, ...stages.map((s) => s.parts.length));
  const all = (data.taps ?? []).slice(0, FLOW_LIMITS.taps);
  // As many taps as the narrowest drawing has room for; the last then
  // counts the rest
  const room = Math.max(1, Math.floor((n * STAGE + (n - 1) * GAP - (data.tapsLabel ? LABEL : 0)) / PITCH));
  // A tap with a long name takes more places than one
  const places = (some: typeof all) => some.reduce((sum, tap) => sum + placesOf(tap.code), 0);
  let taps = all;
  if (places(all) > room) {
    taps = [];
    for (const tap of all) {
      if (places(taps) + placesOf(tap.code) > room - 1) break;
      taps.push(tap);
    }
  }
  const more = all.length - taps.length;
  const style = { "--n": n, "--l": deep, "--t": all.length ? 1 : 0 } as CSSProperties;
  return (
    <div className={`lw-flow s-${data.about ?? "load"}`}>
      <div className="lw-flow-in" style={style}>
        {stages.length === 0 ? (
          <Words className="lw-flow-empty" text={data.empty ?? "No parts"} />
        ) : (
          <div className="lw-flow-stages">
            {stages.map((stage, i) => {
              const ys = lanes(stage.parts.length);
              const into = stateClass(stages[i - 1]?.link?.state ?? "normal");
              const out = stateClass(stage.link?.state ?? "normal");
              return [
                <div key={`s${i}`} className="lw-flow-stage">
                  {stage.parts.map((part, k) => (
                    <Part key={part.id} part={part} y={ys[k]} first={i === 0} last={i === stages.length - 1} into={into} out={out} />
                  ))}
                </div>,
                i < stages.length - 1 && <Gap key={`g${i}`} a={ys} b={lanes(stages[i + 1].parts.length)} link={stage.link} />,
              ];
            })}
          </div>
        )}
        {all.length > 0 && (
          <div className="lw-flow-taps">
            {data.tapsLabel && <Words className="lw-flow-tapname" text={data.tapsLabel} />}
            <div className="lw-flow-bus">
              {taps.map((tap, i) => (
                <span key={i} className="lw-flow-tap" style={{ "--places": placesOf(tap.code) } as CSSProperties}>
                  {/* Four wide letters are wider than the shape: fitted, as a part's name is */}
                  <Words className={`lc-blk value shade-2 lw-flow-shape node ${stateClass(tap.state ?? "normal")}`} text={tap.code} />
                </span>
              ))}
              {more > 0 && (
                <span className="lw-flow-tap">
                  <span className={`lc-blk value shade-2 lw-flow-shape node ${stateClass("idle")}`}>+{more}</span>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
