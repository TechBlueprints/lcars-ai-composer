import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FRAME_SHADES, PIECES, SHADES, STATES, STRIP, SUBJECTS, colourFor, givenFor, lightsUp, type Piece, type State, type ThemeRules } from "../src/colourRules";
import { GEOMETRY } from "../src/allocate";
import { PLACES, ROLES, STATE_ROLES } from "../src/pieces";
import { readThemes } from "../tools/colours/rules-page.mjs";
import { renderStylesheet, stylesheetOf } from "../tools/colours/stylesheet.mjs";

const structure = readFileSync("src/lcars.css", "utf8");
const plain = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

// ---- As much of a browser's selector matching as the written file needs ----

interface El {
  tag: string;
  classes: Set<string>;
  parent?: El;
}

/** Split at a character that is outside any brackets. */
function split(text: string, at: string): string[] {
  const parts = [""];
  let depth = 0;
  for (const letter of text) {
    if (letter === "(") depth += 1;
    if (letter === ")") depth -= 1;
    if (letter === at && depth === 0) parts.push("");
    else parts[parts.length - 1] += letter;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

function matchesOne(el: El, compound: string): boolean {
  let rest = compound;
  while (rest) {
    const bracket = rest.match(/^:(is|not)\(/);
    if (bracket) {
      let depth = 0;
      let end = bracket[0].length - 1;
      for (; end < rest.length; end++) {
        if (rest[end] === "(") depth += 1;
        if (rest[end] === ")" && --depth === 0) break;
      }
      const any = split(rest.slice(bracket[0].length, end), ",").some((one) => matchesOne(el, one));
      if (any !== (bracket[1] === "is")) return false;
      rest = rest.slice(end + 1);
      continue;
    }
    const simple = rest.match(/^(\.?)([a-z][\w-]*)/);
    if (!simple) throw new Error(`cannot read "${rest}" in "${compound}"`);
    if (simple[1] ? !el.classes.has(simple[2]) : el.tag !== simple[2]) return false;
    rest = rest.slice(simple[0].length);
  }
  return true;
}

function matches(el: El, selector: string): boolean {
  const steps = split(selector, ">");
  let at: El | undefined = el;
  for (const step of steps.reverse()) {
    if (!at || !matchesOne(at, step)) return false;
    at = at.parent;
  }
  return true;
}

/** An element that a place's selector describes. */
function elementFor(selector: string): El {
  return split(selector, ">").reduce<El | undefined>((parent, compound) => {
    const bare = compound.replace(/:not\([^)]*\)/g, "");
    return {
      tag: bare.match(/^[a-z]+/)?.[0] ?? "div",
      classes: new Set([...bare.matchAll(/\.([\w-]+)/g)].map((match) => match[1])),
      parent,
    };
  }, undefined)!;
}

function sheet(css: string, theme: string) {
  const scope = `[data-lcars-theme="${theme}"]`;
  return [...plain(css).matchAll(/([^{}]+)\{([^}]*)\}/g)].map(([, selectors, body]) => ({
    selectors: split(selectors, ",").map((selector) => {
      if (!selector.startsWith(scope)) throw new Error(`"${selector}" is not inside the theme`);
      return selector.slice(scope.length).trim();
    }),
    set: Object.fromEntries(split(body, ";").map((line) => [line.slice(0, line.indexOf(":")).trim(), line.slice(line.indexOf(":") + 1).trim()])),
  }));
}

/** What the stylesheet sets on an element. A property set twice is a fault:
 *  exactly one rule answers for a piece. */
function setOn(rules: ReturnType<typeof sheet>, el: El | null): Record<string, string> {
  const set: Record<string, string> = {};
  for (const rule of rules) {
    if (!rule.selectors.some((selector) => (selector === "" ? el === null : el !== null && matches(el, selector)))) continue;
    for (const [property, value] of Object.entries(rule.set)) {
      if (property in set) throw new Error(`${property} is set twice on ${el ? [...el.classes].join(".") : "the screen"}`);
      set[property] = value;
    }
  }
  return set;
}

// ---- The themes ----

const themes: { rules: ThemeRules; css: string }[] = readThemes().map(({ rules, table }: { rules: ThemeRules; table: unknown }) => ({
  rules,
  css: renderStylesheet(rules, table),
}));

describe("every theme's stylesheet", () => {
  for (const { rules, css } of themes) {
    describe(rules.theme, () => {
      const written = sheet(css, rules.theme);

      it("is what its rules and its colour table make it", () => {
        expect(readFileSync(stylesheetOf(rules), "utf8")).toBe(css);
      });

      it("sets custom properties and nothing else", () => {
        for (const rule of written) for (const property of Object.keys(rule.set)) expect(property).toMatch(/^--/);
      });

      it("names a colour only in its palette, and white or black only as light on a piece", () => {
        const [palette, ...others] = written;
        expect(Object.keys(palette.set).sort()).toEqual([...Object.keys(rules.colours), "--ring"].sort());
        for (const rule of others) {
          for (const [property, value] of Object.entries(rule.set)) {
            const colours = value.match(/#[0-9a-f]{3,8}\b|rgb\([^)]*\)/gi) ?? [];
            if (property !== "--piece-image") expect(colours, `${property}: ${value}`).toEqual([]);
            for (const colour of colours) expect(colour).toMatch(/^(#fff|rgb\((255 255 255|0 0 0) \/ [\d.]+\))$/);
          }
        }
      });

      it("gives every piece, in every case, the colour its rule gives", () => {
        const about = written.filter((rule) => rule.selectors.every((selector) => /^\.s-[a-z]+$/.test(selector)));
        let cases = 0;
        for (const piece of Object.keys(PIECES) as Piece[]) {
          const place = PLACES[piece];
          const takes: readonly State[] = PIECES[piece];
          const states = takes.length === 0 ? [undefined] : takes;
          const shades = place.by === "frame" ? FRAME_SHADES.length : place.by === "strip" ? STRIP.length : place.by === "shade" ? SHADES : 1;
          for (const on of place.on) {
            for (const state of states) {
              for (const lit of place.lights ? [false, true] : [false]) {
                for (let shade = 0; shade < shades; shade++) {
                  const el = on === "" ? null : elementFor(on);
                  if (el) {
                    if (state) el.classes.add(`t-${state}`);
                    if (lit) el.classes.add("lit");
                    if (place.by === "shade") el.classes.add(`shade-${shade}`);
                    if (place.by === "frame") el.classes.add(`frame-${FRAME_SHADES[shade]}`);
                    if (place.by === "strip") el.classes.add(`k-${STRIP[shade]}`);
                  }
                  const set = setOn(written.filter((rule) => !about.includes(rule)), el);
                  for (const subject of Object.keys(SUBJECTS)) {
                    const where = `${piece} ${state ?? ""} ${lit ? "lit " : ""}shade ${shade}, about ${subject}`;
                    const wanted = colourFor(rules, { piece, state, lit, shade, about: subject, frame: 1 });
                    const mean = about.find((rule) => rule.selectors.includes(`.s-${subject}`))?.set ?? {};
                    const frame = colourFor(rules, { piece: "frame", shade: 1, about: subject }).fill;
                    const read = (value: string | undefined) => {
                      const name = value?.match(/^var\((--[\w-]+)\)$/)?.[1];
                      if (!name) return value;
                      if (name === "--frame") return frame;
                      return name in mean ? mean[name].slice(4, -1) : name;
                    };
                    expect(read(place.fill && set[place.fill.set]), `${where}: fill`).toBe(wanted.fill);
                    expect(read(place.ink && set[place.ink.set]), `${where}: words`).toBe(wanted.ink);
                    expect(read(place.outline && set[place.outline.set]), `${where}: outline`).toBe(wanted.outline);
                    if (piece !== "screen" && piece !== "text") {
                      expect("--piece-lift" in set, `${where}: lit`).toBe(Boolean(wanted.lit));
                      expect("--piece-blink" in set, `${where}: blinks`).toBe(Boolean(wanted.blinks));
                    }
                    const surface = wanted.finish ? rules.finishes![wanted.finish] : undefined;
                    expect(set["--piece-glow"], `${where}: glow`).toBe(surface?.glow);
                    if (surface) expect(set["--piece-image"], `${where}: surface`).toBe(surface.image);
                    else if (wanted.runsTo) expect(set["--piece-image"]).toBe(`linear-gradient(var(--run), var(${wanted.fill}), var(${wanted.runsTo}))`);
                    cases += 1;
                    if (!rules.about.used) break;
                  }
                }
              }
            }
          }
        }
        expect(cases).toBeGreaterThan(300);
      });

      it("gives a drawing the colours its rules give the pieces it stands for", () => {
        const screen = setOn(written, null);
        const read = (value: string | undefined) => value?.match(/^var\((--[\w-]+)\)$/)?.[1];
        // A form of what the piece is about is read where the drawing stands
        const forms: Record<string, string> = { "@about": "--about", "@about-deep": "--about-deep", "@about-words": "--about-words" };
        const given = (what: { piece: Piece; state?: State }, part: "fill" | "ink" | "outline") => {
          const value = givenFor(rules, what, part);
          return value && (forms[value] ?? value);
        };
        for (const { set, piece, state, part } of ROLES) expect(read(screen[set]), set).toBe(given({ piece, state }, part));
        for (const { set, piece, part } of STATE_ROLES) {
          expect(read(screen[set]), `${set} where nothing says a state`).toBe(given({ piece, state: "normal" }, part));
          for (const state of STATES) {
            const el: El = { tag: "i", classes: new Set([`t-${state}`]) };
            expect(read(setOn(written, el)[set]), `${set} in ${state}`).toBe(given({ piece, state }, part));
          }
        }
      });

      it("has a selector for every rule it writes", () => {
        for (const rule of written) for (const selector of rule.selectors) expect(selector === "" || /^[.:]/.test(selector)).toBe(true);
        expect(css).not.toMatch(/\*\/\n\n {2}--/);
      });

      it("lights a kind of piece by its class only where the table says it can be", () => {
        // "lit" is for a piece that has a state of its own besides. The others
        // that light say so in their state.
        for (const piece of Object.keys(PIECES) as Piece[]) {
          if (PLACES[piece].lights) expect((PIECES[piece] as readonly State[]).includes("active")).toBe(true);
          // A theme that colours by what a piece is about and lights anything
          // lights every such piece. One where nothing lights marks what is in
          // use another way, and says how.
          if (PLACES[piece].lights && rules.about.used && rules.rules.some((rule) => rule.lit)) expect(lightsUp(rules, piece)).toBe(true);
        }
      });
    });
  }
});

describe("the structure", () => {
  const css = plain(structure);

  it("names no colour", () => {
    expect(css.match(/#[0-9a-f]{3,8}\b/gi)).toBeNull();
    // A colour half way between two the theme gives is the theme's own (a frame's second band)
    const named = css.replace(/color-mix\(in srgb, var\(--[\w-]+\) \d+%, var\(--[\w-]+\)\)/g, "");
    expect(named.match(/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/gi)).toBeNull();
    expect(css.match(/[\s:,(](white|black|gr[ae]y|red|green|blue|orange|yellow|cyan|pink|purple|currentcolor)\b(?![-(])/gi)).toBeNull();
  });

  it("rounds a picture card's top corners as the inside of a frame's corner", () => {
    const card = css.match(/\n\.lc-card \{([^}]*)\}/)![1];
    expect(card).toMatch(/border-radius: var\(--ri\) var\(--ri\) 0 0;/);
    // which is a quarter round that wide and that high
    expect(css).toMatch(/width: var\(--ri\);\s*height: var\(--ri\);/);
  });

  it("reads no colour of any theme's by name", () => {
    const palettes = themes.flatMap(({ rules }) => Object.keys(rules.colours));
    const read = [...css.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]);
    expect(read.filter((name) => palettes.includes(name))).toEqual([]);
  });

  it("stops what one piece is given at its own edge", () => {
    const reset = css.match(/:where\(([^)]*)\) \{([^}]*)\}/)!;
    const listed = split(reset[1], ",");
    // The two dots, lit and not, are reset as one
    const placed = Object.values(PLACES)
      .flatMap((place) => place.on)
      .filter((on) => on !== "" && on !== ".lc-frame")
      .map((on) => on.replace(".on", "").replace(/^(\.lc-blk|\.lc-seg)\..*$/, "$1"));
    expect([...new Set(placed)].filter((on) => !listed.includes(on))).toEqual([]);
    // and everything a theme or the structure passes to a piece is in it
    const named = new Set([...css.matchAll(/--piece-[a-z]+/g)].map((match) => match[0]));
    for (const { css: theme } of themes) for (const match of theme.matchAll(/(--piece-[a-z]+):/g)) named.add(match[1]);
    expect([...named].filter((property) => !reset[2].includes(`${property}: initial`))).toEqual([]);
  });

  it("has a place for every element the table lists", () => {
    for (const place of Object.values(PLACES)) {
      for (const on of [...place.on, ...(place.seenOn ? split(place.seenOn, ",") : [])]) {
        for (const [, name] of on.replace(/:not\([^)]*\)/g, "").matchAll(/\.([\w-]+)/g)) {
          if (["label", "value", "gauge-head", "series", "plate", "lamp", "on"].includes(name)) continue; // it changes a piece's colour and nothing else
          if (name.startsWith("lw-")) continue; // a widget's own element: its shape is in the widget's stylesheet
          expect(css, `.${name}`).toMatch(new RegExp(`\\.${name}\\b`));
        }
      }
    }
  });

  it("has the geometry the rows are shared out by", () => {
    for (const [name, vh] of Object.entries(GEOMETRY)) expect(css).toMatch(new RegExp(`--${name}: ${String(vh).replace(".", "\\.")}vh;`));
  });

  it("knows every state a piece can say", () => {
    const said = [...css.matchAll(/\.t-([a-z]+)/g)].map((match) => match[1]);
    expect(said.filter((state) => !(STATES as readonly string[]).includes(state))).toEqual([]);
  });
});

describe("a widget's stylesheet", () => {
  const palettes = themes.flatMap(({ rules }) => Object.keys(rules.colours));
  const folder = "src/widgets";
  const files = readdirSync(folder);
  const parts = files.filter((name) => /\.tsx?$/.test(name)).map((name) => readFileSync(`${folder}/${name}`, "utf8"));
  const kit = readdirSync("src").filter((name) => /\.tsx?$/.test(name)).map((name) => readFileSync(`src/${name}`, "utf8"));
  // What somebody sets: the screen's roles, the structure, a part, or a widget
  const set = new Set([...ROLES, ...STATE_ROLES].map((role) => role.set as string).concat("--ground", "--text", "--ring", "--frame"));
  const sheets = files.filter((name) => name.endsWith(".css")).map((name) => ({ name, css: plain(readFileSync(`${folder}/${name}`, "utf8")) }));
  // and what a theme sets in the stylesheet it writes by hand
  const own = themes.map(({ rules }) => `themes/${rules.theme}.own.css`).filter((path) => existsSync(path)).map((path) => readFileSync(path, "utf8"));
  for (const text of [structure, ...themes.map((theme) => theme.css), ...own, ...sheets.map((sheet) => sheet.css)]) for (const match of plain(text).matchAll(/(--[\w-]+)\s*:/g)) set.add(match[1]);
  for (const text of [...parts, ...kit]) for (const match of text.matchAll(/["`](--[\w-]+)["`]/g)) set.add(match[1]);
  // A widget that draws with strokes names the blocks whose colours it reads (blockColour.tsx)
  for (const text of parts) for (const call of text.matchAll(/useBlockColours<\w+>\(\{([^}]*)\}/g)) for (const name of call[1].matchAll(/(\w+):/g)) set.add(`--lw-${name[1]}`);

  for (const { name, css } of sheets) {
    it(`${name} names no colour, and reads none that nobody sets`, () => {
      // A mask is a shape: what it is painted with is never seen
      const seen = css.replace(/(-webkit-)?mask(-image)?:[^;}]*/g, "");
      expect(seen.match(/#[0-9a-f]{3,8}\b/gi)).toBeNull();
      expect(seen.match(/\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/gi)).toBeNull();
      expect(seen.match(/[\s:,(](white|black|gr[ae]y|red|green|blue|orange|yellow|cyan|pink|purple)\b(?![-(])/gi)).toBeNull();
      const read = [...css.matchAll(/var\((--[\w-]+)/g)].map((match) => match[1]);
      expect([...new Set(read)].filter((property) => !set.has(property) || palettes.includes(property))).toEqual([]);
      const states = [...css.matchAll(/\.t-([a-z]+)/g)].map((match) => match[1]);
      expect(states.filter((state) => !(STATES as readonly string[]).includes(state))).toEqual([]);
    });
  }
});

describe("what a theme draws of its own, by hand", () => {
  for (const { rules } of themes) {
    const theme = rules.theme;
    const table = JSON.parse(readFileSync(`tools/colours/${theme}.json`, "utf8")) as { colours: { value: string }[] | Record<string, { value: string }> };
    const tableValues = (Array.isArray(table.colours) ? table.colours : Object.values(table.colours)).map((colour) => colour.value);
    const files = (["own", "alerts"] as const).filter((kind) => existsSync(`themes/${theme}.${kind}.css`));
    const entries = rules.own ?? [];

    it(`${theme}: every file is on record in the rules, and every record that names a file is drawn in it`, () => {
      for (const kind of ["own", "alerts"] as const) {
        const ids = entries.filter((entry) => entry.in === kind).map((entry) => entry.id);
        if (theme === "slate" && kind === "alerts") continue; // on record as its limits L7 and L8
        expect(existsSync(`themes/${theme}.${kind}.css`), `${theme}.${kind}.css`).toBe(ids.length > 0);
        if (!ids.length) continue;
        const css = readFileSync(`themes/${theme}.${kind}.css`, "utf8");
        const named = [...new Set([...css.matchAll(/\b(W\d+)\b/g)].map((match) => match[1]))];
        expect(ids.filter((id) => !named.includes(id)), "on record and not drawn").toEqual([]);
        expect(named.filter((id) => !entries.some((entry) => entry.id === id)), "named and not on record").toEqual([]);
      }
    });

    for (const kind of files) {
      if (theme === "slate") continue; // held to its own tests, below
      const css = plain(readFileSync(`themes/${theme}.${kind}.css`, "utf8"));
      const prefix = Object.keys(rules.colours)[0].match(/^--[a-z]+-/)![0];

      it(`${theme}.${kind}.css speaks only for its own theme, in the kit's states and the theme's colours`, () => {
        const selectors = [...css.matchAll(/(?:^|[;{}])\s*([^;{}@]+)\{/g)].flatMap((match) => split(match[1], ","));
        // A rule nested in the screen's own block is inside it already
        const outer = selectors.filter((selector) => !selector.startsWith("&") && !/^(\d+%|from|to)$/.test(selector));
        expect(outer.filter((selector) => !selector.includes(`[data-lcars-theme="${theme}"]`))).toEqual([]);
        const states = [...css.matchAll(/\.t-([a-z]+)/g)].map((match) => match[1]);
        expect(states.filter((state) => !(STATES as readonly string[]).includes(state))).toEqual([]);
        const own = [...css.matchAll(new RegExp(`(?:var\\(|[\\s;{])(${prefix}[\\w-]+)`, "g"))].map((match) => match[1]);
        expect([...new Set(own)].filter((name) => !(name in rules.colours))).toEqual([]);
        // A colour by value is one the theme has, or one a record says it changes to
        const has = [...tableValues, ...entries.flatMap((entry) => Object.values(entry.changes ?? {}).flatMap((text) => text.match(/#[0-9a-f]{6}\b/gi) ?? []))].map((value) => value.toLowerCase());
        const values = [...css.matchAll(/#[0-9a-f]{3,8}\b/gi)].map((match) => match[0].toLowerCase());
        expect(values.filter((value) => !has.includes(value))).toEqual([]);
        expect(css.match(/\b(rgba?|hsla?)\(|[\s:,(](white|black|red|gr[ae]y|yellow|blue)\b(?![-;(])/gi)).toBeNull();
      });
    }

    if (files.includes("alerts") && theme !== "slate") {
      it(`${theme}'s alert says so to the check, and changes only the nearest screen`, () => {
        const css = plain(readFileSync(`themes/${theme}.alerts.css`, "utf8"));
        const scopes = [...css.matchAll(/(?:^|\})\s*((?:[^{}&@]*\[data-lcars-theme="[a-z]+"\][^{]*))\{/g)].flatMap((match) => split(match[1], ","));
        expect(scopes.length).toBeGreaterThan(0);
        for (const scope of scopes) expect(scope).toMatch(new RegExp(`\\[data-lcars-theme="${theme}"\\](\\.night)?:has\\((\\.[\\w.-]+)\\):not\\(:has\\(\\[data-lcars-theme\\] \\2\\)\\)$`));
        expect(css).toContain("--lcars-whole-screen:");
      });
    }
  }

  it("marks a piece coloured past the rules, and the check of a drawn screen leaves it alone", () => {
    expect(structure).toMatch(/@property --lcars-own\s*\{[^}]*inherits:\s*false/);
    expect(readFileSync("src/audit.ts", "utf8")).toContain("--lcars-own");
    // A piece's colour set in a theme's own file is either marked, or a name the rules gave a new value
    for (const { rules } of themes) {
      if (!existsSync(`themes/${rules.theme}.own.css`)) continue;
      const css = plain(readFileSync(`themes/${rules.theme}.own.css`, "utf8"));
      // One that gives no piece a colour has nothing to mark
      if (!/--piece-(fill|ink|edge|cap)\s*:/.test(css)) continue;
      expect(css).toContain("--lcars-own:");
    }
  });
});

describe("slate's alerts that change the whole screen", () => {
  const css = plain(readFileSync("themes/slate.alerts.css", "utf8"));
  const { rules } = themes.find((theme) => theme.rules.theme === "slate")!;
  const table = JSON.parse(readFileSync("tools/colours/slate.json", "utf8")) as { colours: Record<string, { value: string }> };

  it("name no colour but the theme's own, by value only where every name is given a new meaning", () => {
    const values = Object.values(table.colours).map((colour) => colour.value.toLowerCase());
    const named = [...css.matchAll(/#[0-9a-f]{3,8}\b/gi)].map((match) => match[0].toLowerCase());
    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((value) => !values.includes(value))).toEqual([]);
    expect(css.match(/\b(rgba?|hsla?)\(|[\s:,(](white|black|red|gr[ae]y)\b(?![-;(])/gi)).toBeNull();
  });

  it("give a new meaning only to colours the theme has", () => {
    const has = [...Object.keys(rules.colours), "--lc-red", "--lc-black"];
    const set = [...css.matchAll(/(--lc-[\w-]+)\s*:/g)].map((match) => match[1]);
    expect(set.filter((name) => !has.includes(name))).toEqual([]);
    const read = [...css.matchAll(/var\((--lc-[\w-]+)/g)].map((match) => match[1]);
    expect(read.filter((name) => !has.includes(name))).toEqual([]);
  });

  it("each say so to the check, and each change only the nearest screen", () => {
    const scopes = [...css.matchAll(/^(\[data-lcars-theme="slate"\][^{]*)\{/gm)].map((match) => match[1].trim());
    expect(scopes).toHaveLength(2);
    for (const scope of scopes) expect(scope).toMatch(/^\[data-lcars-theme="slate"\]:has\((\.[\w.-]+)\):not\(:has\(\[data-lcars-theme\] \1\)\)$/);
    expect(css.match(/--lcars-whole-screen:/g)).toHaveLength(2);
    expect(readFileSync("src/audit.ts", "utf8")).toContain("--lcars-whole-screen");
  });

  it("are for parts the kit has", () => {
    for (const [part, name] of [["Notice", "lw-notice-words"], ["ConditionBand", "lw-cond"]]) {
      expect(css).toContain(`.${name}.t-crisis`);
      expect(readFileSync(`src/widgets/${part}.tsx`, "utf8")).toContain(name);
    }
  });
});
