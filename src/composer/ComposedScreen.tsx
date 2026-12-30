/**
 * Draws a screen given as data (spec.ts): a row of columns, each a stack
 * of frames whose rows are all as high, each frame a stack of bands of
 * rows with one widget in it or a few side by side. The arm of a frame has
 * a block beside each band, as tall as it, with the band's name.
 */

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ArmBlock, Frame, Seg, cls, frameRows, stateClass, type FrameRows } from "../chrome";
import type { Clock } from "../clock";
import { LcarsScreen, LcarsStack, RAIL_CAP, RAIL_END, RAIL_LEAD, RailClock, RailTitle } from "../LcarsScreen";
import { READ, fitWords, useFit, useMeasured } from "../widgets/fit";
import { ARM, GAP, bodyWidth, columnWidths, facingInset, frameHeights, isFacing, rowHeight, share, type Size } from "./geometry";
import { denseIn } from "./dense";
import { cleanName } from "./names";
import { ownFrameOf } from "./own";
import { drawnOver } from "./room";
import { KeyBlock } from "../controls";
import { FacingArms } from "../widgets/FacingArms";
import { DrawnWidget, Guarded, type WidgetGuard } from "./widgets";
import { says } from "./said";
import type { ArmKey, Gone, Old, Screen, ScreenFrame } from "./spec";
import "../widgets/BarWords.css";
import "./composer.css";

const SHADES = ["a", "b", "c"] as const;
/** The kit's themes whose looks have a header over a body. */
const PAIRED = ["amber", "ice"];

/** What stands in the bar of a frame that means an entry the data has no
 *  more: the first way to say it that fits, so that it is always said. */
function goneWords(gone: Gone[], units: number): { text: string; fit: number } {
  const none = gone.filter((g) => !g.there).map((g) => g.who);
  const more = gone.filter((g) => g.there).map((g) => g.who);
  const ways = [
    [...(none.length ? [`No longer listed: ${none.join(", ")}`] : []), ...(more.length ? [`Listed more than once, not known which: ${more.join(", ")}`] : [])].join(" - "),
    [...(none.length ? [`Not listed: ${none.join(", ")}`] : []), ...(more.length ? [`Listed twice: ${more.join(", ")}`] : [])].join(" - "),
    `${none.length ? "Not listed" : "Listed twice"}: ${(none[0] ?? more[0])}${gone.length > 1 ? ` and ${gone.length - 1} more` : ""}`,
    none.length ? `${gone.length} not listed` : "Not clear which",
  ];
  const fitOf = (text: string) => Math.min(1, (units - 3.2) / (text.length * 1.42));
  const text = ways.find((w) => fitOf(w) >= 0.6) ?? ways[ways.length - 1];
  return { text, fit: Math.max(0.5, fitOf(text)) };
}

/** What stands in the bar of a frame that shows data its own feed calls
 *  old: how old and which, or as much of that as fits. */
function oldWords(old: Old[], units: number): { text: string; fit: number } {
  const ages = [...new Set(old.map((o) => o.age).filter(Boolean))];
  const age = ages.length === 1 ? `, ${ages[0]}` : "";
  const ways = [`Old data${age}: ${old.map((o) => o.part.replace(/_/g, " ")).join(", ")}`, `Old data${age}`, "Old data"];
  const fitOf = (text: string) => Math.min(1, (units - 3.2) / (text.length * 1.42));
  const text = ways.find((w) => fitOf(w) >= 0.6) ?? ways[ways.length - 1];
  return { text, fit: Math.max(0.5, fitOf(text)) };
}

/** What was left out, in a frame's bottom bar, always said. The words stand
 *  on one line, a little smaller where they must, then on two; where they
 *  could not be read so, the next shorter way of saying it takes its turn,
 *  down to how many there are. With not even room for that the box is marked
 *  `data-short`, and the reading beside it gives way (FootBar). */
