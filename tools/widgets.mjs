// npm run widgets:index
//
// Writes guide/widgets/README.md, the list of the widgets for a reader, and
// guide/widgets/schemas.json, every widget's data as JSON Schema in one file
// for a program that lets a model choose. Both are gathered from the pages and
// schemas beside them, and are never edited by hand; a test fails when they
// are not what this script would write.
//
// It also writes guide/inference.json: for every widget and for the framing,
// whether a program can drive it by itself or a model's judgement is needed,
// as the "Does it need a model?" part of each page says.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "guide", "widgets");

/** A widget's file name in the guide: ArmStack is arm-stack. */
export const pageName = (widget) => widget.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** Whether a program can drive a thing by itself: the three levels, as a page
 *  writes them, with what each means. */
export const LEVELS = {
  procedural: { says: "Procedural", means: "A program with the data in hand can fill it, and it comes out right every time. No model is needed." },
  recommended: { says: "Inference recommended", means: "A program can fill it and it works, but it is clearly better when a model chooses, words or looks over what it shows." },
  required: { says: "Inference required", means: "It says nothing sensible without a judgement that no program has: a model's, or a person's in its place." },
};

/** What a page says under "Does it need a model?". */
const needPart = (text) => text.match(/\n## Does it need a model\?\n\n([\s\S]*?)(?=\n## |$)/)?.[1].trim() ?? "";

/** A statement, "**Procedural.** Why it is so.", as its level and its reason.
 *  A level that is none of the three stays as written, for the test to find. */

/** When to use a widget, for the list: what its page says first under "For
 *  the model", or where that is a list of rules for its data, the page's own
 *  sentence that begins "Use". */
function useOf(text) {
  const told = text.match(/\n## For the model\n\n([\s\S]*?)(?=\n\n)/)?.[1] ?? "";
  const use = told.startsWith("- ") ? text.match(/\n\n(Use [\s\S]*?)(?=\n\n)/)?.[1] ?? told : told;
  return use.replace(/\s+/g, " ");
}
function levelOf(statement) {
  const [, says = "", why = ""] = statement.replace(/\s+/g, " ").match(/^\*\*([^*]+)\.\*\* ?(.*)$/) ?? [];
  return { level: Object.keys(LEVELS).find((level) => LEVELS[level].says === says) ?? says, why };
}

/** The pages that speak of the framing: frames and their bars, and the layout
 *  of a whole screen. Each gives a statement a line: "- *Bottom bar* (`foot`).
 *  **Procedural.** Why it is so." */
const FRAMING = ["rules/frames.md", "guide/composer/README.md"];

export const readFraming = () =>
  FRAMING.flatMap((page) =>
    needPart(readFileSync(join(root, page), "utf8"))
      .split(/\n(?=- )/)
      .filter((line) => line.startsWith("- "))
      .map((line) => {
        const [, title = line, parts = "", statement = ""] = line.replace(/\s+/g, " ").match(/^- \*([^*]+)\* \(([^)]*)\)\. (.*)$/) ?? [];
        return { name: title.toLowerCase().replace(/ /g, "-"), parts: [...parts.matchAll(/`([^`]+)`/g)].map((part) => part[1]), page, ...levelOf(statement) };
      }),
  );

/** The widgets that have a page: its name, title, first paragraph, schema, and
 *  whether it needs a model. */
export function readWidgets() {
  return readdirSync(folder)
    .filter((file) => file.endsWith(".md") && file !== "README.md")
    .sort()
    .map((file) => {
      const name = file.slice(0, -3);
      const text = readFileSync(join(folder, file), "utf8");
      const [title, about] = text.split(/\n\s*\n/).map((part) => part.trim());
      return {
        name,
        title: title.replace(/^# /, ""),
        about: about.replace(/\s+/g, " "),
        use: useOf(text),
        ...levelOf(needPart(text)),
        schema: JSON.parse(readFileSync(join(folder, `${name}.schema.json`), "utf8")),
      };
    });
}

/** The first sentence, without what follows a colon in it. */
const first = (text) => text.split(/(?<=\.) /)[0].replace(/^(.{40,}?): .*$/, "$1.").replace(/\|/g, "/");

export function renderIndex(widgets) {
  return [
    "# Widgets",
    "",
    "A widget is a whole part for one kind of thing: a list that is watched, a",
    "gauge, a set of keys. It is drawn from data and knows no subject. Each has",
    "a page, which says what it is, how it was measured, what it does with any",
    "data and when to use it, and a schema for its data.",
    "",
    "Not every design seen on a production's screens is good to use: many were",
    "drawn to be glimpsed, and count or name nothing. A widget is here because",
    "it tells a person something or lets them do something. Where a source",
    "shows a piece that means nothing, the widget's page leaves it out or gives",
    "it a meaning and says the meaning is ours (`CONTRIBUTING.md`, \"A part",
    "earns its place by use\").",
    "",
    "## Does a widget need a model?",
    "",
    "Every page says so in the same place, under \"Does it need a model?\", at",
    "one of three levels:",
    "",
    "| Level | What it means | Widgets |",
    "|---|---|---|",
    ...Object.entries(LEVELS).map(([level, { says, means }]) => `| **${says}** | ${means} | ${widgets.filter((widget) => widget.level === level).length} |`),
    "",
    "Two questions tell them apart, asked in this order.",
    "",
    "1. *Can a program fill every part it needs, from the data and from facts",
    "   written down once, so that it means something?* If not, inference is",
    "   required.",
    "2. *Whatever the data brings, a longer list, a longer name, somebody",
    "   else's words, does it still show what a careful person would have",
    "   picked and said?* If so, it is procedural. If not, inference is",
    "   recommended.",
    "",
    "A name, a scale, a limit or a measured plan is a fact: written down once,",
    "it is part of the program. A drawing, a short wording or a choice of what",
    "matters is a judgement, even when it is made once and kept, and a page",
    "says whether it is made once or each time.",
    "",
    "The layout of a whole screen shows the difference. The composer places",
    "the frames and checks the drawing with no model, so a model is not",
    "required. But the check finds faults and not a poor choice, so having a",
    "model look at what was drawn is recommended. To make a screen from a",
    "sentence somebody said, one is required.",
    "",
    "A widget's level takes it as settled that this is the widget to show.",
    "Choosing it is the brief's work, and the brief, the layout, the frames and",
    "their bars have statements of their own: [frames](../../rules/frames.md#does-it-need-a-model),",
    "[layout and brief](../composer/README.md#does-it-need-a-model).",
    "\"Our judgement\" on a page marks a level that could be argued. For a",
    "program, all of them are in `guide/inference.json`. The guide a model",
    "reads leaves them out: a model that reads it is the inference already.",
    "",
    "## The list",
    "",
    "This list is written by `npm run widgets:index` from the pages.",
    "",
    "| Widget | What it is | When to use it | Level |",
    "|---|---|---|---|",
    ...widgets.map((widget) => `| [${widget.title}](${widget.name}.md) | ${first(widget.about)} | ${first(widget.use)} | ${LEVELS[widget.level]?.says ?? widget.level} |`),
    "",
  ].join("\n");
}

export const renderSchemas = (widgets) =>
  JSON.stringify(
    {
      about: "Every widget's data, as JSON Schema, gathered from the schemas beside this file by npm run widgets:index. Do not edit.",
      widgets: Object.fromEntries(widgets.map((widget) => [widget.name, widget.schema])),
    },
    null,
    1,
  ) + "\n";

export const renderInference = (widgets, framing) =>
  JSON.stringify(
    {
      about: "Whether a program can drive each widget and each piece of the framing by itself, gathered by npm run widgets:index from the pages. Do not edit.",
      levels: Object.fromEntries(Object.entries(LEVELS).map(([level, { means }]) => [level, means])),
      widgets: Object.fromEntries(widgets.map(({ name, level, why }) => [name, { level, why }])),
      framing: Object.fromEntries(framing.map(({ name, parts, page, level, why }) => [name, { level, why, parts, page }])),
    },
    null,
    1,
  ) + "\n";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const widgets = readWidgets();
  writeFileSync(join(folder, "README.md"), renderIndex(widgets));
  writeFileSync(join(folder, "schemas.json"), renderSchemas(widgets));
  const framing = readFraming();
  writeFileSync(join(root, "guide", "inference.json"), renderInference(widgets, framing));
  console.log(`widgets:index: ${widgets.length} widgets, ${framing.length} pieces of framing`);
}
