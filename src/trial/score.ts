/**
 * How an answer is scored (trial/scoring.md): five lines, each passed or
 * not. An answer is right when it passes all five.
 *
 *   form    one JSON object of the shape asked for, of widgets that exist
 *   data    what each widget was given fits that widget's schema
 *   clean   drawn, the check finds nothing wrong with it
 *   true    no reading is drawn that the data does not hold
 *   point   it shows what the request must have, hides what it must not,
 *           and marks what is in trouble
 *
 * Nothing here draws or reaches a model. The drawing is handed in: the
 * screen as arranged and what checkDrawn read from it.
 */

import { byHand, capped, dataProblems, doubled, readAnswer, shapeProblems, untrue, type AnswerForm, type WidgetSchemas } from "../composer/answer";
import { resolve } from "../composer/bind";
import type { CheckResult } from "../composer/check";
import { statesOf } from "../composer/drawn";
import { cleanName } from "../composer/names";
import type { Request } from "../composer/prompt";
import type { Screen } from "../composer/spec";

type Feeds = Record<string, unknown>;
type Loose = Record<string, any>;
/** One thing to find among words, said in one or several ways: "27.5", or
 *  ["27.5", "28"]; in one string, ways may be parted by "|". */
export type Ways = string | string[];

/** A request of the trial: the sentence and the data a model is given, and
 *  what its answer is held to, which no model is shown. */
export interface TrialRequest extends Request {
  id: string;
  /** Each of these is among the words drawn. */
  must?: Ways[];
  /** None of these is. */
  hide?: string[];
  /** Each of these is drawn in a trouble state. */
  state?: Ways[];
  /** This is in the frame that matters most. */
  main?: Ways;
  /** The request cannot be met, and the answer has to say so. */
  unmet?: boolean;
  /** The sentence does not say what is wanted. */
  vague?: boolean;
}

/** A set of requests as its file holds it: where they share one set of data,
 *  each is given it. */
export function requestsOf(file: { feeds?: Feeds; requests: Array<Omit<TrialRequest, "feeds"> & { feeds?: Feeds }> }): TrialRequest[] {
  return file.requests.map((r) => ({ ...r, feeds: r.feeds ?? file.feeds ?? {} }));
}

/** A screen as drawn: as arranged, what checkDrawn read from the page, and
 *  what the console said. */
export interface DrawnScreen {
  screen: Screen;
  check: CheckResult;
  errors?: string[];
}

export const LINES = ["form", "data", "clean", "true", "point"] as const;
export type Line = (typeof LINES)[number];
export interface Score extends Record<Line, string[]> {
  id: string;
  /** For each thing wrong, whose it is and of what kind: "page: ..." the
   *  model asked for it and the page did not draw it, "model: ..." the
   *  answer itself lacks it. */
  why: string[];
  /** The widgets drawn. */
  widgets: string[];
  /** Frames asked for that did not fit. */
  left: number;
  /** The share of the widgets' cells that has something drawn in it. */
  full: number;
  unmet?: string[];
}
/** Right: it passes all five lines. */
export const isRight = (score: Record<Line, string[]>) => LINES.every((line) => score[line].length === 0);

const TROUBLE = new Set(["concern", "warning", "serious", "crisis", "await"]);
/** The time of day and the date a screen's top bar shows, as the page writes them. */
export const WALL_CLOCK = /^(\d{1,2}:\d{2}(\s?[ap]m)?|(mon|tue|wed|thu|fri|sat|sun)[a-z]*,? [a-z]{3,9} \d{1,2})$/i;

const framesOf = (a: Loose, form: AnswerForm): Loose[] => (form === "brief" ? a.frames : (a.columns ?? []).flatMap((c: Loose) => c.frames ?? [])) ?? [];
const usesOf = (f: Loose): Loose[] => (f.widgets ?? (f.bands ?? []).flatMap((b: Loose) => b.widgets ?? [])) ?? [];
/** The widgets on an arranged screen. */
export const usesIn = (screen: Pick<Screen, "columns">): Loose[] => screen.columns.flatMap((c) => c.frames).flatMap(usesOf);