function NoteWords({ ways }: { ways: string[] }) {
  const ref = useMeasured<HTMLSpanElement>(ways.join("|"), (el) => {
    const words = el.querySelector<HTMLElement>(":scope > .lw-fit")!;
    const least = (READ * window.innerHeight) / 100;
    let held = false;
    for (const way of ways) {
      words.textContent = way;
      fitWords([el], { min: 0.75, high: "parent" });
      held = parseFloat(getComputedStyle(words).fontSize) >= least * 0.99;
      if (held) break;
    }
    el.toggleAttribute("data-short", !held);
  });
  return (
    <span ref={ref} className="lc-cap lw-bar-words la-note">
      <span className="lw-fit">{ways[0]}</span>
    </span>
  );
}

/** A band's name in its arm block: a long one is drawn smaller, not cut. */
function ArmLabel({ text }: { text: string }) {
  const [ref, fit] = useFit<HTMLSpanElement>(text, 0.55);
  return (
    <span ref={ref} className="la-label" style={fit}>
      <span className="lw-fit">{text}</span>
    </span>
  );
}

/** A key that does something when touched, where a frame's own keys only
 *  pick what it shows. */
interface Act {
  id: string;
  label: string;
  press: () => void;
}

/** Keys in an arm, a row each from the top of `n` rows, and the part's name
 *  in what is left under them. Where they are more than the rows, the last
 *  row counts the rest. `acts` stand before the others, and are two rows
 *  high where there is the room, as a finger wants them. */
function ArmKeys({ keys, acts = [], rows, from, n, shade, name }: { keys: ArmKey[]; acts?: Act[]; rows: FrameRows; from: number; n: number; shade: number; name?: string }) {
  const [on, setOn] = useState(keys.find((k) => k.on)?.id);
  const all: Array<ArmKey | Act> = [...acts, ...keys];
  const room = n - (name ? 1 : 0);
  const two = acts.length > 0 && room >= all.length + acts.length;
  const held = Math.max(1, room - (two ? acts.length : 0));
  const shown = all.length > held ? all.slice(0, held - 1) : all;
  const left = all.length - shown.length;
  let next = from;
  const placed = shown.map((k) => {
    const high = two && "press" in k ? 2 : 1;
    next += high;
    return { k, first: next - high, high };
  });
  const at = next + (left ? 1 : 0);
  return (
    <>
      {placed.map(({ k, first, high }) => (
        <KeyBlock key={k.id} row={high > 1 ? rows.span(first, first + high - 1) : rows.at(first)} on={k.id === on} onPress={"press" in k ? k.press : () => setOn(k.id)}>
          <ArmLabel text={k.label} />
        </KeyBlock>
      ))}
      {left > 0 && (
        <ArmBlock row={rows.at(next)} kind="label" state="idle">
          <ArmLabel text={`+${left}`} />
        </ArmBlock>
      )}
      {at < from + n && (
        <ArmBlock row={rows.span(at, from + n - 1)} kind="label" shade={shade} tall={from + n - at > 1} slab={from + n - at > 2 || !name}>
          {name && <ArmLabel text={name} />}
        </ArmBlock>
      )}
    </>
  );
}

/** Which of a frame's parts are too dense to read (dense.ts): looked at
 *  once what is drawn has settled, and again whenever it changes. */
function useDense(on: boolean, frame: ScreenFrame): [RefObject<Array<HTMLDivElement | null>>, number[]] {
  const parts = useRef<Array<HTMLDivElement | null>>([]);
  const [dense, setDense] = useState<number[]>([]);
  useEffect(() => {
    if (!on) return setDense((was) => (was.length ? [] : was));
    let timer = 0;
    let live = true;
    const look = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!live) return;
        const now = parts.current.flatMap((el, i) => (el && denseIn(el) ? [i] : []));
        setDense((was) => (was.join() === now.join() ? was : now));
      }, 200);
    };
    look();
    const seen = new ResizeObserver(look);
    const changed = new MutationObserver(look);
    for (const el of parts.current) {
      if (!el) continue;
      seen.observe(el);
      changed.observe(el, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["style", "data-off"] });
    }
    document.fonts.ready.then(look);
    return () => {
      live = false;
      window.clearTimeout(timer);
      seen.disconnect();
      changed.disconnect();
    };
  }, [on, frame]);
  return [parts, dense];
}

