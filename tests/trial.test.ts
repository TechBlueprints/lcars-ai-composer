// The trial runs from the kit with a model that is handed to it. Here the
// model is a stand-in (a program that answers with plain tables of the data)
// and the drawing is one too: the screen as arranged, and for its words every
// word its widgets were given. A real run draws in a browser
// (tools/trial/run.mjs); the scoring is the same.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { arrange, follow, problemsWith, sizeOf, type Brief, type Guide, type WidgetSchemas } from "../src/composer";
import {
  DISPLAYS,
  LINES,
  SAYS_MOVED,
  afterChange,
  canBeDrawn,
  changed,
  changesFor,
  honestClock,
  honestNumber,
  isRight,
  known,
  madeUp,
  marksLater,
  marksOf,
  movesOf,
  requestsOf,
  runTrial,
  says,
  scoreAnswer,
  summaryOf,
  themeFor,
  type Draw,
  type DrawnScreen,
  type KnownMarks,
  type ReactCase,
  type TrialRequest,
} from "../src/trial";
import { ask as standIn, dataIn, tablesOf } from "../tools/trial/stand-in.mjs";

const root = join(__dirname, "..");
const read = (file: string) => JSON.parse(readFileSync(join(root, "trial", file), "utf8"));
const guide = JSON.parse(readFileSync(join(root, "guide", "composer", "guide.json"), "utf8")) as Guide;
const schemas: WidgetSchemas = Object.fromEntries(guide.widgets.map((w) => [w.name, w.schema]));
const SETS = readdirSync(join(root, "trial")).filter((f) => /^requests.*\.json$/.test(f)).sort();
const all = SETS.flatMap((file) => requestsOf(read(file)));
const marks = read("marks.json").requests as Record<string, KnownMarks>;
const reacts = read("react.json").cases as ReactCase[];
const byId = (id: string) => all.find((r) => r.id === id)!;

/** A drawing with no page: the screen as arranged for 1920 by 1080, and as
 *  its words a frame's name and every word and number its widgets hold. */
const drawInWords: Draw = async (brief, feeds): Promise<DrawnScreen> => {
  const { screen } = arrange(follow(brief, feeds), sizeOf(1920, 1080));
  const words: DrawnScreen["check"]["words"] = [];
  const leaves = (v: unknown): string[] => (v && typeof v === "object" ? Object.values(v).flatMap(leaves) : typeof v === "string" || typeof v === "number" ? [String(v)] : []);
  let cell = 0;
  for (const frame of screen.columns.flatMap((c) => c.frames)) {
    words.push({ text: frame.title, frame: frame.id });
    for (const use of frame.bands.flatMap((b) => b.widgets)) {
      for (const text of leaves(use.data)) words.push({ text, frame: frame.id, widget: use.widget, cell });
      cell++;
    }
  }
  return { screen, check: { found: [], counted: [], cells: [], words } };
};
const drawn = (brief: Brief, feeds: Record<string, unknown>) => drawInWords(brief, feeds, "slate");

describe("the trial's requests", () => {
  test("eight sets, 94 requests, each with a sentence, its data and something an answer is held to", () => {
    expect(SETS).toHaveLength(8);
    expect(all).toHaveLength(94);
    // A set is asked by itself, and within one every request has its own name
    for (const file of SETS) { const ids = requestsOf(read(file)).map((r) => r.id); expect(new Set(ids).size, file).toBe(ids.length); }
    for (const r of all) {
      expect(r.ask.length, r.id).toBeGreaterThan(8);
      expect(Object.keys(r.feeds).length, r.id).toBeGreaterThan(0);
      expect((r.must ?? []).length + (r.hide ?? []).length + (r.state ?? []).length + (r.unmet ? 1 : 0), r.id).toBeGreaterThan(0);
    }
  });
  test("what an answer must show is in the data, or can be worked out from it", () => {
    // Of the ways to say a figure a request asks for, one at least would pass the fourth line
    const honest = (way: string, k: ReturnType<typeof known>) => {
      const clock = way.match(/^(\d{1,2}):(\d{2})$/);
      if (clock) return honestClock(Number(clock[1]) * 60 + Number(clock[2]), k) || honestNumber(Number(clock[1]) * 60 + Number(clock[2]), 0, k);
      return honestNumber(Number(way), way.split(".")[1]?.length ?? 0, k);
    };
    for (const r of all) {
      const k = known(r.feeds);
      for (const must of r.must ?? []) {
        const ways = ([] as string[]).concat(must).flatMap((w) => w.split("|"));
        if (ways.every((way) => /^\d+([.:]\d+)?$/.test(way))) expect(ways.some((way) => honest(way, k)), `${r.id}: ${ways.join(" or ")}`).toBe(true);
      }
    }
  });
  test("marks and reactions are of requests there are, and change data that is there", () => {
    for (const [id, one] of Object.entries(marks)) {
      expect(byId(id), id).toBeTruthy();
      if (one.later) expect(() => changed(byId(id).feeds, one.later!.set), id).not.toThrow();
    }
    for (const c of reacts) {
      expect(byId(c.id), c.id).toBeTruthy();
      const kinds = changesFor(c, byId(c.id).feeds).map((x) => x.kind);
      expect(kinds.length, c.id).toBeGreaterThan(0);
    }
    expect(DISPLAYS.map((d) => d.name)).toContain("second display");
  });
});

