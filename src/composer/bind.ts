/**
 * Widget data that follows its feeds. Anywhere in a widget's data a value
 * may point at a feed instead of holding a copy, so the drawn screen moves
 * with its data and no model is asked again:
 *
 *   "{tanks.fresh.pct} %"            words with a feed's field in them;
 *                                    "{x:1}" one decimal, "{x:0}" none
 *   {"feed": "tanks.fresh.pct"}      the field itself
 *   {"feed": p, "share": [0, 100]}   the field as 0 to 1 of a range
 *   {"feed": p, "below": {"20": "warning", "10": "crisis"}}
 *   {"feed": p, "above": {"80": "warning"}}   a state, by where it stands
 *   {"feed": p, "below": {".planned": "warning"}, "by": 2}   the line is
 *                                    another figure of the data (against.ts)
 *   {"feed": p, "is": {"open": "warning", "shut": "normal"}}   by its word
 *   {"feed": p, "is": {"done": true}}   yes or no by its word (or by a line)
 *   {"worst": [{"feed": p, "above": {...}}, {"feed": q, "is": {...}}]}
 *                                    of several states, the most serious
 *   {"each": "trip.stops", "show": {...}}     one entry for each in a list;
 *                                    inside, ".name" is the entry's own field
 *     with "where": {"field": ".done", "is": false}   only some of them
 *       ("is" and "not" take one value or a list; a yes or no an entry
 *       does not have is a no)
 *     (is, not, above, below, each with a value or a field of the entry;
 *     several in a list must all hold),
 *     "sort": ".days" or "-.days", "most": 5
 *
 * One entry of a list is meant by what is in it (path.ts):
 *   "{boats[to=Skarholm, leaves=14:50].pier}"
 *
 * A field that is not there reads "--"; a state with no reading is "idle",
 * or "warning" where the reading has a limit of its own (a number): it cannot
 * be told to be well. One with nothing to hold its reading against is "normal".
 * A field only some entries of a list have (a fault, a note) is blank where
 * an entry has none, and its state is normal. An entry that is gone, or that
 * can no longer be told from another, reads "--" too, its state is
 * "warning", and the screen says which one it was (follow).
 */

import { crossed, figure, lineOf, on, past, pathIn } from "./against";
import { byNumber, callThem, entryOf, inWords, listed, look, lostOn, namesOf, pinned, type Lost } from "./path";
import type { Brief, BriefFrame, Old, Screen, SetScreen, WidgetUse } from "./spec";

type Feeds = Record<string, unknown>;

const words = (value: unknown, places?: string): string => {
  if (value === null || value === undefined || (typeof value === "number" && !Number.isFinite(value))) return "--";
  if (typeof value === "number") return places !== undefined ? value.toFixed(Number(places)) : String(Math.round(value * 100) / 100);
  if (typeof value === "object") return "--";
  if (typeof value === "boolean") return value ? "yes" : "no";
  return String(value);
};

/** A text from the data that is longer than its place, as long as its
 *  place: for holding an answer's form to its schema, and never drawn.
 *  What is drawn is `shortened`. */
export function held(text: string, most: number): string {
  const letters = [...text];
  return most >= 1 && letters.length > most ? letters.slice(0, most).join("") : text;
}

/** Words a shortened name does not end on. */
const LOOSE_END = /^(?:a|an|and|at|by|de|for|from|in|la|of|on|or|the|to|with|&|\+)$/i;

/** A text from the data that is longer than its place, as its first whole
 *  words that fit: this is what is drawn. Never part of a word and never an
 *  ellipsis, and a text with no letters in it (a figure, a date, a time) is
 *  left as it is: half a number reads as another number. A first word that
 *  is longer than the place stays whole, and its widget draws it smaller.
 *  The owner, 2026-12-26: words cut short or ending in "…" are a fault,
 *  "shrinking text could be reducing words, abbreviation, or a smaller
 *  font"; and 2026-12-28, of long names drawn whole: "I think they should
 *  generally be shortened unless critical". */
