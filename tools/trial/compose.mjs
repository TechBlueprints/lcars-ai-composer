// One sentence and the data there is, to a screen: a model of yours chooses
// the widgets and composes the screen, the program checks it, draws it in a
// Chrome without a window, lets the model look at it once, and keeps it as a
// picture.
//
//   npm run compose -- --model=path/to/model.mjs --say="How is the fish tank doing?" --feeds=data.json --out=dir
//                      [--theme=slate] [--no-pick] [--plan] [--no-look]
//   npm run compose -- --model=path/to/model.mjs --request=aquarium --out=dir
//
// --feeds: a JSON file, one object with the data's parts by name. Data too
// long to send whole is shown cut, and the first step chooses its parts.
// --request: the sentence and the data of one of the trial's requests.
// Writes screen.jpg, first.jpg (the screen before the second look) and
// answer.json (the brief, to draw again with ComposedScreen).
//
// Build first: npm run build && npm run demo:build.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { firstAnswer, secondLook } from "../../dist/index.js";
import { arg, drawing, guide, has, model, requests, SETS } from "./shared.mjs";

const out = arg("out", "composed");
const named = arg("request") ? SETS.flatMap((set) => requests(set)).find((r) => r.id === arg("request")) : null;
if (arg("request") && !named) throw new Error(`no request "${arg("request")}" in the trial`);
const request = named ? { ask: named.ask, feeds: named.feeds } : { ask: arg("say"), feeds: arg("feeds") ? JSON.parse(readFileSync(arg("feeds"), "utf8")) : {} };
if (!request.ask) throw new Error('say what is wanted: --say="How is the fish tank doing?" --feeds=data.json, or --request=aquarium');
const g = guide(), ask = await model(), theme = arg("theme", "slate");
mkdirSync(out, { recursive: true });
const d = await drawing({ pages: 1, shots: out });
try {
  let at = Date.now();
  const took = () => { const s = ((Date.now() - at) / 1000).toFixed(1); at = Date.now(); return s; };
  const first = await firstAnswer({ guide: g, request, ask, pick: !has("no-pick"), plan: has("plan") });
  console.log(`composed in ${took()} s and ${first.calls} calls${first.only ? `; chosen: ${first.only.join(", ")}` : ""}${first.sentBack.length ? `; sent back for: ${first.sentBack.slice(0, 3).join("; ")}` : ""}`);
  if (!first.brief || first.wrong.length) console.log(`the program cannot use it: ${first.wrong.slice(0, 6).join("; ") || "no JSON object"}`);
  if (first.brief) {
    let brief = first.brief;
    const seen = async (b) => { const x = await d.draw(b, request.feeds, theme); d.name(b, b === first.brief ? "first" : "screen"); return { screen: x.screen, words: x.check.words, faults: [...x.check.found.map((f) => `${f.widget ?? "-"} ${f.rule}: ${f.what}`), ...x.errors] }; };
    if (!has("no-look")) {
      const second = await secondLook({ guide: g, request, first, ask, draw: seen });
      console.log(`looked at in ${took()} s: the ${second.took} one is shown${second.why ? ` (${second.why})` : ""}${second.missing.length ? `; missing: ${second.missing.join("; ")}` : ""}${second.unmarked.length ? `; unmarked: ${second.unmarked.join("; ")}` : ""}${second.extra.length ? `; extra: ${second.extra.join("; ")}` : ""}`);
      brief = second.brief;
    }
    const last = await d.draw(brief, request.feeds, theme);
    d.name(brief, "screen");
    writeFileSync(join(out, "answer.json"), JSON.stringify({ ask: request.ask, theme, feeds: request.feeds, brief }, null, 1));
    console.log(`drawn: ${last.check.found.length ? last.check.found.slice(0, 5).map((f) => `${f.widget ?? "-"} ${f.rule}: ${f.what}`).join("; ") : "nothing wrong with the drawing"}`);
    console.log(`${join(out, "screen.jpg")}, ${join(out, "answer.json")}`);
  }
} finally {
  await d.close();
}