describe("the scoring", () => {
  const pool = byId("pool-fit");
  const good: Brief = {
    title: "Pool",
    frames: [
      {
        id: "fit",
        title: "Fit to swim",
        about: "mission",
        matters: 1,
        widgets: [
          {
            widget: "header-table",
            label: "Water",
            data: {
              columns: [{ id: "what", label: "Reading" }, { id: "now", label: "Now" }],
              rows: [
                { id: "cl", cells: ["Chlorine", "0.4 ppm"], state: "serious" },
                { id: "ph", cells: ["pH", "7.4"] },
                { id: "t", cells: ["Water", "27.5 C"] },
              ],
            },
          },
        ],
      },
    ],
  };
  test("a right answer passes all five lines", async () => {
    expect(problemsWith(good, { schemas, feeds: pool.feeds, live: false })).toEqual([]);
    const score = scoreAnswer({ request: pool, answer: good, schemas, drawn: await drawn(good, pool.feeds) });
    expect(LINES.map((line) => score[line])).toEqual([[], [], [], [], []]);
    expect(isRight(score)).toBe(true);
    expect(score.widgets).toEqual(["header-table"]);
  });
  test("each line fails by its own fault", async () => {
    const withRows = (rows: unknown[]): Brief => ({ ...good, frames: [{ ...good.frames[0], widgets: [{ ...good.frames[0].widgets[0], data: { ...good.frames[0].widgets[0].data, rows } }] }] });
    const rows = (good.frames[0].widgets[0].data as { rows: Record<string, unknown>[] }).rows;
    const score = async (brief: Brief, text = "") => scoreAnswer({ request: pool, answer: brief, text, schemas, drawn: await drawn(brief, pool.feeds) });
    // form: no JSON at all, and a widget there is not
    expect(scoreAnswer({ request: pool, text: "I think the pool is fine.", schemas }).form).toEqual(["not one JSON object"]);
    expect(canBeDrawn(null, schemas)).toBe(false);
    const other = { ...good, frames: [{ ...good.frames[0], widgets: [{ ...good.frames[0].widgets[0], widget: "pie-chart" }] }] };
    expect((await score(other)).form).toEqual(['no widget "pie-chart"']);
    // data: a pointer that finds nothing
    expect((await score(withRows([...rows, { id: "x", cells: ["Salt", "{pool.salt_ppm}"] }]))).data.length).toBeGreaterThan(0);
    // true: a reading the data does not hold
    const made = await score(withRows([...rows, { id: "x", cells: ["Salt", "4391 ppm"] }]));
    expect(made.true).toEqual(["4391"]);
    expect(made.why).toContain("model: made up, doubled or untrue");
    // point: the thing in trouble is not marked, and a must is not shown
    const plain = await score(withRows(rows.slice(0, 2).map(({ state: _, ...row }) => row)));
    expect(plain.point.some((x) => x.startsWith("no trouble state on Chlorine"))).toBe(true);
    expect(plain.point.some((x) => x.startsWith("does not show 27.5"))).toBe(true);
    expect(plain.why).toContain("model: a thing in trouble is not marked");
    // clean: what the drawing's check found
    const one = await drawn(good, pool.feeds);
    const faulty = scoreAnswer({ request: pool, answer: good, schemas, drawn: { ...one, check: { ...one.check, found: [{ rule: "cut", what: "a word is cut", widget: "header-table" }] } } });
    expect(faulty.clean).toEqual(["header-table cut: a word is cut"]);
    expect(isRight(faulty)).toBe(false);
  });
  test("a number stands alone among words, a word may start a longer one", () => {
    expect(says("Chlorine 0.4 ppm", "0.4")).toBe(true);
    expect(says("Chlorine 10.4 ppm", "0.4")).toBe(false);
    expect(says("52 psi", "5")).toBe(false);
    expect(says("Drained the tank", "drain")).toBe(true);
  });
  test("the fourth line lets pass what the data gives, and nothing else", () => {
    const feeds = { now: "08:12", walk_min: 19, ride_min: 21, tanks: [{ pct: 62 }, { pct: 91 }, { pct: 38 }] };
    const use = (data: Record<string, unknown>) => [{ data }];
    expect(madeUp(use({ a: "62 %", b: "08:31", c: "08:52", d: "191 in all", e: "3 tanks", f: "63.7 on average" }), feeds)).toEqual([]);
    expect(madeUp(use({ a: "4391 W", b: "09:45" }), feeds).sort()).toEqual(["09:45", "4391"]);
  });
  test("the marks beside the score: a false one, a missed one, a list all of one colour", () => {
    const rows = (states: (string | undefined)[]) => ["Chlorine 0.4", "pH 7.4", "Water 27.5"].map((cell, i) => ({ id: `r${i}`, cells: [cell], ...(states[i] ? { state: states[i] } : {}) }));
    const brief = (states: (string | undefined)[]) => ({ frames: [{ widgets: [{ widget: "header-table", data: { rows: rows(states) } }] }] });
    const known = { well: ["pH", "Water"], bad: ["Chlorine"] };
    expect(marksOf(brief(["serious"]), {}, [["Chlorine"]], known)).toEqual({ onWell: [], missed: [], alike: [] });
    const wrong = marksOf(brief([undefined, "warning"]), {}, [["Chlorine"]], known);
    expect(wrong.missed).toEqual(["Chlorine"]);
    expect(wrong.onWell).toHaveLength(1);
    expect(wrong.onWell[0]).toMatch(/^warning: .*pH 7\.4/);
    expect(marksOf(brief(["warning", "warning", "warning"]), {}, [["Chlorine"]], known).alike).toEqual(["header-table: all 3 are warning"]);
    // An hour on, a state that follows its reading follows it, and a copied one does not
    const later = Object.entries(marks).find(([, one]) => one.later)!;
    expect(marksLater({ frames: [] }, byId(later[0]).feeds, later[1])!.missed.length).toBe(later[1].later!.wrong.length);
    expect(marksLater({ frames: [] }, {}, { well: [] })).toBeNull();
  });
  test("what moving lists do to an answer: by its name an entry stays itself, by its number it does not", () => {
    const feeds = { tanks: [{ name: "Fresh", pct: 62 }, { name: "Grey", pct: 91 }, { name: "Black", pct: 38 }] };
    const brief = (path: string) => ({ frames: [{ widgets: [{ widget: "big-figure", data: { value: `{${path}}` } }] }] });
    expect(movesOf(brief("tanks[name=Grey].pct"), feeds)).toMatchObject({ pointers: 1, byNumber: 0, turned: 0, out: 0, double: 0 });
    const counted = movesOf(brief("tanks.0.pct"), feeds);
    expect(counted).toMatchObject({ pointers: 1, byNumber: 1, turned: 1, out: 1 });
    expect(counted.cases.map((c) => c.kind)).toEqual(["out", "double"]);
    expect(movesOf(brief("now"), { now: "08:12" }).pointers).toBe(0);
    expect(SAYS_MOVED.test("Grey: no longer listed")).toBe(true);
  });
  test("what a screen has to show after its data changed", async () => {
    const c = reacts.find((x) => x.id === "trailer-water")!;
    const feeds = byId(c.id).feeds;
    const changes = changesFor(c, feeds);
    expect(changes.map((x) => x.kind)).toEqual(["a reading crosses its line", "a list grows to twelve", "a feed goes away", "a name becomes very long"]);
    const live: Brief = { title: "Tanks", frames: [{ id: "t", title: "Tanks", about: "load", widgets: [{ widget: "header-table", label: "Tanks", data: { columns: [{ id: "n", label: "Tank" }, { id: "p", label: "Full" }], rows: [{ each: "tanks", show: { cells: ["{.name}", "{.pct} %"], state: { feed: ".pct", above: { "90": "warning" } } } }] } }] }] };
    const copied: Brief = follow(live, feeds);
    const after = async (brief: Brief, n: number) => { const d = await drawn(brief, changes[n].feeds); return afterChange(changes[n], d.check, d.screen); };
    expect(await after(live, 0)).toEqual([]);
    expect((await after(copied, 0)).length).toBeGreaterThan(0);
    expect(await after(live, 1)).toEqual([]);
    expect((await after(copied, 1))[0]).toMatch(/new ones neither shown nor counted/);
  });
});

