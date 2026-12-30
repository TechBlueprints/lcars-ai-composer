/**
 * Flat scale: a reading along a wide scale that lies on its side, for a
 * place much wider than it is high. A bar runs from one end post to the
 * reading, a pointer stands on it there, the ranges that are good, worth
 * watching and bad lie under the bar, and ticks and figures under those.
 * Pointers from below mark other places on the same scale: a limit, where
 * it was, where it should be. One scale, or up to four, one under another.
 * It takes the same scales as the zone scale, which stands upright. It
 * knows no particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/flat-scale.md. Data: guide/widgets/flat-scale.schema.json.
 */

import { useLayoutEffect, useRef, useState } from "react";
import { stateClass } from "../chrome";
import type { State } from "../colourRules";
import { useWords } from "./fit";
import { useRemeasure } from "./remeasure";
import { restState } from "./worst";
import { marks, places, readingOf, written, type ZoneScaleItem, type ZoneScaleRange } from "./ZoneScale";
import "./FlatScale.css";

export interface FlatScaleMark {
  /** Where on the scale, in its own unit. */
  at: number;
  /** What it is, in a word or two. */
  label?: string;
  state?: State;
}
export interface FlatScaleItem extends Omit<ZoneScaleItem, "zones"> {
  /** The ranges, in any order. Left out: the scale has no good or bad. */
  zones?: ZoneScaleRange[];
  /** Other places on the scale. Up to four. */
  marks?: FlatScaleMark[];
}
export interface FlatScaleData {
  scales: FlatScaleItem[];
}

/** The least height of one scale with its name and figures, in hundredths
 *  of the screen's height; lower, the figures under it go. */
const LEAST = 6.6;
const LEAST_BARE = 4.4;

