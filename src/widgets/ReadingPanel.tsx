/**
 * Reading panel: one reading drawn large in a panel, with the lines that go
 * with it and one or two small boxed figures beside it. For what a thing is
 * like now: the air outside, a kiln, a tank room.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/reading-panel.md. Data: guide/widgets/reading-panel.schema.json.
 */

import type { CSSProperties } from "react";
import { ArmBlock, Glyph, Pill, cls, stateClass, type FrameRows } from "../chrome";
import type { State } from "../colourRules";
import { ArmLabel } from "./ArmStack";
import { useMeasured, useWords } from "./fit";
import "./ReadingPanel.css";

export interface ReadingLine {
  id: string;
  /** What the line reads, on the frame's arm. */
  label?: string;
  /** The line as it is read. */
  text: string;
  /** A picture character before it. */
  glyph?: string;
  /** A figure on a scale before it, in a pill, and the pill's state. */
  pill?: string;
  pillState?: State;
  state?: State;
}

export interface ReadingBox {
  id: string;
  /** What the figure is: one short word. */
  label: string;
  value?: string;
  /** A figure on a scale in place of the value, in a pill, and its state. */
  pill?: string;
  pillState?: State;
}

export interface ReadingPanelData {
  /** The one reading drawn large, as it is read: two to four characters. */
  figure?: { value: string; state?: State };
  /** The lines, the first across the top. */
  lines: ReadingLine[];
  /** Up to two small boxed figures beside the large one. */
  boxes?: ReadingBox[];
}

/** Where what an element holds is drawn. */
function held(el: Element): DOMRect {
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect();
}

/** The most of the panel's width the large reading takes where lines stand
 *  beside it. */
const FIGURE_SHARE = 0.5;
/** The large reading is never drawn smaller than this share of its size. */
const FIGURE_LEAST = 0.4;

/** The large reading is drawn smaller where it would leave too little room:
 *  in a side area, for the boxes beside it; else for the lines beside it.
 *  Its own measure, so that the lines' room is settled before they are
 *  fitted: it is drawn before them. */
function fitFigure(figure: HTMLElement) {
  figure.style.setProperty("--lw-n-fit", "1");
  const panel = figure.parentElement;
  const wide = figure.getBoundingClientRect().width;
  if (!panel || !wide) return;
  const smaller = (share: number) => figure.style.setProperty("--lw-n-fit", Math.max(FIGURE_LEAST, share).toFixed(3));
  if (!panel.classList.contains("narrow")) {
    const style = getComputedStyle(panel);
    const drawn = panel.getBoundingClientRect().width / (panel.offsetWidth || 1) || 1;
    const room = (panel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)) * drawn * FIGURE_SHARE;
    if (wide > room + 0.5) smaller(room / wide);
    return;
  }
  let lack = 0;
  for (const box of panel.querySelectorAll(".lw-reading-box")) {
    const room = box.getBoundingClientRect();
    const words = held(box);
    // As much margin at the end as there is at the start
    lack = Math.max(lack, words.right + (words.left - room.left) - room.right);
  }
  if (lack > 0.5) smaller((wide - lack - 1) / wide);
}

function Box({ box, row }: { box: ReadingBox; row: number }) {
  return (
    <span className="lw-reading-box" style={{ gridRow: row }}>
      <b>{box.label}</b>
      {box.pill ? <Pill state={box.pillState}>{box.pill}</Pill> : box.value}
    </span>
  );
}

/** The height of one row of the panel a line stands in. */
function rowHigh(el: HTMLElement): number {
  const panel = el.parentElement;
  if (!panel) return el.clientHeight;
  const n = Number(panel.style.getPropertyValue("--lw-rows")) || 1;
  const gap = parseFloat(getComputedStyle(panel).rowGap) || 0;
  return (panel.clientHeight - gap * (n - 1)) / n;
}

/** A line, never cut: too long for its row it is drawn smaller, then on two
 *  lines (fit.ts). `wide`: it has the whole width of the panel. */
function Line({ line, row, wide }: { line: ReadingLine; row: number; wide?: boolean }) {
  const ref = useWords<HTMLDivElement>(`${line.glyph ?? ""}|${line.pill ?? ""}|${line.text}`, { min: 0.6, high: rowHigh });
  return (
    <div ref={ref} className={cls("lc-line", stateClass(line.state ?? "normal"))} style={{ gridRow: row, gridColumn: wide ? "1 / -1" : undefined }}>
      <span className="lw-fit">
        {line.glyph && <Glyph>{line.glyph}</Glyph>}
        {line.pill && <Pill state={line.pillState}>{line.pill}</Pill>}
        {line.text}
      </span>
    </div>
  );
}

