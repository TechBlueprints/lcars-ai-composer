/**
 * What a program can tell is wrong with a model's answer before it is drawn,
 * in words for the model: the answer goes back once with these, and comes
 * again put right.
 *
 *   const answer = capped(readAnswer(text), schemas);
 *   const wrong = problemsWith(answer, { schemas, feeds });
 *   if (wrong.length) ask again with sendBack(wrong)
 *   else draw pin(answer, feeds)
 *
 * `schemas`: each widget's data as JSON Schema, by the widget's name
 * (guide/widgets/schemas.json, under "widgets").
 */

import { dead, resolve, unclear } from "./bind";
import { cleanName, notOffered } from "./names";
import { inWords, numbered } from "./path";
import { FOOT_SCHEMA, capTo, checkSchema } from "./schema";

/** A brief has frames with widgets; a screen has columns of frames with
 *  bands of rows (spec.ts). */
export type AnswerForm = "brief" | "screen";
export type WidgetSchemas = Record<string, Record<string, unknown>>;
type Feeds = Record<string, unknown>;
type Loose = Record<string, any>;

/** The JSON object in a model's words, with or without a fence round it;
 *  null where there is none. */
export function readAnswer(text: string | null | undefined): unknown {
  const t = (text ?? "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}

const framesOf = (a: Loose, form: AnswerForm): Loose[] => (form === "brief" ? a.frames : (a.columns ?? []).flatMap((c: Loose) => c.frames ?? [])) ?? [];
const usesOf = (f: Loose): Loose[] => (f.widgets ?? (f.bands ?? []).flatMap((b: Loose) => b.widgets ?? [])) ?? [];

/** An answer in which every text that points at the data knows how many
 *  letters its place has (schema.ts capTo), so that a long name from the
 *  data is shortened to the words that fit (bind.ts, shortened) and the
 *  answer need not go back for its length. */
export function capped<T>(answer: T, schemas: WidgetSchemas, form: AnswerForm = "brief"): T {
  const a = answer as Loose;
  if (!a || typeof a !== "object") return answer;
  const use = (w: Loose) => {
    const s = w && typeof w === "object" ? schemas[cleanName(w.widget)] : null;
    return s && w.data && typeof w.data === "object" ? { ...w, data: capTo(s, w.data, inWords) } : w;
  };
  const frame = (f: Loose) =>
    f && typeof f === "object"
      ? { ...f, ...(Array.isArray(f.widgets) ? { widgets: f.widgets.map(use) } : {}), ...(Array.isArray(f.bands) ? { bands: f.bands.map((b: Loose) => (b && Array.isArray(b.widgets) ? { ...b, widgets: b.widgets.map(use) } : b)) } : {}) }
      : f;
  if (form === "brief") return (Array.isArray(a.frames) ? { ...a, frames: a.frames.map(frame) } : a) as T;
  return (Array.isArray(a.columns) ? { ...a, columns: a.columns.map((c: Loose) => (c && Array.isArray(c.frames) ? { ...c, frames: c.frames.map(frame) } : c)) } : a) as T;
}

/** The shape asked for, and widgets that exist. */
export function shapeProblems(answer: unknown, schemas: WidgetSchemas, form: AnswerForm = "brief"): string[] {
  const a = answer as Loose;
  const bad: string[] = [];
  if (!a || typeof a !== "object" || Array.isArray(a)) return ["not one JSON object"];
  if (typeof a.title !== "string") bad.push("no title");
  if (form === "brief" ? !Array.isArray(a.frames) : !Array.isArray(a.columns) || a.columns.some((c: Loose) => !Array.isArray(c?.frames))) return [...bad, "no frames where they belong"];
  const frames = framesOf(a, form);
  if (!frames.length) bad.push("no frames");
  for (const f of frames) {
    if (!f || typeof f.title !== "string") {
      bad.push("a frame with no title");
      continue;
    }
    if (form === "screen" && !(f.bands ?? []).every((b: Loose) => Number.isFinite(b.rows))) bad.push(`${f.title}: a band without rows`);
    if (!usesOf(f).length) bad.push(`${f.title}: no widgets`);
    for (const w of usesOf(f)) {
      const name = cleanName(w.widget);
      if (notOffered(name)) bad.push(`"${w.widget}" is not a widget to put in a frame. It is ${notOffered(name)}. Leave it out`);
      else if (!schemas[name]) bad.push(`no widget "${w.widget}"`);
    }
  }
  return bad;
}

/** Each widget's data fits its schema, once its pointers are followed, and so
 *  does what a frame's bottom bar says; and every pointer finds something. */
export function dataProblems(answer: unknown, schemas: WidgetSchemas, feeds: Feeds, form: AnswerForm = "brief"): string[] {
  const frames = framesOf(answer as Loose, form);
  const feet = frames.flatMap((f) => (f?.foot === undefined ? [] : [...dead(f.foot, feeds, undefined, "foot"), ...checkSchema(FOOT_SCHEMA, resolve(f.foot, feeds), "foot")].map((e) => `${f.title}: ${e}`)));
  const uses = frames.flatMap(usesOf).flatMap((w) => {
    const s = schemas[cleanName(w.widget)];
    return s ? [...dead(w.data, feeds), ...checkSchema(s, resolve(w.data, feeds, undefined, 0, true))].map((e) => `${w.widget} ${e}`) : [];
  });
  return [...feet, ...uses];
}

const leaves = (v: unknown): unknown[] => (v && typeof v === "object" ? Object.values(v).flatMap(leaves) : [v]);
/** The figures in some words, pointers left out: "1.50 kg" is 1.5. */
const figures = (all: unknown[]): number[] => all.flatMap((x) => (typeof x === "number" ? [x] : typeof x === "string" ? (x.replace(/\{[^}]*\}/g, "").match(/\d+(?:\.\d+)?/g) ?? []).map(Number) : []));

/** What is right today and would not stay so: a list of the data written out
 *  entry by entry, where a new entry would never show; an entry meant by its
 *  number, where the list moves under it. For an answer that points at its
 *  data. */
export function byHand(answer: unknown, feeds: Feeds, form: AnswerForm = "brief"): string[] {
  const lists: { path: string; v: unknown[] }[] = [];
  const out: string[] = [];
  const gather = (v: unknown, path: string) => {
    if (Array.isArray(v)) {
      if (v.length > 2 && typeof v[0] !== "number") lists.push({ path, v });
      v.forEach((x, i) => gather(x, `${path}.${i}`));
    } else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) gather(x, path ? `${path}.${k}` : k);
  };
  gather(feeds, "");
  const strings = (v: unknown): string[] =>
    typeof v === "string" ? [/^[A-Za-z_][\w.-]*\[/.test(v) ? numbered(v, feeds) : v.replace(inWords(), (_, p: string) => `{${numbered(p, feeds)}}`)] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
  const walk = (v: unknown, widget: string) => {
    if (Array.isArray(v) && v.length > 2)
      for (const { path, v: list } of lists) {
        const which = v.map((item) => {
          const said = strings(item).map((x) => x.toLowerCase());
          return list.findIndex((e, i) => said.some((x) => x.includes(`${path}.${i}.`) || x.includes(`{${path}.${i}}`) || strings(e).slice(0, 1).some((n) => n.length > 3 && n.toLowerCase() === x)));
        });
        // Entries that carry a figure of the model's own (days left, from the
        // stock and its use) stay as they are: a pointer cannot work it out
        const own = v.some((item, k) => which[k] >= 0 && figures(strings(item)).some((n) => !figures(leaves(list[which[k]])).includes(n)));
        if (!own && new Set(which.filter((i) => i >= 0)).size === list.length) {
          out.push(`${widget}: the entries of "${path}" are written out one by one, and a new one would never show; use one {"each": "${path}", "show": {...}} for the whole list`);
          break;
        }
      }
    if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x, widget));
  };
  const uses = framesOf(answer as Loose, form).flatMap(usesOf);
  for (const u of uses) walk(u.data, u.widget);
  return [...new Set([...out, ...twice(uses), ...unclear(framesOf(answer as Loose, form), feeds)])];
}

