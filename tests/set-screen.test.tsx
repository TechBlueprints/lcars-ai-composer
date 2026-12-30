import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { ComposedScreen, arrange, follow, frameHeights, ownNames, ownWidget, roomNeeded, setOut, setProblems, sizeOf, type Brief, type OwnFrameProps, type OwnRows, type Screen, type SetScreen, type WidgetSchemas } from "../src/composer";

const schemas = (JSON.parse(readFileSync(join(__dirname, "..", "guide", "widgets", "schemas.json"), "utf8")) as { widgets: WidgetSchemas }).widgets;
const HD = sizeOf(1920, 1080);
const room = { rows: { least: 4, want: 6, most: 9 }, width: { least: 40, want: 60 } };

/** A list with a part of its own frame, whose rows follow how long it is. */
let long = 5;
function Rota({ rows, arm, shade, railLead, railEnd, alone, onOpen, onClose }: OwnFrameProps) {
  return <div className="rota" data-is={JSON.stringify({ rows, arm, shade, alone, title: railLead !== undefined, clock: railEnd !== undefined, opens: !!onOpen, closes: !!onClose })}>{railLead}{railEnd}</div>;
}
const undo: Array<() => void> = [];
const own = (name: string, rows?: () => OwnRows, breaks?: number) => undo.push(ownWidget(name, { frame: Rota, room, rows, breaks }));
afterEach(() => { undo.splice(0).forEach((f) => f()); long = 5; });

const use = (widget: string) => ({ widget, data: {} });
const weir = (): SetScreen => ({
  title: "{here.name}",
  clock: "tide",
  columns: [
    { width: 3, frames: [{ id: "view", title: "View", about: "generate", rows: 15, holds: true, widgets: [use("view")] }] },
    { width: 2, row: { least: 3.76, most: 3.76 }, frames: [{ id: "tide", title: "Tide", about: "load", widgets: [use("tide")] }, { id: "rota", title: "Rota", about: "mission", shade: "a", widgets: [use("rota")] }] },
  ],
});
const registered = () => { own("view"); own("tide", () => ({ least: 5, want: 5, most: 9 })); own("rota", () => ({ least: 3, want: long, most: 12 }), 1); };
const rowsOf = (screen: Screen) => Object.fromEntries(screen.columns.flatMap((c) => c.frames.map((f) => [f.id, f.bands.reduce((s, b) => s + b.rows, 0)])));
const drawn = (screen: Screen, more: object = {}) => {
  const html = renderToStaticMarkup(<ComposedScreen screen={screen} theme="slate" size={HD} {...more} />);
  const said = [...html.matchAll(/data-frame="(\w+)"[^>]*><div class="rota" data-is="([^"]*)"/g)].map((m) => [m[1], JSON.parse(m[2].replace(/&quot;/g, '"'))]);
  return { html, is: Object.fromEntries(said) as Record<string, Record<string, unknown>> };
};

