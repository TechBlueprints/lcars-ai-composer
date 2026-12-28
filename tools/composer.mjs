// npm run composer:guide
//
// Writes guide/composer/guide.json: the pages a model is given (the markdown
// beside it) and what each widget's own page tells a model, with its schema,
// in one file for a program (src/composer/prompt.ts makes the prompts from
// it). It is gathered from the pages and is never edited by hand; a test
// fails when it is not what this script would write.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readWidgets } from "./widgets.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const folder = join(root, "guide", "composer");

/** The guide's pages by name: every markdown file but the one for people. */
export const readPages = () =>
  Object.fromEntries(
    readdirSync(folder)
      .filter((file) => file.endsWith(".md") && file !== "README.md")
      .sort()
      .map((file) => [file.slice(0, -3), readFileSync(join(folder, file), "utf8").trim()]),
  );

/** What a widget's page tells a model: all that stands under "For the model". */
const told = (name) =>
  readFileSync(join(root, "guide", "widgets", `${name}.md`), "utf8")
    .match(/\n## For the model\n([\s\S]*?)(?=\n## |$)/)?.[1]
    .trim() ?? "";

export const renderGuide = (pages, widgets) =>
  JSON.stringify(
    {
      about: "The guide a model is given, gathered by npm run composer:guide from the pages beside this file and from guide/widgets/. Do not edit.",
      pages,
      widgets: widgets.map((widget) => ({ name: widget.name, about: widget.about, told: told(widget.name), schema: widget.schema })),
    },
    null,
    1,
  ) + "\n";

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pages = readPages();
  const widgets = readWidgets();
  writeFileSync(join(folder, "guide.json"), renderGuide(pages, widgets));
  console.log(`composer:guide: ${Object.keys(pages).length} pages, ${widgets.length} widgets`);
}
