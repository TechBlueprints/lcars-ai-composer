import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PIECES, STATES, STATE_WORDS, SUBJECTS, colourFor, coloursOf, givenFor, mayBe, rulesProblems, stateFor, type Piece, type State, type ThemeRules } from "../src/colourRules";
// @ts-expect-error a plain script with no types of its own
import { readThemes, renderPage } from "../tools/colours/rules-page.mjs";

const themes: { rules: ThemeRules; table: { colours: { name: string; value: string }[] }; page: string }[] = readThemes();
const slate = themes.find((theme) => theme.rules.theme === "slate")!.rules;
const ziggy = themes.find((theme) => theme.rules.theme === "ziggy")!.rules;
const copyOf = (rules: ThemeRules): ThemeRules => JSON.parse(JSON.stringify(rules));

describe("every theme's colour rules", () => {
  it("has at least one theme to hold", () => {
    expect(themes.length).toBeGreaterThan(0);
  });

  for (const { rules, table, page } of themes) {
    describe(rules.theme, () => {
      it("gives every piece, in every state it can be in, exactly one colour", () => {
        expect(rulesProblems(rules)).toEqual([]);
        for (const piece of Object.keys(PIECES) as Piece[]) {
          const states: readonly (State | undefined)[] = PIECES[piece].length ? PIECES[piece] : [undefined];
          const abouts = rules.about.used ? Object.keys(rules.about.meanings ?? {}) : [undefined];
          for (const state of states) for (const about of abouts) {
            const colour = colourFor(rules, { piece, state, about });
            expect(colour.fill ?? colour.ink, `${piece} ${state ?? ""}`).toMatch(/^--/);
            for (const value of [colour.fill, colour.ink]) expect(value ?? "--").toMatch(/^--/);
          }
        }
      });

      it("uses no colour without a recorded source", () => {
        const sourced = new Set(table.colours.map((colour) => colour.name));
        const missing = [...new Set(rules.rules.flatMap((rule) => coloursOf(rule, rules)))].filter((variable) => !sourced.has(variable));
        expect(missing).toEqual([]);
      });

      it("has a page that is what the script would write", () => {
        expect(readFileSync(page, "utf8")).toBe(renderPage(rules, table));
      });
    });
  }
});

