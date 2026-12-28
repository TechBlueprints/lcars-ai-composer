/**
 * Ring roster: a heavy ring, broken at four points, with a mark inside it
 * for each thing in a group, and beside it a roster: a title line and a
 * row for each thing, its name and a short figure. The figure is also
 * written under the thing's mark, which is how a row and a mark are
 * matched. Marks are placed by bearing and distance from the centre, with
 * range rings, or spread evenly when where they are means nothing.
 *
 * It knows no subject: the group, the marks and the range are data.
 *
 * What it is, how it is drawn and what to put in it:
 * guide/widgets/ring-roster.md. Data:
 * guide/widgets/ring-roster.schema.json.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import "./RingRoster.css";

export interface RosterMark {
  id: string;
  name: string;
  /** A short figure or code: in the roster's second column, and under the mark. */
  figure?: string;
  /** Degrees clockwise from straight up. Used with `range`. */
  bearing?: number;
  /** How far from the centre, in the range's units. Used with `range`. */
  distance?: number;
  /** The mark's shape says what kind of thing it is. Default a disc. */
  kind?: "disc" | "square" | "diamond" | "triangle";
  state?: State;
}

export interface RingRosterData {
  /** The group's name, over the roster. */
  title?: string;
  marks: RosterMark[];
  /** Given: marks are placed by bearing and distance, and range rings are drawn.
   *  Left out: the marks are spread evenly and their places mean nothing. */
  range?: { max: number; rings?: number[]; unit?: string };
  /** Up to four short words written in the ring's gaps: top, right, foot, left. */
  gaps?: string[];
  /** Default broken. */
  ring?: "broken" | "whole";
  /** What it says inside the ring when there are no marks. */
  empty?: string;
}

const MAX_MARKS = 12;
const GAP = 18; // degrees of the ring left open at each of the four points
let canvas: HTMLCanvasElement | undefined; // for measuring a text before it is placed

function Name({ text }: { text: string }) {
  const ref = useWords<HTMLSpanElement>(text, { high: (el) => el.parentElement!.clientHeight * 0.92 }); // air between two names of two lines
  return (
    <span ref={ref} className="lw-rr-name">
      <span className="lw-fit">{text}</span>
    </span>
  );
}

function Title({ text }: { text: string }) {
  const ref = useWords<HTMLSpanElement>(text);
  return (
    <span ref={ref} className="lw-rr-title">
      <span className="lw-fit">{text}</span>
    </span>
  );
}

/** The words in a ring with no marks. */
function None({ text, style }: { text: string; style: CSSProperties }) {
  const ref = useWords<HTMLSpanElement>(text);
  return (
    <span ref={ref} className="lc-line t-idle lw-rr-none" style={style}>
      <span className="lw-fit">{text}</span>
    </span>
  );
}

function glyph(kind: RosterMark["kind"], x: number, y: number, m: number): ReactNode {
  if (kind === "square") return <rect x={x - m * 0.85} y={y - m * 0.85} width={m * 1.7} height={m * 1.7} />;
  if (kind === "diamond") return <polygon points={`${x},${y - m * 1.2} ${x + m * 1.2},${y} ${x},${y + m * 1.2} ${x - m * 1.2},${y}`} />;
  if (kind === "triangle") return <polygon points={`${x},${y - m * 1.15} ${x + m * 1.1},${y + m * 0.85} ${x - m * 1.1},${y + m * 0.85}`} />;
  return <circle cx={x} cy={y} r={m} />;
}

