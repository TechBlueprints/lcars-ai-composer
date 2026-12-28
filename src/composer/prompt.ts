/**
 * What a model is given: the guide, the widgets, the data and the sentence.
 * Every function here makes text or a schema from the guide's own pages, so
 * a new widget joins by having a page.
 *
 *   const guide = (await import("lcars-ai-composer/guide/composer/guide.json")).default;
 *   system:  systemPrompt(guide)                 for an answer that points at its data
 *   user:    userPrompt({ ask, feeds })
 *   schema:  answerSchema(guide)                 where a server can hold a model to one
 *
 * `guide`: the pages of guide/composer/ and what each widget's page tells a
 * model, gathered in guide/composer/guide.json (npm run composer:guide).
 * With a small first step that chooses the widgets (pickSystem, pickUser,
 * pickSchema) the model is then sent those alone: systemPrompt(guide, {
 * only }).
 */

import { notOffered } from "./names";
import { ROOM, need, widthFor } from "./room";
import { FOOT_SCHEMA } from "./schema";

type Json = Record<string, any>;
type Feeds = Record<string, unknown>;

/** A widget as its page gives it. */
export interface WidgetPage {
  /** Its name in a description: "big-figure". */
  name: string;
  /** What it is, the page's first paragraph. */
  about: string;
  /** What the page tells a model, under "For the model". */
  told: string;
  /** Its data as JSON Schema. */
  schema: Json;
}
/** The guide a model is given, gathered from its pages. */
export interface Guide {
  /** The pages of guide/composer/ by their file's name without ".md". */
  pages: Record<string, string>;
  widgets: WidgetPage[];
}
/** What a person asks for, and the data there is. */
export interface Request {
  ask: string;
  feeds: Feeds;
}
/** What the choosing step may note for the composing one. */
export interface Notes {
  show?: string[];
  trouble?: string[];
  leave?: string[];
}
/** What a prompt is made for. `form`: a brief, which a program arranges
 *  (the default), or a screen the model places itself. `live`: values point
 *  at the data (the default) or are copied from it. `only`: the widgets a
 *  first step chose, in place of them all. */
export interface PromptFor {
  form?: "brief" | "screen";
  live?: boolean;
  only?: string[];
}

const page = (guide: Guide, name: string) => (guide.pages[name] ?? "").trim();

/** The widgets a model is offered: every one that stands in a frame's body.
 *  Each has its room measured (room.json; a test holds the two lists to each
 *  other). Those that are parts of a frame, or are fed words as they come, are
 *  not offered (names.ts). */
export const offered = (guide: Guide): WidgetPage[] => guide.widgets.filter((w) => !notOffered(w.name) && ROOM[w.name]);
const chosen = (guide: Guide, only?: string[]) => offered(guide).filter((w) => !only || only.includes(w.name));

// ---- a first step that chooses, so that the second is sent less ----

/** Widgets that are sent on whatever was chosen: most screens are made of
 *  them, and a screen can always fall back on a table. */
export const CORE = ["header-table", "big-figure", "watch-list", "condition-band"];
/** What each widget is for, a paragraph each: the menu to choose from. */
export const menu = (guide: Guide) =>
  offered(guide)
    .map((w) => `- ${w.name}: ${(w.told || w.about).split(/\n\s*\n/)[0].replace(/\s+/g, " ")}`)
    .join("\n");
/** Data too long to be sent whole. */
export const isLong = (feeds: Feeds) => JSON.stringify(feeds).length > 12000;

/** Data cut to what shows its shape: of a long list its first entries, of
 *  long words their start. Short parts stay whole, and the long ones share
 *  the room that is left. `room`: characters. */