describe("slate, case by case", () => {
  const cases: [Piece, State | undefined, number, string | undefined, string | undefined][] = [
    // piece, state, shade, fill, words
    ["frame", undefined, 0, "--lc-shade-3", undefined],
    ["frame", undefined, 1, "--lc-shade-6", undefined],
    ["frame", undefined, 2, "--lc-shade-5", undefined],
    ["caption", undefined, 0, undefined, "--lc-ink"],
    ["title", undefined, 0, undefined, "--lc-shade-5"],
    ["panel", undefined, 0, "--lc-surface", undefined],
    ["label", "normal", 0, "--lc-label-1", "--lc-text"],
    ["label", "normal", 1, "--lc-label-2", "--lc-text"],
    ["label", "active", 0, "--lc-reading", "--lc-ink"],
    ["label", "warning", 0, "--lc-light-salmon", "--lc-ink"],
    ["label", "await", 0, "--lc-bg", "--lc-white"],
    ["label", "crisis", 0, "--lc-orange-red", "--lc-ink"],
    ["label", "idle", 1, "--lc-label-2", "--lc-shade-6"],
    ["plate", "normal", 1, "--lc-label-2", "--lc-text"],
    ["plate", "crisis", 0, "--lc-orange-red", "--lc-ink"],
    ["value", "normal", 0, "--lc-shade-6", "--lc-ink"],
    ["value", "normal", 2, "--lc-shade-4", "--lc-ink"],
    ["value", "normal", 3, "--lc-shade-6", "--lc-ink"],
    ["value", "active", 2, "--lc-reading", "--lc-ink"],
    ["value", "warning", 0, "--lc-light-salmon", "--lc-ink"],
    ["value", "await", 0, "--lc-bg", "--lc-white"],
    ["value", "crisis", 1, "--lc-orange-red", "--lc-ink"],
    ["value", "idle", 0, "--lc-idle-block", "--lc-shade-6"],
    ["key", "normal", 0, "--lc-label-1", "--lc-text"],
    ["key", "active", 0, "--lc-reading", "--lc-ink"],
    ["key", "idle", 0, "--lc-label-1", "--lc-shade-6"],
    ["line", "normal", 0, undefined, "--lc-reading"],
    ["line", "warning", 0, undefined, "--lc-light-salmon"],
    ["line", "await", 0, undefined, "--lc-white"],
    ["line", "crisis", 0, undefined, "--lc-orange-red"],
    ["line", "idle", 0, undefined, "--lc-shade-5"],
    ["readout", "normal", 0, undefined, "--lc-white"],
    ["readout", "warning", 0, undefined, "--lc-light-salmon"],
    ["level", "normal", 0, "--lc-reading", undefined],
    ["level", "warning", 0, "--lc-light-salmon", undefined],
    ["level", "await", 0, "--lc-white", undefined],
    ["level", "crisis", 0, "--lc-orange-red", undefined],
    ["level", "idle", 0, "--lc-shade-2", undefined],
    ["square", "normal", 0, "--lc-shade-4", undefined],
    ["square", "crisis", 0, "--lc-orange-red", undefined],
    ["gauge-head", "normal", 0, "--lc-shade-4", "--lc-ink"],
    ["gauge-head", "warning", 0, "--lc-light-salmon", "--lc-ink"],
    ["gauge-head", "await", 0, "--lc-shade-4", "--lc-ink"],
    ["gauge-head", "crisis", 0, "--lc-orange-red", "--lc-ink"],
    ["gauge-readout", "crisis", 0, undefined, "--lc-text"],
    // under a zone scale the figure says the state too (decided 2026-12-25)
    ["scale-readout", "normal", 0, undefined, "--lc-text"],
    ["scale-readout", "active", 0, undefined, "--lc-reading"],
    ["scale-readout", "warning", 0, undefined, "--lc-light-salmon"],
    ["scale-readout", "crisis", 0, undefined, "--lc-orange-red"],
    ["scale-readout", "idle", 0, undefined, "--lc-shade-5"],
    ["mark", "warning", 0, "--lc-light-salmon", undefined],
    ["mark", "crisis", 0, "--lc-orange-red", undefined],
  ];

  it.each(cases)("a %s that is %s, shade %i", (piece, state, shade, fill, ink) => {
    const colour = colourFor(slate, { piece, state, shade });
    expect(colour.fill).toBe(fill);
    expect(colour.ink).toBe(ink);
  });

  it("takes a piece with no state given as at rest", () => {
    expect(colourFor(slate, { piece: "value" })).toEqual(colourFor(slate, { piece: "value", state: "normal" }));
  });

  it("draws what waits on a person hollow: the ground inside a white outline", () => {
    expect(colourFor(slate, { piece: "label", state: "await" })).toMatchObject({ fill: "--lc-bg", ink: "--lc-white", outline: "--lc-white" });
    expect(colourFor(slate, { piece: "readout", state: "await" }).outline).toBe("--lc-white");
  });

  it("gives a lamp and a key in a bar the grey of the frame they are in", () => {
    for (const piece of ["lamp", "bar-key"] as const) {
      expect(colourFor(slate, { piece, frame: 1 }).fill).toBe("--lc-shade-6");
      expect(colourFor(slate, { piece, state: "active", frame: 2 }).fill).toBe("--lc-shade-5");
    }
  });

  it("lights nothing: a row that is running looks as it did", () => {
    expect(colourFor(slate, { piece: "label", state: "normal", lit: true })).toEqual(colourFor(slate, { piece: "label", state: "normal" }));
    expect(slate.finishes).toBeUndefined();
    expect(slate.rules.filter((rule) => rule.lit || rule.blinks || rule.finish)).toEqual([]);
  });

  it("refuses a state the piece cannot be in", () => {
    expect(() => colourFor(slate, { piece: "frame", state: "crisis" })).toThrow(/has no states/);
    expect(() => colourFor(slate, { piece: "mark" })).toThrow(/cannot be "normal"/);
    expect(() => colourFor(slate, { piece: "lamp", state: "crisis" })).toThrow(/cannot be "crisis"/);
  });

  it("says where each colour may not go", () => {
    expect(mayBe(slate, "--lc-orange-red", { piece: "value", state: "crisis" })).toBe(true);
    expect(mayBe(slate, "--lc-orange-red", { piece: "value", state: "normal" })).toBe(false);
    expect(mayBe(slate, "--lc-orange-red", { piece: "frame" })).toBe(false);
    expect(mayBe(slate, "--lc-reading", { piece: "frame" })).toBe(false);
    expect(mayBe(slate, "--lc-light-salmon", { piece: "title" })).toBe(false);
    expect(mayBe(slate, "--lc-light-salmon", { piece: "value", state: "warning" })).toBe(true);
    expect(mayBe(slate, "--lc-light-salmon", { piece: "value", state: "await" })).toBe(false);
    expect(mayBe(slate, "--lc-white", { piece: "value", state: "await" })).toBe(true);
    expect(mayBe(slate, "--lc-white", { piece: "frame" })).toBe(false);
    expect(mayBe(slate, "--lc-idle-block", { piece: "value", state: "idle" })).toBe(true);
    expect(mayBe(slate, "--lc-idle-block", { piece: "label", state: "idle" })).toBe(false);
    expect(mayBe(slate, "--lc-shade-3", { piece: "frame" })).toBe(true);
    expect(mayBe(slate, "--lc-pink", { piece: "value", state: "normal" })).toBe(false);
  });
});