function Lane({ scale, bare }: { scale: FlatScaleItem; bare: boolean }) {
  const { min, max, ranges, state } = readingOf({ ...scale, zones: scale.zones ?? [] });
  const reading = scale.value === null ? "--" : (scale.text ?? written(scale.value, scale.unit));
  // Two lines that can be read are a little higher than its place, and reach out over it
  const name = useWords<HTMLSpanElement>(scale.name, { high: () => (2.6 * window.innerHeight) / 100 });
  const read = useWords<HTMLSpanElement>(reading, { lines: false });
  const box = useRef<HTMLDivElement>(null);
  // How wide the scale is and how large its figures are
  const [size, setSize] = useState({ px: 600, font: 18 });
  /** Where each word under the scale starts, in pixels; -1: no clear place. */
  const [starts, setStarts] = useState<number[] | null>(null);
  const placed = (scale.marks ?? []).filter((m) => Number.isFinite(m.at)).slice(0, 4);
  // Up the scale for a wide figure: four characters stand where the marks
  // of an upright scale give each one line's height
  const digitsAt = Math.max(String(Math.trunc(min)).length, String(Math.trunc(max)).length) + 1;
  const { step, figures, ticks } = marks(min, max, size.px, size.font * 0.42 * digitsAt + size.font * 0.5, scale.step);
  const digits = places(step);
  const x = (v: number) => (100 * (Math.min(max, Math.max(min, v)) - min)) / (max - min);
  const level = scale.value === null ? null : x(scale.value);
  const words = [
    ...placed.flatMap((m, i) => (m.label ? [{ key: `m${i}`, at: x(m.at), text: m.label, state: m.state }] : [])),
    ...figures.map((v) => ({ key: `f${v}`, at: x(v), text: (Math.abs(v) < step / 1000 ? 0 : v).toFixed(digits), state: undefined as State | undefined })),
  ];
  const key = JSON.stringify([words, bare]);
  const measure = () => {
    const el = box.current;
    if (!el) return;
    const px = el.offsetWidth;
    const line = el.querySelector<HTMLElement>(".lw-flat-words");
    const font = line ? parseFloat(getComputedStyle(line).fontSize) : size.font;
    if (Math.abs(px - size.px) > 0.5 || Math.abs(font - size.font) > 0.2) setSize({ px, font });
    // The marks' names first, then the figures: one that would touch a word
    // already there is not drawn; its tick or pointer stays
    const taken: Array<[number, number]> = [];
    const next: number[] = [...(line?.children ?? [])].map((w, i) => {
      const wide = (w as HTMLElement).offsetWidth;
      const from = Math.max(0, Math.min(px - wide, (words[i].at / 100) * px - wide / 2));
      if (taken.some(([a, b]) => from < b + font * 0.45 && from + wide > a - font * 0.45)) return -1;
      taken.push([from, from + wide]);
      return Math.round(from * 10) / 10;
    });
    setStarts((was) => (was && was.length === next.length && was.every((v, i) => v === next[i]) ? was : next));
  };
  const again = useRef(measure);
  again.current = measure;
  useRemeasure(() => again.current());
  useLayoutEffect(() => {
    again.current();
    const el = box.current;
    if (!el) return;
    const seen = new ResizeObserver(() => again.current());
    seen.observe(el);
    return () => seen.disconnect();
  }, [key, size.px, size.font]);

  return (
    <div className={`lw-flat-one ${stateClass(state)} ${bare ? "bare" : ""} ${scale.about ? `s-${scale.about}` : ""}`}>
      <span ref={name} className="lw-flat-name">
        <span className="lw-fit">{scale.name}</span>
      </span>
      <div className="lw-flat-draw" role="meter" aria-valuemin={min} aria-valuemax={max} aria-valuenow={scale.value ?? undefined} aria-label={scale.name}>
        <i className="lw-flat-post" />
        <i className="lw-flat-post end" />
        <div ref={box} className="lw-flat-field">
        <div className="lw-flat-track">
          {level !== null && <span className={`lc-blk value shade-2 lw-flat-level ${stateClass(state)}`} style={{ width: `${level}%` }} />}
        </div>
        <div className="lw-flat-zones">
          {ranges.length === 0 && <i className="plain" style={{ left: 0, width: "100%" }} />}
          {ranges.map((z, i) => (
            <i key={i} className={z.state === "normal" || z.state === "idle" ? "plain" : stateClass(z.state)} style={{ left: `${x(z.from)}%`, width: `${x(z.to) - x(z.from)}%` }} />
          ))}
        </div>
        {ticks.map((v) => (
          <i key={v} className="lw-flat-tick" style={{ left: `${x(v)}%` }} />
        ))}
        {figures.map((v) => (
          <i key={v} className="lw-flat-tick long" style={{ left: `${x(v)}%` }} />
        ))}
        {level !== null && <i className="lw-flat-here" style={{ left: `${level}%` }} />}
        {placed.map((m, i) => (
          <i key={i} className={`lw-flat-mark ${m.state ? stateClass(m.state) : ""}`} style={{ left: `${x(m.at)}%` }} />
        ))}
        {!bare && (
          <div className="lw-flat-words">
            {words.map((w, i) => (
              <span
                key={w.key}
                className={w.key[0] === "m" ? `mark ${w.state ? stateClass(w.state) : ""}` : ""}
                style={(starts?.[i] ?? -1) >= 0 ? { left: starts![i] } : { visibility: "hidden" }}
              >
                {w.text}
              </span>
            ))}
          </div>
        )}
        </div>
      </div>
      <span ref={read} className={`lw-flat-read ${stateClass(state)}`}>
        <span className="lw-fit">{reading}</span>
      </span>
    </div>
  );
}

/** The scales, as a grid item of a frame's body. `row` is a span of rows,
 *  two for each scale. Lower than that the figures under them go, then the
 *  scales at the end, and the last line says how many. */
export function FlatScale({ row, data }: { row: number | string; data: FlatScaleData }) {
  const root = useRef<HTMLDivElement>(null);
  const all = data.scales.slice(0, 4);
  const [{ fits, bare }, setRoom] = useState({ fits: 4, bare: false });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const vh = window.innerHeight / 100;
      const high = el.clientHeight + 1;
      const bare = high < LEAST * vh * all.length;
      const least = LEAST_BARE * vh;
      const fits = high >= least * all.length ? all.length : Math.max(1, Math.floor((high - 2.4 * vh) / least));
      setRoom((was) => (was.fits === fits && was.bare === bare ? was : { fits, bare }));
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, [all.length]);
  const shown = all.slice(0, fits);
  const rest = all.slice(fits);
  return (
    <div ref={root} className="lc-b lw-flat" style={{ gridRow: row }}>
      {shown.map((s, i) => (
        <Lane key={`${s.name}-${i}`} scale={s} bare={bare} />
      ))}
      {rest.length > 0 && <span className={`lc-line lw-flat-rest ${stateClass(restState(rest.map((s) => readingOf({ ...s, zones: s.zones ?? [] }).state)))}`}>{`+${rest.length} more`}</span>}
    </div>
  );
}
