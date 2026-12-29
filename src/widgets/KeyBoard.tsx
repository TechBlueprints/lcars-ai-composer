/**
 * Key board: small keys for typing letters, figures or both. As a pad they
 * stand in a flat block; as an arch they stand on curved rows in two
 * wings, one for each hand. A window shows what has been keyed, with a
 * dash for each place still open.
 *
 * It holds no text of its own: the caller gives the value and is told of
 * each key.
 *
 * What it is, its proportions and what to put in it:
 * guide/widgets/key-board.md. Data: guide/widgets/key-board.schema.json.
 */

import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useBlockColours } from "./blockColour";
import { READ, fitWords, useMeasured } from "./fit";
import { onCircle, slice, useRoom } from "./room";
import "./KeyBoard.css";

export interface KeyBoardData {
  /** pad: a flat block of keys. arch: two curved wings. Default pad. */
  layout?: "pad" | "arch";
  /** Which keys. Default figures. An arch always has both. */
  keys?: "figures" | "letters" | "both";
  /** Up to four keys more: a point, a dash, a colon. */
  extra?: string[];
  /** What is being keyed. */
  label?: string;
  /** What has been keyed so far. */
  value?: string;
  /** How many places there are, 1 to 12. Left out: as many as wanted. */
  places?: number;
  /** Show a dot for each character: a code. */
  hide?: boolean;
  /** The words on the key that finishes. Default ENTER. */
  enter?: string;
  /** How the window stands: a warning or a crisis when what was keyed is wrong. */
  state?: State;
}

export type BoardKey = { key: string } | { erase: true } | { enter: true };

const FIGURES = [..."1234567890"];
const LETTERS = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
/** The arch's rows, outermost first, each read from left to right. */
const LEFT = ["12345", "QWERT", "ASDFG", "ZXCV"];
const RIGHT = ["67890", "YUIOP", "HJKL", "BNM"];

function Window({ data }: { data: KeyBoardData }) {
  const value = data.value ?? "";
  const typed = data.hide ? "•".repeat(value.length) : value;
  const places = data.places ? Math.max(1, Math.min(12, Math.round(data.places))) : 0;
  const cells = places ? Array.from({ length: places }, (_, i) => typed[i] ?? "") : undefined;
  // The label keeps to half the window, and to less of it, on two lines, while
  // what is keyed would be too small beside it. Places in a code stand on one line
  const ref = useMeasured<HTMLSpanElement>(`${data.label}|${cells ? places : typed}`, (el) => {
    const [label, keyed] = [".lw-kb-label", ".lw-kb-value"].map((c) => el.querySelector<HTMLElement>(`:scope > ${c}`));
    for (const share of label ? [50, 38, 28] : [0]) {
      if (label) {
        label.style.maxWidth = `${share}%`;
        fitWords([label], { high: (el) => el.parentElement!.clientHeight * 0.86 });
      }
      if (keyed) fitWords([keyed], { high: (el) => el.parentElement!.clientHeight * 0.86, lines: !cells });
      if (!keyed || (parseFloat(keyed.style.getPropertyValue("--fit")) || 1) >= 0.6) return;
    }
  });
  const state = data.state && data.state !== "normal" ? stateClass(data.state) : "";
  return (
    <span ref={ref} className={`lw-kb-window ${state}`}>
      {data.label && <span className="lw-kb-label"><span className="lw-fit">{data.label}</span></span>}
      <span className="lw-kb-value">
        <span className="lw-fit">
          {cells
            ? cells.map((c, i) => (
                <i key={i} className={c ? "" : "open"}>
                  {c || "–"}
                </i>
              ))
            : typed || <i className="open">–</i>}
        </span>
      </span>
    </span>
  );
}

/** The flat block: the window in the first row, the keys under it, the key
 *  that finishes in what is left of the last row. */
