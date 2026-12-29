import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { FED_PARTS, FRAME_PARTS, arrange, follow, problemsWith, readAnswer, saysLeftOut, sendBack, shapeProblems, sizeOf, WIDGET_NAMES, WIDGET_ROOM as ROOM, type Brief, type ScreenDoc, type WidgetSchemas } from "../src/composer";
import { leftOut } from "../src/composer/leftOut";

const root = join(__dirname, "..");
const schemas = (JSON.parse(readFileSync(join(root, "guide", "widgets", "schemas.json"), "utf8")) as { widgets: WidgetSchemas }).widgets;
const saved = readdirSync(join(root, "demo", "compose"))
  .filter((file) => file.endsWith(".json"))
  .map((file) => ({ name: file.slice(0, -5), doc: JSON.parse(readFileSync(join(root, "demo", "compose", file), "utf8")) as ScreenDoc }));
const HD = sizeOf(1920, 1080);

describe("the widgets a description may name", () => {
  test("every widget with a page can be drawn by its name", () => {
    expect(WIDGET_NAMES).toEqual(Object.keys(schemas).sort());
  });
  // Every widget that stands in a frame's body has its room measured
  // (npm run room:sweep, then room:verify) and is offered to a model. Those
  // that are parts of a frame, and the one that is fed its words as they
  // come, have none, and an answer that puts one in a frame goes back
  const kept = Object.keys({ ...FRAME_PARTS, ...FED_PARTS }).sort();
  test("every widget has a measured room, but the parts of a frame and what is fed its words", () => {
    expect(kept).toEqual(["arm-stack", "band-frame", "facing-arms", "reading-panel", "readout-grid", "running-text"]);
    expect(WIDGET_NAMES.filter((name) => !ROOM[name])).toEqual(kept);
    expect(Object.keys(ROOM).filter((name) => !WIDGET_NAMES.includes(name))).toEqual([]);
  });
  test.each(Object.keys({ ...FRAME_PARTS, ...FED_PARTS }))("an answer that puts %s in a frame goes back with what it is", (name) => {
    const brief = { title: "Tank", frames: [{ id: "a", title: "Tank", about: "load", matters: 1, widgets: [{ widget: name, label: "Tank", data: {} }] }] };
    const said = problemsWith(brief, { schemas });
    expect(said.some((line) => line.includes(`"${name}" is not a widget to put in a frame`))).toBe(true);
    expect(said.some((line) => line.startsWith("no widget"))).toBe(false);
  });
});

describe("the saved descriptions", () => {
  test.each(saved)("$name is one a program can use", ({ doc }) => {
    expect(problemsWith(doc.brief, { schemas, feeds: doc.feeds })).toEqual([]);
  });
  test.each(saved)("$name is arranged whole on a 1920 by 1080 screen", ({ doc }) => {
    const { screen, larger } = arrange(follow(doc.brief as Brief, doc.feeds ?? {}), HD);
    const frames = screen.columns.flatMap((column) => column.frames);
    expect(frames.map((frame) => frame.id).sort()).toEqual(doc.brief!.frames.map((frame) => frame.id).sort());
    expect(frames.every((frame) => !frame.note)).toBe(true);
    expect(larger).toBeGreaterThanOrEqual(1);
    for (const frame of frames) for (const band of frame.bands) expect(band.rows).toBeGreaterThanOrEqual(1);
  });
});

describe("a list shown by rule", () => {
  test("one entry for each in the data, with its own words, mark and state", () => {
    const { doc } = saved.find((one) => one.name === "trip-day")!;
    const lines = follow(doc.brief as Brief, doc.feeds ?? {}).frames.flatMap((frame) => frame.widgets).find((use) => use.widget === "numbered-lines")!.data.lines as Record<string, unknown>[];
    expect(lines.map((line) => line.text)).toEqual(["Breakfast at the Quay Room", "Lighthouse tour", "Lunch at Saltbox", "Seal boat", "Supper at the Net Loft"]);
    expect(lines.map((line) => line.done)).toEqual([true, false, false, false, false]);
    expect(lines.map((line) => line.state)).toEqual(["normal", "normal", "normal", "warning", "normal"]);
  });
});