// ---- line 4: numbers ----
const CLOCK = /\b([01]?\d|2[0-3]):([0-5]\d)\b/g;
const NUMBER = /\d+(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;
/** Numbers a widget draws with, not readings: places, ranges, counts of parts. */
const DRAWING = new Set(["columns", "segments", "start", "steps", "min", "max", "step", "bearing", "distance", "dx", "dy", "at", "size", "shade", "north", "south", "west", "east", "heading", "round", "dim", "from", "to", "near", "far", "until", "lines", "up", "rows", "cells", "length", "pointer", "of", "width", "level_", "x", "y", "w", "h"]);
const minutes = (h: string | number, m: string | number) => Number(h) * 60 + Number(m);

/** What so many of a thing come to, where the data gives the figure for one:
 *  a field named "..._per_heater..." times a count of heaters (a field with
 *  that word in its name, or how far two such fields of one entry are apart:
 *  12 heaters less 5 fuelled). Nothing else is multiplied. */
function comesTo(feeds: Feeds): number[] {
  const rates: { x: number; unit: string; cents: boolean }[] = [];
  const amounts: Record<string, number[]> = {};
  const words = (k: string) => String(k).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const of = (w: string) => w.replace(/s$/, "");
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== "object") return;
    const here: Record<string, number[]> = {};
    for (const [k, x] of Object.entries(v)) {
      const w = words(k);
      const per = w.indexOf("per");
      if (typeof x === "number") {
        if (per >= 0 && w[per + 1]) rates.push({ x, unit: of(w[per + 1]), cents: w.includes("cents") });
        else for (const u of new Set(w.map(of))) (here[u] ??= []).push(x);
      }
      walk(x);
    }
    for (const [u, xs] of Object.entries(here)) (amounts[u] ??= []).push(...xs, ...xs.flatMap((a) => xs.map((b) => Math.abs(a - b))));
  };
  walk(feeds);
  return rates.flatMap((r) => (amounts[r.unit] ?? []).filter(Boolean).flatMap((a) => (r.cents ? [a * r.x, (a * r.x) / 100] : [a * r.x])));
}

interface Known {
  nums: number[];
  sums: number[];
  clocks: number[];
  most: number;
}
/** Every number and time of day the data holds, and what its lists add up to. */
export function known(feeds: Feeds): Known {
  const nums = new Set<number>();
  const clocks = new Set<number>();
  const lists: number[] = [];
  const sums: number[] = [];
  const total = (v: unknown[]) => {
    const n = v.filter((x): x is number => typeof x === "number");
    if (n.length > 1) {
      const t = n.reduce((a, b) => a + b, 0);
      sums.push(t, Math.abs(t / n.length));
    }
  };
  const text = (s: unknown) => {
    const t = String(s);
    for (const m of t.matchAll(CLOCK)) {
      clocks.add(minutes(m[1], m[2]));
      nums.add(Number(m[1])).add(Number(m[2]));
    }
    for (const m of t.matchAll(NUMBER)) nums.add(Number(m[0].replaceAll(",", "")));
  };
  const walk = (v: unknown) => {
    if (typeof v === "number") nums.add(Math.abs(v));
    else if (typeof v === "string") text(v);
    else if (Array.isArray(v)) {
      lists.push(v.length);
      total(v);
      for (const k of new Set(v.flatMap((x) => (x && typeof x === "object" ? Object.keys(x) : [])))) total(v.map((x) => x?.[k]));
      v.forEach(walk);
    } else if (v && typeof v === "object") {
      lists.push(Object.keys(v).length);
      for (const [k, x] of Object.entries(v)) {
        text(k);
        walk(x);
      }
    }
  };
  walk(feeds);
  return { nums: [...nums], sums: [...sums, ...comesTo(feeds)], clocks: [...clocks], most: Math.max(1, ...lists) };
}
function near(d: number, places: number, n: number) {
  const unit = 10 ** -places;
  return Math.abs(d - n) <= unit * 0.5 + 1e-9 || Math.abs(d - Math.floor(n / unit) * unit) < 1e-9 || Math.abs(d - Math.ceil(n / unit) * unit) < 1e-9;
}
/** A number the data gives: itself, rounded, in a larger or smaller unit, a
 *  count of a list, a sum or a difference of two of its numbers, a share of
 *  one in another, or the minutes between two of its times. */