/** A frame's name stands in its top bar whatever else would like to. How wide
 *  words run differs by theme, so it is measured: where the name does not
 *  fit, the clock beside it goes, then the screen's own name (`less` 1 and
 *  2), and a name too long for the bar alone is drawn smaller. */
function useNameFits(asked: string): [RefObject<HTMLSpanElement | null>, number, CSSProperties | undefined] {
  const ref = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState({ less: 0, fit: 1 });
  useLayoutEffect(() => setAt({ less: 0, fit: 1 }), [asked]);
  // After every drawing, with no list, on purpose: the bar's width is the frame's and
  // the theme's. It ends by itself: once the name fits, or when there is no
  // more to give up, nothing is set
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const cap = ref.current;
    const bar = cap?.parentElement?.getBoundingClientRect();
    if (!cap || !bar || bar.height < 1) return;
    const r = cap.getBoundingClientRect();
    if (r.top < bar.bottom - 2 && r.width <= bar.width + 1) return;
    if (at.less < 2) setAt({ ...at, less: at.less + 1 });
    else if (at.fit > 0.6) setAt({ ...at, fit: Math.max(0.6, Math.min(at.fit - 0.02, (at.fit * bar.width * 0.98) / r.width)) });
  });
  // The typeface or the theme's own widths came after the first look
  useEffect(() => {
    let live = true;
    const again = () => live && setAt({ less: 0, fit: 1 });
    if (document.fonts.status !== "loaded") document.fonts.ready.then(again);
    const theme = new MutationObserver(again);
    theme.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-lcars-theme"] });
    return () => {
      live = false;
      theme.disconnect();
    };
  }, []);
  return [ref, at.less, at.fit < 1 ? { fontSize: `${(2.55 * at.fit).toFixed(3)}vh` } : undefined];
}

/** A record sheet draws a frame of its own, so one that is all a frame holds
 *  has the pane without a second one round it (guide/widgets/
 *  record-sheet.md). It has no bar for the screen's title, the clock or a
 *  note: a frame that has one of those to say keeps its bars. */
const isSheet = (f: ScreenFrame) => f.bands.length === 1 && f.bands[0].widgets.length === 1 && cleanName(f.bands[0].widgets[0].widget) === "record-sheet" && !f.gone?.length && !f.old?.length && !f.note && !f.foot;

/** Whether a frame's bottom bar has something to say. */
const saysAtFoot = (f: ScreenFrame) => !!(f.gone?.length || f.old?.length || f.note || f.foot);

/** What one block of a run stands for: a round amount that gives no more
 *  blocks than `most`. One that the whole is a round number of is taken
 *  before the least there is, so that the last block is as much as the
 *  others (45 in three of 15, not four of 10 and one of 5); and a whole
 *  number where the whole is one. */
function stepOf(of: number, most: number): number {
  const round: number[] = [];
  for (let ten = 10 ** (Math.floor(Math.log10(of / most)) - 1); ten <= of; ten *= 10) for (const k of [1, 1.5, 2, 2.5, 3, 5]) round.push(Number((k * ten).toPrecision(6)));
  const blocks = (s: number) => Math.ceil(of / s - 1e-9);
  const fit = round.filter((s) => blocks(s) <= most && blocks(s) >= 2 && (!Number.isInteger(of) || Number.isInteger(s)));
  const even = fit.find((s) => Math.abs(of / s - Math.round(of / s)) < 1e-9);
  return even ?? fit[0] ?? of / most;
}
const amount = (n: number) => String(Math.round(n * 100) / 100);
/** The reading's words as wide as they come out in a bottom bar, in units,
 *  near enough to choose what to try first: the drawing is measured. */
const footUnits = (text: string) => text.length * 1.15 + 3.4;

/** How a bottom bar with a reading is laid out, from the fullest to the
 *  plainest: the first that cuts no word is kept. */
interface FootLay {
  /** What one block of the run stands for; 0: no blocks. */
  step: number;
  /** The unit stands on the last block alone, the others say their amount. */
  bare?: boolean;
  /** The reading's words: at the bar's size, small, small on two lines, the
   *  least size there is on two lines with the bar to themselves, or left out. */
  words: "full" | "small" | "two" | "tight" | "none";
  /** What the program has to say beside it: an entry gone, old data, what was left out. */
  rest: boolean;
  /** The most of the bar the reading takes, so that its words turn to lines
   *  and leave the rest to what stands beside it. */
  share?: number;
}