export function digest(feeds: Feeds, room: number): string {
  const cut = (v: unknown, most: number, words: number): unknown =>
    Array.isArray(v)
      ? [...v.slice(0, most).map((x) => cut(x, most, words)), ...(v.length > most ? [`(and ${v.length - most} more like these: ${v.length} in all)`] : [])]
      : v && typeof v === "object"
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, cut(x, most, words)]))
        : typeof v === "string" && v.length > words
          ? `${v.slice(0, words)}...`
          : v;
  const size = (v: unknown) => JSON.stringify(v, null, 1)?.length ?? 0;
  const fit = (v: unknown, share: number) => {
    for (const [most, words] of [[60, 400], [30, 240], [16, 160], [10, 120], [6, 100], [4, 80], [3, 60], [2, 48], [1, 32]]) {
      const c = cut(v, most, words);
      if (size(c) <= share) return c;
    }
    return cut(v, 1, 24);
  };
  const out: Feeds = {};
  let left = room;
  let n = Object.keys(feeds).length;
  for (const k of Object.keys(feeds).sort((a, b) => size(feeds[a]) - size(feeds[b]))) {
    out[k] = fit(feeds[k], left / n--);
    left -= size(out[k]);
  }
  return JSON.stringify(Object.fromEntries(Object.keys(feeds).map((k) => [k, out[k]])), null, 1);
}
const CUT = "The data is long, so its lists are cut here to their first entries and long words to their start. The screen has all of it: show a list with `each`, and choose from it by rule (`where`, `sort`, `most`), not by reading it through.";

/** What the first step notes besides its choice, when it is asked to. */
const NOTES = {
  show: "what the screen has to show for that sentence, the answer first: two to six lines of a few words, each a thing and the figures it is read from",
  trouble:
    "each thing that bears on the sentence and by the data is wrong, out of its range, late, missing, broken, or not begun or done when it should be: its name and why, a few words. Go through the data entry by entry, and hold each reading against the limit or the wanted value the data gives for it. Empty when all is well",
  leave: "what the person asked to leave out, and what in the data has nothing to do with what they said",
};

/** What the first step is told. `feeds`: the data, where it is so long that
 *  its parts are chosen too. `plan`: it also notes what to show, what is in
 *  trouble and what to leave out, for the second step to go by. */
