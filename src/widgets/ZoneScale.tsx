/**
 * Zone scale: upright scales side by side, each with one reading and the
 * ranges that are good, worth watching and bad marked beside it. A
 * column stands up to the reading under a white cap; a bracket for each
 * range runs beside it in the range's colour; ticks and figures give the
 * scale. The reading's own state is read off the ranges, never given. It
 * knows no particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/zone-scale.md. Data: guide/widgets/zone-scale.schema.json.
 */

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import { restState } from "./worst";
import "./ZoneScale.css";

export interface ZoneScaleRange {
  from: number;
  to: number;
  /** What it means for the reading to be here: "normal" is good, "idle" is off. */
  state: State;
  /** What the range is, in a word or two. */
  label?: string;
}
export interface ZoneScaleItem {
  name: string;
  /** The reading, in the scale's unit. null: no reading. */
  value: number | null;
  /** How the reading is written, where that is not the number and its unit. */
  text?: string;
  unit?: string;
  /** The foot of the scale. Default 0. */
  min?: number;
  /** The top of the scale. Default 100. */
  max?: number;
  /** A figure at every multiple of this. Left out, or too close to read: worked out. */
  step?: number;
  /** The ranges, in any order. */
  zones: ZoneScaleRange[];
  /** What the reading is about, where that is not what its frame is about. */
  about?: Subject;
}
export interface ZoneScaleData {
  scales: ZoneScaleItem[];
}

/** The ranges as drawn: in order from the foot, inside the scale, none over
 *  another. One written from its upper end to its lower is the same range:
 *  left out, a reading in it would look as if nothing were wrong. */
export function placeRanges(zones: ZoneScaleRange[], min: number, max: number): ZoneScaleRange[] {
  const out: ZoneScaleRange[] = [];
  let at = min;
  const upright = zones.map((z) => (z.from > z.to ? { ...z, from: z.to, to: z.from } : z));
  for (const z of upright.sort((a, b) => a.from - b.from || a.to - b.to)) {
    const from = Math.max(at, z.from);
    const to = Math.min(max, z.to);
    if (!(to > from)) continue;
    out.push({ ...z, from, to });
    at = to;
  }
  return out;
}

/** The range a reading stands in. One past an end is in the end's range. */
export function rangeAt(ranges: ZoneScaleRange[], value: number, min: number, max: number): ZoneScaleRange | undefined {
  const v = Math.min(max, Math.max(min, value));
  return ranges.find((z, i) => v >= z.from && (v < z.to || (v === z.to && ranges[i + 1]?.from !== z.to)));
}

const LADDER = [1, 2, 5];
/** The least step of 1, 2 or 5 times a power of ten that is at least `least`. */
function roundStep(least: number): number {
  const power = 10 ** Math.floor(Math.log10(least));
  for (const n of LADDER) if (n * power >= least * 0.9999) return n * power;
  return 10 * power;
}
/** A reading as written: two digits after the point under a hundred, one
 *  under a thousand, none above. */
export function written(value: number, unit = ""): string {
  const size = Math.abs(value);
  const n = Number(value.toFixed(size < 100 ? 2 : size < 1000 ? 1 : 0));
  return `${n}${/^[a-z]/i.test(unit) ? " " : ""}${unit}`;
}
/** Digits after the point that a step needs. */
export const places = (step: number) => Math.min(3, Math.max(0, -Math.floor(Math.log10(step) + 1e-9)));

/** The marks of a scale `px` high with figures `font` high: where the
 *  figures are and where the ticks between them are. */
export function marks(min: number, max: number, px: number, font: number, wanted?: number) {
  const span = max - min;
  const room = Math.max(1, px / (font * 1.45)); // so many figures fit
  let step = wanted && wanted > 0 ? wanted : roundStep(span / Math.min(room, 10));
  if (span / step > room) step = roundStep(span / room);
  const lead = Math.round(step / 10 ** Math.floor(Math.log10(step) + 1e-9));
  const parts = (lead === 2 ? [4, 2, 1] : [5, 2, 1]).find((n) => (px * step) / span / n >= 4) ?? 1;
  const figures: number[] = [];
  const ticks: number[] = [];
  const small = step / parts;
  const from = Math.ceil(min / small - 1e-6);
  const to = Math.floor(max / small + 1e-6);
  for (let i = from; i <= to && ticks.length + figures.length < 400; i++) (i % parts === 0 ? figures : ticks).push(i * small);
  // A scale so low that two figures would meet has its greatest alone
  if ((px * step) / span < font * 1.1) figures.splice(0, figures.length - 1);
  return { step, figures, ticks };
}