/**
 * A frame's bottom bar: what the composer says of the whole frame (spec.ts,
 * Foot) and what the program has to say (an entry gone, old data, what was
 * left out).
 *
 * The reading stands first, in a segment of its own; an amount that runs
 * down or fills is a row of blocks after it, lit up to where it is, each
 * with the amount it stands for on it: a block is lit while the amount is
 * past where the block before it ends. No word is cut: with too little room
 * the unit stands on the last block alone, then the blocks stand for more
 * each, then go; then the words are small, then on two lines, then the least
 * size there is with the bar to themselves. What was left out is always said
 * (NoteWords): beside a reading the blocks go, then both have less room. A
 * warning of the program's comes before the reading.
 */
function FootBar({ frame, bar, arm }: { frame: ScreenFrame; bar: number; arm: "left" | "right" }) {
  const foot = frame.foot && typeof frame.foot.text === "string" && frame.foot.text.trim() ? frame.foot : undefined;
  const now = Number(foot?.run?.now), of = Number(foot?.run?.of);
  const runs = !!foot?.run && Number.isFinite(now) && Number.isFinite(of) && of > 0;
  // Before the reading: a cap at the bar's open end, or a lead by the corner,
  // long where the bar has nothing else to say and the room for it
  const more = !!(frame.gone?.length || frame.old?.length || frame.note);
  const lead = arm === "right" ? parseFloat(RAIL_CAP) : bar > 70 && !more ? parseFloat(RAIL_LEAD) : 3;
  const note = frame.note ? [frame.note, ...(frame.noteShorter ?? [])] : null;
  // Beside a warning what was left out has the room of its shortest way to say it
  const beside = (foot ? bar - footUnits(foot.text) - lead - 1.2 : bar) - (note ? note[note.length - 1].length * 1.1 + 3.2 : 0);
  const warn = frame.gone?.length ? goneWords(frame.gone, beside) : frame.old?.length ? oldWords(frame.old, beside) : null;
  const lays = useMemo<FootLay[]>(() => {
    if (!foot) return [{ step: 0, words: "none", rest: true }];
    if (warn || note) {
      const both: FootLay[] = [{ step: 0, words: "full", rest: true }, { step: 0, words: "small", rest: true }, ...[0.6, 0.5, 0.4].map((share): FootLay => ({ step: 0, words: "two", rest: true, share })), ...[0.6, 0.5].map((share): FootLay => ({ step: 0, words: "tight", rest: true, share }))];
      return warn ? [...both, { step: 0, words: "none", rest: true }] : both;
    }
    const plain: FootLay[] = [{ step: 0, words: "full", rest: false }, { step: 0, words: "small", rest: false }, { step: 0, words: "two", rest: false }, { step: 0, words: "tight", rest: false }];
    const steps = runs ? [...new Set([6, 5, 4, 3, 2].map((most) => stepOf(of, most)))] : [];
    return [...steps.flatMap((step) => [{ step, words: "full", rest: false }, ...(foot.run?.unit?.trim() ? [{ step, bare: true, words: "full", rest: false }] : [])] as FootLay[]), ...plain];
    // Listed by content, not by identity: the frame is built afresh on every
    // drawing. `warn` and `note` only matter here as there or not
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [foot?.text, runs, of, !!foot?.run?.unit?.trim(), !!warn, !!note, bar.toFixed(1), lead]);
  const asked = `${foot?.text} ${now} ${of} ${foot?.run?.unit} ${warn?.text} ${note?.join()} ${bar.toFixed(1)} ${arm}`;
  const [at, setAt] = useState(0);
  // Counts the times it was asked to look again: a layout that is the first
  // already would not be drawn again by being set to the first
  const [, setAsked] = useState(0);
  const first = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => setAt(0), [asked]);
  // After every drawing, with no list, on purpose: whether a piece is cut is only
  // known once it is drawn. It ends by itself: it goes one way through the
  // layouts and stops at the last
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const row = first.current?.parentElement;
    if (!foot || !row || at >= lays.length - 1) return;
    const box = row.getBoundingClientRect();
    if (box.height < 1) return;
    const cut = [...row.querySelectorAll<HTMLElement>(":scope > .lc-seg")].some((seg) => {
      const s = seg.getBoundingClientRect();
      if (s.right > box.right + 0.5 || s.left < box.left - 0.5 || seg.querySelector(":scope > .la-note[data-short]")) return true;
      return [...seg.querySelectorAll<HTMLElement>(".lc-cap")].some((cap) => {
        const c = cap.getBoundingClientRect();
        return c.width > s.width + 0.5 || c.height > s.height + 0.5;
      });
    });
    if (cut) setAt(at + 1);
  });
  // The typeface or the theme's own widths came after the first look
  useEffect(() => {
    let live = true;
    const again = () => {
      if (!live) return;
      setAt(0);
      setAsked((n) => n + 1);
    };
    if (document.fonts.status !== "loaded") document.fonts.ready.then(again);
    const theme = new MutationObserver(again);
    theme.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-lcars-theme"] });
    return () => {
      live = false;
      theme.disconnect();
    };
  }, []);
  const lay = lays[Math.min(at, lays.length - 1)];
  const rest = lay.rest && (
    <>
      {warn && <span className="lc-cap la-gone" style={warn.fit < 1 ? { fontSize: `${(2.55 * warn.fit).toFixed(3)}vh` } : undefined}>{warn.text}</span>}
      {note && <NoteWords ways={note} />}
    </>
  );
  if (!foot || lay.words === "none") return <Seg grow>{rest}</Seg>;
  const blocks = lay.step ? Math.ceil(of / lay.step - 1e-9) : 0;
  const unit = foot.run?.unit?.trim();
  return (
    <>
      {/* With the least room there is no lead, and the words are the bar's own piece at its corner end: a reading in another colour would meet the corner */}
      {lay.words !== "tight" && <span ref={first} className="lc-seg la-foot-lead" style={{ flexBasis: `${lead}vh` }} />}
      <span ref={lay.words === "tight" ? first : undefined} className={cls("lc-seg", lay.words !== "tight" && "reading", "la-foot", lay.words)} style={lay.share ? { maxWidth: `${lay.share * 100}%` } : undefined} data-foot={frame.id}>
        <span className="lc-cap">{foot.text}</span>
      </span>
      {Array.from({ length: blocks }, (_, i) => (
        <span key={i} className={cls("lc-seg run la-run", stateClass(i * lay.step < now ? "normal" : "idle"))}>
          <span className="lc-cap">{`${amount(Math.min(of, (i + 1) * lay.step))}${unit && (!lay.bare || i === blocks - 1) ? ` ${unit}` : ""}`}</span>
        </span>
      ))}
      {!blocks && <Seg grow>{rest}</Seg>}
      {/* Pieces that touch are one piece: the bar itself meets the corner, not a block */}
      {!!blocks && arm === "right" && <span className="lc-seg la-foot-lead" style={{ flexBasis: "3vh" }} />}
    </>
  );
}

