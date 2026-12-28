import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import {
  answerSchema,
  arrange,
  checkSchema,
  drawnInWords,
  firstAnswer,
  follow,
  lookSchema,
  offeredWidgets,
  pickSchema,
  pickSystem,
  problemsWith,
  readAnswer,
  resolvePointers,
  roomTable,
  secondLook,
  sizeOf,
  systemPrompt,
  userPrompt,
  type Ask,
  type Brief,
  type Guide,
  type ScreenDoc,
  type WidgetSchemas,
} from "../src/composer";
import { readPages, renderGuide } from "../tools/composer.mjs";
import { readWidgets } from "../tools/widgets.mjs";

const root = join(__dirname, "..");
const guide = JSON.parse(readFileSync(join(root, "guide", "composer", "guide.json"), "utf8")) as Guide;
const schemas: WidgetSchemas = Object.fromEntries(guide.widgets.map((w) => [w.name, w.schema]));
const names = offeredWidgets(guide).map((w) => w.name);
const saved = readdirSync(join(root, "demo", "compose"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({ name: file.slice(0, -5), doc: JSON.parse(readFileSync(join(root, "demo", "compose", file), "utf8")) as ScreenDoc }));

/** The lines of a page that are one JSON object each. */
const objects = (page: string) =>
  guide.pages[page]
    .split("\n")
    .filter((line) => line.startsWith("{") && line.endsWith("}"))
    .map((line) => JSON.parse(line));
/** The data a page gives for its examples. */
const dataOn = (page: string) => JSON.parse(guide.pages[page].match(/The data: `(\{.*\})`/)![1]);

describe("the guide as a program reads it", () => {
  test("guide.json is what npm run composer:guide writes", () => {
    expect(readFileSync(join(root, "guide", "composer", "guide.json"), "utf8")).toBe(renderGuide(readPages(), readWidgets()));
  });
  test("every widget's page tells a model something", () => {
    expect(guide.widgets.filter((w) => !w.told || !w.about).map((w) => w.name)).toEqual([]);
  });
  test("the pages speak the kit's words", () => {
    for (const [name, text] of Object.entries(guide.pages)) expect(text.match(/`tone`|`caution`|`alert`|"tone"|"caution"|"alert"/g), name).toBeNull();
  });
  test("a widget a page names is one a model is offered", () => {
    const named = [...guide.pages["30-judgement"].matchAll(/(?:: |, or | or )([a-z]+-[a-z]+)\b/g)].map((m) => m[1]);
    expect(named.length).toBeGreaterThan(8);
    expect(named.filter((name) => !names.includes(name))).toEqual([]);
  });
});

describe("the guide's own examples", () => {
  const feeds = dataOn("35-examples");
  test("its two whole answers are ones a program can use", () => {
    const answers = objects("35-examples");
    expect(answers.length).toBe(2);
    for (const answer of answers) expect(problemsWith(answer, { schemas, feeds, live: false })).toEqual([]);
  });
  test("they show a bottom bar that says something of its frame, with and without an amount", () => {
    const feet = objects("35-examples").flatMap((answer) => (answer.frames as { foot?: { run?: unknown } }[]).flatMap((f) => (f.foot ? [f.foot] : [])));
    expect(feet.some((f) => f.run)).toBe(true);
    expect(feet.some((f) => !f.run)).toBe(true);
  });
  test("a bottom bar's words over their limit, or an amount of no whole, is sent back", () => {
    const said = (foot: unknown) => problemsWith({ title: "T", frames: [{ id: "f", title: "F", about: "load", matters: 1, foot, widgets: [{ widget: "big-figure", label: "A", data: { value: "1" } }] }], unmet: [] }, { schemas, feeds: { left: 9 } });
    expect(said({ text: "9 min left", run: { now: 9, of: 15, unit: "min" } })).toEqual([]);
    expect(said({ text: "{left} min left", run: { now: { feed: "left" }, of: 15, unit: "min" } })).toEqual([]);
    expect(said({ text: "x".repeat(29) })).toHaveLength(1);
    expect(said({ text: "9 min left", run: { now: 9, of: 0 } })).toHaveLength(1);
    expect(said({ text: "{gone} min left" })).toHaveLength(1);
  });
  test("a model held to a shape writes a frame's bottom bar before its widgets", () => {
    for (const form of ["brief", "screen"] as const) for (const live of [true, false]) {
      const schema = answerSchema(guide, { form, live }) as Record<string, any>;
      const frame = form === "brief" ? schema.properties.frames.items : schema.properties.columns.items.properties.frames.items;
      const fields = Object.keys(frame.properties);
      expect(fields.indexOf("foot")).toBeGreaterThan(0);
      expect(fields.indexOf("foot")).toBeLessThan(fields.indexOf(form === "brief" ? "widgets" : "bands"));
      expect(frame.required).not.toContain("foot");
      expect(frame.properties.foot.properties.run.required).toEqual(["now", "of"]);
    }
  });
  test("the answer that points at its data shows the same as the one that copies it", () => {
    const [live] = objects("40-live");
    const copied = objects("35-examples")[1].frames[0].widgets[0];
    const rows = (resolvePointers(live.data, feeds) as { rows: { cells: string[]; state?: string }[] }).rows;
    // The data's own words, where the copy wrote them with a capital
    const lower = (cells: string[]) => cells.map((cell) => cell.toLowerCase());
    expect(rows.map((row) => lower(row.cells))).toEqual(copied.data.rows.map((row: { cells: string[] }) => lower(row.cells)));
    expect(rows.map((row) => row.state)).toEqual(["normal", "warning"]);
    expect(checkSchema(schemas["header-table"], resolvePointers(live.data, feeds))).toEqual([]);
  });
});

describe("what a model is given", () => {
  test("the job, the form of the answer, the widgets, the judgement, the examples and the pointers, in that order", () => {
    const text = systemPrompt(guide);
    const at = ["# Your job", "# The answer", "# The widgets", "## big-figure", "# Before you answer", "# Two whole answers", "# Data that stays live"].map((head) => text.indexOf(head));
    expect(at.every((n) => n >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    for (const name of names) expect(text).toContain(`\n## ${name}\n`);
    for (const name of ["arm-stack", "band-frame", "running-text"]) expect(text).not.toContain(`## ${name}`);
  });
  test("an answer that copies its data is not told of pointers, and a screen is told the room", () => {
    expect(systemPrompt(guide, { live: false })).not.toContain("# Data that stays live");
    const screen = systemPrompt(guide, { form: "screen" });
    expect(screen).toContain("# Fitting it");
    expect(screen).toContain(roomTable(guide));
    expect(roomTable(guide).split("\n").length).toBe(names.length + 4);
  });
  test("after a first step, only the widgets it chose", () => {
    const text = systemPrompt(guide, { only: ["big-figure", "watch-list"] });
    expect(text).toContain("A first step chose these");
    expect([...text.matchAll(/\n## ([a-z-]+)\n/g)].map((m) => m[1])).toEqual(["big-figure", "watch-list"]);
  });
  test("the first step is told what each widget is for and what to answer", () => {
    const text = pickSystem(guide);
    expect(text).not.toMatch(/\{\{\w+\}\}/);
    for (const name of names) expect(text).toContain(`\n- ${name}: `);
    expect(pickSchema(guide).properties.widgets.items.enum).toEqual(names);
    expect(pickSchema(guide, {}, true).required).toEqual(["show", "trouble", "leave", "widgets"]);
  });
  test("the data and the sentence", () => {
    expect(userPrompt({ ask: "Is the pool fit to swim in?", feeds: { pool: { temp_c: 27 } } })).toBe('The data:\n\n{\n "pool": {\n  "temp_c": 27\n }\n}\n\nThe person says: "Is the pool fit to swim in?"\n\nAnswer with the JSON object alone.');
  });
});

describe("the schema a server holds a model to", () => {
  test.each(saved)("$name fits it", ({ doc }) => {
    expect(checkSchema(answerSchema(guide), { unmet: [], ...doc.brief })).toEqual([]);
  });
  test("it has every offered widget and no other, and the second look's has the three lists", () => {
    const schema = answerSchema(guide);
    expect(schema.properties.frames.items.properties.widgets.items.anyOf.map((use: { properties: { widget: { const: string } } }) => use.properties.widget.const)).toEqual(names);
    expect(answerSchema(guide, { only: ["big-figure"] }).properties.frames.items.properties.widgets.items.anyOf.length).toBe(1);
    expect(lookSchema(guide).required).toEqual(["missing", "unmarked", "extra", "screen"]);
    expect(answerSchema(guide, { form: "screen" }).required).toEqual(["title", "columns", "unmet"]);
  });
  test("an answer that copies its data keeps the limits of its words", () => {
    const held = answerSchema(guide, { live: false });
    expect(held.$defs.pointer).toBeUndefined();
    const figure = held.properties.frames.items.properties.widgets.items.anyOf.find((use: { properties: { widget: { const: string } } }) => use.properties.widget.const === "big-figure");
    expect(figure.properties.data.properties.value.maxLength).toBeGreaterThan(0);
  });
});

describe("from a sentence to a screen", () => {
  const request = { ask: "Is the pool fit to swim in?", feeds: { pool: { name: "Lap pool", temp_c: 27.4, chlorine_ppm: 0.4, chlorine_least_ppm: 1 } } };
  const good = {
    title: "Pool",
    frames: [
      {
        title: "Fit to swim",
        about: "tell",
        matters: 1,
        widgets: [
          { widget: "big-figure", label: "Chlorine", data: { value: "{pool.chlorine_ppm:1}", unit: "PPM", label: "Too low", state: { feed: "pool.chlorine_ppm", below: { "pool.chlorine_least_ppm": "warning" } } } },
          { widget: "big-figure", label: "Water", data: { value: "{pool.temp_c:1}", unit: "C", label: "{pool.name}" } },
        ],
      },
    ],
    unmet: [],
  };
  const bad = { ...good, frames: [{ ...good.frames[0], widgets: [{ widget: "thermometer", label: "Water", data: {} }] }] };
  /** A model that says these things, one after another. */
  const saying = (...said: unknown[]): { ask: Ask; asked: Parameters<Ask>[0][] } => {
    const asked: Parameters<Ask>[0][] = [];
    return { asked, ask: async (one) => (asked.push(one), JSON.stringify(said[asked.length - 1])) };
  };

  test("a first step chooses, and an answer the program cannot use goes back once", async () => {
    const model = saying({ widgets: ["big-figure", "thermometer"] }, bad, good);
    const first = await firstAnswer({ guide, request, ask: model.ask });
    expect(model.asked.map((one) => one.kind)).toEqual(["pick", "screen", "screen"]);
    expect(first.only).toEqual(["big-figure", "condition-band", "header-table", "watch-list"]);
    expect(model.asked[1].system).toBe(systemPrompt(guide, { only: first.only }));
    expect(first.sentBack).toEqual(['no widget "thermometer"']);
    expect(model.asked[2].turns[1].content).toContain('- no widget "thermometer"');
    expect(first.wrong).toEqual([]);
    expect(first.calls).toBe(3);
    expect(first.brief!.frames[0].id).toBe("f0");
    const shown = follow(first.brief!, request.feeds).frames[0].widgets.map((use) => use.data);
    expect(shown[0]).toMatchObject({ value: "0.4", state: "warning" });
    expect(shown[1]).toMatchObject({ value: "27.4", label: "Lap pool" });
  });

  test("the model sees its screen in words, and what it sends again is taken when it draws no worse", async () => {
    const first = await firstAnswer({ guide, request, ask: saying(good).ask, pick: false });
    const draw = async (brief: Brief) => {
      const { screen } = arrange(follow(brief, request.feeds), sizeOf(1920, 1080));
      return { screen, words: [{ text: "0.4", cell: 0 }, { text: "Too low", cell: 0 }, { text: "27.4", cell: 1 }], faults: [] };
    };
    const kept = await secondLook({ guide, request, first, ask: saying({ missing: [], unmarked: [], extra: [], screen: null }).ask, draw });
    expect(kept).toMatchObject({ took: "first", why: "nothing to change", calls: 1 });
    expect(kept.shown).toBe('Frame "Fit to swim" (the main one):\n- big-figure "Chlorine": 0.4 | Too low\n  drawn as warning: 0.4 Too low\n- big-figure "Water": 27.4');

    const better = { ...good, frames: [{ ...good.frames[0], title: "Not fit to swim" }] };
    const model = saying({ missing: ["the least chlorine it goes by"], unmarked: [], extra: [], screen: better });
    const again = await secondLook({ guide, request, first, ask: model.ask, draw });
    expect(again).toMatchObject({ took: "second", missing: ["the least chlorine it goes by"] });
    expect(again.brief.frames[0].title).toBe("Not fit to swim");
    expect(model.asked[0].turns.map((turn) => turn.role)).toEqual(["assistant", "user"]);
    expect(model.asked[0].turns[1].content).toContain('would: they stand in front of it');

    const worse = await secondLook({ guide, request, first, ask: saying({ missing: [], unmarked: [], extra: [], screen: bad }).ask, draw, fixes: 0 });
    expect(worse).toMatchObject({ took: "first", why: 'no widget "thermometer"' });
  });

  test("a drawn screen in words says what did not fit", () => {
    const { doc } = saved.find((one) => one.name === "vineyard")!;
    // A low strip, drawn large: one frame of the four has no room
    const { screen } = arrange(follow(doc.brief as Brief, doc.feeds ?? {}), sizeOf(1920, 120, 8));
    const text = drawnInWords(screen, [], doc.brief!.frames);
    expect(text).toMatch(/^Frame "/);
    expect(text).toMatch(/Not on it, there was no room: frame "/);
  });
  test("words that hold no JSON object are no answer", async () => {
    const first = await firstAnswer({ guide, request, ask: async () => "I cannot do that.", pick: false, fixes: 1 });
    expect(first).toMatchObject({ brief: null, wrong: ["not one JSON object"], calls: 2 });
    expect(readAnswer(first.text)).toBeNull();
  });
});