/** Which ranges can carry their word: the reading's first, then the
 *  longest, each at the middle of its range and clear of the ones there. */
function wordsAt(ranges: ZoneScaleRange[], here: ZoneScaleRange | undefined, min: number, max: number, px: number, font: number) {
  const y = (z: ZoneScaleRange) => ((max - (z.from + z.to) / 2) / (max - min)) * px;
  const order = ranges.filter((z) => z.label).sort((a, b) => Number(b === here) - Number(a === here) || b.to - b.from - (a.to - a.from));
  const put: Array<{ zone: ZoneScaleRange; at: number }> = [];
  for (const zone of order) {
    const at = y(zone);
    if (put.every((p) => Math.abs(p.at - at) >= font * 1.2)) put.push({ zone, at });
  }
  return put;
}

/** A scale's ends, its ranges as drawn, the one the reading is in, and the state that gives it. */
export function readingOf(scale: ZoneScaleItem) {
  const min = scale.min ?? 0;
  const max = (scale.max ?? 100) > min ? (scale.max ?? 100) : min + 1;
  const ranges = placeRanges(scale.zones, min, max);
  const here = scale.value === null ? undefined : rangeAt(ranges, scale.value, min, max);
  const state: State = scale.value === null ? "idle" : (here?.state ?? "normal");
  return { min, max, ranges, here, state };
}

/** One scale; `bare` leaves out the scale itself, where there is no height for it. */
function Scale({ scale, bare }: { scale: ZoneScaleItem; bare: boolean }) {
  const { min, max, ranges, here, state } = readingOf(scale);
  const reading = scale.value === null ? "--" : (scale.text ?? written(scale.value, scale.unit));

  const name = useWords<HTMLSpanElement>(scale.name, { min: 0.55 });
  const read = useWords<HTMLSpanElement>(reading, { lines: false });
  const draw = useRef<HTMLDivElement>(null);
  // How high the scale is and how large its figures are: how many figures fit follows from both
  const [size, setSize] = useState({ px: 160, font: 18 });
  // The ranges' words are drawn while they all fit beside the figures
  const [worded, setWorded] = useState(true);
  const said = ranges.map((z) => z.label ?? "").join("|");
  useLayoutEffect(() => setWorded(true), [said]);
  // After every drawing, with no list, on purpose: the scale's height and its type's
  // size are the frame's to change. It ends by itself: a size is set only
  // when it differs, and the words are taken away once
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = draw.current;
    if (!el) return;
    const px = el.clientHeight;
    const font = parseFloat(getComputedStyle(el).fontSize);
    if (px > 0 && (Math.abs(px - size.px) > 0.5 || Math.abs(font - size.font) > 0.2)) setSize({ px, font });
    if (!worded) return;
    const edge = el.getBoundingClientRect().right;
    for (const w of el.querySelectorAll(".lw-zone-word")) if (w.getBoundingClientRect().right > edge + 0.5) return setWorded(false);
  });
  useEffect(() => {
    const el = draw.current;
    if (!el) return;
    let box = `${el.clientWidth} ${el.clientHeight}`;
    const again = () => {
      const now = `${el.clientWidth} ${el.clientHeight}`;
      if (now === box) return;
      box = now;
      setSize({ px: el.clientHeight, font: parseFloat(getComputedStyle(el).fontSize) });
      setWorded(true);
    };
    const seen = new ResizeObserver(again);
    seen.observe(el);
    return () => seen.disconnect();
  }, [bare]);

  const { step, figures, ticks } = marks(min, max, size.px, size.font, scale.step);
  const digits = places(step);
  const padded = digits === 0 && min >= 0 && max >= 10;
  const write = (v: number) => {
    const s = (Math.abs(v) < step / 1000 ? 0 : v).toFixed(digits);
    return padded ? s.padStart(2, "0") : s;
  };
  const wide = Math.max(2, ...figures.map((v) => write(v).length));
  const top = (v: number) => `${((max - v) / (max - min)) * 100}%`;
  const level = scale.value === null ? null : Math.min(max, Math.max(min, scale.value));
  const words = worded ? wordsAt(ranges, here, min, max, size.px, size.font) : [];

  return (
    <div
      className={`lw-zone-one ${stateClass(state)} ${scale.about ? `s-${scale.about}` : ""}`}
      role="img"
      aria-label={[scale.name, reading, here?.label].filter(Boolean).join(", ")}
    >
      <span ref={name} className={`lc-blk gauge-head lw-zone-name ${stateClass(state)} ${scale.about ? `s-${scale.about}` : ""}`}>
        <span className="lw-fit">{scale.name}</span>
      </span>
      {!bare && <div className="lw-zone-area">
        <div ref={draw} className="lw-zone-draw" style={{ "--wide": wide } as CSSProperties}>
          <i className="lw-zone-rail" />
          <i className="lw-zone-rail second" />
          {ranges.map((z, i) => (
            <i
              key={i}
              className={`lw-zone-band ${stateClass(z.state)}`}
              style={{ top: top(z.to), height: `${((z.to - z.from) / (max - min)) * 100}%` }}
            />
          ))}
          {ticks.map((v, i) => (
            <i key={i} className="lw-zone-tick" style={{ top: top(v) }} />
          ))}
          {figures.map((v, i) => (
            <i key={i} className="lw-zone-tick long" style={{ top: top(v) }} />
          ))}
          <span className="lw-zone-text">
            {/* The widest figure holds the column's width; the figures stand in it */}
            <span className="lw-zone-figures">
              {figures.map((v, i) => (
                <span key={i} style={{ "--at": top(v) } as CSSProperties}>
                  {write(v)}
                </span>
              ))}
            </span>
            {words.map(({ zone, at }, i) => (
              <span
                key={i}
                className={`lw-zone-word ${zone === here ? `here ${stateClass(zone.state)}` : ""}`}
                style={{ top: at }}
              >
                {zone.label}
              </span>
            ))}
          </span>
          {level !== null && (
            <>
              <i className="lw-zone-level" style={{ top: top(level) }} />
              <i className="lw-zone-cap" style={{ top: top(level) }} />
            </>
          )}
        </div>
      </div>}
      <span ref={read} className={`lc-scale-readout lw-zone-read ${stateClass(state)}`}>
        <i className={stateClass(state)} />
        <span className="lw-fit">{reading}</span>
      </span>
    </div>
  );
}

