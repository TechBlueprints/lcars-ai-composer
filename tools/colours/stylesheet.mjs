// npm run colours:css
//
// Writes themes/<theme>.css from the theme's rules (themes/<theme>.rules.json)
// and its colour table (tools/colours/<theme>.json). The stylesheet sets
// custom properties and nothing else, so a theme can colour a screen and
// cannot move what is on it. The one thing it sizes is the title and the clock:
// where a theme makes them blocks, they are set smaller, to stand inside. The
// file is never edited by hand; a test fails when it is not what this script
// would write.
//
// Where a piece is on a screen, and which property each of its colours is set
// in, is the table in src/pieces.ts. What reads those properties is the
// structure, src/lcars.css.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ABOUT_FORMS,
  FRAME_SHADES,
  FRAME_COLOUR,
  givenFor,
  overLight,
  PIECES,
  SHADES,
  STRIP,
  colourFor,
  drawnAs,
  finishOf,
  lightsUp,
} from "../../src/colourRules.ts";
import { PLACES, ROLES, STATE_ROLES } from "../../src/pieces.ts";
import { readThemes } from "./rules-page.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The property each form of a subject's colour is set in, on whatever says
 *  what it is about. */
const ABOUT_SET = { solid: "--about", deep: "--about-deep", words: "--about-words" };

/** Words set on the ground are as tall as the bar they stand in. In a theme
 *  whose title or clock is a block, they stand inside it, a little smaller. */
const RAIL_BLOCK = {
  title: { "--rail-pad": "1.4vh", "--rail-size": "0.82" },
  clock: { "--rail-pad": "1.4vh", "--rail-size": "0.82", "--rail-weight": "400", "--rail-align": "center", "--rail-date-size": "2.2vh" },
};

const anyOf = (selectors) => (selectors.length === 1 ? selectors[0] : `:is(${selectors.join(", ")})`);
const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

/** The states a rule draws, as a part of a selector. */
function statePart(rules, rule) {
  if (rule.state === "any") return "";
  const takes = PIECES[rule.piece];
  const states = takes.filter((state) => rule.state.includes(drawnAs(rules, state)));
  const canBeLit = PLACES[rule.piece].lights === true && lightsUp(rules, rule.piece);
  if (!canBeLit) return states.length === takes.length ? "" : anyOf(states.map((state) => `.t-${state}`));
  // A lit piece is drawn as one in use, unless its state is one it keeps
  const keeps = overLight(rules);
  if (rule.state.includes("active")) {
    return anyOf([...states.map((state) => `.t-${state}`), `.lit:not(${keeps.map((state) => `.t-${state}`).join(", ")})`]);
  }
  const kept = states.filter((state) => keeps.includes(state)).map((state) => `.t-${state}`);
  const dimmed = states.filter((state) => !keeps.includes(state)).map((state) => `.t-${state}`);
  if (kept.length === 0) return `${anyOf(dimmed)}:not(.lit)`;
  return anyOf([...kept, ...dimmed.map((state) => `${state}:not(.lit)`)]);
}

/** One entry for each colour in a rule's lists: which it is, and the part of a
 *  selector that takes it. */
function shadeParts(rule) {
  const lengths = [rule.fill, rule.ink].filter(Array.isArray).map((several) => several.length);
  const count = lengths.reduce((a, b) => (a * b) / gcd(a, b), 1);
  if (count === 1) return [{ index: 0, part: "" }];
  const by = PLACES[rule.piece].by;
  const classes =
    by === "frame"
      ? FRAME_SHADES.map((shade) => `.frame-${shade}`)
      : by === "strip"
        ? STRIP.map((subject) => `.k-${subject}`)
        : by === "shade"
          ? Array.from({ length: SHADES }, (_, shade) => `.shade-${shade}`)
          : null;
  if (!classes) throw new Error(`${rule.id}: a ${rule.piece} has no shades, so its rule gives one colour`);
  // A block that says no shade is the first: the first colour is for every
  // block that does not say another's shade
  return Array.from({ length: count }, (_, index) => ({
    index,
    part: index === 0 && by === "shade" ? `:not(${classes.filter((_, at) => at % count !== 0).join(", ")})` : anyOf(classes.filter((_, at) => at % count === index)),
  }));
}

const block = (selectors, declarations) => [
  selectors.map((selector, at) => selector + (at === selectors.length - 1 ? " {" : ",")).join("\n"),
  ...Object.entries(declarations).map(([property, value]) => `  ${property}: ${value};`),
  "}",
];