export function pickSystem(guide: Guide, feeds?: Feeds, plan = false): string {
  const parts = page(guide, "00-job").split(/\n(?=# )/);
  const fields = [
    ...(plan ? Object.entries(NOTES).map(([k, v]) => `"${k}": [${v}]`) : []),
    `"widgets": [names from the list above]`,
    ...(feeds && isLong(feeds) ? [`"feeds": [the names of the parts of the data the screen needs, the fewest that do it; a part of a line or two is sent on in any case]`] : []),
  ];
  const answer = fields.length > 1 ? `{\n  ${fields.join(",\n  ")}\n}` : `{${fields[0]}}`;
  const fill: Record<string, string> = { good: parts.find((x) => x.startsWith("# What makes")) ?? "", menu: menu(guide), judgement: page(guide, "30-judgement"), answer, core: CORE.join(", ") };
  return page(guide, "pick").replace(/\{\{(\w+)\}\}/g, (_, k: string) => fill[k] ?? "");
}
export function pickSchema(guide: Guide, feeds?: Feeds, plan = false): Json {
  const lines = (most: number) => ({ type: "array", maxItems: most, items: { type: "string", maxLength: 90 } });
  const properties: Json = {
    ...(plan ? { show: { ...lines(6), minItems: 1 }, trouble: lines(8), leave: lines(6) } : {}),
    widgets: { type: "array", minItems: 1, maxItems: 6, items: { enum: offered(guide).map((w) => w.name) } },
    ...(feeds && isLong(feeds) ? { feeds: { type: "array", minItems: 1, maxItems: 6, items: { enum: Object.keys(feeds) } } } : {}),
  };
  return { type: "object", required: Object.keys(properties), additionalProperties: false, properties };
}
export const pickUser = (r: Request) => `The data:\n\n${isLong(r.feeds) ? `${digest(r.feeds, 8000)}\n\n${CUT}` : JSON.stringify(r.feeds, null, 1)}\n\nThe person says: "${r.ask}"\n\nAnswer with the JSON object alone.`;

/** What the first step chose, as the second is sent it: the widgets by name
 *  with those that always go, and of long data the parts it asked for with
 *  every part of a line or two (the hour, how old the data is). */
export function picked(guide: Guide, answer: unknown, feeds: Feeds): { only: string[]; parts?: string[]; notes?: Notes } {
  const got = (answer && typeof answer === "object" ? answer : {}) as Json;
  const names = offered(guide).map((w) => w.name);
  const widgets = [...new Set(([] as unknown[]).concat(got.widgets ?? []).filter((w): w is string => typeof w === "string" && names.includes(w)))];
  const asked = isLong(feeds) ? [...new Set(([] as unknown[]).concat(got.feeds ?? []).filter((k): k is string => typeof k === "string" && k in feeds))] : undefined;
  const lines = (x: unknown) =>
    ([] as unknown[])
      .concat(x ?? [])
      .filter((l): l is string => typeof l === "string" && !!l.trim())
      .slice(0, 8);
  const noted = "show" in got || "trouble" in got || "leave" in got;
  return {
    only: names.filter((w) => CORE.includes(w) || widgets.includes(w)),
    ...(asked?.length ? { parts: Object.keys(feeds).filter((k) => asked.includes(k) || JSON.stringify(feeds[k] ?? null).length <= 600) } : {}),
    ...(noted ? { notes: { show: lines(got.show), trouble: lines(got.trouble), leave: lines(got.leave) } } : {}),
  };
}

// ---- the step that composes ----

/** A schema in one line: what may stand where, and its limits. A star marks
 *  what must be there. */
export function shape(s: Json, root: Json = s): string {
  if (s.$ref) return s.$ref.endsWith("/state") ? "state" : shape((s.$ref as string).replace("#/", "").split("/").reduce((at: Json | undefined, k) => at?.[k], root) ?? {}, root);
  if (s.enum) return s.enum.includes("warning") && s.enum.includes("idle") ? "state" : s.enum.includes("mission") ? "about" : s.enum.map((v: unknown) => JSON.stringify(v)).join("|");
  if (s.const !== undefined) return JSON.stringify(s.const);
  const forms: Json[] | undefined = s.anyOf ?? s.oneOf;
  if (forms && !s.properties && !s.items) return forms.map((f) => shape(f, root)).join(" or ");
  const types: string[] = [].concat(s.type ?? []);
  const none = types.includes("null") ? " or null" : "";
  if (s.properties)
    return `{ ${Object.entries(s.properties as Json)
      .map(([k, v]) => `${k}${(s.required ?? []).includes(k) ? "*" : ""}: ${shape(v, root)}`)
      .join(", ")} }${none}`;
  if (types.includes("array") || s.items)
    return `[${s.minItems || s.maxItems ? `${s.minItems ?? 0} to ${s.maxItems ?? "any"} of ` : ""}${s.prefixItems ? s.prefixItems.map((p: Json) => shape(p, root)).join(", ") : shape(s.items ?? {}, root)}]${none}`;
  if (types.includes("string")) return `words${s.maxLength ? ` up to ${s.maxLength} long` : ""}${none}`;
  if (types.includes("number") || types.includes("integer")) return `${types.includes("integer") ? "whole number" : "number"}${s.minimum !== undefined && s.maximum !== undefined ? ` ${s.minimum} to ${s.maximum}` : ""}${none}`;
  if (types.includes("boolean")) return "true|false";
  return "anything";
}

/** What each widget's own page tells a model, and its shape in one line. */
export function catalogue(guide: Guide, only?: string[]): string {
  return chosen(guide, only)
    .map((w) => {
      // The rows are the arranger's business, or the table's below the
      // answer's form (roomTable); the example is kept on few lines
      const text = (w.told || w.about).replace(/^- Ask for .*(?:\n {2}.*)*\n?/gm, "").replace(/```json\n([\s\S]*?)```/g, (all: string, json: string) => {
        try {
          return JSON.stringify(JSON.parse(json));
        } catch {
          return all;
        }
      });
      return `## ${w.name}\n${text.trim()}\nIts data: ${shape(w.schema)}`;
    })
    .join("\n\n");
}

/** The room each needs, for a model that places things itself. Worked out
 *  for the example on the widget's own page. */
export function roomTable(guide: Guide, only?: string[]): string {
  const example = (w: WidgetPage) => {
    try {
      return JSON.parse(w.told.match(/```json\n([\s\S]*?)```/)?.[1] ?? "{}");
    } catch {
      return {};
    }
  };
  const rows = chosen(guide, only).map((w) => {
    const d = example(w);
    const n = need(w.name, d, 4.6, 200);
    const at = widthFor(w.name, d, n.least, 4.6);
    const ok = widthFor(w.name, d, n.want, 4.6);
    const list = /count|lines/.test(JSON.stringify(ROOM[w.name].rows.want));
    // What a table of two lines an entry and a list with a heading want besides
    const more = w.name === "header-table" ? " two lines, and 1.5" : w.name === "result-list" ? ", and 2" : "";
    return `| ${w.name} | ${n.least} | ${list ? "one an entry" : n.want}${more} | ${Math.ceil(at.least)} | ${Math.ceil(ok.want)} |`;
  });
  return ["# The room each widget needs", "", "| Widget | Least rows | Rows it wants | Least width | Width it wants |", "|---|---|---|---|---|", ...rows].join("\n");
}

/** What the model is told before the data and the sentence: the job, the
 *  form of the answer, the widgets, how to judge, two whole answers and,
 *  for an answer that points at its data, how. The pages go in the order of
 *  their names: 00, 10, the widgets, 30 and up, and 40 and up only when
 *  `live`. */
export function systemPrompt(guide: Guide, { form = "brief", live = true, only }: PromptFor = {}): string {
  const later = Object.keys(guide.pages)
    .filter((name) => /^3\d-/.test(name) || (live && /^4\d-/.test(name)))
    .sort();
  return [
    page(guide, "00-job"),
    page(guide, form === "brief" ? "10-brief" : "10-screen"),
    ...(form === "screen" ? [roomTable(guide, only)] : []),
    only ? "# The widgets\n\nA first step chose these for this screen, with a few that are always there. There are no others here." : "# The widgets",
    catalogue(guide, only),
    ...later.map((name) => page(guide, name)),
  ].join("\n\n");
}

/** The first step's notes as the second step reads them. */
const noted = (n?: Notes) =>
  n
    ? `\n\nA first step read the sentence and the data, and noted this. Go by it, and hold it against the data as you do: where the two differ, the data is right.\n- To show: ${n.show?.join("; ") || "(nothing noted)"}\n- In trouble: ${n.trouble?.join("; ") || "nothing"}\n- To leave out: ${n.leave?.join("; ") || "nothing"}`
    : "";

/** The data and the sentence. `parts`: the parts of long data a first step
 *  chose; they are shown cut. `notes`: what that step noted for this one. */
export const userPrompt = (r: Request, parts?: string[], notes?: Notes) =>
  `The data:\n\n${parts && isLong(r.feeds) ? `${digest(Object.fromEntries(parts.map((k) => [k, r.feeds[k]])), 20000)}\n\n${CUT}` : JSON.stringify(r.feeds, null, 1)}\n\nThe person says: "${r.ask}"${noted(notes)}\n\nAnswer with the JSON object alone.`;

/** The answer's own schema, with every widget's inside it, so that a server
 *  that can hold a model to one does (and a program can check the rest:
 *  answer.ts). `live`: words and numbers may be pointers, whose length says
 *  nothing. */
export function answerSchema(guide: Guide, { form = "brief", live = true, only }: PromptFor = {}): Json {
  const defs: Json = {};
  const words = (n: number) => ({ type: "string", maxLength: n });
  const about = { enum: ["generate", "load", "mission", "link", "talk", "tell", "wait"] };
  const pointer = {
    type: "object",
    required: ["feed"],
    properties: {
      feed: { type: "string" },
      share: { type: "array", items: { type: "number" }, minItems: 2, maxItems: 2 },
      above: { type: "object", additionalProperties: { type: "string" } },
      below: { type: "object", additionalProperties: { type: "string" } },
      is: { type: "object", additionalProperties: { type: ["string", "boolean"] } },
      by: { type: ["number", "string"] },
    },
    additionalProperties: false,
  };
  // In an entry made for each in a list, the program gives the id
  const loosen = (s: Json) => (s.required ? { ...s, required: s.required.filter((k: string) => k !== "id") } : s);
  const clean = (s: any, w: string): any => {
    if (!s || typeof s !== "object") return s;
    if (Array.isArray(s)) return s.map((x) => clean(x, w));
    if (s.$ref) {
      const name = (s.$ref as string).replace("#/$defs/", "");
      return live && name === "state" ? { anyOf: [{ $ref: `#/$defs/${w}-${name}` }, { $ref: "#/$defs/state" }] } : { $ref: `#/$defs/${w}-${name}` };
    }
    // What only a reader needs is left out
    const rest = Object.fromEntries(Object.entries(s as Json).filter(([k]) => !["description", "title", "$schema", "$defs", "default", "examples", "uniqueItems"].includes(k)));
    const out: Json = {};
    for (const [k, v] of Object.entries(rest)) out[k] = k === "properties" ? Object.fromEntries(Object.entries(v as Json).map(([n, x]) => [n, clean(x, w)])) : k === "enum" || k === "required" || k === "const" ? v : clean(v, w);
    if (out.properties && out.additionalProperties === undefined) out.additionalProperties = false;
    // Beside its own fields, alternatives are more than some servers can
    // hold a model to: they keep to the alternatives and let the rest go, a
    // title that must be there included. The program still checks them
    if (out.properties) for (const k of ["anyOf", "oneOf", "allOf"]) delete out[k];
    if (!live) return out;
    const t: string[] = [].concat(out.type ?? []);
    if (t.includes("string") && !out.enum) return Object.fromEntries(Object.entries(out).filter(([k]) => !["maxLength", "minLength", "pattern"].includes(k)));
    if (out.enum?.includes("warning")) return { anyOf: [out, { $ref: "#/$defs/state" }] };
    if (t.includes("number") || t.includes("integer") || t.includes("boolean")) return { anyOf: [out, { $ref: "#/$defs/pointer" }] };
    if (t.includes("array") && out.items)
      return {
        anyOf: [
          out,
          {
            type: "array",
            minItems: 1,
            items: {
              type: "object",
              required: ["each", "show"],
              additionalProperties: false,
              properties: { each: { type: "string" }, where: { type: "array", minItems: 1, maxItems: 3, items: { $ref: "#/$defs/condition" } }, sort: { type: "string" }, most: { type: "integer" }, show: loosen(out.items) },
            },
          },
        ],
      };
    return out;
  };
  // Always a list, though the program reads a single condition too: one form
  // is less to explain
  if (live) {
    defs.pointer = pointer;
    defs.condition = {
      type: "object",
      required: ["field"],
      additionalProperties: { anyOf: [{ type: ["string", "number", "boolean"] }, { type: "array", minItems: 1, maxItems: 6, items: { type: ["string", "number", "boolean"] } }] },
      properties: { field: { type: "string" } },
    };
    defs.state = { anyOf: [{ $ref: "#/$defs/pointer" }, { type: "object", required: ["worst"], additionalProperties: false, properties: { worst: { type: "array", minItems: 2, maxItems: 4, items: { $ref: "#/$defs/pointer" } } } }] };
  }
  // Held to a shape, a model writes its fields in the shape's order and
  // cannot go back for one it passed: a sheet with no lines says nothing
  const must: Record<string, string[]> = { "record-sheet": ["title", "fields"] };
  const uses = chosen(guide, only).map((w) => {
    for (const [name, d] of Object.entries((w.schema.$defs ?? {}) as Json)) defs[`${w.name}-${name}`] = clean(d, w.name);
    return {
      type: "object",
      required: ["widget", "label", "data"],
      additionalProperties: false,
      properties: { widget: { const: w.name }, label: words(14), ...(form === "screen" ? { width: { type: "number" } } : {}), data: { ...clean(w.schema, w.name), ...(must[w.name] ? { required: must[w.name] } : {}) } },
    };
  });
  const use = { anyOf: uses };
  // What a frame's bottom bar says of it stands before its widgets: held to
  // a shape a model writes the fields in order, and one that has said it in
  // the bar does not spend a widget on it
  const amount = (n: Json) => (live ? { anyOf: [n, { $ref: "#/$defs/pointer" }] } : n);
  const run = FOOT_SCHEMA.properties.run;
  const foot = { ...FOOT_SCHEMA, properties: { text: live ? { type: "string" } : FOOT_SCHEMA.properties.text, run: { ...run, properties: { now: amount(run.properties.now), of: amount(run.properties.of), unit: run.properties.unit } } } };
  const head = { id: { type: "string", maxLength: 16 }, title: words(24), about };
  const frame =
    form === "brief"
      ? { type: "object", required: ["id", "title", "about", "matters", "widgets"], additionalProperties: false, properties: { ...head, matters: { enum: [1, 2, 3] }, foot, widgets: { type: "array", minItems: 1, maxItems: 3, items: use } } }
      : {
          type: "object",
          required: ["id", "title", "about", "bands"],
          additionalProperties: false,
          properties: {
            ...head,
            foot,
            bands: {
              type: "array",
              minItems: 1,
              maxItems: 4,
              items: { type: "object", required: ["rows", "widgets"], additionalProperties: false, properties: { rows: { type: "integer", minimum: 1, maximum: 17 }, widgets: { type: "array", minItems: 1, maxItems: 3, items: use } } },
            },
          },
        };
  const unmet = { type: "array", maxItems: 4, items: words(60) };
  const body: Json =
    form === "brief"
      ? { frames: { type: "array", minItems: 1, maxItems: 6, items: frame } }
      : { columns: { type: "array", minItems: 1, maxItems: 3, items: { type: "object", required: ["width", "frames"], additionalProperties: false, properties: { width: { type: "number" }, frames: { type: "array", minItems: 1, maxItems: 3, items: frame } } } } };
  return { type: "object", required: ["title", ...Object.keys(body), "unmet"], additionalProperties: false, properties: { title: words(20), ...body, unmet }, $defs: defs };
}

// ---- the second look ----

/** What the model is asked when its screen has been drawn: `drawn` is the
 *  screen in words (drawn.ts), `ask` the person's sentence. It goes after
 *  the model's own answer, as the next turn of the same talk. */
export const lookQuestion = (guide: Guide, drawn: string, ask: string) =>
  page(guide, "look")
    .replace("{{drawn}}", () => drawn)
    .replace("{{ask}}", () => ask);

/** The schema of what it answers then. */
export function lookSchema(guide: Guide, only?: string[]): Json {
  const list = { type: "array", maxItems: 6, items: { type: "string", maxLength: 90 } };
  const { $defs, ...brief } = answerSchema(guide, { only });
  return { type: "object", required: ["missing", "unmarked", "extra", "screen"], additionalProperties: false, properties: { missing: list, unmarked: list, extra: list, screen: { anyOf: [{ type: "null" }, brief] } }, $defs };
}
