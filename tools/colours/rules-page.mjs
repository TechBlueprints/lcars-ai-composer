// npm run colours:rules
//
// Writes rules/colour-<theme>.md from themes/<theme>.rules.json, so a
// theme's colour rules can be read as a page. The page is never edited by
// hand; a test fails when it is not what this script would write.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const hasAlerts = (theme) => existsSync(join(root, "themes", `${theme}.alerts.css`));
const stateWords = JSON.parse(readFileSync(join(root, "src", "state-words.json"), "utf8"));

/** Every theme that has a rules file: its rules, and its colour table if it has one. */
export function readThemes() {
  const dir = join(root, "themes");
  return readdirSync(dir)
    .filter((name) => name.endsWith(".rules.json"))
    .sort()
    .map((name) => {
      const rules = JSON.parse(readFileSync(join(dir, name), "utf8"));
      const tablePath = join(root, "tools", "colours", `${rules.theme}.json`);
      const table = existsSync(tablePath) ? JSON.parse(readFileSync(tablePath, "utf8")) : { colours: [] };
      return { rules, table, page: `rules/colour-${rules.theme}.md` };
    });
}

const short = (variable) => variable.replace(/^--[a-z]+-/, "");
const basis = (item, brief = false) =>
  item.basis === "seen"
    ? `Seen. ${item.seen}`
    : item.basis === "decided"
      ? brief ? "Decided by the owner." : `Decided. ${item.decided}`
      : item.basis === "kept" ? "Kept from the theme as it was first drawn." : "Proposed here.";
const TOKENS = {
  "@about": "what it is about",
  "@about-deep": "what it is about, drawn down",
  "@about-words": "what it is about, as words",
  "@frame": "its frame's own",
};
const each = (value) => (value === undefined ? "" : (Array.isArray(value) ? value : [value]).map((v) => TOKENS[v] ?? `\`${short(v)}\``).join(", "));