/** A frame that a part of one's own draws whole (own.ts). */
function OwnFrame({ frame, arm, shade, first, last, title, m, guard, onOpen, onClose }: Parameters<typeof ComposedFrame>[0]) {
  const { widget, data } = frame.bands[0].widgets[0];
  const Drawn = ownFrameOf(frame.bands[0].widgets)!.frame!;
  const rows = Math.max(1, Math.round(frame.bands[0].rows));
  return (
    <div ref={says(data)} className="la-cell la-alone" data-frame={frame.id} data-widget={cleanName(widget)} data-rows={rows} data-m={m.toFixed(2)}>
      <Guarded name={cleanName(widget)} data={data ?? {}} guard={guard}>
        <Drawn
          data={data ?? {}}
          rows={rows}
          arm={arm}
          shade={frame.shade ?? SHADES[shade % 3]}
          title={frame.title}
          about={frame.about}
          frame={frame}
          alone={!!frame.alone}
          railLead={first ? <><Seg width={arm === "right" ? RAIL_CAP : RAIL_LEAD} /><RailTitle fit>{title}</RailTitle></> : undefined}
          railEnd={last ? <><RailClock /><Seg width={arm === "right" ? RAIL_END : RAIL_CAP} /></> : undefined}
          onOpen={onOpen && (() => onOpen(0))}
          onClose={onClose}
        />
      </Guarded>
    </div>
  );
}