/** The ring, its marks and their roster, in a frame's body at grid row `row`. */
export function RingRoster({ row, data }: { row: number | string; data: RingRosterData }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number]>([0, 0]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const read = () => setSize((was) => (was[0] === el.clientWidth && was[1] === el.clientHeight ? was : [el.clientWidth, el.clientHeight]));
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  // Widths measured before the typeface arrived are measured again
  const [, setFace] = useState(0);
  useEffect(() => {
    let live = true;
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => live && setFace((n) => n + 1));
    return () => {
      live = false;
    };
  }, []);

  const [W, H] = size;
  const vh = (typeof window === "undefined" ? 1080 : window.innerHeight) / 100;
  const marks = data.marks.slice(0, MAX_MARKS);
  const figures = marks.map((mark, i) => mark.figure ?? String(i + 1).padStart(2, "0"));
  const range = data.range && data.range.max > 0 ? data.range : undefined;

  let drawing: ReactNode = null;
  let roster: ReactNode = null;
  if (W > 0 && H > 0) {
    // ---- room: the roster at the left, the ring at the right, the pair in the middle ----
    const text = 1.9 * vh;
    const usual = 2.5 * vh; // a row's height
    const between = 0.8 * vh; // from the title's disc to the ring
    // A text's width as it is drawn: capitals, `gap` of its size between
    // letters, every digit as wide as the widest. A count of letters is too
    // little for a "%" or an "M", and the figure was cut or lay on another
    const pen = (canvas ??= document.createElement("canvas")).getContext("2d");
    const type = box.current ? getComputedStyle(box.current) : null;
    const wide = (words: string, px: number, gap: number) => {
      if (!pen || !type) return words.length * 0.58 * px;
      pen.font = `${type.fontWeight} ${px}px ${type.fontFamily}`;
      return pen.measureText(words.toLocaleUpperCase().replace(/\d/g, "0")).width + [...words].length * gap * px;
    };
    const figureW = Math.ceil(Math.max(...figures.map((f) => wide(f, text, 0.05)), 0)) + 1;
    const nameW = Math.max(...marks.map((mark) => mark.name.length), 0) * 0.47 * text;
    const titleW = data.title ? data.title.length * 0.56 * 2.4 * vh + 2 * vh : 0;
    const natural = Math.max(nameW + 1.2 * vh + figureW + 1.5 * vh, titleW, 14 * vh);
    let D = Math.min(H, W);
    let rosterW = 0;
    if (marks.length > 0 || data.title) {
      const withRoster = Math.min(H, W - between - Math.min(natural, W * 0.5));
      const room = W - withRoster - between;
      // A roster with no room to be read is left out, and the ring has the width
      if (room >= 14 * vh && withRoster >= 12 * vh) {
        D = withRoster;
        rosterW = Math.min(natural, room);
      }
    }
    const x0 = (W - (rosterW ? rosterW + between : 0) - D) / 2;
    const cx = x0 + (rosterW ? rosterW + between : 0) + D / 2;
    const cy = H / 2;
    const stroke = Math.max(0.5 * vh, D * 0.03);
    const words = (data.gaps ?? []).slice(0, 4);
    const wordSize = Math.min(1.7 * vh, D * 0.06);
    // A word in a gap is taller than the ring is heavy: the ring is drawn that much smaller
    const R = D / 2 - Math.max(stroke, words.length ? wordSize * 1.1 : 0) / 2;
    const m = Math.max(0.55 * vh, Math.min(1.4 * vh, D * 0.034)); // a mark's half size
    const cap = D >= 20 * vh ? Math.max(1.2 * vh, Math.min(1.5 * vh, D * 0.04)) : 0; // a caption's size; none in a small ring
    const reach = Math.max(1, R - stroke / 2 - m * 2.2 - cap); // the farthest a mark's centre goes

    // ---- the ring: four arcs, or one circle ----
    const at = (deg: number, r: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];
    const whole = data.ring === "whole" && words.length === 0;
    const arcs = [0, 90, 180, 270].map((from) => {
      const [ax, ay] = at(from + GAP / 2, R);
      const [bx, by] = at(from + 90 - GAP / 2, R);
      return `M${ax},${ay} A${R},${R} 0 0 1 ${bx},${by}`;
    });

    // ---- where each mark is ----
    const placed = marks.map((mark, i) => {
      if (range) {
        if (mark.bearing === undefined || mark.distance === undefined) return null;
        const [x, y] = at(mark.bearing, (Math.max(0, Math.min(range.max, mark.distance)) / range.max) * reach);
        return { x, y };
      }
      // Spread evenly from the middle outward, a little above the middle to leave room for captions
      const [x, y] = marks.length === 1 ? [cx, cy] : at(i * 137.508 + 20, reach * 0.9 * Math.sqrt((i + 0.5) / marks.length));
      return { x, y: y - cap / 2 };
    });
    // With nothing in it the ring holds only the words that say so
    const rings = range && marks.length ? (range.rings?.length ? range.rings.filter((r) => r > 0 && r <= range.max).slice(0, 4) : [range.max / 2, range.max]) : [];
    const outer = Math.max(...rings, 0);
    const rangeWords = cap
      ? rings.map((r) => {
          const [x, y] = at(135, (r / range!.max) * reach);
          return { r, x: x + 0.4 * vh, y: y + cap, words: r === outer && range!.unit ? `${r} ${range!.unit}` : String(r) };
        })
      : [];

    // A caption that would lie on an earlier mark or caption, or on a
    // range ring's figure, is left out: the roster has it
    const taken: [number, number, number, number][] = [];
    const hits = (b: [number, number, number, number]) => taken.some((t) => b[0] < t[2] && t[0] < b[2] && b[1] < t[3] && t[1] < b[3]);
    placed.forEach((p) => p && taken.push([p.x - m * 1.3, p.y - m * 1.3, p.x + m * 1.3, p.y + m * 1.3]));
    rangeWords.forEach((w) => taken.push([w.x - 0.2 * vh, w.y - cap, w.x + wide(w.words, cap * 0.9, 0.04) + 0.2 * vh, w.y + cap * 0.2]));
    const captions = placed.map((p, i) => {
      if (!p || !cap) return false;
      const half = wide(figures[i], cap, 0.04) / 2 + 0.2 * vh;
      const b: [number, number, number, number] = [p.x - half, p.y + m * 1.4, p.x + half, p.y + m * 1.4 + cap];
      if (hits(b)) return false;
      taken.push(b);
      return true;
    });

    drawing = (
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
        {rings.map((r) => (
          <circle key={r} className="lw-rr-range" cx={cx} cy={cy} r={(r / range!.max) * reach} />
        ))}
        {rangeWords.map((w) => (
          <text key={w.r} className="lw-rr-rangeword" x={w.x} y={w.y} style={{ fontSize: cap * 0.9 }}>
            {w.words}
          </text>
        ))}
        {range && marks.length > 0 && <path className="lw-rr-range" d={`M${cx - m},${cy} H${cx + m} M${cx},${cy - m} V${cy + m}`} />}
        {whole ? (
          <circle className="lw-rr-ring" cx={cx} cy={cy} r={R} style={{ strokeWidth: stroke }} />
        ) : (
          arcs.map((d) => <path key={d} className="lw-rr-ring" d={d} style={{ strokeWidth: stroke }} />)
        )}
        {words.map((word, i) => {
          const [x, y] = at(i * 90, R);
          return (
            <text key={i} className="lw-rr-gapword" x={x} y={y} style={{ fontSize: wordSize }}>
              {word}
            </text>
          );
        })}
        {marks.map((mark, i) => {
          const p = placed[i];
          return (
            p && (
              <g key={mark.id} className={`lw-rr-mark ${stateClass(mark.state ?? "normal")}`}>
                {glyph(mark.kind, p.x, p.y, m)}
                {captions[i] && (
                  <text x={p.x} y={p.y + m * 1.4 + cap * 0.85} style={{ fontSize: cap }}>
                    {figures[i]}
                  </text>
                )}
              </g>
            )
          );
        })}
      </svg>
    );

    if (rosterW > 0) {
      const titleH = data.title ? 3.3 * vh : 0;
      // A name that would be under 0.7 of its size on one line gets two, and
      // the rows are higher for it where the roster has the height
      const widest = Math.max(...marks.map((mark) => wide(mark.name, text, 0.05)), 0);
      const free = (H - titleH) / Math.max(1, marks.length);
      const pitch = widest * 0.7 > rosterW - figureW - 2.7 * vh ? Math.max(usual, Math.min(3.4 * vh, free)) : usual;
      const fits = Math.max(0, Math.floor((H - titleH) / pitch));
      const shown = marks.length > fits ? Math.max(0, fits - 1) : marks.length;
      roster = (
        <div className="lw-rr-roster" style={{ left: x0, width: rosterW, ["--figure" as string]: `${figureW}px`, ["--pitch" as string]: `${pitch}px` }}>
          {data.title && <Title text={data.title} />}
          {marks.slice(0, shown).map((mark, i) => (
            <div key={mark.id} className={`lw-rr-row ${mark.state ? stateClass(mark.state) : ""}`}>
              <Name text={mark.name} />
              <span className="lw-rr-figure">{figures[i]}</span>
            </div>
          ))}
          {shown < marks.length && fits > 0 && (
            <div className="lw-rr-row t-idle">
              <span className="lw-rr-name">
                <span className="lw-fit">{`+${marks.length - shown} more`}</span>
              </span>
              <span className="lw-rr-figure" />
            </div>
          )}
        </div>
      );
    }
    if (marks.length === 0) {
      roster = (
        <>
          {roster}
          <None text={data.empty ?? "None"} style={{ left: cx - R * 0.94, width: 1.88 * R, ["--size" as string]: `${Math.min(2.3 * vh, D * 0.09)}px` }} />
        </>
      );
    }
  }

  return (
    <div ref={box} className="lc-b lw-rr" style={{ gridRow: row }}>
      {drawing}
      {roster}
    </div>
  );
}