/** The page for one theme, as markdown. */
export function renderPage(rules, table) {
  const value = Object.fromEntries(table.colours.map((colour) => [colour.name, colour.value]));
  const source = Object.fromEntries(table.colours.map((colour) => [colour.name, colour.source]));
  const out = [];
  out.push(`# Colour rules: ${rules.theme}`, "");
  out.push(`> ${rules.status}`, "");
  out.push(`Written from \`themes/${rules.theme}.rules.json\` by \`npm run colours:rules\`. Change that file, not this page.`, "");
  out.push(
    "To colour a piece, say what kind of piece it is and what state it is in. The rules below give its colour. Nobody picks a colour by eye.",
    "",
  );

  out.push("## What a piece is about", "", `${rules.about.says} ${basis(rules.about)}`, "");
  if (rules.about.used) {
    out.push("| A piece is about | Colour | Drawn down | As words | When |", "|---|---|---|---|---|");
    for (const [about, meaning] of Object.entries(rules.about.meanings)) {
      const cell = (variable) => `\`${short(variable)}\` \`${value[variable] ?? "?"}\``;
      out.push(`| \`${about}\` | ${cell(meaning.solid)} | ${cell(meaning.deep)} | ${cell(meaning.words)} | ${meaning.means} |`);
    }
    out.push("", "To colour such a piece, say what it is about. The table gives the colour.", "");
  }
  if (rules.overLight) {
    out.push("## A lit piece and its state", "", `A piece that is lit is drawn as one in use, unless it waits on a person, is in a crisis or is off. In this theme it also keeps ${rules.overLight.states.map((state) => `\`${state}\``).join(", ")}. ${rules.overLight.says} ${basis(rules.overLight)}`, "");
  }
  if ((rules.fold ?? []).length > 0) {
    out.push("## Steps this theme does not have", "");
    for (const item of rules.fold) out.push(`- A piece that is \`${item.state}\` is drawn as \`${item.as}\`. ${item.says} ${basis(item)}`);
    out.push("");
  }

  out.push("## What each colour means", "");
  out.push("| Colour | Value | Source | Means | Only on | Only when |", "|---|---|---|---|---|---|");
  for (const [variable, use] of Object.entries(rules.colours)) {
    out.push(
      `| \`${short(variable)}\` | \`${value[variable] ?? "?"}\` | ${source[variable] ?? "none recorded"} | ${use.means} | ${use.pieces ? use.pieces.join(", ") : "any piece"} | ${use.states ? use.states.join(", ") : "any state"} |`,
    );
  }
  out.push("", "A colour is never used outside the last two columns.", "");

  out.push("## Other words for a state", "");
  out.push("The rules use the kit's own words for a state. A screen written in another word is read as the state beside it, in every theme.", "");
  out.push("| Word | Read as |", "|---|---|");
  for (const [word, state] of Object.entries(stateWords)) out.push(`| ${word} | \`${state}\` |`);
  out.push("");

  out.push("## Which colour a piece is", "");
  out.push("| Rule | Piece | State | Fill | Words | Surface | Where it comes from |", "|---|---|---|---|---|---|---|");
  for (const rule of rules.rules) {
    const fill = [each(rule.fill) + (rule.runsTo ? ` running to ${each(rule.runsTo)}` : ""), rule.outline ? `outline ${each(rule.outline)}` : ""].filter(Boolean).join("; ");
    const surface = [rule.finish ?? (rule.lit ? "lit" : ""), rule.blinks ? "blinks" : ""].filter(Boolean).join(", ");
    const state = rule.state === "any" ? "" : rule.state.join(", ");
    out.push(`| ${rule.id} | ${rule.piece} | ${state} | ${fill} | ${each(rule.ink)} | ${surface} | ${basis(rule, true)}${rule.open ? ` See ${rule.open}.` : ""} |`);
  }
  out.push("", "Where a rule lists several fills, the piece's shade picks one, and the shade says nothing.", "");

  if (rules.finishes) {
    out.push("## Surfaces", "", "A piece with no surface named is flat.", "");
    for (const [name, finish] of Object.entries(rules.finishes)) out.push(`- **${name}.** ${finish.says} ${basis(finish)}`);
    out.push("");
  }

  const decisions = [...new Set(rules.rules.map((rule) => rule.decided).filter(Boolean))];
  const settled = rules.settled ?? [];
  if (decisions.length > 0 || settled.length > 0) {
    out.push("## Decisions", "");
    for (const decision of decisions) {
      const ids = rules.rules.filter((rule) => rule.decided === decision).map((rule) => rule.id);
      out.push(`- ${decision} Rules ${ids.join(", ")}.`);
    }
    out.push("");
  }
  if (settled.length > 0) {
    out.push("### Choices that were open", "");
    out.push("| Choice | Question | Chosen |", "|---|---|---|");
    for (const item of settled) out.push(`| ${item.id} | ${item.question} | ${item.chose} |`);
    out.push("");
  }

  out.push("## Rules in words", "");
  for (const rule of rules.rules) out.push(`- **${rule.id}.** ${rule.says}${rule.note ? ` ${rule.note}` : ""}`);
  out.push("");

  out.push("## A piece that can be pressed", "");
  out.push(`- **Mark:** ${rules.control.mark}`, `- **Pressed:** ${rules.control.pressed}`, `- **Focus:** ${rules.control.focus} \`${short(rules.control.ring)}\``);
  out.push(`- ${basis(rules.control)}${rules.control.open ? ` See ${rules.control.open}.` : ""}`, "");

  const own = rules.own ?? [];
  if (own.length > 0) {
    out.push("## What this theme draws of its own", "");
    out.push(
      `A rule gives a piece its colour and nothing else. What follows is drawn by a stylesheet written by hand, which a screen loads after the theme: \`themes/${rules.theme}.own.css\`${hasAlerts(rules.theme) ? `, and for an alert that changes the whole screen \`themes/${rules.theme}.alerts.css\`` : ""}. An entry marked "not drawn" is on record only.`,
      "",
    );
    for (const [kind, title] of [["shape", "Shapes"], ["colour", "Colours for what is no piece of the kit's"], ["motion", "Movement"], ["mode", "States of the whole screen"]]) {
      const items = own.filter((item) => item.kind === kind);
      if (items.length === 0) continue;
      out.push(`### ${title}`, "");
      for (const item of items) {
        out.push(`- **${item.id}. ${item.what}.**${item.in ? "" : " Not drawn."}${item.when ? ` When: ${item.when}` : ""} ${item.says} ${basis(item)}`);
        for (const [thing, becomes] of Object.entries(item.changes ?? {})) out.push(`  - ${thing}: ${/^--[\w-]+$/.test(becomes) ? `\`${short(becomes)}\`` : becomes}`);
      }
      out.push("");
    }
  }

  out.push("## Limits", "");
  for (const limit of rules.limits) out.push(`- **${limit.id}.** ${limit.says} ${basis(limit)}`);
  out.push("");

  out.push("## Open choices", "");
  if (rules.open.length === 0) out.push("None.", "");
  for (const item of rules.open) {
    out.push(`### ${item.id}. ${item.question}`, "", `- **Today:** ${item.today}`);
    item.options.forEach((option, index) => out.push(`- **Option ${index + 1}:** ${option}`));
    out.push(`- **Recommended:** ${item.recommended}`, "");
  }
  return out.join("\n");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const { rules, table, page } of readThemes()) {
    mkdirSync(join(root, dirname(page)), { recursive: true });
    writeFileSync(join(root, page), renderPage(rules, table));
    console.log(`colours:rules: wrote ${page}`);
  }
}