function Figure({ figure, from, to, beside }: { figure: NonNullable<ReadingPanelData["figure"]>; from: number; to: number; beside: string }) {
  const ref = useMeasured<HTMLSpanElement>(`${figure.value}|${from}|${to}|${beside}`, fitFigure);
  return (
    <span ref={ref} className={cls("lw-reading-n", stateClass(figure.state ?? "normal"))} style={{ gridRow: `${from} / ${to + 1}`, "--lw-n-rows": to - from + 1 } as CSSProperties}>
      {figure.value}
    </span>
  );
}

/** A reading panel on a frame's rows `from` to `to` (default: all of them).
 *
 *  As it stands, each line is on a row of the frame and named on the arm,
 *  the large reading at the right and the boxes under it. With room for it
 *  the first line runs across the top, over the reading; in less room the
 *  reading stands beside the first line as well.
 *
 *  With `side` it stands in the frame's side area (Frame's `side`) under a
 *  header of that name: the first line across the top, the large reading
 *  with the boxes beside it, then the other lines. */
export function ReadingPanel({ rows, from = 0, to, side, data }: { rows: FrameRows; from?: number; to?: number; side?: string; data: ReadingPanelData }) {
  const last = Math.max(from, Math.min(rows.n - 1, to ?? rows.n - 1));
  const room = last - from + 1;
  const boxes = (data.boxes ?? []).slice(0, 2);
  const figure = data.figure;
  // What stands beside the reading: it is fitted anew when that changes
  const beside = [room, side, ...boxes.flatMap((b) => [b.label, b.value, b.pill])].join("|");

  if (side !== undefined) {
    // The header has the first row; the reading and its boxes have two, and
    // keep them while there is no reading yet
    const own = 2;
    const lines = data.lines.slice(0, Math.max(1, room - 1 - own));
    const high = Math.max(1, Math.min(room - 1, lines.length + own));
    return (
      <div className="lc-b side lc-sub" style={{ gridRow: rows.span(from, last) }}>
        <span className="lc-blk head">{side}</span>
        <div className="lc-panel lw-reading narrow" style={{ "--lw-rows": high } as CSSProperties}>
          {boxes.map((box, i) => (
            <Box key={box.id} box={box} row={2 + i} />
          ))}
          {figure && <Figure figure={figure} from={2} to={3} beside={beside} />}
          {lines.map((line, i) => (
            <Line key={line.id} line={line} row={i === 0 ? 1 : i + 1 + own} />
          ))}
        </div>
      </div>
    );
  }

  const lines = data.lines.slice(0, room);
  const n = lines.length;
  const named = lines.some((line) => line.label);
  // The panel has a row a line, and two where there is a reading and the room
  const high = Math.max(1, n, Math.min(room, figure ? 2 : 1));
  // The boxes have the last rows, and leave the reading two
  const shownBoxes = boxes.slice(0, Math.max(0, high - 2));
  const foot = high - shownBoxes.length;
  // With three rows over the boxes the first line runs across the top, over the reading
  const across = foot >= 3;
  return (
    <>
      {named &&
        Array.from({ length: high }, (_, i) => {
          const line = lines.at(i);
          return (
            <ArmBlock key={line?.id ?? `row-${i}`} row={rows.at(from + i)} kind="label" state={line?.state === "idle" ? "normal" : line?.state}>
              <ArmLabel text={line?.label ?? ""} />
            </ArmBlock>
          );
        })}
      <div className="lc-b lc-panel lw-reading" style={{ gridRow: rows.span(from, from + high - 1), "--lw-rows": high } as CSSProperties}>
        {shownBoxes.map((box, i) => (
          <Box key={box.id} box={box} row={foot + 1 + i} />
        ))}
        {figure && <Figure figure={figure} from={across ? 2 : 1} to={foot} beside={beside} />}
        {lines.map((line, i) => (
          <Line key={line.id} line={line} row={i + 1} wide={(across && i === 0) || !figure} />
        ))}
      </div>
    </>
  );
}