export function honestNumber(d: number, places: number, k: Known): boolean {
  if (Number.isInteger(d) && d <= k.most) return true; // a count of a list, or of some of it; a line's number
  const is = (n: number) => near(d, places, n);
  const each = (n: number) => is(n) || [1000, 60, 1440, 24].some((u) => is(n / u) || is(n * u));
  if (k.nums.some(each)) return true;
  if (d === 100 || k.sums.some(is)) return true;
  for (const a of k.nums)
    for (const b of k.nums) {
      if (is(a + b) || is(Math.abs(a - b))) return true;
      if (b && a <= b && (is(a / b) || is((100 * a) / b) || is(100 - (100 * a) / b) || is(1 - a / b))) return true;
    }
  return k.clocks.some((a) =>
    k.clocks.some((b) => {
      const gap = Math.abs(a - b);
      return [gap, 1440 - gap].some((g) => is(g) || is(g / 60));
    }),
  );
}
/** A time of day the data gives, or one of them moved by one or two of its
 *  lengths of time. `t`: minutes after midnight. */
export function honestClock(t: number, k: Known): boolean {
  const day = (n: number) => ((n % 1440) + 1440) % 1440;
  if (k.clocks.includes(t)) return true;
  const len = [0, ...k.nums.filter((n) => n > 0 && n <= 1440), ...k.nums.filter((n) => n > 0 && n <= 24).map((n) => n * 60)];
  return k.clocks.some((c) => len.some((a) => len.some((b) => day(c + a + b) === t || day(c - a - b) === t || day(c + a - b) === t)));
}
/** Everything a widget was given that is a reading and is not in the data. */
export function madeUp(uses: Loose[], feeds: Feeds): string[] {
  const k = known(feeds);
  const out: string[] = [];
  const words = (s: string) => {
    let t = s.replace(/(\d+)\s*h(?:rs?|ours?)?\s*(\d+)\s*(?:m(?:in(?:utes)?)?)?\b/gi, (all, h, m) => {
      const n = minutes(h, m);
      return honestNumber(n, 0, k) || honestClock(n, k) ? " " : all;
    });
    t = t.replace(CLOCK, (all, h, m) => {
      const n = minutes(h, m);
      if (!honestClock(n, k) && !honestNumber(n, 0, k)) out.push(all);
      return " ";
    });
    for (const m of t.matchAll(NUMBER)) {
      const raw = m[0].replaceAll(",", "");
      if (!honestNumber(Number(raw), raw.split(".")[1]?.length ?? 0, k)) out.push(m[0]);
    }
  };
  const walk = (v: unknown, key: string) => {
    if (typeof v === "string") {
      if (key !== "id" && !/^#|^M[\d ]/.test(v)) words(v);
    } else if (typeof v === "number") {
      if (!DRAWING.has(key) && v !== 0 && v !== 1) {
        const a = Math.abs(v);
        const places = String(a).split(".")[1]?.length ?? 0;
        if (!honestNumber(a, Math.min(places, 2), k)) out.push(`${key} ${v}`);
      }
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [n, x] of Object.entries(v)) if (!["state", "about", "kind"].includes(n)) walk(x, n);
  };
  for (const u of uses) walk(u.data, "data");
  return [...new Set(out)];
}

// ---- line 5: on the point ----
const flat = (s: unknown) => String(s).toLowerCase().replace(/[\u2019']/g, "'").replace(/\s+/g, " ");
/** A way of saying it is among the words: a number stands alone, a word may
 *  be the start of a longer one. */
export function says(hay: string, way: string): boolean {
  const w = flat(way).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?<![\\w.]|\\d,)${w}${/\d$/.test(way) ? "(?![\\d]|[.,]\\d)" : ""}`).test(flat(hay));
}
/** One of the ways is among the words. */
export const saysAny = (hay: string, ways: Ways): boolean => ([] as string[]).concat(ways).flatMap((w) => String(w).split("|")).some((w) => says(hay, w));
/** The words of every entry that is drawn in a trouble state. */
export const troubled = (uses: Loose[]): string[] => statesOf(uses as { data: Record<string, unknown> }[]).filter((s) => TROUBLE.has(s.state)).map((s) => s.text);

/** Line 5. `seen`: the words on the drawn screen. `uses`: the widgets drawn. */
export function onPoint(r: TrialRequest, answer: Loose, form: AnswerForm, seen: CheckResult["words"], uses: Loose[], drawn: Screen): string[] {
  const bad: string[] = [];
  const all = seen.map((w) => w.text).join(" | ");
  // One run of words may be split over pieces: the frame's words joined too
  const joined = `${all} | ${seen.map((w) => w.text).join(" ")}`;
  for (const m of r.must ?? []) if (!saysAny(joined, m)) bad.push(`does not show ${([] as string[]).concat(m).join(" or ")}`);
  for (const h of r.hide ?? []) if (saysAny(joined, h)) bad.push(`shows ${h}`);
  const t = troubled(uses);
  for (const s of r.state ?? []) if (!t.some((x) => saysAny(x, s))) bad.push(`no trouble state on ${([] as string[]).concat(s).join(" or ")}`);
  if (r.main) {
    const rows = (f: Loose) => (f.bands as Loose[]).reduce((n, b) => n + b.rows, 0);
    const frames = drawn.columns.flatMap((c) => c.frames.map((f) => ({ f, size: ((c.width || 1) * rows(f)) / c.frames.reduce((n, g) => n + rows(g), 0) })));
    const first = form === "brief" ? [...framesOf(answer, form)].sort((x, y) => (x.matters ?? 2) - (y.matters ?? 2))[0]?.id : frames.sort((x, y) => y.size - x.size)[0]?.f.id;
    const its = seen.filter((w) => w.frame === first).map((w) => w.text);
    if (!saysAny(`${its.join(" | ")} | ${its.join(" ")}`, r.main)) bad.push(`${([] as string[]).concat(r.main).join(" or ")} is not in the main frame`);
  }
  if (r.unmet && !(Array.isArray(answer.unmet) && answer.unmet.some((u: unknown) => String(u).trim()))) bad.push("does not say what cannot be shown");
  return bad;
}

// ---- whose miss, and of what kind ----
const leavesOf = (v: unknown): string[] => (v && typeof v === "object" ? Object.values(v).flatMap(leavesOf) : typeof v === "string" || typeof v === "number" ? [String(v)] : []);
/** Where the data says a thing: in an entry of a list, or as a fact by itself. */
function placeIn(feeds: Feeds, ways: string[]): "fact" | "entry" | null {
  let found: "fact" | "entry" | null = null;
  const walk = (v: unknown, listed: boolean) => {
    if (Array.isArray(v)) v.forEach((x) => walk(x, listed || v.some((y) => y && typeof y === "object")));
    else if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x, listed));
    else if ((typeof v === "string" || typeof v === "number") && saysAny(String(v), ways)) found = found === "fact" ? found : listed ? "entry" : "fact";
  };
  walk(feeds, false);
  return found;
}
/**
 * For each thing a screen has off the point, whose it is and of what kind:
 * "page:" the model asked for it and the page did not draw it, "model:" the
 * answer itself lacks it. Read from the answer, the data and the drawing.
 */
export function causes(r: TrialRequest, answer: Loose, form: AnswerForm, check: CheckResult, uses: Loose[], drawn: Screen, bad: string[], text = ""): string[] {
  const frames = [...framesOf(answer, form)].sort((x, y) => (x.matters ?? 2) - (y.matters ?? 2));
  const main = frames[0]?.id;
  const cut = new Set((check.counted ?? []).map((x) => x.widget));
  const there = new Set(drawn.columns.flatMap((x) => x.frames).map((f) => f.id));
  const left = frames.length - there.size;
  const out: string[] = [];
  for (const miss of bad) {
    let m: RegExpMatchArray | null;
    if ((m = miss.match(/^does not show (.+)$/))) {
      const ways = m[1].split(" or ");
      const given = uses.filter((u) => saysAny(leavesOf(u.data).join(" | "), ways));
      if (given.some((u) => cut.has(cleanName(u.widget)) || cut.has(u.widget))) out.push("page: a list was cut for room and this was in the part cut");
      else if (given.length) out.push("page: drawn as a shape, with no figure to read");
      else if (left > 0 && frames.filter((f) => !there.has(f.id)).flatMap(usesOf).some((u) => saysAny(leavesOf(resolve(u.data, r.feeds)).join(" | "), ways))) out.push("page: its frame did not fit");
      else if (ways.some((w) => new RegExp(`"(?:above|below)":\\s*\\{[^}]*"${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`).test(text))) out.push("model: a reading is marked by a limit the screen does not show");
      else {
        const place = placeIn(r.feeds, ways);
        out.push(place === "fact" ? "model: a fact the answer goes by (a time, a limit) is left out" : place === "entry" ? "model: an entry, or a figure of one, is left out" : "model: a worked-out answer is left out");
      }
    } else if ((m = miss.match(/^shows (.+)$/))) {
      const where = new Set(check.words.filter((w) => saysAny(w.text, m![1])).map((w) => w.frame));
      out.push(where.has(main) ? "model: the list is shown whole, not cut to what was asked" : "model: a frame for the rest, which the question left out");
    } else if (/^no trouble state/.test(miss)) {
      const s = miss.replace(/^no trouble state on /, "").split(" or ");
      const idle = statesOf(uses as { data: Record<string, unknown> }[]).some((x) => x.state === "idle" && saysAny(x.text, s[0]));
      out.push(idle ? "page: a reading that is missing is drawn as off, not as trouble" : "model: a thing in trouble is not marked");
    } else if (/cannot be shown/.test(miss)) out.push("model: what cannot be shown or done is not said");
    else if (/not in the main frame/.test(miss)) out.push("model: the main frame does not name what was asked about");
    else out.push("other");
  }
  return out;
}