export function shortened(text: string, most: number): string {
  if (!(most >= 1) || [...text].length <= most || !/\p{L}/u.test(text)) return text;
  const all = text.trim().split(/\s+/);
  const tidy = (words: string[]) => {
    const kept = [...words];
    // Not a joining word, a dash or a dot left hanging at the end
    while (kept.length > 1 && (LOOSE_END.test(kept[kept.length - 1]) || !/[\p{L}\p{N}]/u.test(kept[kept.length - 1]))) kept.pop();
    return kept.join(" ").replace(/[\s,;:(\/·-]+$/u, "");
  };
  for (let n = all.length - 1; n >= 1; n--) {
    const short = tidy(all.slice(0, n));
    if ([...short].length <= most) return short;
  }
  return tidy(all.slice(0, 1));
}

/** The states of a thing in trouble: its name is drawn whole. */
const TROUBLE = ["concern", "warning", "serious", "crisis"];

/** Words with every pointer in them filled in. A pointer that says how
 *  many letters its place has ("{.name|24}", by schema.ts capTo) gives a
 *  longer text shortened to its first whole words that fit; `whole`: in
 *  full, for a thing in trouble, which its widget draws smaller or on more
 *  lines. `form`: for the check of the answer's form, where such a text
 *  counts as no longer than its place. */
const fill = (data: string, feeds: Feeds, own?: unknown, form = false, whole = false): string =>
  data.replace(inWords(), (_, path: string, places?: string, most?: string) => {
    const text = words(look(path, feeds, own), places);
    return most === undefined ? text : form ? held(text, Number(most)) : whole ? text : shortened(text, Number(most));
  });

type Rule = Record<string, unknown>;
/** The lines of a rule on one side, with what each means. */
const linesOf = (rule: Rule, side: "above" | "below" | "is") => (rule[side] && typeof rule[side] === "object" ? Object.entries(rule[side] as Rule) : []);

function state(value: unknown, rule: Rule, feeds: Feeds, own?: unknown): unknown {
  // A rule whose every outcome is yes, or every one no: the other one where none applies
  const outcomes = (["is", "above", "below"] as const).flatMap((k) => linesOf(rule, k).map(([, to]) => String(to)));
  if (outcomes.length && outcomes.every((o) => o === "true" || o === "false")) {
    const found = String(level(value, rule, feeds, own));
    return found === "true" || found === "false" ? found === "true" : outcomes[0] === "false" && outcomes.every((o) => o === "false");
  }
  return level(value, rule, feeds, own);
}
function level(value: unknown, rule: Rule, feeds: Feeds, own?: unknown): unknown {
  // No reading. Where it is held to a limit of its own (a number, not another
  // field of the entry) it cannot be told to be well: that is trouble, not off
  // unless the rule itself says what none means ("is": {"null": "warning"})
  const none = value === null || value === undefined ? linesOf(rule, "is").find(([k]) => ["null", "none", "", "--"].includes(k.trim().toLowerCase())) : undefined;
  if (none) return none[1];
  if (value === null || value === undefined) return (["above", "below"] as const).some((side) => linesOf(rule, side).some(([k]) => k.trim() !== "" && Number.isFinite(Number(k)))) ? "warning" : "idle";
  const by = linesOf(rule, "is");
  const same = by.find(([k]) => k.toLowerCase() === String(value).toLowerCase()) ?? by.find(([k]) => on(value, k, feeds, own));
  if (same) return same[1];
  // Of several lines the farthest one that is crossed counts: it is the one
  // the value is least past
  for (const side of ["below", "above"] as const) {
    const over = linesOf(rule, side).flatMap(([k, to]) => { const d = past(side, value, String(rule.feed), k, rule.by, feeds, own); return d !== null && d > 0 ? [{ d, to }] : []; });
    if (over.length) return over.sort((a, b) => a.d - b.d)[0].to;
  }
  return "normal";
}

const GRAVE = ["crisis", "serious", "warning", "concern", "await", "active", "normal", "idle"];

/** A list's entries, each with every field any of them has: "" where it has none. */
function entriesOf(list: unknown): unknown[] {
  const all = listed(list);
  const plain = (e: unknown): e is Record<string, unknown> => !!e && typeof e === "object" && !Array.isArray(e);
  const blank = Object.fromEntries(all.filter(plain).flatMap(Object.keys).map((k) => [k, ""]));
  return all.map((e) => (plain(e) ? { ...blank, ...e } : e));
}

type Where = { field?: unknown; is?: unknown; not?: unknown; above?: unknown; below?: unknown; by?: unknown };
/** What an entry must meet to be shown: one condition, or several. */
const conditions = (where: unknown): Where[] => [where].flat().filter((w): w is Where => !!w && typeof w === "object" && typeof (w as Where).field === "string");

const ownField = (path: unknown) => `.${String(path).replace(/^-?\.?/, "")}`;
/** What a condition holds a field against, as a path where it is a field of
 *  the data: it starts with a dot, or the data has a figure there. */
const fieldIn = (v: unknown, feeds: Feeds, own?: unknown): string | null => {
  const path = pathIn(v);
  if (path === null || !/^(?:\.[A-Za-z_]|[A-Za-z_])/.test(path)) return null;
  const found = look(path, feeds, own);
  return found !== undefined && (path.startsWith(".") || typeof found !== "object") ? path : null;
};
/** The entries a list shows: those that pass, in order, no more than asked. */
function pick(entries: unknown[], rule: Rule, feeds: Feeds): unknown[] {
  const own = (path: unknown, entry: unknown) => look(ownField(path), {}, entry);
  // A yes or no an entry does not have is a no: where only the late one says
  // "late", the others are not late
  const no = (v: unknown) => v === false || v === "" || v === null || v === undefined || String(v).toLowerCase() === "false";
  const same = (a: unknown, b: unknown) => String(a ?? "").toLowerCase() === String(b ?? "").toLowerCase() || ((a === false || b === false) && no(a) && no(b));
  let out = entries;
  for (const where of conditions(rule.where)) {
    out = out.filter((entry) => {
      const v = own(where.field, entry);
      const those = (x: unknown) => [x].flat().map((y) => { const path = fieldIn(y, feeds, entry); return path?.startsWith(".") ? look(path, feeds, entry) : y; });
      if ("is" in where && !those(where.is).some((x) => same(v, x))) return false;
      if ("not" in where && those(where.not).some((x) => same(v, x))) return false;
      return (["above", "below"] as const).every((side) => {
        const line = where[side];
        if (line === undefined) return true;
        const d = past(side, v, ownField(where.field), fieldIn(line, feeds, entry) ?? String(line), where.by, feeds, entry);
        if (d !== null) return d > 0;
        // Neither numbers nor times of day: by the alphabet, as dates are
        return typeof v === "string" && v !== "" && Number.isNaN(Number(v)) && typeof line === "string" && !fieldIn(line, feeds, entry) && (side === "above" ? v > line : v < line);
      });
    });
  }
  if (typeof rule.sort === "string") {
    const down = rule.sort.startsWith("-") ? -1 : 1;
    out = [...out].sort((a, b) => {
      const [x, y] = [own(rule.sort, a), own(rule.sort, b)];
      return down * (typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? "")));
    });
  }
  return typeof rule.most === "number" ? out.slice(0, rule.most) : out;
}