/** The stylesheet of one theme. */
export function renderStylesheet(rules, table) {
  const scope = `[data-lcars-theme="${rules.theme}"]`;
  const at = (selector) => (selector === "" ? scope : `${scope} ${selector}`);
  const worth = Object.fromEntries(table.colours.map((colour) => [colour.name, colour.value]));
  const read = (value) =>
    value === FRAME_COLOUR ? "var(--frame)" : value in ABOUT_FORMS ? `var(${ABOUT_SET[ABOUT_FORMS[value]]})` : `var(${value})`;
  const out = [];

  out.push(
    `/* The ${rules.theme} theme.`,
    "",
    `   Written by \`npm run colours:css\` from themes/${rules.theme}.rules.json and`,
    `   tools/colours/${rules.theme}.json. Change those, not this file. It sets custom`,
    "   properties and nothing else; src/lcars.css reads them. */",
    "",
    "/* ---- The colours ---- */",
    "",
  );
  const palette = {};
  for (const name of Object.keys(rules.colours)) {
    if (!worth[name]) throw new Error(`${rules.theme}: ${name} is not in the colour table`);
    palette[name] = worth[name];
  }
  palette["--ring"] = `var(${rules.control.ring})`;
  out.push(...block([scope], palette), "");

  if (rules.about.used) {
    out.push("/* ---- What a piece is about ---- */", "");
    for (const [subject, meaning] of Object.entries(rules.about.meanings)) {
      const forms = Object.fromEntries(Object.entries(ABOUT_SET).map(([form, property]) => [property, `var(${meaning[form]})`]));
      out.push(...block([at(`.s-${subject}`)], forms));
    }
    out.push("");
  }

  out.push("/* ---- The rules ---- */", "");
  const surfaces = new Map(Object.keys(rules.finishes ?? {}).map((name) => [name, []]));
  for (const rule of rules.rules) {
    const place = PLACES[rule.piece];
    if (place.on.length === 0) continue; // on no element of its own: ROLES, below
    const state = statePart(rules, rule);
    out.push(`/* ${rule.id}. ${rule.says} */`);
    for (const { index, part } of shadeParts(rule)) {
      const selectors = place.on.map((selector) => at(`${selector}${part}${state}`));
      const set = {};
      for (const [colour, value] of [["fill", rule.fill], ["ink", rule.ink], ["outline", rule.outline]]) {
        if (value === undefined) continue;
        if (!place[colour]) throw new Error(`${rule.id}: a ${rule.piece} has nowhere to show its ${colour}`);
        set[place[colour].set] = read(Array.isArray(value) ? value[index % value.length] : value);
      }
      if (rule.runsTo) set["--piece-image"] = `linear-gradient(var(--run), ${set[place.fill.set]}, ${read(rule.runsTo)})`;
      if (rule.lit) set["--piece-lift"] = "1";
      if (rule.blinks) set["--piece-blink"] = rules.finishes?.[finishOf(rule)]?.blink === "dim" ? "lc-dim" : "lc-blink";
      if (rule.fill !== undefined && RAIL_BLOCK[rule.piece]) Object.assign(set, RAIL_BLOCK[rule.piece]);
      out.push(...block(selectors, set));
    }
    const finish = finishOf(rule);
    if (finish) surfaces.get(finish).push(...place.on.map((selector) => at(`${selector}${state}`)));
  }
  out.push("");

  out.push("/* ---- For what is drawn with lines and words (ROLES in src/pieces.ts) ---- */", "");
  // In a theme that colours by what a piece is about, a role may be one of a
  // subject's forms: it is read where it is used, from the subject around it
  const role = ({ piece, part, state }) => {
    const value = givenFor(rules, { piece, state }, part);
    if (!value) throw new Error(`${rules.theme}: a drawing takes the ${part} of a ${piece}, and it has none`);
    return read(value);
  };
  const inState = (state) => Object.fromEntries(STATE_ROLES.map((item) => [item.set, role({ ...item, state })]));
  out.push(...block([scope], { ...Object.fromEntries(ROLES.map((item) => [item.set, role(item)])), ...inState("normal") }));
  const folded = new Map();
  for (const state of PIECES.stroke) folded.set(drawnAs(rules, state), [...(folded.get(drawnAs(rules, state)) ?? []), state]);
  for (const [state, all] of folded) out.push(...block([at(anyOf(all.map((name) => `.t-${name}`)))], inState(state)));
  out.push("");

  if (surfaces.size > 0) {
    out.push("/* ---- Surfaces that are not flat ---- */", "");
    for (const [name, selectors] of surfaces) {
      const { says, image, glow } = rules.finishes[name];
      out.push(`/* ${name}: ${says} */`);
      if (image || glow) out.push(...block(selectors, { ...(image ? { "--piece-image": image } : {}), ...(glow ? { "--piece-glow": glow } : {}) }));
    }
    out.push("");
  }
  return out.join("\n");
}

/** Where a theme's stylesheet is. */
export const stylesheetOf = (rules) => `themes/${rules.theme}.css`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const { rules, table } of readThemes()) {
    const path = stylesheetOf(rules);
    writeFileSync(join(root, path), renderStylesheet(rules, table));
    console.log(`colours:css: wrote ${path}`);
  }
}