/** The least width of one scale, in hundredths of the screen's height: a name of twelve letters can be read. */
const LEAST_WIDE = 9;
/** Lower than this there is no scale, only names over readings; lower than the second, beside them. */
const LEAST_HIGH = [20, 7];

/** The scales, as a grid item of a frame's body. `row` is a span of
 *  rows, five or more: a row for the names, a row for the readings, and
 *  the scales in what is between. In fewer there are the names and
 *  readings alone. More scales than there is width for: the first of
 *  them, and how many are left out. */
export function ZoneScale({ row, data }: { row: number | string; data: ZoneScaleData }) {
  const root = useRef<HTMLDivElement>(null);
  const [{ fits, form }, setRoom] = useState({ fits: 6, form: "" });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const vh = window.innerHeight / 100;
      const form = el.clientHeight < LEAST_HIGH[1] * vh ? "as-line" : el.clientHeight < LEAST_HIGH[0] * vh ? "as-pair" : "";
      const wide = LEAST_WIDE * vh * (form === "as-line" ? 2 : 1);
      const fits = Math.max(1, Math.floor((el.clientWidth + gap + 1) / (wide + gap)));
      setRoom((was) => (was.fits === fits && was.form === form ? was : { fits, form }));
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const all = data.scales.slice(0, 6);
  const shown = all.length > fits ? all.slice(0, Math.max(1, fits - 1)) : all;
  const rest = all.slice(shown.length);
  return (
    <div ref={root} className={`lc-b lw-zone ${form} ${rest.length ? "more" : ""}`} style={{ gridRow: row, "--n": Math.max(1, shown.length) } as CSSProperties}>
      {shown.map((s, i) => (
        <Scale key={`${s.name}-${i}`} scale={s} bare={form !== ""} />
      ))}
      {rest.length > 0 && <span className={`lc-line lw-zone-rest ${stateClass(restState(rest.map((s) => readingOf(s).state)))}`}>{`+${rest.length} more`}</span>}
    </div>
  );
}