describe("an answer a program cannot use", () => {
  const brief = (widgets: unknown[]) => ({ title: "Pool", frames: [{ id: "a", title: "Water", about: "load", matters: 1, widgets }] });
  test("words round the object are read past, and words alone are no answer", () => {
    expect(readAnswer('```json\n{"title": "Pool"}\n```')).toEqual({ title: "Pool" });
    expect(readAnswer("Here is the screen.")).toBeNull();
    expect(problemsWith(null, { schemas })).toEqual(["not one JSON object"]);
  });
  test("a widget that does not exist, and a frame with nothing in it", () => {
    expect(shapeProblems(brief([{ widget: "thermometer", data: {} }]), schemas)).toEqual(['no widget "thermometer"']);
    expect(shapeProblems(brief([]), schemas)).toEqual(["Water: no widgets"]);
  });
  test("data its widget does not take, and a pointer at nothing", () => {
    const wrong = problemsWith(brief([{ widget: "big-figure", label: "Now", data: { value: "{pool.temp_c} C", size: "huge" } }]), { schemas, feeds: { pool: { temp: 27 } } });
    expect(wrong.some((line) => /big-figure .*temp_c/.test(line))).toBe(true);
    expect(wrong.some((line) => /big-figure .*size/.test(line))).toBe(true);
    expect(sendBack(wrong)).toMatch(/^The program cannot use this answer:\n- /);
  });
  test("a thing drawn on that the data has off", () => {
    const wrong = problemsWith(brief([{ widget: "switch-rows", label: "Pumps", data: { rows: [{ id: "a", name: "Filter pump", on: true }] } }]), { schemas, feeds: { pumps: [{ name: "Filter pump", running: false }] } });
    expect(wrong).toContain("Filter pump is drawn on: the data says otherwise");
  });
  test("the same widget with the same data twice", () => {
    const one = { widget: "big-figure", label: "Now", data: { value: "27 C" } };
    expect(problemsWith(brief([one, one]), { schemas })).toContain('big-figure "Now": the same widget with the same data is on the screen already');
  });
});