/** The fields a pointer's state goes by beside its own: its lines, and how
 *  far past them is still well. */
const linePaths = (o: Rule): string[] => [...(["above", "below", "is"] as const).flatMap((side) => linesOf(o, side).map(([k]) => lineIn(k, side))), pathIn(o.by)].filter((p): p is string => p !== null);
/** A key of a rule as a path. Under "is" most keys are words, and a field is
 *  one that is written like a path: ".places", "hall.places". */
const lineIn = (key: string, side: "above" | "below" | "is") => (side !== "is" || /^\s*(?:[.{]|[A-Za-z_][\w-]*(?:\.[A-Za-z_]|\[))/.test(key) ? lineOf(key) : null);

/** Every pointer in `data` that finds nothing in the feeds, for whoever
 *  wrote it: a field misspelt, or one the feed does not have. */
export function dead(data: unknown, feeds: Feeds, own?: unknown, at = "data"): string[] {
  const miss = (path: string) => {
    if (look(path, feeds, own) !== undefined) return [];
    const lost = lostOn(path, feeds, own);
    if (!lost) return [`${at}: there is no "${path}"`];
    const names = callThem(look(lost.list, feeds, own));
    const those = names.length ? `; its entries are ${names.slice(0, 12).join(" ")}` : "";
    return [lost.there ? `${at}: "${path}" fits ${lost.there} entries of "${lost.list}", say which${those}` : `${at}: "${path}" fits no entry of "${lost.list}"${those}`];
  };
  if (typeof data === "string") return [...data.matchAll(inWords())].flatMap((m) => miss(m[1]));
  if (Array.isArray(data)) return data.flatMap((v, i) => dead(v, feeds, own, `${at}[${i}]`));
  if (data === null || typeof data !== "object") return [];
  const o = data as Record<string, unknown>;
  if (isEach(o)) {
    const list = look(o.each as string, feeds, own);
    if (list === undefined || list === null || typeof list !== "object") return [`${at}: there is no list "${o.each}"`];
    // A field some entries have is there; one that none has is not
    const found = listed(list).map((entry) => dead(o.show, feeds, entry, `${at}.show`));
    return found.length ? found.reduce((a, b) => a.filter((x) => b.includes(x))) : [];
  }
  if (typeof o.feed === "string") {
    const value = look(o.feed, feeds, own);
    const lines = linePaths(o).flatMap((path) => (look(path, feeds, own) !== undefined ? [] : lostOn(path, feeds, own) ? miss(path) : [`${at}: there is no "${path}" to hold "${o.feed}" against; a line is a number or a field of the data, and one of the entry itself starts with a dot`]));
    if (value !== undefined && lines.length) return lines;
    if (value !== undefined && Array.isArray(o.share) && typeof value === "number") {
      const [lo, hi] = o.share.map(Number);
      // Far outside its own range it would be drawn as full or empty
      if (value > hi + (hi - lo) || value < lo - (hi - lo)) return [`${at}: "${o.feed}" is ${value}, far outside its share of ${lo} to ${hi}; "share" is only for a value that must be 0 to 1`];
    }
    return miss(o.feed);
  }
  return Object.entries(o).flatMap(([k, v]) => dead(v, feeds, own, `${at}.${k}`));
}

/** A copy of `data` with every pointer in it replaced by what it points at.
 *  `form`: the copy an answer's form is checked on (see fill); the copy
 *  that is drawn is made without it. */
export function resolve(data: unknown, feeds: Feeds, own?: unknown, place = 0, form = false, whole = false): unknown {
  if (typeof data === "string") {
    return data.includes("{") ? fill(data, feeds, own, form, whole) : data;
  }
  if (Array.isArray(data)) return data.flatMap((v, i) => (isEach(v) ? (resolve(v, feeds, own, i, form, whole) as unknown[]) : [resolve(v, feeds, own, 0, form, whole)]));
  if (data === null || typeof data !== "object") return data;
  const at = data as Record<string, unknown>;
  if (isEach(at)) {
    const list = look(at.each as string, feeds, own);
    const entries = entriesOf(list);
    const shown = pick(entries, at, feeds);
    const short = shown.map((entry) => resolve(at.show, feeds, entry, 0, form, whole));
    // Two names that are one name once shortened stay whole: the words that
    // went are what tells them apart
    const full = whole || form ? short : shown.map((entry) => resolve(at.show, feeds, entry, 0, form, true));
    const alike = new Map<string, Set<string>>();
    short.forEach((made, i) => leaves(made).forEach((text, at) => alike.set(`${at}\u0000${text}`, (alike.get(`${at}\u0000${text}`) ?? new Set()).add(leaves(full[i]).get(at) ?? ""))));
    return shown.map((entry, i) => {
      const made = [...leaves(short[i])].some(([at, text]) => (alike.get(`${at}\u0000${text}`)?.size ?? 0) > 1) ? full[i] : short[i];
      // The page's own id for an entry, kept short: a real feed's list has a
      // long name, and an id of more than 32 letters went back to the model
      // as its fault, which then wrote the list out by hand to mend it
      return made && typeof made === "object" && !Array.isArray(made) && !("id" in made) ? { id: `each-${String(at.each).slice(-16)}-${place}-${entries.indexOf(entry)}`, ...made } : made;
    });
  }
  if (Array.isArray(at.worst)) {
    const states = at.worst.map((v) => String(resolve(v, feeds, own, 0, form)));
    return GRAVE.find((state) => states.includes(state)) ?? "normal";
  }
  if (typeof at.feed === "string") {
    const value = look(at.feed, feeds, own);
    if (at.below || at.above || at.is) {
      const as = state(value, at, feeds, own);
      return as === "idle" && lostOn(at.feed, feeds, own) ? "warning" : as;
    }
    if (Array.isArray(at.share)) {
      const [lo, hi] = at.share.map(Number);
      const n = Number(value);
      return value === null || value === undefined || !Number.isFinite(n) || hi === lo ? 0 : Math.max(0, Math.min(1, (n - lo) / (hi - lo)));
    }
    return value === undefined || value === "" ? null : value;
  }
  // A field left blank for this entry is left out of what is made from it
  const none = (v: unknown) => !!v && typeof v === "object" && Object.keys(v).length === 1 && typeof (v as { feed?: unknown }).feed === "string" && look((v as { feed: string }).feed, feeds, own) === "";
  // A thing in trouble keeps its whole name, and so does all that is said of it
  const full = whole || ("state" in at && !none(at.state) && TROUBLE.includes(String(resolve(at.state, feeds, own, 0, form))));
  return Object.fromEntries(Object.entries(at).filter(([, v]) => !none(v)).map(([key, v]) => [key, resolve(v, feeds, own, 0, form, full)]));
}
/** Every text in what was made of an entry, by its place. */
function leaves(made: unknown, at = "", out = new Map<string, string>()): Map<string, string> {
  if (typeof made === "string") out.set(at, made);
  else if (made && typeof made === "object") for (const [k, v] of Object.entries(made)) leaves(v, `${at}/${k}`, out);
  return out;
}
const isEach = (v: unknown): v is { each: string; show: unknown } => !!v && typeof v === "object" && typeof (v as { each?: unknown }).each === "string" && "show" in (v as object);

/** Every path in `data`, each changed by `by`; what `each` shows of its own
 *  entries among them, and by `line` those a state only goes by. */
function paths(data: unknown, by: (path: string) => string, line = by): unknown {
  if (typeof data === "string") return data.includes("{") ? data.replace(inWords(), (_, path: string, places?: string, most?: string) => `{${by(path)}${places === undefined ? "" : `:${places}`}${most === undefined ? "" : `|${most}`}}`) : data;
  if (Array.isArray(data)) return data.map((v) => paths(v, by, line));
  if (data === null || typeof data !== "object") return data;
  const rule = typeof (data as Rule).feed === "string";
  const lines = (v: unknown, side: "above" | "below" | "is") => Object.fromEntries(Object.entries(v as Rule).map(([k, to]) => { const p = lineIn(k, side); return [p === null ? k : line(p), to]; }));
  return Object.fromEntries(Object.entries(data).map(([k, v]) => {
    if ((k === "feed" || k === "each") && typeof v === "string") return [k, by(v)];
    if (k === "where" || k === "sort") return [k, v];
    if (rule && (k === "above" || k === "below" || k === "is") && v && typeof v === "object") return [k, lines(v, k)];
    if (rule && k === "by" && pathIn(v)) return [k, line(pathIn(v)!)];
    return [k, paths(v, by, line)];
  }));
}
export const pathsIn = (data: unknown): string[] => {
  const all: string[] = [];
  paths(data, (p) => (all.push(p), p));
  return all;
};
/** Those that something is shown of. */
const shownIn = (data: unknown): string[] => {
  const all: string[] = [];
  paths(data, (p) => (all.push(p), p), (p) => p);
  return all;
};
/** Fields that are not words to read, or are pointers already. */
const SET = new Set(["id", "state", "about", "signal", "kind", "ticks", "at", "widget", "feed", "each", "where", "sort", "show"]);
/** Words that are exactly one field of an entry the frame means elsewhere,
 *  made to point at it: a time a model wrote out large would else stay up,
 *  sure of itself, over a line that says its train is not listed. */
function tied(frame: unknown, feeds: Feeds): unknown {
  const entries = [...new Set(pathsIn(frame).filter((p) => !p.startsWith(".") && look(p, feeds) !== undefined).flatMap((p) => entryOf(p) ?? []))];
  const fields = entries.flatMap((e) => Object.entries((look(e, feeds) ?? {}) as object).flatMap(([k, v]) => (typeof v === "string" && v.trim().length > 2 && /^[\w-]+$/.test(k) ? [{ path: `${e}.${k}`, says: v.trim().toLowerCase() }] : [])));
  const walk = (v: unknown, key = ""): unknown => {
    if (SET.has(key)) return v;
    if (Array.isArray(v)) return v.map((x) => walk(x, key));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    const same = typeof v === "string" ? fields.filter((f) => f.says === v.trim().toLowerCase()) : [];
    return same.length === 1 ? `{${same[0].path}}` : v;
  };
  const { widgets, ...rest } = frame as { widgets?: Array<{ data?: unknown }> };
  return Array.isArray(widgets) ? { ...rest, widgets: widgets.map((w) => ({ ...w, data: walk(w.data) })) } : frame;
}
/** An answer as it is kept: every entry it means, by what names it, and
 *  what it copied from such an entry pointed at. */
export function pin<T>(data: T, feeds: Feeds): T {
  const out = paths(data, (p) => pinned(p, feeds)) as T;
  const { frames } = (out ?? {}) as { frames?: unknown };
  return Array.isArray(frames) ? { ...out, frames: frames.map((f) => (f && typeof f === "object" ? tied(f, feeds) : f)) } : out;
}

/** Words that point at a whole list or a whole entry: they would read "--". */
function whole(data: unknown, feeds: Feeds, own?: unknown): string[] {
  if (typeof data === "string")
    return [...data.matchAll(inWords())].flatMap(([, path]) => {
      const v = look(path, feeds, own);
      if (v === null || typeof v !== "object") return [];
      const parts = Object.keys(v).slice(0, 3).map((k) => `{${path}.${k}}`).join(" ");
      return [`"{${path}}" is a whole ${Array.isArray(v) ? "list" : "entry"} and cannot be read as words; point at its parts${parts ? `, such as ${parts}` : ""}`];
    });
  if (Array.isArray(data)) return data.flatMap((v) => whole(v, feeds, own));
  if (data === null || typeof data !== "object") return [];
  if (isEach(data)) return listed(look(data.each, feeds, own)).flatMap((entry) => whole(data.show, feeds, entry));
  return Object.values(data).flatMap((v) => whole(v, feeds, own));
}

/** Lists cut or put in order by a field that none of their entries has. */
function unknown(data: unknown, feeds: Feeds): string[] {
  if (data === null || typeof data !== "object") return [];
  const { each, where, sort } = data as { each?: unknown; where?: unknown; sort?: unknown };
  const inside = Object.values(data).flatMap((v) => unknown(v, feeds));
  if (typeof each !== "string" || each.startsWith(".")) return inside;
  const entries = listed(look(each, feeds)), by = [...conditions(where).flatMap((w) => [w.field, ...[w.is, w.not, w.above, w.below, w.by].flat().map(pathIn).filter((x) => /^\.[A-Za-z_]/.test(x ?? ""))]), ...(typeof sort === "string" ? [sort] : [])].map(ownField);
  return [...by.filter((f) => f !== "." && entries.length && entries.every((e) => look(f, feeds, e) === undefined)).map((f) => `no entry of "${each}" has a field "${f}" to choose or sort by`), ...inside];
}

/** Figures held against one another that cannot be: in different units, of
 *  two entries, or no figures at all. In a list, only what is so for every
 *  entry: a goal that one of them lacks gives that one no mark. */
function apart(data: unknown, feeds: Feeds, own?: unknown, each?: string): string[] {
  if (Array.isArray(data)) return data.flatMap((v) => apart(v, feeds, own, each));
  if (data === null || typeof data !== "object") return [];
  const o = data as Rule, cut = conditions(o.where);
  if (isEach(o)) {
    const cuts = (entry: unknown) => cut.flatMap((w) => [w.above, w.below].flatMap((v) => { const line = fieldIn(v, feeds, entry); return line ? (crossed(ownField(w.field), line, feeds, entry, o.each) ?? []) : []; }));
    const found = listed(look(o.each, feeds, own)).map((entry) => [...cuts(entry), ...apart(o.show, feeds, entry, o.each)]);
    return found.length ? found.reduce((a, b) => a.filter((x) => b.includes(x))) : [];
  }
  const much = typeof o.feed === "string" && o.by !== undefined && !pathIn(o.by) && !figure(o.by) ? [`"by" beside "${o.feed}" is how far past its line it is still well: a number, or a field that holds one`] : [];
  const here = typeof o.feed === "string" ? linePaths({ ...o, by: undefined }).flatMap((line) => crossed(o.feed as string, line, feeds, own, each) ?? []) : [];
  return [...much, ...here, ...Object.values(o).flatMap((v) => apart(v, feeds, own, each))];
}

/** What a model is not offered: an entry by its number where its list has
 *  names, a whole list in words, and braces the program cannot read. */
export function unclear(data: unknown, feeds: Feeds): string[] {
  const out = pathsIn(data).flatMap((p) => {
    const by = byNumber(p, feeds);
    return by ? [`"${p}" counts its way to an entry of "${by.list}", and the one with number ${by.number} is ${by.name}; if that is the one you mean write ${by.list}${by.name}, else name the right one`] : [];
  });
  const none = askedByName(data, feeds).map((l) => `no entry of "${l.list}" is "${l.who}"`);
  const left = (v: unknown): string[] => (typeof v === "string" ? (v.replace(inWords(), "").match(/\{[^}]*\}?/g) ?? []) : v && typeof v === "object" ? Object.values(v).flatMap(left) : []);
  return [...new Set([...out, ...none, ...whole(data, feeds), ...unknown(data, feeds), ...apart(data, feeds), ...left(data).map((x) => `"${x}" is not a pointer the program can read`)])];
}

/** Lists cut to one name ("where" the name "is") that no entry has. A list
 *  cut to a state may well be empty, and its widget says "none". */
function askedByName(data: unknown, feeds: Feeds): Lost[] {
  if (data === null || typeof data !== "object") return [];
  const inside = Object.values(data).flatMap((v) => askedByName(v, feeds));
  const { each, where } = data as { each?: unknown; where?: unknown };
  if (typeof each !== "string" || each.startsWith(".")) return inside;
  const list = look(each, feeds), names = namesOf(list);
  const none = conditions(where).filter((w) => typeof w.is === "string" && names?.includes(String(w.field).replace(/^\./, "")) && !pick(listed(list), { where: w }, feeds).length);
  return [...none.map((w) => ({ list: each, who: String(w.is), there: 0 })), ...inside];
}
/** The entries `data` means and does not find now. */
export function lost(data: unknown, feeds: Feeds): Lost[] {
  const all = [...pathsIn(data).flatMap((p) => (p.startsWith(".") ? [] : (lostOn(p, feeds) ?? []))), ...askedByName(data, feeds)];
  return all.filter((l, i) => all.findIndex((x) => x.list === l.list && x.who === l.who) === i);
}
/** "Gone" would be a bad word for a person or an animal: what is known is
 *  that the data does not list them. */
const says = (l: Lost, room: number) => {
  const tail = l.there === 0 ? ": not listed" : l.there === 2 ? ": listed twice" : `: listed ${l.there} times`;
  return `${l.who.length + tail.length > room ? `${l.who.slice(0, room - tail.length - 1).trimEnd()}.` : l.who}${tail}`;
};

/** The parts of the data that it calls old itself: under "feed_health" a
 *  line that begins with STALE, as the server's rule writes it. How old is
 *  read from the line where it says so ("37 days ago"). */
export function stale(feeds: Feeds): Old[] {
  const health = feeds.feed_health;
  if (!health || typeof health !== "object" || Array.isArray(health)) return [];
  return Object.entries(health as Record<string, unknown>).flatMap(([part, line]) => {
    if (typeof line !== "string" || !/^\s*stale\b/i.test(line)) return [];
    const age = line.match(/(\d+)\s+(minute|hour|day|week|month)s?\s+ago/i);
    return [{ part, ...(age ? { age: `${age[1]} ${age[2].toLowerCase()}${age[1] === "1" ? "" : "s"}` } : {}) }];
  });
}

/** A screen or a brief with every pointer followed. A widget that shows
 *  nothing but an entry which is not there any more gives its place to a
 *  band that says so, one band for all of a frame's: an empty dial would
 *  look like a reading of nothing.
 *  Where only a part of a widget is gone, its frame's bar says which. */
export function follow<T extends Brief | SetScreen | Screen>(doc: T, feeds: Feeds): T {
  const aged = stale(feeds);
  /** The one entry a widget is about, where that is gone. */
  const only = (w: WidgetUse): Lost | null => {
    const gone = lost(w.data, feeds);
    return gone.length === 1 && shownIn(w.data).every((p) => lostOn(p, feeds)) ? gone[0] : null;
  };
  const use = <U extends WidgetUse>(w: U): U => {
    const gone = only(w);
    return gone ? { ...w, widget: "condition-band", data: { text: says(gone, 32), state: "warning", ticks: "still" } } : (resolve(w, feeds) as U);
  };
  const frame = <F extends object>(f: F): F => {
    const { widgets, bands, ...rest } = f as F & { widgets?: WidgetUse[]; bands?: Array<{ widgets?: WidgetUse[] }> };
    const uses = [...(widgets ?? []), ...(bands ?? []).flatMap((b) => b.widgets ?? [])];
    const gone = lost([rest, ...uses.filter((w) => !only(w)).map((w) => w.data)], feeds).map((l) => ({ who: l.who, there: l.there }));
    // What it shows of a part the data calls old: said in its bar, by the
    // program, whatever the answer says of it
    const parts = new Set(pathsIn([rest, ...uses.map((w) => w.data)]).filter((p) => !p.startsWith(".")).map((p) => p.split(/[.[]/)[0]));
    const old = aged.filter((o) => parts.has(o.part));
    return { ...(old.length ? { old } : {}), ...(resolve(rest, feeds) as object), ...(widgets ? { widgets: widgets.filter((w, i) => { const l = only(w); return !l || widgets.findIndex((x) => only(x)?.who === l.who) === i; }).map(use) } : {}), ...(bands ? { bands: bands.map((b) => ({ ...b, widgets: (b.widgets ?? []).map(use) })) } : {}), ...(gone.length ? { gone } : {}) } as F;
  };
  const { frames, columns, ...rest } = doc as { frames?: BriefFrame[]; columns?: Array<{ frames: object[] }> };
  return { ...(resolve(rest, feeds) as object), ...(frames ? { frames: frames.map(frame) } : {}), ...(columns ? { columns: columns.map((c) => ({ ...c, frames: c.frames.map(frame) })) } : {}) } as T;
}