function Pad({ data, high, press }: { data: KeyBoardData; high: number; press?: (key: BoardKey) => void }) {
  const kind = data.keys ?? "figures";
  const all = [...(kind === "figures" ? [] : LETTERS), ...(kind === "letters" ? [] : FIGURES), ...(data.extra ?? []).slice(0, 4).map((k) => k.slice(0, 2))];
  const [ref, room] = useRoom<HTMLDivElement>();
  // Enough columns for the keys and one place for the last; figures alone keep to a pad of three where the rows allow
  const under = Math.max(1, high - 1);
  const columns = Math.max(kind === "figures" && under >= 4 ? 3 : 4, Math.ceil((all.length + 1) / under));
  const used = Math.ceil((all.length + 1) / columns);
  const rest = columns * used - all.length;
  const enter = data.enter ?? "Enter";
  const key = (word: string, name: string, what: BoardKey, style?: CSSProperties, extra = "") => (
    <button key={name} type="button" aria-label={name} className={`lw-kb-key lc-blk lc-key s-talk t-normal ${extra}`} style={style} disabled={!press} onClick={press && (() => press(what))}>
      <span>{word}</span>
    </button>
  );
  // The last key's word is drawn smaller when its place is narrow
  const each = room.w > 0 ? (room.w - (columns - 1) * room.vh) / columns : 0;
  const last = each * rest + (rest - 1) * room.vh;
  const size = Math.max(1.1, Math.min(2.2, (last / room.vh - 0.8) / (enter.length * 0.5)));
  return (
    <div ref={ref} className="lw-kb-pad" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      <span className="lw-kb-top">
        <Window data={data} />
        {kind !== "figures" && key("Space", "Space", { key: " " }, undefined, "erase")}
        {key("Erase", "Erase", { erase: true }, undefined, "erase")}
      </span>
      {all.map((k) => key(k, k, { key: k }))}
      {key(enter, enter, { enter: true }, { gridColumn: `span ${rest}`, fontSize: `${size}vh` }, "enter")}
    </div>
  );
}

/** The least width of the window between an arch's wings, in vh, at which
 *  what is keyed and its label can both be read: the label has half the
 *  window, or 38 or 28 hundredths of it (Window), what is keyed the rest.
 *  A letter is taken as half its height wide. */
function windowNeeds(data: KeyBoardData): number {
  const places = data.places ? Math.max(1, Math.min(12, Math.round(data.places))) : 0;
  // A place is 0.8 of its size wide, and read at six tenths of 2.7; free
  // text stands on two lines where one is too long
  const keyed = places ? places * 0.8 * 1.62 : Math.min(24, Math.ceil((data.value ?? "").length / 2) + 3) * 0.5 * 1.62;
  // A label stands on two lines too, and is no narrower than its longest word
  const words = (data.label ?? "").trim().split(/\s+/).filter(Boolean);
  const label = words.length ? Math.max(...words.map((word) => word.length), Math.ceil((data.label ?? "").length / 2) + 1) * 0.54 * READ : 0;
  const inside = label ? Math.min(...[0.5, 0.38, 0.28].map((share) => Math.max(label / share, (keyed + 1.2) / (1 - share)))) : keyed;
  return inside + 2.4 + 0.6;
}

const FROM = 0;
const TO = 68;
const DEEP = 0.15; // a row's depth, of the outer radius
const ROWS = LEFT.length;

/** The arch: each wing's rows are slices of rings round a centre below its
 *  outer end, with a wide key at the foot of each. */