/** The same widget with the same data, on one screen more than once. */
function twice(uses: Loose[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const u of uses) {
    const it = JSON.stringify([u.widget, u.data]);
    if (seen.has(it)) out.push(`${u.widget} "${u.label}": the same widget with the same data is on the screen already`);
    seen.add(it);
  }
  return out;
}

/** One reading under two headings of a table: "on hand 6 kg, days left 6". */
export function doubled(answer: unknown, form: AnswerForm = "brief"): string[] {
  const out: string[] = [];
  const walk = (v: Loose, widget: string) => {
    if (Array.isArray(v?.columns) && Array.isArray(v?.rows))
      for (const row of v.rows) {
        const at: Record<string, number> = {};
        const cells: unknown[] = Array.isArray((row?.show ?? row)?.cells) ? (row.show ?? row).cells : [];
        cells.forEach((cell, i) => {
          for (const one of new Set(typeof cell === "string" ? (cell.match(/\{[^}]*\}/g) ?? []) : [])) {
            const name = (k: number) => v.columns[k]?.label ?? k + 1;
            if (one in at) out.push(`${widget}: ${one} stands under "${name(at[one])}" and under "${name(i)}", and it is only one of them`);
            else at[one] = i;
          }
        });
      }
    if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x as Loose, widget));
  };
  const uses = framesOf(answer as Loose, form).flatMap(usesOf);
  for (const u of uses) walk(u.data, u.widget);
  return [...new Set([...out, ...twice(uses)])];
}