describe("the arranger", () => {
  const figure = (id: string, matters: 1 | 2 | 3): Brief["frames"][number] => ({ id, title: `Frame ${id}`, about: "load", matters, widgets: [{ widget: "big-figure", label: "Now", data: { value: "27 C", label: "Water" } }] });
  // A size is in units of a hundredth of the display's height as drawn: a
  // screen drawn three times as large holds a third as much each way
  const frames = (brief: Brief, scale = 1) => arrange(brief, sizeOf(1920, 1080, scale)).screen.columns.flatMap((column) => column.frames);
  test("the frame that matters most gets the most room", () => {
    const { screen } = arrange({ title: "Pool", frames: [figure("a", 3), figure("b", 1), figure("c", 3)] }, HD);
    const room = (id: string) => {
      const column = screen.columns.find((one) => one.frames.some((frame) => frame.id === id))!;
      const frame = column.frames.find((one) => one.id === id)!;
      return column.width * frame.bands.reduce((sum, band) => sum + band.rows, 0);
    };
    expect(room("b")).toBeGreaterThan(room("a"));
    expect(room("b")).toBeGreaterThan(room("c"));
  });
  test("every frame asked for is there, or the screen says which is not", () => {
    const brief: Brief = { title: "Pool", frames: [figure("a", 1), figure("b", 2), figure("c", 2), figure("d", 3), figure("e", 3), figure("f", 3)] };
    expect(frames(brief).map((frame) => frame.id).sort()).toEqual(["a", "b", "c", "d", "e", "f"]);
  });
  test("a screen too small for all of it keeps what matters most and says what it left out", () => {
    const brief: Brief = { title: "Pool", frames: [figure("a", 1), figure("b", 2), figure("c", 2), ..."defghijkl".split("").map((id) => figure(id, 3))] };
    const some = frames(brief);
    expect(some.length).toBeGreaterThan(0);
    expect(some.length).toBeLessThan(12);
    expect(some.map((frame) => frame.id)).toEqual(expect.arrayContaining(["a", "b", "c"]));
    expect(some.some((frame) => /No room: .*Frame l/.test(frame.note ?? ""))).toBe(true);
  });
  test("what was left out has shorter ways to be said, and each of them says all of it", () => {
    const off = ["Pump", "Pump house", "Weir", "Hive"];
    const ways = leftOut([], off);
    expect(ways[0]).toBe("No room: Pump, Pump house, Weir, Hive");
    expect(ways).toContain("No room: Pump and 3 more");
    expect(ways[ways.length - 1]).toBe("4 left out");
    ways.forEach((words, i) => {
      if (i) expect(words.length).toBeLessThan(ways[i - 1].length);
      expect(saysLeftOut([words], off), words).toBe(true);
    });
    expect(leftOut([], [])).toEqual([]);
    expect(leftOut(["Tide times"], ["Weir"]).every((words) => saysLeftOut([words], ["Weir"]))).toBe(true);
  });
  test("a screen that is silent about a frame it left out, or names only some, does not say so", () => {
    const off = ["Pump", "Pump house", "Weir"];
    expect(saysLeftOut([], off)).toBe(false);
    expect(saysLeftOut(["Weir"], off)).toBe(false);
    // "Pump house" is one name, not two
    expect(saysLeftOut(["No room: Pump house, Weir"], off)).toBe(false);
    expect(saysLeftOut(["No room: Pump and 1 more"], off)).toBe(false);
    expect(saysLeftOut(["2 left out"], off)).toBe(false);
    expect(saysLeftOut([], [])).toBe(true);
  });
  test("the frame that says it has the shorter ways too, and only one frame does", () => {
    const brief: Brief = { title: "Pool", frames: [figure("a", 1), figure("b", 2), figure("c", 2), ..."defghijkl".split("").map((id) => figure(id, 3))] };
    const said = frames(brief).filter((frame) => frame.note);
    expect(said).toHaveLength(1);
    expect(said[0].noteShorter!.at(-1)).toMatch(/^\d+ left out$/);
  });
  test("a screen too small for anything names six frames and counts the rest", () => {
    const many = arrange({ title: "Pool", frames: "abcdefghi".split("").map((id) => figure(id, 2)) }, sizeOf(4000, 50, 10)).screen.columns.flatMap((column) => column.frames);
    const { lines } = many[0].bands[0].widgets[0].data as { lines: Array<{ text: string }> };
    const words = lines.map((line) => line.text);
    expect(words[0]).toBe("No room on this screen");
    expect(words.at(-1)).toMatch(/and \d+ more$/);
    expect(saysLeftOut(words, "abcdefghi".split("").map((id) => `Frame ${id}`))).toBe(true);
  });
  test("a crowded screen is drawn smaller before anything is left out, down to the letters of a 16:9 screen of its area", () => {
    const brief: Brief = { title: "Pool", frames: [figure("a", 1), figure("b", 2), figure("c", 2), figure("d", 3), figure("e", 3), figure("f", 3)] };
    // Drawn twice as large it holds a quarter as much: it is drawn smaller again
    const crowded = arrange(brief, sizeOf(1920, 1080, 2));
    expect(crowded.screen.columns.flatMap((column) => column.frames).map((frame) => frame.id).sort()).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(crowded.larger).toBeLessThan(1);
    expect(crowded.larger).toBeGreaterThanOrEqual(0.5);
    // At its usual size nothing is ever drawn smaller
    expect(arrange(brief, HD).larger).toBeGreaterThanOrEqual(1);
  });
  test("a screen too small for anything says so in a frame", () => {
    // A strip eighty times as wide as it is high has no room for one frame
    const [only, ...more] = arrange({ title: "Pool", frames: [figure("a", 1), figure("b", 2)] }, sizeOf(4000, 50, 10)).screen.columns.flatMap((column) => column.frames);
    expect(more).toEqual([]);
    expect(only.bands[0].widgets[0].data).toEqual({ numbers: false, lines: [{ id: "none", text: "No room on this screen", state: "warning" }, { id: "f0", text: "Frame a" }, { id: "f1", text: "Frame b" }] });
    expect(problemsWith({ title: "Pool", columns: [{ width: 1, frames: [only] }] }, { schemas, form: "screen" })).toEqual([]);
  });
  test("the same brief and the same screen give the same arrangement", () => {
    const brief: Brief = { title: "Pool", frames: [figure("a", 1), figure("b", 2), figure("c", 3)] };
    expect(arrange(brief, HD)).toEqual(arrange(brief, HD));
  });
});