function ComposedFrame({ frame, arm, open, headed, alone, shade, first, last, title, width, m, guard, onOpen, onClose }: { /** A part too dense to read is touched: it is shown alone. */ onOpen?: (band: number) => void; /** The frame shows such a part alone: back to the screen it is from. */ onClose?: () => void; frame: ScreenFrame; open?: "top" | "foot"; /** The frame over it has the screen's title. */ headed: boolean; /** No frame has a bar for the screen's title, and this is the first. */ alone: boolean; arm: "left" | "right"; shade: number; first: boolean; last: boolean; title: string; width: number; m: number; guard?: WidgetGuard }) {
  const bands = frame.bands.map((b) => ({ ...b, rows: Math.max(1, Math.round(b.rows)) }));
  const rows = frameRows(bands.map((b) => b.rows));
  const bar = width - ARM;
  const [parts, dense] = useDense(!!onOpen, frame);
  const opens = (i: number) => !!onOpen && dense.includes(i);
  // What a touch does stands first in the arm beside its part: back from a
  // part shown alone, or a part too dense to read shown alone
  const acts = (i: number): Act[] => [...(onClose && i === 0 ? [{ id: "close", label: "Close", press: onClose }] : []), ...(opens(i) ? [{ id: "view", label: "View", press: () => onOpen!(i) }] : [])];
  /** What a widget has of the frame's width, beside the others in its band. */
  const across = (band: { widgets: { width?: number }[] }, one: { width?: number }) => (share(one.width) / band.widgets.reduce((n, w) => n + share(w.width), 0)) * (bodyWidth(width) - (isFacing(frame) ? facingInset() : 0) - 2 * GAP * (band.widgets.length - 1));
  // The screen's own name and the clock, where the top bar has the room
  // for them beside the frame's name
  const titleW = title.length * 2.15 + 3;
  const capW = frame.title.length * 1.42 + 3.2;
  const [ref, less, smaller] = useNameFits(`${frame.title} ${title} ${width.toFixed(1)}`);
  // Each name once: a screen called as its first frame is needs
  // no second title. The title stands at its bar's far end from the corner
  // behind a cap; where it must stand by the corner, a long lead goes before
  // it (LcarsScreen, RAIL_LEAD) if the bar has the room.
  // Where the frame is open there is no bar: the title ends the line of
  // words, at the far end from the arm.
  const ending = open === "top" && arm === "left";
  const same = title.trim().toLowerCase() === frame.title.trim().toLowerCase();
  const lead = arm === "right" ? parseFloat(RAIL_CAP) : bar > titleW + capW + parseFloat(RAIL_LEAD) ? parseFloat(RAIL_LEAD) : 3;
  const withTitle = less < 2 && first && bar > titleW + (same ? 0 : capW) + lead;
  const withClock = less < 1 && last && bar - (withTitle ? titleW + lead - 3 : 0) > 27 + capW + parseFloat(RAIL_CAP);
  // Shown alone it keeps its frame, whose arm has the key back
  if (isSheet(frame) && !onClose)
    return (
      <div ref={says(bands[0].widgets[0].data)} className="la-cell la-alone" data-frame={frame.id} data-widget="record-sheet" data-rows={bands[0].rows} data-m={m.toFixed(2)}>
        <DrawnWidget name="record-sheet" n={bands[0].rows} data={bands[0].widgets[0].data ?? {}} guard={guard} />
      </div>
    );
  const screenTitle = withTitle && (
    <Fragment key="title">
      {!ending && <Seg width={`${lead}vh`} />}
      <RailTitle>{title}</RailTitle>
    </Fragment>
  );
  const name = (
    <Seg key="name" grow fit>
      <span ref={ref} className="lc-cap" style={smaller}>{same && (withTitle || (open === "foot" && headed && bar > titleW + 3)) ? "" : frame.title}</span>
    </Seg>
  );
  const clock = withClock && (
    <Fragment key="clock">
      <RailClock />
      {!ending && <Seg width={RAIL_CAP} />}
    </Fragment>
  );
  const starts = bands.map((_, i) => bands.slice(0, i).reduce((n, b) => n + b.rows, 0));
  const nameOf = (i: number) => bands[i].widgets.find((w) => w.label)?.label ?? String(i + 1).padStart(2, "0");
  // The frame's keys stand beside its tallest part
  const keyed = frame.keys?.length ? bands.reduce((a, b, i) => (b.rows > bands[a].rows ? i : a), 0) : -1;
  const drawn = (i: number) => {
    const band = bands[i];
    return (
      <div
        key={i}
        ref={(el) => {
          parts.current[i] = el;
        }}
        className={cls("lc-b la-band", opens(i) && "la-opens")}
        // The part itself answers a touch as its key does; a control inside it keeps its own
        onClick={opens(i) ? (e) => !(e.target as Element).closest("button, input, a") && onOpen!(i) : undefined}
        style={{ gridRow: rows.span(starts[i], starts[i] + band.rows - 1), gridTemplateColumns: band.widgets.map((w) => `minmax(0, ${share(w.width)}fr)`).join(" ") }}
      >
        {band.widgets.map((use, k) => (
          <div key={k} ref={says(use.data)} className="la-cell" data-frame={frame.id} data-widget={cleanName(use.widget)} data-rows={band.rows} data-m={m.toFixed(2)}>
            <DrawnWidget name={cleanName(use.widget)} n={drawnOver(cleanName(use.widget), use.data ?? {}, band.rows, m, across(band, use))} data={use.data ?? {}} guard={guard} />
          </div>
        ))}
      </div>
    );
  };
  if (isFacing(frame)) {
    const parts = bands.map((b, i) => ({ id: `p${i}`, label: nameOf(i), rows: b.rows }));
    return (
      <FacingArms rows={rows} about={frame.about} shade={SHADES[shade % 3]} armWidth={`${ARM}vh`} data={{ title: alone ? title : frame.title, left: parts }}
        right={frame.keys?.length || onClose || dense.some(opens) ? <ArmKeys keys={frame.keys ?? []} acts={[...acts(0).filter((a) => a.id === "close"), ...dense.filter(opens).slice(0, 1).map((i) => ({ id: "view", label: "View", press: () => onOpen!(i) }))]} rows={rows} from={0} n={rows.n} shade={0} /> : undefined}>
        {bands.map((_, i) => drawn(i))}
      </FacingArms>
    );
  }
  return (
    <Frame
      arm={arm}
      shade={frame.shade ?? SHADES[shade % 3]}
      about={frame.about}
      rows={rows}
      armWidth={`${ARM}vh`}
      open={open}
      top={ending ? [clock, name, screenTitle] : [screenTitle, name, clock]}
      bottom={<FootBar frame={frame} bar={bar} arm={arm} />}
    >
      {bands.map((band, i) => (
        <Fragment key={i}>
          {i === keyed || acts(i).length ? <ArmKeys keys={i === keyed ? frame.keys! : []} acts={acts(i)} rows={rows} from={starts[i]} n={band.rows} shade={i} name={nameOf(i)} /> : (
            <ArmBlock row={rows.span(starts[i], starts[i] + band.rows - 1)} kind="label" shade={i} tall={band.rows > 1} slab={band.rows > 2}>
              <ArmLabel text={nameOf(i)} />
            </ArmBlock>
          )}
          {drawn(i)}
        </Fragment>
      ))}
    </Frame>
  );
}