describe("other words for a state", () => {
  it("maps each word to a state the kit has", () => {
    for (const [word, state] of Object.entries(STATE_WORDS)) {
      expect(STATES, word).toContain(state);
      expect(STATES, `${word} is already a state`).not.toContain(word);
      expect(stateFor(word)).toBe(state);
    }
  });

  it("offers in the editor exactly the words the file has", () => {
    // StateWord is written out, so that a wrong word is caught while typing
    const source = readFileSync("src/colourRules.ts", "utf8");
    const union = source.slice(source.indexOf("export type StateWord ="), source.indexOf(";", source.indexOf("export type StateWord =")));
    expect([...union.matchAll(/"([^"]+)"/g)].map((match) => match[1]).sort()).toEqual(Object.keys(STATE_WORDS).sort());
  });

  it("reads the words the owner and the first screen used", () => {
    expect(stateFor("caution")).toBe("warning");
    expect(stateFor("Attention")).toBe("concern");
    expect(stateFor("alert")).toBe("crisis");
    expect(stateFor("danger")).toBe("crisis");
    expect(stateFor(" Extreme attention ")).toBe("crisis");
    expect(stateFor("serious")).toBe("serious");
    expect(() => stateFor("purple")).toThrow(/is not a state/);
  });

  it("colours a piece the same whichever word is used", () => {
    expect(colourFor(ziggy, { piece: "value", state: "alert", about: "link" })).toEqual(colourFor(ziggy, { piece: "value", state: "crisis", about: "link" }));
    expect(colourFor(ziggy, { piece: "line", state: "attention" })).toEqual(colourFor(ziggy, { piece: "line", state: "concern" }));
  });
});

describe("slate and the steps it does not have", () => {
  it("draws a concern as a warning, and serious as a crisis", () => {
    expect(colourFor(slate, { piece: "value", state: "concern" })).toEqual(colourFor(slate, { piece: "value", state: "warning" }));
    expect(colourFor(slate, { piece: "mark", state: "concern" })).toEqual(colourFor(slate, { piece: "mark", state: "warning" }));
    expect(colourFor(slate, { piece: "value", state: "serious" })).toEqual(colourFor(slate, { piece: "value", state: "crisis" }));
    expect(colourFor(slate, { piece: "mark", state: "serious" })).toEqual(colourFor(slate, { piece: "mark", state: "crisis" }));
  });

  it("refuses a rule for a step the theme folds away", () => {
    const rules = copyOf(slate);
    rules.rules.push({ id: "X2", piece: "line", state: ["serious"], ink: "--lc-orange-red", basis: "proposed", says: "A rule for a step slate does not draw." });
    expect(rulesProblems(rules)).toContain('X2: this theme has no "serious"; it is drawn as "crisis"');
  });
});

describe("ziggy, case by case", () => {
  const cases: [Piece, State | undefined, string, string | undefined, string | undefined][] = [
    // piece, state, about, fill, words
    ["frame", undefined, "link", "--zg-green", undefined],
    ["frame", undefined, "mission", "--zg-pink", undefined],
    ["header", undefined, "generate", "--zg-lime", "--zg-void"],
    ["title", undefined, "talk", "--zg-blue", "--zg-white"],
    ["label", "normal", "link", "--zg-green-deep", "--zg-green-words"],
    ["label", "warning", "link", "--zg-green-deep", "--zg-green-words"],
    ["label", "active", "load", "--zg-orange", "--zg-void"],
    ["label", "await", "mission", "--zg-yellow", "--zg-void"],
    ["label", "crisis", "mission", "--zg-red", "--zg-white"],
    ["label", "idle", "generate", "--zg-smoke", "--zg-grey"],
    ["plate", "normal", "link", "--zg-green", "--zg-void"],
    ["plate", "warning", "mission", "--zg-pink", "--zg-void"],
    ["plate", "crisis", "link", "--zg-red", "--zg-white"],
    ["value", "normal", "link", "--zg-blue", "--zg-white"],
    ["value", "active", "generate", "--zg-lime", "--zg-void"],
    ["value", "concern", "link", "--zg-yellow", "--zg-void"],
    ["value", "warning", "link", "--zg-amber", "--zg-void"],
    ["value", "serious", "link", "--zg-orange", "--zg-void"],
    ["value", "crisis", "link", "--zg-red", "--zg-white"],
    ["line", "normal", "talk", undefined, "--zg-ice"],
    ["line", "concern", "talk", undefined, "--zg-yellow"],
    ["line", "warning", "talk", undefined, "--zg-amber"],
    ["line", "serious", "talk", undefined, "--zg-orange"],
    // words about something waiting are white, not a warning's amber (decided 2026-12-25)
    ["line", "await", "talk", undefined, "--zg-white"],
    ["stroke", "await", "talk", "--zg-white", undefined],
    ["line", "warning", "talk", undefined, "--zg-amber"],
    // under a zone scale the figure says the state too (decided 2026-12-25)
    ["scale-readout", "normal", "load", undefined, "--zg-text"],
    ["scale-readout", "concern", "load", undefined, "--zg-yellow"],
    ["scale-readout", "warning", "load", undefined, "--zg-amber"],
    ["scale-readout", "serious", "load", undefined, "--zg-orange"],
    ["scale-readout", "crisis", "load", undefined, "--zg-red-hot"],
    ["gauge-readout", "crisis", "load", undefined, "--zg-text"],
    ["line", "crisis", "talk", undefined, "--zg-red-hot"],
    ["level", "serious", "load", "--zg-orange", undefined],
    ["gauge-head", "normal", "load", "--zg-orange", "--zg-void"],
    ["gauge-head", "serious", "load", "--zg-orange", "--zg-void"],
    ["lamp", "normal", "link", "--zg-green", undefined],
    ["lamp", "idle", "link", "--zg-smoke", undefined],
    ["key", "normal", "generate", "--zg-cyan", "--zg-void"],
    ["bar-key", "normal", "mission", "--zg-cyan", undefined],
    ["readout", "normal", "mission", undefined, "--zg-white"],
    ["readout", "await", "mission", "--zg-yellow", "--zg-void"],
    ["mark", "concern", "load", "--zg-yellow", undefined],
    ["mark", "serious", "load", "--zg-orange", undefined],
    ["mark", "crisis", "load", "--zg-mark-red", undefined],
  ];

  it.each(cases)("a %s that is %s, about %s", (piece, state, about, fill, ink) => {
    const colour = colourFor(ziggy, { piece, state, about });
    expect(colour.fill).toBe(fill);
    expect(colour.ink).toBe(ink);
  });

  it("has the orb's five levels on a reading: blue, yellow, amber, orange, red", () => {
    const fills = (["normal", "concern", "warning", "serious", "crisis"] as State[]).map((state) => colourFor(ziggy, { piece: "value", state, about: "link" }).fill);
    expect(fills).toEqual(["--zg-blue", "--zg-yellow", "--zg-amber", "--zg-orange", "--zg-red"]);
  });

  it("keeps the block of a running load its own colour, lit, until there is a crisis", () => {
    const load = (state: State) => colourFor(ziggy, { piece: "label", state, about: "load", lit: true });
    for (const state of ["normal", "concern", "warning", "serious"] as State[]) expect(load(state)).toMatchObject({ fill: "--zg-orange", lit: true });
    expect(load("crisis")).toMatchObject({ fill: "--zg-red", lit: true, blinks: true });
    expect(load("idle")).toEqual(colourFor(ziggy, { piece: "label", state: "idle", about: "load" }));
  });

  it("lights and blinks only where the rules say", () => {
    expect(colourFor(ziggy, { piece: "label", state: "crisis", about: "link" })).toMatchObject({ lit: true, blinks: true });
    expect(colourFor(ziggy, { piece: "value", state: "warning", about: "link" }).lit).toBeUndefined();
    expect(colourFor(ziggy, { piece: "value", state: "concern", about: "link" })).not.toMatchObject({ lit: true });
    expect(colourFor(ziggy, { piece: "value", state: "concern", about: "link" }).blinks).toBeUndefined();
    expect(colourFor(ziggy, { piece: "value", state: "await", about: "link" })).toMatchObject({ fill: "--zg-yellow", lit: true, blinks: true });
    expect(colourFor(ziggy, { piece: "value", state: "crisis", about: "link" })).toMatchObject({ lit: true, blinks: true, finish: "lit" });
    expect(colourFor(ziggy, { piece: "gauge-head", state: "crisis", about: "load" }).blinks).toBeUndefined();
    expect(colourFor(ziggy, { piece: "level", state: "normal", about: "load" }).runsTo).toBe("--zg-ice");
  });

  it("wants to know what a piece is about, in words the theme has", () => {
    expect(() => colourFor(ziggy, { piece: "frame" })).toThrow(/say what that is/);
    expect(() => colourFor(ziggy, { piece: "frame", about: "weather" })).toThrow(/cannot be about "weather"/);
    expect(colourFor(ziggy, { piece: "value", state: "normal" }).fill).toBe("--zg-blue");
  });

  it("puts yellow on no words but a concern's", () => {
    for (const rule of ziggy.rules) if (rule.ink === "--zg-yellow") expect(rule.state, rule.id).toEqual(["concern"]);
  });
});

describe("amber, case by case", () => {
  const amber = themes.find((theme) => theme.rules.theme === "amber")!.rules;
  const cases: [Piece, State | undefined, number, string | undefined, string | undefined][] = [
    // piece, state, shade, fill, words
    ["frame", undefined, 0, "--am-tan", undefined],
    ["frame", undefined, 1, "--am-tan-deep", undefined],
    ["frame", undefined, 2, "--am-tan-grey", undefined],
    ["title", undefined, 0, undefined, "--am-title"],
    ["caption", undefined, 0, undefined, "--am-ink"],
    ["label", "normal", 0, "--am-peri", "--am-ink"],
    ["label", "normal", 1, "--am-tan-grey", "--am-ink"],
    ["label", "normal", 2, "--am-sky", "--am-ink"],
    ["label", "active", 0, "--am-white", "--am-ink"],
    ["label", "warning", 0, "--am-yellow", "--am-ink"],
    ["label", "crisis", 0, "--am-red", "--am-ink"],
    ["label", "idle", 0, "--am-unlit", "--am-olive"],
    ["value", "normal", 0, "--am-gold-deep", "--am-ink"],
    ["value", "normal", 1, "--am-blue", "--am-ink"],
    ["value", "normal", 2, "--am-cream", "--am-ink"],
    ["key", "normal", 0, "--am-cream", "--am-ink"],
    ["key", "idle", 0, "--am-unlit", "--am-olive"],
    ["plate", "normal", 2, "--am-gold-deep", "--am-ink"],
    ["line", "normal", 0, undefined, "--am-words"],
    ["line", "crisis", 0, undefined, "--am-red-words"],
    ["stroke", "await", 0, "--am-gold-deep", undefined],
    ["heading", undefined, 0, undefined, "--am-title"],
    ["open-key", undefined, 0, undefined, "--am-cream"],
    ["mark", "crisis", 0, "--am-red", undefined],
  ];

  it.each(cases)("a %s that is %s, shade %i", (piece, state, shade, fill, ink) => {
    const colour = colourFor(amber, { piece, state, shade });
    expect(colour.fill).toBe(fill);
    expect(colour.ink).toBe(ink);
  });

  it("has two steps past normal: a concern is drawn as a warning, and serious as a crisis", () => {
    for (const piece of ["label", "value", "line", "mark"] as const) {
      if (piece !== "mark") expect(colourFor(amber, { piece, state: "concern" })).toEqual(colourFor(amber, { piece, state: "warning" }));
      expect(colourFor(amber, { piece, state: "serious" })).toEqual(colourFor(amber, { piece, state: "crisis" }));
    }
  });

  it("is flat: what waits on a person keeps its colour and is drawn down for a moment, and nothing glows", () => {
    expect(colourFor(amber, { piece: "label", state: "await" })).toMatchObject({ fill: "--am-peri", blinks: true, finish: "waiting" });
    expect(amber.finishes).toEqual({ waiting: expect.objectContaining({ blink: "dim" }) });
    expect(amber.finishes!.waiting.image ?? amber.finishes!.waiting.glow).toBeUndefined();
  });

  it("keeps pale yellow on a round piece for a control", () => {
    expect(mayBe(amber, "--am-cream", { piece: "key", state: "normal" })).toBe(true);
    expect(mayBe(amber, "--am-cream", { piece: "frame" })).toBe(false);
    expect(mayBe(amber, "--am-red", { piece: "label", state: "normal" })).toBe(false);
  });
});

describe("ice, case by case", () => {
  const ice = themes.find((theme) => theme.rules.theme === "ice")!.rules;
  const cases: [Piece, State | undefined, number, string | undefined, string | undefined][] = [
    // piece, state, shade, fill, words
    ["frame", undefined, 0, "--ic-sky", undefined],
    ["frame", undefined, 2, "--ic-sky", undefined],
    ["title", undefined, 0, undefined, "--ic-title"],
    ["label", "normal", 0, "--ic-azure", "--ic-ink"],
    ["label", "normal", 1, "--ic-steel", "--ic-ink"],
    ["label", "normal", 2, "--ic-pale", "--ic-ink"],
    ["label", "active", 0, "--ic-white", "--ic-ink"],
    ["label", "warning", 0, "--ic-gold", "--ic-ink"],
    ["label", "serious", 0, "--ic-red", "--ic-cream"],
    ["label", "crisis", 0, "--ic-red", "--ic-cream"],
    ["label", "idle", 0, "--ic-off", "--ic-off-words"],
    ["value", "normal", 1, "--ic-frost", "--ic-ink"],
    ["key", "normal", 0, "--ic-frost", "--ic-ink"],
    ["plate", "normal", 2, "--ic-azure", "--ic-ink"],
    ["line", "normal", 0, undefined, "--ic-text"],
    ["line", "serious", 0, undefined, "--ic-red-words"],
    ["stroke", "normal", 0, "--ic-cyan", undefined],
    ["stroke", "idle", 0, "--lc-shade-2", undefined],
    ["vacant", undefined, 0, "--lc-shade-1", undefined],
  ];

  it.each(cases)("a %s that is %s, shade %i", (piece, state, shade, fill, ink) => {
    const colour = colourFor(ice, { piece, state, shade });
    expect(colour.fill).toBe(fill);
    expect(colour.ink).toBe(ink);
  });

  it("has three steps of trouble: gold, red, and red with a cream edge", () => {
    expect(colourFor(ice, { piece: "value", state: "concern" })).toEqual(colourFor(ice, { piece: "value", state: "warning" }));
    expect(colourFor(ice, { piece: "value", state: "serious" }).outline).toBeUndefined();
    expect(colourFor(ice, { piece: "value", state: "crisis" })).toMatchObject({ fill: "--ic-red", ink: "--ic-cream", outline: "--ic-cream" });
  });

  it("draws what waits on a person hollow, in cream", () => {
    for (const piece of ["label", "value", "key", "plate", "gauge-head"] as const) {
      expect(colourFor(ice, { piece, state: "await" })).toMatchObject({ fill: "--ic-night", ink: "--ic-cream", outline: "--ic-cream" });
    }
  });

  it("never hides a warning behind a piece being in use", () => {
    expect(colourFor(ice, { piece: "value", state: "normal", lit: 1 }).fill).toBe("--ic-white");
    expect(colourFor(ice, { piece: "value", state: "warning", lit: 1 }).fill).toBe("--ic-gold");
    expect(colourFor(ice, { piece: "value", state: "serious", lit: 1 }).fill).toBe("--ic-red");
    // The kit's own three are kept in every theme
    expect(colourFor(slate, { piece: "value", state: "idle", lit: 1 })).toEqual(colourFor(slate, { piece: "value", state: "idle" }));
  });
});

describe("violet, case by case", () => {
  const violet = themes.find((theme) => theme.rules.theme === "violet")!.rules;
  const cases: [Piece, State | undefined, string, number, string | undefined, string | undefined][] = [
    // piece, state, about, shade, fill, words
    ["frame", undefined, "talk", 0, "--vi-shell", undefined],
    ["frame", undefined, "link", 2, "--vi-shell", undefined],
    ["caption", undefined, "link", 0, undefined, "--vi-blue-1"],
    ["label", "normal", "mission", 0, "--vi-violet-1", "--vi-ink"],
    ["label", "normal", "mission", 1, "--vi-violet-2", "--vi-ink"],
    ["label", "active", "link", 0, "--vi-blue-1", "--vi-ink"],
    ["label", "normal", "talk", 1, "--vi-orchid-1", "--vi-ink"],
    ["label", "normal", "generate", 0, "--vi-teal-1", "--vi-ink"],
    ["label", "normal", "load", 1, "--vi-teal-2", "--vi-ink"],
    ["label", "warning", "load", 0, "--vi-caution", "--vi-ink"],
    ["label", "serious", "load", 0, "--vi-emergency", "--vi-ink"],
    ["label", "crisis", "load", 0, "--vi-danger", "--vi-on-danger"],
    ["label", "idle", "load", 0, "--vi-shell", "--vi-violet-1"],
    ["value", "active", "talk", 0, "--vi-pink", "--vi-ink"],
    ["key", "normal", "talk", 0, "--vi-gold-2", "--vi-ink"],
    ["key", "normal", "link", 1, "--vi-gold-3", "--vi-ink"],
    ["line", "normal", "load", 0, undefined, "--vi-teal-pale"],
    ["line", "crisis", "load", 0, undefined, "--vi-danger-words"],
    ["line", "idle", "load", 0, undefined, "--vi-rail"],
    ["level", "normal", "link", 0, "--vi-blue-2", undefined],
    ["level", "active", "link", 0, "--vi-blue-1", undefined],
    ["stroke", "normal", "talk", 0, "--vi-orchid-1", undefined],
    ["stroke", "idle", "talk", 0, "--vi-rail-dim", undefined],
  ];

  it.each(cases)("a %s that is %s, about %s, shade %i", (piece, state, about, shade, fill, ink) => {
    const colour = colourFor(violet, { piece, state, about, shade });
    expect(colour.fill).toBe(fill);
    expect(colour.ink).toBe(ink);
  });

  it("never gives the frame a family or a state", () => {
    for (const about of Object.keys(SUBJECTS)) for (const shade of [0, 1, 2]) expect(colourFor(violet, { piece: "frame", about, shade }).fill).toBe("--vi-shell");
  });

  it("has no family for the screen's own voice or for waiting: both are in the main one", () => {
    const { mission, tell, wait } = violet.about.meanings!;
    expect({ ...tell, means: "" }).toEqual({ ...mission, means: "" });
    expect({ ...wait, means: "" }).toEqual({ ...mission, means: "" });
  });

  it("lights nothing: what is in use keeps its colour", () => {
    expect(violet.rules.some((rule) => rule.lit || rule.blinks)).toBe(false);
    for (const piece of ["label", "value", "key", "plate"] as const) {
      expect(colourFor(violet, { piece, state: "normal", about: "link", lit: 1 })).toEqual(colourFor(violet, { piece, state: "normal", about: "link" }));
      expect(colourFor(violet, { piece, state: "active", about: "link" }).fill).toBe(colourFor(violet, { piece, state: "normal", about: "link" }).fill);
    }
  });

  it("draws what waits on a person hollow, in the caution yellow", () => {
    for (const piece of ["label", "value", "key", "plate", "gauge-head"] as const) {
      expect(colourFor(violet, { piece, state: "await", about: "talk" })).toMatchObject({ fill: "--vi-ground", ink: "--vi-caution", outline: "--vi-caution" });
    }
  });

  it("gives a drawing a form of what it is about, to be read where it stands", () => {
    expect(givenFor(violet, { piece: "stroke", state: "normal" }, "fill")).toBe("@about-deep");
    expect(givenFor(violet, { piece: "line", state: "normal" }, "ink")).toBe("@about-words");
    expect(givenFor(violet, { piece: "line", state: "crisis" }, "ink")).toBe("--vi-danger-words");
    expect(givenFor(slate, { piece: "line", state: "normal" }, "ink")).toBe(colourFor(slate, { piece: "line", state: "normal" }).ink);
  });
});

describe("no theme takes a colour from ziggy", () => {
  const hers = new Set(themes.find((theme) => theme.rules.theme === "ziggy")!.table.colours.map((colour) => colour.value));
  for (const { rules, table } of themes) {
    if (rules.theme === "ziggy") continue;
    it(`${rules.theme} has none of her colours`, () => {
      expect(table.colours.filter((colour) => hers.has(colour.value)).map((colour) => colour.name)).toEqual([]);
    });
  }
});

describe("finding what is wrong with a theme's rules", () => {
  const rule = (rules: ThemeRules, id: string) => rules.rules.find((item) => item.id === id)!;

  it("notices a case with no answer", () => {
    const rules = copyOf(slate);
    rules.rules = rules.rules.filter((item) => item.id !== "G35");
    expect(rulesProblems(rules)).toContain("0 rules answer for a value that is idle; exactly one must");
    expect(() => colourFor(rules, { piece: "value", state: "idle" })).toThrow(/0 rules answer/);
  });

  it("notices a case with two answers", () => {
    const rules = copyOf(slate);
    rules.rules.push({ id: "X1", piece: "value", state: ["crisis"], fill: "--lc-orange-red", basis: "proposed", says: "A second answer for the same case." });
    expect(rulesProblems(rules)).toContain("2 rules answer for a value that is crisis; exactly one must");
  });

  it("notices a colour used where its own entry forbids it", () => {
    const rules = copyOf(slate);
    rule(rules, "G2").fill = "--lc-orange-red";
    const problems = rulesProblems(rules).join("\n");
    expect(problems).toMatch(/G2: --lc-orange-red is never on a frame/);
    expect(problems).toMatch(/G2: --lc-orange-red shows a state, and a frame has none/);
    rule(rules, "G30").fill = "--lc-light-salmon";
    expect(rulesProblems(rules).join("\n")).toMatch(/G30: --lc-light-salmon never shows "normal"/);
  });

  it("notices a colour with no meaning, and a colour with no use", () => {
    const rules = copyOf(slate);
    rule(rules, "G35").fill = "--lc-pink";
    const problems = rulesProblems(rules);
    expect(problems).toContain("G35: --lc-pink has no entry saying what it means");
    expect(problems).toContain("--lc-idle-block is in the theme and no rule uses it");
  });

  it("wants whatever was decided to say by whom", () => {
    const rules = copyOf(ziggy);
    delete rule(rules, "Z22").decided;
    delete rules.about.decided;
    rules.control.basis = "decided";
    expect(rulesProblems(rules)).toEqual(expect.arrayContaining(["Z22", "about", "control"].map((who) => `${who}: what was decided says by whom and when`)));
  });

  it("wants whatever was seen to say where", () => {
    const rules = copyOf(slate);
    delete rule(rules, "G31").seen;
    rules.control.basis = "seen";
    delete rules.control.seen;
    delete rules.fold![0].seen;
    delete rules.limits.find((limit) => limit.id === "L1")!.seen;
    expect(rulesProblems(rules)).toEqual(expect.arrayContaining(["G31", "control", "fold: concern", "L1"].map((who) => `${who}: what was seen says where`)));
  });

  it("wants a choice to be open or settled, and a settled one to say by whom", () => {
    const rules = copyOf(slate);
    rules.settled![0].decided = "";
    rules.open.push({ id: "D2", question: "Asked again?", today: "", options: [], recommended: "" });
    const problems = rulesProblems(rules);
    expect(problems).toContain("D1: a settled choice says what was chosen, by whom and when");
    expect(problems).toContain("D2: a choice is open or settled, not both");
  });

  it("wants a list of colours that the shades can be shared among", () => {
    const rules = copyOf(slate);
    rule(rules, "G30").fill = ["--lc-shade-2", "--lc-shade-3", "--lc-shade-4", "--lc-shade-5", "--lc-shade-6"];
    rule(rules, "G2").fill = ["--lc-shade-2", "--lc-shade-3", "--lc-shade-4", "--lc-shade-5"];
    rule(rules, "G3").fill = ["--lc-shade-2", "--lc-shade-3"];
    const problems = rulesProblems(rules);
    expect(problems).toContain("G30: 12 shades cannot be shared evenly among 5 colours");
    expect(problems).toContain("G2: a frame has 3 shades, and the rule 4 colours");
    expect(problems).toContain("G3: the strip has 7 squares, and the rule 2 colours");
  });

  it("wants a surface to be one the theme has, and a piece that blinks to be lit", () => {
    const rules = copyOf(ziggy);
    rule(rules, "Z7").finish = "velvet";
    rule(rules, "Z22").blinks = true;
    rules.finishes!.brass = { basis: "proposed", says: "A surface nothing has.", image: "linear-gradient(#fff, #000)" };
    const problems = rulesProblems(rules);
    expect(problems).toContain('Z7: this theme has no finish called "velvet"');
    expect(problems).toContain("Z22: a piece blinks when its light goes out, so it is lit");
    expect(problems).toContain('the finish "brass" is in the theme and no rule uses it');
  });

  it("wants the states a lit piece keeps to be states, and not ones every theme keeps", () => {
    const rules = copyOf(ziggy);
    rules.overLight = { states: ["warning", "crisis", "active"], basis: "proposed", says: "A warning shows through." };
    const problems = rulesProblems(rules);
    expect(problems).toContain('overLight: every theme keeps "crisis" already');
    expect(problems).toContain('overLight: "active" is not a state a lit piece can keep');
    expect(problems.filter((problem) => /overLight/.test(problem))).toHaveLength(2);
  });

  it("wants a blink to be one the kit can draw", () => {
    const rules = copyOf(ziggy);
    Object.values(rules.finishes!)[0].blink = "fade" as "dim";
    expect(rulesProblems(rules).some((problem) => /blink/.test(problem))).toBe(true);
  });

  it("wants what a theme draws of its own to say what it is, on what grounds, and for a state of the screen, when", () => {
    const rules = copyOf(slate);
    rules.own = [
      { id: "W1", kind: "shape", in: "own", what: "A control is a pill", basis: "proposed", says: "Every key has round ends." },
      { id: "W2", kind: "mode", in: "alerts", what: "A red screen", basis: "proposed", says: "Every piece is red.", when: "A crisis." },
    ];
    expect(rulesProblems(rules)).toEqual(rulesProblems(slate));
    rules.own.push({ id: "W1", kind: "colour", in: "alerts", what: "A tag", basis: "decided", says: "Six colours." });
    rules.own.push({ id: "W3", kind: "mode", in: "own", what: "A blue screen", basis: "proposed", says: "" });
    rules.own.push({ id: "W4", kind: "sound" as "shape", what: "A chirp", basis: "proposed", says: "It chirps." });
    const problems = rulesProblems(rules).filter((problem) => !rulesProblems(slate).includes(problem));
    expect(problems.length).toBeGreaterThanOrEqual(5);
    for (const about of [/W1: two entries/, /W1.*decided/i, /W1: only a state of the whole screen/, /W3: say what it is/, /W3: a state of the whole screen says what brings it/, /W4: what a theme draws of its own is one of/]) expect(problems.some((problem) => about.test(problem)), String(about)).toBe(true);
  });

  it("wants a theme that colours by what a piece is about to have a colour for each thing", () => {
    const rules = copyOf(ziggy);
    delete rules.about.meanings!.tell;
    rules.about.meanings!.weather = rules.about.meanings!.link;
    const problems = rulesProblems(rules);
    expect(problems).toContain('about: this theme has no colour for a piece about "tell"');
    expect(problems).toContain('about: "weather" is not something a piece can be about');
    expect(Object.keys(ziggy.about.meanings!).sort()).toEqual(Object.keys(SUBJECTS).sort());
  });
});
