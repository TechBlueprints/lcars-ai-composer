import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { ARM_LEAST, ARM_MOST, SIDE_ARM } from "../src/chrome";
import { MOST_WIDE, WIDGET_ROOM as ROOM, arrange, benchSize, roomNeeded, sizeOf, widthNeeded, type Brief, type ScreenFrame, type WidgetSchemas } from "../src/composer";
import { ARM, GAP, PAD, rowHeight } from "../src/composer/geometry";
import { ends, find } from "../src/composer/room";

const root = join(__dirname, "..");
const schemas = (JSON.parse(readFileSync(join(root, "guide", "widgets", "schemas.json"), "utf8")) as { widgets: WidgetSchemas }).widgets;

const tree = {
  roots: [
    { id: "a", label: "Battery", value: "13.2 V", feeds: [{ id: "b", label: "Front", feeds: [{ id: "c", label: "Pump" }, { id: "d", label: "Lamps" }] }, { id: "e", label: "Rear" }], above: [{ id: "f", label: "Solar" }] },
    { id: "g", label: "Mains" },
  ],
};

describe("what a path finds", () => {
  test("* is every entry of a list, ** every entry at any depth", () => {
    expect(find(tree, "roots.*.label")).toEqual(["Battery", "Mains"]);
    expect(find(tree, "roots.**.label").sort()).toEqual(["Battery", "Front", "Lamps", "Mains", "Pump", "Rear", "Solar"]);
    expect(find(tree, "roots.*.feeds.*.feeds.*")).toHaveLength(2);
    expect(find(tree, "nothing.*")).toEqual([]);
  });
  test("a tree's ends are the entries with nothing under them, a root alone being one", () => {
    // Pump, Lamps and Rear under the battery; the mains alone
    expect(ends(tree, "roots:feeds|above")).toBe(4);
    // What is over a root counts where it is more than what is under it
    const over = { roots: [{ id: "a", label: "Bus", feeds: [{ id: "b", label: "Pump" }], above: [{ id: "c", label: "Solar" }, { id: "d", label: "Shore" }, { id: "e", label: "Wind" }] }] };
    expect(ends(over, "roots:feeds|above")).toBe(3);
    expect(ends({ roots: [] }, "roots:feeds")).toBe(0);
  });
});

describe("the room a widget needs", () => {
  test("every path in room.json starts at a field of the widget's own data", () => {
    const wrong: string[] = [];
    const paths = (v: unknown): string[] =>
      Array.isArray(v) ? v.flatMap(paths) : v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => (["count", "chars", "num", "most", "if"].includes(k) && typeof x === "string" ? x.split("|") : (k === "field" || k === "ends") && typeof x === "string" ? [x] : paths(x))) : [];
    for (const [widget, spec] of Object.entries(ROOM)) {
      const fields = Object.keys((schemas[widget] as { properties?: object }).properties ?? {});
      for (const path of paths(spec)) if (!fields.includes(path.split(/[.:=]/)[0])) wrong.push(`${widget}: ${path}`);
    }
    expect(wrong).toEqual([]);
  });

  test("least, want and most are in that order, and no width is past one frame's", () => {
    for (const widget of Object.keys(ROOM)) {
      for (const data of [{}, tree, { groups: [{ id: "a", label: "Bedroom", items: [{ id: "b", label: "Lights" }] }], places: [], runs: [], keys: [] }]) {
        const n = roomNeeded(widget, data, 4.6, 400);
        expect(n.least, widget).toBeGreaterThanOrEqual(1);
        expect(n.want, widget).toBeGreaterThanOrEqual(n.least);
        expect(n.most, widget).toBeGreaterThanOrEqual(n.want);
        const w = widthNeeded(widget, data, n.want, 4.6);
        expect(w.want, widget).toBeGreaterThanOrEqual(w.least);
        expect(w.want, widget).toBeLessThanOrEqual(MOST_WIDE);
      }
    }
  });

  test("a tree is as wide as its ends need, and as high as its levels", () => {
    const one = { roots: [{ id: "a", label: "Battery", feeds: [{ id: "b", label: "Pump" }, { id: "c", label: "Lamps" }] }] };
    const wide = { roots: [{ id: "a", label: "Battery", feeds: Array.from({ length: 8 }, (_, i) => ({ id: `k${i}`, label: "Pump" })) }] };
    const deep = { roots: [{ id: "a", label: "Battery", feeds: [{ id: "b", label: "Front", feeds: [{ id: "c", label: "Pump" }, { id: "d", label: "Lamps" }] }] }] };
    expect(widthNeeded("key-tree", wide, 4, 4.6).want).toBeGreaterThan(widthNeeded("key-tree", one, 4, 4.6).want * 2);
    expect(roomNeeded("key-tree", deep, 4.6, 400).least).toBeGreaterThan(roomNeeded("key-tree", one, 4.6, 400).least);
    // More ends than one frame holds: it asks for the frame and leaves the rest out
    const most = { roots: Array.from({ length: 4 }, (_, r) => ({ id: `r${r}`, label: "Distribution", feeds: Array.from({ length: 8 }, (_, i) => ({ id: `r${r}k${i}`, label: "Greenhouse pumps" })) })) };
    expect(widthNeeded("key-tree", most, 4, 4.6).want).toBe(MOST_WIDE);
  });

  test("a tree's levels over a root count like those under it", () => {
    const flat = { roots: [{ id: "a", label: "Bus", above: [{ id: "b", label: "Solar" }] }] };
    const deep = { roots: [{ id: "a", label: "Bus", above: [{ id: "b", label: "Solar", feeds: [{ id: "c", label: "East", feeds: [{ id: "d", label: "Panel" }] }] }] }] };
    const high = (data: unknown) => roomNeeded("key-tree", data, 4.6, 400).least;
    expect(high(deep)).toBeGreaterThan(high(flat));
  });

  test("a term counts a word of the data, and only what is past its `over`", () => {
    // Wings need a row more than a pad, and the width their page says
    const board = (layout: string) => ({ layout, value: "" });
    expect(roomNeeded("key-board", board("arch"), 4.6, 400).least).toBe(roomNeeded("key-board", board("pad"), 4.6, 400).least + 1);
    expect(widthNeeded("key-board", board("arch"), 6, 4.6).least).toBe(84);
    expect(widthNeeded("key-board", board("pad"), 6, 4.6).least).toBe(60);
    // A figure of four characters fits the ring as it is; each one more needs a larger ring
    const ring = (value: string) => ({ values: [1, 2, 3, 4, 5, 6, 7, 8], centre: { value } });
    const high = (data: unknown) => roomNeeded("ring-plot", data, 4.6, 400).least;
    expect(high(ring("12.4"))).toBe(high(ring("12")));
    expect(high(ring("12.45 kW"))).toBeGreaterThan(high(ring("12.4")));
  });

  test("a fan needs more height for more keys, for a third ring and for keys at its foot", () => {
    const fan = (per: number, more: object = {}) => ({ groups: Array.from({ length: 4 }, (_, g) => ({ id: `g${g}`, label: "Bedroom", items: Array.from({ length: per }, (_, i) => ({ id: `g${g}k${i}`, label: "Lights" })) })), ...more });
    const rows = (data: unknown) => roomNeeded("key-fan", data, 4.6, 400).least;
    expect(rows(fan(6))).toBeGreaterThan(rows(fan(2)));
    expect(rows(fan(2, { foot: [{ id: "f", label: "ALL", on: true }] }))).toBeGreaterThan(rows(fan(2)));
    const third = fan(2);
    (third.groups[0].items[0] as { items?: unknown[] }).items = [{ id: "x", label: "Left" }, { id: "y", label: "Right" }];
    expect(rows(third)).toBeGreaterThan(rows(fan(2)));
    // and an empty list at its foot is no keys
    expect(rows(fan(2, { foot: [] }))).toBe(rows(fan(2)));
  });
});