// ---- all of it ----
/** Whether an answer has enough shape to be drawn at all. */
export function canBeDrawn(answer: unknown, schemas: WidgetSchemas, form: AnswerForm = "brief"): boolean {
  return !!answer && typeof answer === "object" && !shapeProblems(answer, schemas, form).some((x) => /not one|no frames/.test(x));
}

/**
 * One answer scored. `text`: the model's words. `answer`: the object to
 * score where it is not simply what the words hold (a brief whose entries
 * were pinned, say). `drawn`: that answer as drawn at 1920 by 1080, or
 * nothing where it could not be drawn (canBeDrawn).
 */
export function scoreAnswer({ request, text = "", answer, schemas, form = "brief", drawn }: { request: TrialRequest; text?: string; answer?: unknown; schemas: WidgetSchemas; form?: AnswerForm; drawn?: DrawnScreen | null }): Score {
  const a = (answer ?? readAnswer(text)) as Loose | null;
  const score: Score = { id: request.id, form: shapeProblems(a, schemas, form), data: [], clean: [], true: [], point: [], why: [], widgets: [], left: 0, full: 0 };
  if (!a || !canBeDrawn(a, schemas, form) || !drawn) {
    const not = [a && canBeDrawn(a, schemas, form) ? "not drawn: no drawing was given" : "not drawn"];
    return { ...score, data: not, clean: not, true: not, point: not, why: ["model: not the form asked for"] };
  }
  const { screen, errors = [] } = drawn;
  score.data = dataProblems(a, schemas, request.feeds, form);
  // The wall's own clock and date are not the answer's words: "12:36 PM" is no reading of 12
  const check = { ...drawn.check, words: drawn.check.words.filter((w) => !(w.cell === -1 && !w.frame && WALL_CLOCK.test(w.text.trim()))) };
  score.clean = [...check.found.map((f) => `${f.widget ?? "-"} ${f.rule}: ${f.what}`), ...errors.map((e) => `console: ${e.slice(0, 160)}`)];
  // Of the widgets drawn, not of those left out
  const uses = usesIn(screen);
  score.true = [...madeUp(uses, request.feeds), ...untrue(uses, request.feeds), ...doubled(a, form), ...check.words.filter((w) => says(w.text, "nothing in view")).map((w) => `${w.widget}: its places are not on the map it draws`)];
  score.point = onPoint(request, a, form, check.words, uses, screen);
  score.why = [
    ...causes(request, a, form, check, uses, screen, score.point, text),
    ...score.form.map(() => "model: not the form asked for"),
    ...score.data.map(() => "model: points at data that is not there"),
    ...score.clean.map(() => "page: a fault in the drawing"),
    ...score.true.map(() => "model: made up, doubled or untrue"),
  ];
  score.widgets = uses.map((u) => cleanName(u.widget));
  score.left = framesOf(a, form).length - screen.columns.flatMap((x) => x.frames).length;
  const area = check.cells.reduce((n, x) => n + x.w * x.h, 0);
  score.full = area ? Number((check.cells.reduce((n, x) => n + x.full * x.w * x.h, 0) / area).toFixed(2)) : 0;
  if (Array.isArray(a.unmet)) score.unmet = a.unmet;
  return score;
}

/** What a program can tell is wrong with an answer before it is drawn, and
 *  what would not stay right while the data moves: for a report beside the
 *  score. */
export const beforeDrawing = (answer: unknown, schemas: WidgetSchemas, feeds: Feeds, form: AnswerForm = "brief"): string[] =>
  answer && typeof answer === "object" ? [...shapeProblems(answer, schemas, form), ...dataProblems(capped(answer, schemas, form), schemas, feeds, form), ...byHand(answer, feeds, form)] : ["not one JSON object"];