/**
 * `size`: the display in units (sizeOf). `scale`: how large it is drawn, as
 * LcarsScreen takes it. `guard`: what to put round each widget (widgets.tsx).
 * `onOpen`: a part too dense to read was touched (dense.ts); left out where
 * the screen is not touched. `onClose`: the screen shows such a part alone
 * (arrange it by itself, as a brief of one frame), and its first frame has
 * the key back. A frame of a set screen that has its column to itself
 * (setOut.ts, `alone`) has that key instead, wherever it stands.
 */
export function ComposedScreen({ screen, theme, scale = 1, size, clock, guard, onOpen, onClose, paired = PAIRED.includes(theme) }: { screen: Screen; /** What time it is, if not the machine's own. */ clock?: Clock; theme: string; scale?: number; size: Size; guard?: WidgetGuard; onOpen?: (frame: ScreenFrame, band: number) => void; onClose?: () => void; /** Whether a header and its body are drawn as one arm broken once, open toward each other: two frames that share a column, or a pair the description names (a frame's `open`). Left out: in the kit's amber and ice themes only, the two looks that have it; every other theme closes each frame (rules/frames.md, rule 5). */ paired?: boolean }) {
  const columns = screen.columns.filter((c) => c.frames.length > 0);
  const widths = columnWidths({ columns }, size.w);
  // One shown alone keeps its frame (ComposedFrame)
  const sheet = (f: ScreenFrame) => !onClose && isSheet(f);
  // Where a header stands over a body, two frames in a column are one, asked
  // for or not; a third would make it no pair. The body keeps its bottom bar
  // where that has something to say (rules/frames.md, rules 4 and 5)
  const openOf = (frames: ScreenFrame[], f: number): "top" | "foot" | undefined => {
    if (!paired) return undefined;
    const pair = frames.length === 2 && !frames.some((x) => sheet(x) || isFacing(x));
    const open = frames[f].open ?? (pair ? (f === 0 ? "top" : "foot") : undefined);
    return open === "foot" && saysAtFoot(frames[f]) ? undefined : open;
  };
  // The first frame with a bar has the screen's title, and the first of the
  // last column that has one the clock
  const barred = columns.map((c) => c.frames.findIndex((f) => !sheet(f) && !isFacing(f)));
  const titled = barred.findIndex((f) => f >= 0);
  const latest = barred.length - 1 - [...barred].reverse().findIndex((f) => f >= 0);
  const named = columns.flatMap((c) => c.frames).find((f) => f.id === screen.clock && !sheet(f) && !isFacing(f))?.id;
  const clocked = named ?? columns[latest]?.frames[barred[latest]]?.id;
  const alone = columns.some((c) => c.frames.some((f) => f.alone));
  return (
    <LcarsScreen theme={theme} scale={scale} clock={clock}>
      <div className="la-row" style={{ gridTemplateColumns: widths.map((w, c) => columns[c].track ?? `minmax(0, ${w.toFixed(3)}fr)`).join(" ") } as CSSProperties}>
        {columns.map((column, c) => {
          // Unlike neighbours stand back to back, and one frame alone has its
          // arm at the left edge (rules/frames.md, rules 1 and 2)
          const arm = c === 0 && columns.length > 1 ? "right" : "left";
          const drawn = column.frames.map((frame, f) => {
            const Drawn = ownFrameOf(frame.bands.flatMap((b) => b.widgets)) ? OwnFrame : ComposedFrame;
            return <Drawn
              key={frame.id}
              frame={frame}
              arm={arm}
              open={openOf(column.frames, f)}
              alone={titled < 0 && c + f === 0}
              headed={c === titled && f - 1 === barred[c]}
              shade={f > 0 && openOf(column.frames, f - 1) === "top" ? c + f - 1 : c + f}
              first={c === titled && f === barred[c]}
              last={frame.id === clocked}
              title={screen.title}
              width={widths[c]}
              m={rowHeight(column.frames, size.h, f)}
              guard={guard}
              onOpen={onOpen ? (band) => onOpen(frame, band) : undefined}
              onClose={(alone ? frame.alone : c + f === 0) ? onClose : undefined}
            />;
          });
          // On a set screen a frame that never shares its column is no stack: a
          // theme may colour the frames of a stack by their size
          if (column.track && column.frames.length === 1 && !column.frames[0].alone) return drawn;
          return (
            <LcarsStack key={c} heights={frameHeights(column.frames, size.h)}>
              {drawn}
            </LcarsStack>
          );
        })}
      </div>
    </LcarsScreen>
  );
}