function Arch({ data, press }: { data: KeyBoardData; press?: (key: BoardKey) => void }) {
  const [box, room] = useRoom<HTMLDivElement>();
  const { w, h, vh } = room;
  const gap = 0.9 * vh;
  const line = 0.35 * vh;
  // The wing is sin(68°) = 0.93 of its radius wide; from its top to its lowest corner it is 0.91 high.
  // The window stands between the wings, where they are 0.72 of their radius wide: in a
  // room that is high and not wide the wings stay small enough to leave it the width its
  // words need, down to the radius at which the words on the keys at the foot can be read
  const need = Math.max(18, windowNeeds(data)) * vh;
  const R = Math.min(h / 0.91, (w - 2 * gap) / 2 / 0.93, Math.max((w - need) / 2 / 0.72, 26 * vh));
  const foot = 1 - ROWS * DEEP;
  const wing = (side: "left" | "right"): ReactNode[] => {
    const left = side === "left";
    const cx = left ? 0 : w;
    const cy = R;
    const out: ReactNode[] = [];
    const place = (name: string, word: string, what: BoardKey, r0: number, r1: number, a0: number, a1: number, wide = false) => {
      const [from, to] = left ? [a0, a1] : [-a1, -a0];
      const mid = (from + to) / 2;
      const [x, y] = onCircle(cx, cy, ((r0 + r1) / 2) * R, mid);
      const across = ((((r0 + r1) / 2) * R * (a1 - a0) * Math.PI) / 180) * (wide ? 0.62 : 0.8);
      // A word on a wide key lies along its curve; a single letter stands upright
      const size = Math.min(2.4 * vh, (r1 - r0) * R * 0.52, across / (word.length * 0.5));
      const go = press && (() => press(what));
      const onKey = (e: KeyboardEvent) => {
        if (go && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          go();
        }
      };
      out.push(
        <g key={name} className="lw-kb-arc" role="button" aria-label={name} aria-disabled={!press} tabIndex={press ? 0 : -1} onClick={go} onKeyDown={onKey}>
          <path d={slice(cx, cy, r0 * R + (gap + line) / 2, r1 * R - (gap + line) / 2, from, to, gap + line)} strokeWidth={line} />
          <text x={x} y={y} fontSize={size} transform={wide ? `rotate(${mid.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})` : undefined}>
            {word}
          </text>
        </g>,
      );
    };
    const extra = (data.extra ?? []).slice(0, 4).map((k) => k.slice(0, 2));
    (left ? LEFT : RIGHT).forEach((row, i) => {
      // What else there is to key goes on the innermost rows, beside the shortest of them
      const more = i === ROWS - 1 ? (left ? extra.slice(2) : extra.slice(0, 2)) : [];
      const keys = [...row, ...more];
      const r1 = 1 - i * DEEP;
      const each = (TO - FROM) / keys.length;
      keys.forEach((k, j) => {
        // Rows read from left to right: the right wing starts at its low end
        const a = left ? FROM + j * each : TO - (j + 1) * each;
        place(k, k, { key: k }, r1 - DEEP, r1, a, a + each);
      });
    });
    if (left) {
      place("Space", "Space", { key: " " }, foot - DEEP, foot, FROM, (FROM + TO) / 2, true);
      place("Erase", "Erase", { erase: true }, foot - DEEP, foot, (FROM + TO) / 2, TO, true);
    } else place(data.enter ?? "Enter", data.enter ?? "Enter", { enter: true }, foot - DEEP, foot, FROM, TO, true);
    return out;
  };
  // The window stands between the wings, over the place where they come down
  const [colours, probes] = useBlockColours<HTMLDivElement>({ key: "lc-blk lc-key s-talk t-normal" });
  const inner = w - 2 * R * 0.72;
  return (
    <div ref={colours} className="lw-kb-arch">
      {probes}
      <div ref={box} className="lw-kb-room">
        {w > 0 && h > 0 && (
          <>
            <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
              {wing("left")}
              {wing("right")}
            </svg>
            <div className="lw-kb-mid" style={{ width: Math.max(18 * vh, inner) }}>
              <Window data={data} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** A key board in a frame's body: `rows` rows of the frame, given as a
 *  span (rows.span(a, b)). */
export function KeyBoard({ row, rows, data, onKey }: { row: number | string; rows: number; data: KeyBoardData; onKey?: (key: BoardKey) => void }) {
  return (
    <div className="lc-b lw-kb" style={{ gridRow: row }}>
      {data.layout === "arch" ? <Arch data={data} press={onKey} /> : <Pad data={data} high={Math.max(2, Math.round(rows))} press={onKey} />}
    </div>
  );
}

/** What a value becomes when a key is pressed: for a caller that only
 *  keeps the text. */
export function typed(value: string, key: BoardKey, places?: number): string {
  if ("erase" in key) return value.slice(0, -1);
  if ("enter" in key) return value;
  return places && value.length >= places ? value : value + key.key;
}