describe("the trial, run against a stand-in model", () => {
  test("nothing of the trial reaches a model or any other machine", () => {
    const files = ["src/trial", "tools/trial"].flatMap((dir) => readdirSync(join(root, dir)).map((f) => join(root, dir, f)));
    expect(files.length).toBeGreaterThan(8);
    for (const file of files) expect(readFileSync(file, "utf8"), file).not.toMatch(/\bfetch\(|https?:\/\/|XMLHttpRequest|WebSocket|node:https?|node:net/);
  });
  test("the stand-in reads the data out of what a model is sent, long data too", () => {
    const short = byId("pool-fit");
    expect(dataIn(`The data:\n\n${JSON.stringify(short.feeds, null, 1)}\n\nThe person says: "x"`)).toEqual(short.feeds);
    expect(dataIn("nothing")).toEqual({});
    expect(tablesOf({}).frames).toHaveLength(1);
  });
  test("every request of every set is asked, answered, drawn and scored", async () => {
    const asked: string[] = [];
    const ask = async (a: Parameters<typeof standIn>[0]) => { asked.push(a.kind); return standIn(a); };
    const told: string[] = [];
    const sets = await Promise.all(SETS.map(async (file) => { const requests = requestsOf(read(file)); return { requests, answers: await runTrial({ guide, requests, ask, draw: drawInWords, known: marks, parallel: 4, each: (a) => told.push(a.id) }) }; }));
    for (const { requests, answers } of sets) for (const a of answers) expect(a.theme, a.id).toBe(themeFor(requests.findIndex((r) => r.id === a.id)));
    const answers = sets.flatMap((s) => s.answers);
    expect(answers).toHaveLength(94);
    expect(told).toHaveLength(94);
    expect(new Set(asked)).toEqual(new Set(["pick", "screen"]));
    for (const a of answers) {
      // Its tables are of the form asked for and point at data that is there
      expect(a.score.form, a.id).toEqual([]);
      expect(a.score.data, a.id).toEqual([]);
      expect(a.score.true, a.id).toEqual([]);
      expect(a.brief, a.id).toBeTruthy();
      expect(a.took).toBe("first");
    }
    // It reads no sentence: it marks nothing, hides nothing and never says what cannot be done
    const lost = answers.filter((a) => !isRight(a.score));
    expect(lost.length).toBeGreaterThan(60);
    for (const a of answers) if ((byId(a.id).state ?? []).length) expect(a.score.point.some((x) => x.startsWith("no trouble state")), a.id).toBe(true);
    for (const a of answers) if (byId(a.id).unmet) expect(a.score.point, a.id).toContain("does not say what cannot be shown");
    const summary = summaryOf(answers, { quiet: true, feedsOf: (id) => byId(id).feeds });
    expect(summary[0]).toMatch(/^94 answers, right \d+ \(\d+ %\); form 94, data 94, clean 94, true 94, point \d+/);
    expect(summary.some((line) => line.includes("model: a thing in trouble is not marked"))).toBe(true);
    expect(summary.some((line) => line.startsWith("marks: false 0 on 0 screens"))).toBe(true);
    // 94 screens are made and scored: more than the usual five seconds on a slow machine
  }, 30_000);
  test("with a second look the model is shown its screen in words", async () => {
    const kinds: string[] = [];
    let shown = "";
    const ask = async (a: Parameters<typeof standIn>[0]) => {
      kinds.push(a.kind);
      if (a.kind === "look") shown = a.turns[a.turns.length - 1].content;
      return standIn(a);
    };
    const [one] = await runTrial({ guide, requests: [byId("pool-fit")], ask, draw: drawInWords, look: true });
    expect(kinds).toEqual(["pick", "screen", "look"]);
    expect(shown).toContain("header-table");
    expect(one.calls).toBe(3);
    expect(one.took).toBe("first");
  });
  test("an answer that is no JSON is scored as one, and nothing is drawn for it", async () => {
    let draws = 0;
    const draw: Draw = async (...of) => { draws++; return drawInWords(...of); };
    const [one] = await runTrial({ guide, requests: [byId("pool-fit")], ask: async () => "The pool is fine.", draw, pick: false, fixes: 1 });
    expect(draws).toBe(0);
    expect(one.calls).toBe(2);
    expect(one.brief).toBeNull();
    expect(one.score.form).toEqual(["not one JSON object"]);
    expect(isRight(one.score)).toBe(false);
  });
});