const flat = (s: unknown) => String(s).toLowerCase().replace(/[\u2019']/g, "'").replace(/\s+/g, " ");
/** What a widget says beside its numbers and has wrong: a thing on that the
 *  data has off (where one thing alone has that name), and a line of
 *  readings drawn flat that are not all alike. `uses`: widgets with their
 *  pointers followed. */
export function untrue(uses: { data?: unknown }[], feeds: Feeds): string[] {
  const out: string[] = [];
  const things: { name: string; flags: boolean[] }[] = [];
  const runs: number[][] = [];
  const named: Record<string, number> = {};
  const gather = (v: unknown) => {
    if (Array.isArray(v)) {
      if (v.length > 3 && v.every((x) => typeof x === "number")) runs.push(v as number[]);
      v.forEach(gather);
    } else if (v && typeof v === "object") {
      const name = Object.values(v).find((x) => typeof x === "string");
      const flags = Object.values(v).filter((x): x is boolean => typeof x === "boolean");
      if (name) named[flat(name)] = (named[flat(name)] ?? 0) + 1;
      if (name && flags.length) things.push({ name: flat(name), flags });
      Object.values(v).forEach(gather);
    }
  };
  gather(feeds);
  const walk = (v: unknown) => {
    if (Array.isArray(v)) {
      if (v.length > 3 && v.every((x) => typeof x === "number" && x === v[0]) && !runs.some((r) => r.every((x) => x === r[0]))) out.push(`${v.length} readings drawn as a flat line`);
      v.forEach(walk);
    } else if (v && typeof v === "object") {
      const it = v as Loose;
      const name = typeof it.name === "string" ? flat(it.name) : null;
      const thing = name && typeof it.on === "boolean" ? things.find((t) => t.name === name && named[name] === 1) : null;
      if (thing && !thing.flags.includes(it.on)) out.push(`${it.name} is drawn ${it.on ? "on" : "off"}`);
      Object.values(v).forEach(walk);
    }
  };
  uses.forEach((u) => walk(u.data));
  return [...new Set(out)];
}

/** Everything above, in the order a model is told it. `live`: the answer
 *  points at its data (the default), so what would not stay right counts
 *  too. Nothing found: the answer can be drawn. */
export function problemsWith(answer: unknown, { schemas, feeds = {}, form = "brief", live = true }: { schemas: WidgetSchemas; feeds?: Feeds; form?: AnswerForm; live?: boolean }): string[] {
  const shape = shapeProblems(answer, schemas, form);
  if (!answer || typeof answer !== "object" || shape.some((x) => /not one|no frames where/.test(x))) return shape;
  const uses = framesOf(answer as Loose, form)
    .flatMap(usesOf)
    .map((u) => ({ ...u, data: resolve(u.data, feeds) }));
  return [...shape, ...dataProblems(answer, schemas, feeds, form), ...doubled(answer, form), ...untrue(uses, feeds).map((w) => `${w}: the data says otherwise`), ...(live ? byHand(answer, feeds, form) : [])].filter((x, i, all) => all.indexOf(x) === i);
}

/** What goes back to the model with an answer the program cannot use. */
export const sendBack = (wrong: string[]) => `The program cannot use this answer:\n${wrong.slice(0, 40).map((w) => `- ${w}`).join("\n")}\n\nSend the whole JSON object again with that put right, and nothing else changed.`;