// Every arm on a screen is one width (rules/frames.md, rule 12), and what
// places a screen leaves the room for the arms that what draws it gives it
describe("the arms of a described screen", () => {
  test("are inside every rule for an arm", () => {
    const BAR = 4.4;
    expect(ARM / BAR).toBeGreaterThanOrEqual(ARM_LEAST);
    expect(ARM / BAR).toBeLessThanOrEqual(ARM_MOST);
  });
  test("are as wide as those of a frame that is given no width", () => {
    expect(SIDE_ARM).toBe(`${ARM}vh`);
  });
  test("every column has the room for the arm it is drawn with", () => {
    const figure = (label: string, value: number) => ({ widget: "big-figure", label, data: { label, value: String(value), unit: "%" } });
    const brief: Brief = {
      title: "Tanks",
      frames: [
        { id: "a", title: "Fresh", about: "tell", matters: 1, widgets: [figure("Fresh water", 61), figure("Grey", 20)] },
        { id: "b", title: "Power", about: "tell", matters: 2, keys: [{ id: "k1", label: "Day" }, { id: "k2", label: "Week" }], widgets: [figure("Battery", 88), figure("Solar", 40)] },
        { id: "c", title: "Air", about: "tell", matters: 3, widgets: [figure("Inside", 21)] },
      ],
    };
    for (const [w, h] of [[177.8, 100], [355.6, 200], [100, 177.8]]) {
      const { screen } = arrange(brief, { w, h });
      for (const [k, c] of screen.columns.entries()) expect(c.width, `column ${k} of a display ${w} by ${h}`).toBeGreaterThan(ARM + 10);
    }
  });
});

describe("the bench a widget is measured on", () => {
  test("is the display on which one frame's body has the width and the rows asked", () => {
    const size = benchSize(5, 60, 4.6);
    expect(size.w).toBeCloseTo(2 * PAD + ARM + GAP + 60);
    // Drawn at a scale of 100 / its height, the display is that many units
    // high, and the one frame on it has its five rows at the height asked
    const drawn = sizeOf(size.w * 10, size.h * 10, 100 / size.h);
    expect(drawn.h).toBeCloseTo(size.h);
    expect(drawn.w).toBeCloseTo(size.w);
    const frame = { id: "f", title: "Bench", about: "load", bands: [{ rows: 5, widgets: [] }] } as unknown as ScreenFrame;
    expect(rowHeight([frame], drawn.h)).toBeCloseTo(4.6);
  });
});

describe("a map with many long names", () => {
  const names = (n: number, name: string) => Array.from({ length: n }, (_, i) => ({ id: `n${i}`, name, at: [i, i] }));
  test("wants more width, and few points or short names do not", () => {
    for (const [widget, list, usual, many] of [["range-net", "nodes", 85, 40], ["track-plot", "marks", 90, 16]] as const) {
      const want = (n: number, name: string) => widthNeeded(widget, { [list]: names(n, name) }, 9, 4.6).want;
      expect(want(4, "Harbour oven harbour mast so")).toBe(usual);
      expect(want(many, "Harbour")).toBe(usual);
      expect(want(many, "Harbour oven harbour mast so")).toBeGreaterThan(usual + 60);
      expect(want(many, "Harbour oven harbour mast so")).toBeLessThanOrEqual(MOST_WIDE);
    }
  });
});