describe("a part the kit has not", () => {
  test("has a name of its own, once, and none of the kit's", () => {
    registered();
    expect(ownNames()).toEqual(["rota", "tide", "view"]);
    expect(() => own("watch-list")).toThrow(/kit's own/);
    expect(() => own("arm-stack")).toThrow(/kit's own/);
    expect(() => own("My List")).toThrow(/not a widget's name/);
    expect(() => ownWidget("both", { room })).toThrow(/either/);
    undo.splice(0).forEach((f) => f());
    expect(ownNames()).toEqual([]);
  });
  test("is taken out by what put it in, and not by an older hand", () => {
    const older = ownWidget("rota", { frame: Rota, room });
    const newer = ownWidget("rota", { frame: Rota, room });
    older();
    expect(ownNames()).toEqual(["rota"]);
    newer();
    expect(ownNames()).toEqual([]);
  });
  test("needs the rows it says it needs now, or those of its room", () => {
    registered();
    expect(roomNeeded("rota", {}, 4, 60)).toMatchObject({ least: 3, want: 5, most: 12 });
    expect(roomNeeded("view", {}, 4, 60)).toMatchObject({ least: 4, want: 6, most: 9 });
  });
  test("a thing in a frame stands on its frame's rows beside the kit's", () => {
    undo.push(ownWidget("stamp", { draw: ({ row, rows, data }) => <div className="lc-b stamp" style={{ gridRow: row }}>{`${data.word} on ${rows}`}</div>, room: { ...room, named: true } }));
    const brief: Brief = { title: "Weir", frames: [{ id: "a", title: "Weir", about: "load", matters: 1, widgets: [{ widget: "stamp", data: { word: "Open" } }] }] };
    const { screen } = arrange(brief, HD);
    expect(renderToStaticMarkup(<ComposedScreen screen={screen} theme="slate" size={HD} />)).toMatch(/Open on \d+/);
  });
});

describe("a set screen", () => {
  test("has the columns a person gave it, and rows by what the frames hold now", () => {
    registered();
    const screen = setOut(weir(), HD);
    const [a, b] = screen.columns.map((c) => c.width);
    expect(a / b).toBeCloseTo(1.5, 6);
    expect(a + b).toBeCloseTo(HD.w - 2 * 1.2 - 2.2, 6);
    // Thirteen rows of 3.76 units in the second column: what each wants, and the rest in turn
    expect(rowsOf(screen)).toEqual({ view: 15, tide: 7, rota: 6 });
    long = 8;
    expect(rowsOf(setOut(weir(), HD))).toEqual({ view: 15, tide: 5, rota: 8 });
  });
  test("a column's frames fill its height, and one with a height of its own has that", () => {
    registered();
    const tall = weir();
    tall.columns[1].frames[1].high = 0.38;
    for (const set of [weir(), tall]) for (const c of setOut(set, HD).columns) expect(frameHeights(c.frames, HD.h).reduce((s, h) => s + h, 0) + 2.2 * (c.frames.length - 1)).toBeCloseTo(HD.h - 2.4, 6);
    expect(frameHeights(setOut(tall, HD).columns[1].frames, HD.h)[1]).toBeCloseTo(38, 6);
  });
  test("frames with the same rows and breaks beside each other have their edges on one line", () => {
    registered();
    const edges = (breaks?: number) => {
      const set = weir();
      set.columns[0].frames[0] = { ...set.columns[0].frames[0], rows: 7, breaks };
      set.columns[0].frames.push({ id: "low", title: "Low", about: "load", rows: 6, breaks: 1, widgets: [use("view")] });
      set.columns[1].frames = [{ ...set.columns[1].frames[1], rows: 7, breaks: 2 }, { ...set.columns[1].frames[0], rows: 6, breaks: 1 }];
      return setOut(set, HD).columns.map((c) => frameHeights(c.frames, HD.h)[0]);
    };
    expect(edges(2)[0]).toBeCloseTo(edges(2)[1], 9);
    expect(edges()[0]).not.toBeCloseTo(edges()[1], 1);
  });
  test("a column of so many units has them on every display, but no more than its share", () => {
    registered();
    const set = weir();
    set.columns[1] = { ...set.columns[1], width: undefined, units: 60, atMost: 0.25 };
    expect(setOut(set, HD).columns[1]).toMatchObject({ width: expect.closeTo(0.25 * (HD.w - 2.4), 6), track: "min(60vh, 25%)" });
    expect(setOut(set, sizeOf(3840, 1080)).columns[1].width).toBe(60);
  });
  test("its rows are as many as are wanted, between the lowest and the highest a row may be", () => {
    registered();
    const set = weir();
    set.columns[1].row = { least: 3, most: 6 };
    set.columns[1].frames.shift();
    set.clock = "rota";
    const of = (want: number) => { long = want; return rowsOf(setOut(set, HD)).rota; };
    expect([of(12), of(20), of(2)]).toEqual([12, 20, 11]);
    expect(of(60)).toBe(20);
  });
  test("one frame alone has its whole column, and the others stand as they did", () => {
    registered();
    const before = setOut(weir(), HD), after = setOut(weir(), HD, { alone: "rota" });
    expect(after.columns[0]).toEqual(before.columns[0]);
    expect(after.columns[1].frames.map((f) => [f.id, f.alone])).toEqual([["rota", true]]);
    expect(rowsOf(after).rota).toBe(16);
    const held = weir();
    held.columns[1].frames[0].holds = true;
    expect(setOut(held, HD, { alone: "rota" })).toEqual(setOut(held, HD));
  });
  test("follows its data as a brief does", () => {
    registered();
    expect(follow(weir(), { here: { name: "Upper Weir" } }).title).toBe("Upper Weir");
  });
  test("is drawn with the title on the first frame, the clock on the one it names, and no stack round one alone", () => {
    registered();
    const { html, is } = drawn(setOut(weir(), HD), { onOpen: () => {} });
    expect(is.view).toEqual({ rows: 15, arm: "right", shade: "a", alone: false, title: true, clock: false, opens: true, closes: false });
    expect(is.tide).toMatchObject({ arm: "left", title: false, clock: true });
    expect(is.rota).toMatchObject({ rows: 6, shade: "a", title: false, clock: false });
    expect(html.match(/lc-stack/g)).toHaveLength(1);
    expect(html).toContain("grid-template-columns:minmax(0, 3fr) minmax(0, 2fr)");
    // The clock's frame is not up: the first of the last column has it
    const alone = drawn(setOut(weir(), HD, { alone: "rota" }), { onOpen: () => {}, onClose: () => {} }).is;
    expect(alone.rota).toMatchObject({ alone: true, clock: true, closes: true });
    expect(alone.view).toMatchObject({ closes: false });
  });
  test("is held to the widgets there are before it is drawn", () => {
    registered();
    const all = { ...schemas, view: {}, tide: {}, rota: {} };
    expect(setProblems(weir(), all)).toEqual([]);
    expect(setProblems({ title: "Weir" } as SetScreen, all)).toEqual(["no columns of frames"]);
    const bad = weir();
    bad.clock = "sun";
    bad.columns[0].units = 40;
    bad.columns[1].row = { least: 5, most: 4 };
    bad.columns[1].frames.forEach((f) => Object.assign(f, { id: "same", high: 0.5 }));
    bad.columns[1].frames[0].widgets = [use("sundial")];
    bad.columns[1].frames[0].breaks = -1;
    const said = setProblems(bad, all).join("\n");
    for (const words of ['no widget "sundial"', "an id of its own", '"sun" is not on the screen', "column 1: a share (width) or units", "column 2: a row's least", "column 2: its frames' heights", "column 2: one frame has the height that is left", "breaks are 0 or more"]) expect(said).toContain(words);
  });
});

describe("a frame that holds its place", () => {
  const figure = (id: string, matters: 1 | 2 | 3, holds?: boolean): Brief["frames"][number] => ({ id, title: `Frame ${id}`, about: "load", matters, holds, widgets: [{ widget: "stat-panel", label: "Level", data: { label: "Level", value: "12", state: "normal" } }] });
  const placeOf = (screen: Screen, id: string) => screen.columns.flatMap((c, i) => c.frames.flatMap((f, k) => (f.id === id ? [[i, k]] : [])))[0];
  test("stands where it stood when another comes or goes", () => {
    const first = arrange({ title: "Weir", frames: [figure("a", 1), figure("b", 2, true), figure("c", 2)] }, HD).screen;
    const was = placeOf(first, "b");
    for (const frames of [[figure("a", 1), figure("b", 2, true)], [figure("n", 1), figure("a", 1), figure("b", 2, true), figure("c", 2)], [figure("b", 2, true), figure("c", 1), figure("d", 1), figure("e", 3)]]) {
      const next = arrange({ title: "Weir", frames }, HD, first).screen;
      expect(placeOf(next, "b")).toEqual(was);
      expect(next.columns.flatMap((c) => c.frames)).toHaveLength(frames.length);
    }
  });
  test("a screen with no such frame is arranged as if nothing had been up", () => {
    const first = arrange({ title: "Weir", frames: [figure("a", 1), figure("b", 2)] }, HD).screen;
    const brief: Brief = { title: "Weir", frames: [figure("c", 1), figure("a", 2), figure("b", 3)] };
    expect(arrange(brief, HD, first)).toEqual(arrange(brief, HD));
  });
});
