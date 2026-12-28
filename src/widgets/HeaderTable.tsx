/**
 * Header table: a small table under a row of header blocks. Each header
 * is a block with its words at the lower left; under it stands its column
 * of figures, set on the ground with no rules between them. The first
 * column is set left and the others right.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/header-table.md. Data: guide/widgets/header-table.schema.json.
 */

import type { CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { drawWords, fitWords, useMeasured, useWords } from "./fit";
import "./HeaderTable.css";

export interface HeaderTableColumn {
  id: string;
  /** The header's words: one or two. */
  label: string;
  /** Default: the first column left, the others right. */
  align?: "left" | "right";
}

export interface HeaderTableRow {
  id: string;
  /** One cell a column, in the columns' order. */
  cells: string[];
  /** The row's level, where it is not fine. */
  state?: State;
}

export interface HeaderTableGroup {
  id: string;
  /** The title: one to three words. */
  label: string;
  /** How many columns it stands over, from where the last one ended. */
  span: number;
}

export interface HeaderTableData {
  /** What the table is about, where that is not what its frame is about. */
  about?: Subject;
  columns: HeaderTableColumn[];
  rows: HeaderTableRow[];
  /** Titles in thin boxes in place of the header blocks, each over a few
   *  columns side by side; the columns' own words are then small print. */
  groups?: HeaderTableGroup[];
  /** What a table with no rows says. */
  empty?: string;
}

/** The smallest a column's words are drawn, as a share of their size, before the table does something else for them. */
const MIN_FIT = 0.6;

/** A title in a thin box, over the columns it speaks of. */
function Boxed({ label, span }: { label: string; span: number }) {
  const ref = useWords<HTMLSpanElement>(label);
  return (
    <span ref={ref} className="lw-table-box" style={{ gridColumn: `span ${span}` }}>
      <span className="lw-fit">{label}</span>
    </span>
  );
}

/** A header table in a frame's body. It spans `rows` rows of the frame
 *  from grid row `row`: the headers take a row and a half, and every row
 *  after that holds two lines of figures, or one larger line where the
 *  table has more rows than it needs. */
export function HeaderTable({ row, rows, data }: { row: number | string; rows: number; data: HeaderTableData }) {
  const columns = data.columns.slice(0, 8);
  const short = rows < 2;
  const room = short ? 0 : Math.floor((rows - 1.5) * 2);
  const over = data.rows.length > room;
  const shown = over ? data.rows.slice(0, Math.max(0, room - 1)) : data.rows;
  const left = data.rows.length - shown.length;
  // Half a row a line, and up to a whole one where there are rows to spare
  const each = Math.min(1, Math.max(0.5, (rows - 1.5) / Math.max(1, shown.length + (left > 0 ? 1 : 0))));
  const side = (c: number) => columns[c].align ?? (c === 0 ? "left" : "right");

  // The boxes in order, held to the columns there are; columns past the last box have none
  const boxes: HeaderTableGroup[] = [];
  let taken = 0;
  for (const g of data.groups ?? []) {
    const span = Math.min(Math.max(1, Math.round(g.span)), columns.length - taken);
    if (span < 1) break;
    boxes.push({ ...g, span });
    taken += span;
  }
  const boxed = boxes.length > 0;

  // No word or figure is cut. A column's figures stay one size: smaller
  // together where one is too long. Where that would take a column under
  // MIN_FIT, the columns share the width by what is in them; what is too
  // long even so stands on two lines, or is smaller still (fit.ts).
  const text = [each, ...columns.map((c) => c.label), ...(data.groups ?? []).map((g) => g.span), ...shown.flatMap((r) => r.cells), left, data.empty].join("|");
  const root = useMeasured<HTMLDivElement>(text, (el) => {
    const cells = (part: string, c: number) => [...el.querySelectorAll<HTMLElement>(`${part}[data-c="${c}"]`)];
    // On a taller line the same smallest size is a smaller share
    const least = MIN_FIT / (0.5 + each);
    el.style.removeProperty("--cols");
    drawWords(el.querySelectorAll<HTMLElement>("[data-c]"));
    const need = (list: HTMLElement[]) => Math.max(0, ...list.map((cell) => (cell.firstElementChild as HTMLElement).offsetWidth));
    const wants = columns.map((_, c) => {
      const [head, body] = [cells(".lw-table-h", c), cells(".lw-table-cell", c)];
      const one = head[0] ?? body[0];
      if (!one) return { needs: 1, pad: 0, has: 1, tight: false };
      const type = getComputedStyle(one);
      const pad = parseFloat(type.paddingLeft) + parseFloat(type.paddingRight);
      const has = one.clientWidth - pad;
      const [h, b] = [need(head), need(body)];
      // A header block has the height for two lines, where the header is more than one word
      const wraps = !boxed && /[\s-]/.test(columns[c].label.trim());
      return { needs: Math.max(b, h * (wraps ? 0.6 : 1)), pad, has: one.clientWidth, tight: b * least > has || h * MIN_FIT > has };
    });
    const sum = wants.reduce((n, w) => n + w.needs, 0);
    if (wants.some((w) => w.tight) && sum > 0) {
      // Each column's words get the same share of what they need, beside its padding
      const free = Math.max(1, wants.reduce((n, w) => n + w.has - w.pad, 0));
      const over = Math.max(0, free - sum) / columns.length;
      el.style.setProperty("--cols", wants.map((w) => `minmax(0, ${(w.pad + w.needs * Math.min(1, free / sum) + over).toFixed(1)}fr)`).join(" "));
    }
    columns.forEach((_, c) => {
      fitWords(cells(".lw-table-h", c), { min: MIN_FIT });
      // Air between two rows whose figures are on two lines
      fitWords(cells(".lw-table-cell", c), { min: least, high: (cell) => cell.clientHeight * 0.92 });
    });
    fitWords([...el.querySelectorAll<HTMLElement>(".lw-table-note")]);
  });

  const s = data.about ? `s-${data.about}` : "";
  // The first column names the row, so it is half as wide again
  const grid = { gridTemplateColumns: `var(--cols, ${columns.map((_, c) => (c === 0 && !boxed ? "minmax(0, 1.5fr)" : "minmax(0, 1fr)")).join(" ")})` };
  return (
    <div ref={root} className={`lc-b lw-table ${short ? "short" : ""} ${boxed ? "boxed" : ""} ${s}`} style={{ gridRow: row, "--lw-each": each.toFixed(3) } as CSSProperties}>
      <div className="lw-table-head" style={grid}>
        {boxes.map((g) => (
          <Boxed key={g.id} label={g.label} span={g.span} />
        ))}
        {boxed && taken < columns.length && <span style={{ gridColumn: `span ${columns.length - taken}` }} />}
        {!(boxed && short) &&
          columns.map((column, c) => (
            <span
              key={column.id}
              data-c={c}
              className={boxed ? `lw-table-h word ${side(c)}` : `lw-table-h lc-blk plate shade-${c % 3} t-normal ${s}`}
            >
              <span className="lw-fit">{column.label}</span>
            </span>
          ))}
      </div>
      {!short && (
        <div className="lw-table-body" style={grid}>
          {shown.map((line) =>
            columns.map((column, c) => (
              <span key={`${line.id}-${column.id}`} data-c={c} className={`lw-table-cell ${side(c)} ${stateClass(line.state ?? "normal")}`}>
                <span className="lw-fit">{line.cells[c] ?? ""}</span>
              </span>
            )),
          )}
          {left > 0 && room > 0 && (
            <span className="lw-table-cell lw-table-note left t-idle">
              <span className="lw-fit">+{left} more</span>
            </span>
          )}
          {data.rows.length === 0 && room > 0 && (
            <span className="lw-table-cell lw-table-note left t-idle">
              <span className="lw-fit">{data.empty ?? "None"}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
