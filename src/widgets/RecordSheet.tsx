/**
 * Record sheet: one record set out as the classic look sets out every
 * record. A sidebar of unequal blocks in two parts, each hooked into a
 * rail by a swept corner; above the rails the record's title and head
 * lines, below them its fields, a picture window and its name in large
 * words. The record's state shows in the frame itself: four of its pieces
 * and the title take the state's colour.
 *
 * It fills the box it is given and draws its own frame, so it stands in a
 * pane on its own, not in a frame's rows.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/record-sheet.md. Data:
 * guide/widgets/record-sheet.schema.json.
 */

import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords, type Fitting } from "./fit";
import "./RecordSheet.css";

export interface RecordField {
  /** What the line is, a word or three. */
  label: string;
  /** What it holds. */
  value: string;
  /** The line's own look, where it is not the record's. */
  state?: State;
}

export interface RecordSheetData {
  /** What kind of record this is, with its number if it has one. */
  title: string;
  /** Up to three lines under the title: what places the record. */
  head?: RecordField[];
  /** Up to eight lines in the body. */
  fields?: RecordField[];
  /** The record's own name, set large at the foot. */
  name?: string;
  /** One line about its look, in the state's colour. */
  note?: string;
  /** A picture of the thing, shown in a window at the right. */
  picture?: { src: string; alt: string };
  /** The line over the picture window. */
  pictureCaption?: RecordField;
  /** Up to six short codes for the sidebar's blocks, top to bottom. */
  codes?: string[];
  /** Up to four short labels for the cells along the foot. */
  foot?: string[];
  /** The record's look. */
  state?: State;
  /** What the record is about. */
  about?: Subject;
}

export const RECORD_LIMITS = { head: 3, fields: 8, codes: 6, foot: 4 } as const;

function Field({ field, big }: { field: RecordField; big?: boolean }) {
  // One line down to half its size, then two in the field's own height; a little less than that
  // height, or a field's second line would stand as near the next field as its own first
  const ref = useWords<HTMLParagraphElement>(`${field.label} ${field.value}`, { min: 0.5, high: (el) => el.clientHeight * 0.92 });
  return (
    <p ref={ref} className={`lw-rec-field ${big ? "big" : ""} ${stateClass(field.state ?? "normal")}`}>
      <span className="lw-fit">
        <span className="lw-rec-label">{field.label}</span> <span className="lw-rec-value">{field.value}</span>
      </span>
    </p>
  );
}

/** Two lines in the height of the one are half its size. */
const HALF: Fitting = { min: 0.52, high: (el) => parseFloat(getComputedStyle(el).fontSize) * 1.06 };

function Words({ className, text }: { className: string; text: string }) {
  const ref = useWords<HTMLParagraphElement>(text, HALF);
  return (
    <p ref={ref} className={className}>
      <span className="lw-fit">{text}</span>
    </p>
  );
}

/** A code or a short word in a block of the frame. */
function Code({ className, text }: { className: string; text: string }) {
  const ref = useWords<HTMLSpanElement>(text, { lines: false });
  return (
    <span ref={ref} className={className}>
      <span className="lw-fit">{text}</span>
    </span>
  );
}

export function RecordSheet({ data }: { data: RecordSheetData }) {
  const state = data.state ?? "normal";
  const look = stateClass(state);
  const rest = stateClass("normal");
  const head = (data.head ?? []).slice(0, RECORD_LIMITS.head);
  const fields = (data.fields ?? []).slice(0, RECORD_LIMITS.fields);
  const foot = (data.foot ?? []).slice(0, RECORD_LIMITS.foot);
  const code = (i: number) => data.codes?.[i] ?? String(i + 1).padStart(2, "0");
  // The pieces that take the record's look, as filmed: the first block,
  // the lower corner with its rail, the last block and one cell of the
  // upper rail. The rest stay as they are at rest.
  const blk = (n: number, takes: boolean, extra = "") =>
    `lc-blk plate shade-${n % 3} lw-rec-p${n} ${takes ? look : rest} ${extra}`;
  return (
    <div className={`lw-record s-${data.about ?? "link"}`}>
      <div className={`lw-rec ${foot.length ? "footed" : ""}`}>
        <div className="lw-rec-side">
          <Code className={blk(0, true, "lw-rec-b1")} text={code(0)} />
          <Code className={blk(1, false, "lw-rec-elbow up")} text={code(1)} />
          <Code className={blk(2, true, "lw-rec-elbow down")} text={code(2)} />
          <Code className={blk(3, false, "lw-rec-b4")} text={code(3)} />
          <Code className={blk(4, false, "lw-rec-b5")} text={code(4)} />
          <Code className={blk(5, true, "lw-rec-b6")} text={code(5)} />
        </div>
        <div className="lw-rec-rail up">
          <span className={`lc-blk value shade-0 lw-rec-c1 tick ${rest}`} />
          <span className={`lc-blk value shade-1 lw-rec-c2 mid ${look}`} />
          <span className={`lc-blk value shade-2 lw-rec-c3 long ${rest}`} />
          <span className={`lc-blk value shade-0 lw-rec-c4 end ${rest}`} />
        </div>
        <div className="lw-rec-rail down">
          <span className={`lc-blk value shade-1 lw-rec-c5 tick ${rest}`} />
          <span className={`lc-blk value shade-2 lw-rec-c6 mid thin ${rest}`} />
          <span className={`lc-blk value shade-0 lw-rec-c7 long ${rest}`} />
          <span className={`lc-blk value shade-1 lw-rec-c8 end ${rest}`} />
        </div>
        <div className="lw-rec-head">
          <Words className={`lw-rec-title ${look}`} text={data.title} />
          {head.map((f, i) => (
            <Field key={i} field={f} />
          ))}
        </div>
        <div className={`lw-rec-body ${data.picture ? "pictured" : ""}`}>
          <div className="lw-rec-fields">
            {fields.map((f, i) => (
              <Field key={i} field={f} big />
            ))}
            {fields.length === 0 && !data.name && <p className="lw-rec-field big t-idle">No record</p>}
          </div>
          {data.picture && (
            <div className="lw-rec-pic">
              {data.pictureCaption && <Field field={data.pictureCaption} />}
              <img src={data.picture.src} alt={data.picture.alt} />
            </div>
          )}
          {data.name && <Words className="lw-rec-name" text={data.name} />}
          {data.note && <Words className={`lw-rec-note ${look}`} text={data.note} />}
        </div>
        {foot.length > 0 && (
          <div className="lw-rec-foot">
            {foot.map((label, i) => (
              <Code key={i} className={`lc-blk plate shade-${i % 3} lw-rec-f${i} ${rest}`} text={label} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
