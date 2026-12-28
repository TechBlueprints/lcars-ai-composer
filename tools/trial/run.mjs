// The trial, run: each request of a set goes to a model of yours, its answer
// is drawn in a Chrome without a window and scored (trial/scoring.md).
//
//   npm run trial -- --model=path/to/model.mjs [--set=held-out] [--runs=3] [--look]
//                    [--no-pick] [--plan] [--only=id,id] [--out=dir] [--shots=dir]
//                    [--parallel=3] [--quiet]
//   npm run trial -- --in=dir [--set=held-out] [--shots=dir]
//
// --model: a file that exports `ask`, your way to a model (the kit reaches
//   none; tools/trial/stand-in.mjs shows the form and has no model in it).
// --set: which requests: none for the 26 of the trial, or held-out, fresh,
//   last, alike, target, new, long.
// --runs: how often each is asked (1). --look: the model also looks once at
//   its screen as drawn and may send it again. --no-pick: no small first
//   step that chooses the widgets. --plan: that step also notes what to show.
// --out: every answer is kept there, one file each. --in: the answers a run
//   kept are drawn and scored again, and no model is asked; for after a
//   change to the kit. --shots: a picture of every screen.
//
// Build first: npm run build && npm run demo:build.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { canBeDrawn, isRightAnswer, marksLater, marksOf, runTrial, scoreAnswer, trialSummary, trialTheme } from "../../dist/index.js";
import { arg, drawing, guide, has, kept, marks, model, requests } from "./shared.mjs";

const g = guide(), all = requests(), known = marks(), out = arg("out"), again = arg("in");
const schemas = Object.fromEntries(g.widgets.map((w) => [w.name, w.schema]));
const ask = again ? null : await model();
if (out) mkdirSync(out, { recursive: true });
const d = await drawing();
let answers;
try {
  if (again) {
    // What was kept, drawn and scored as the kit is now
    answers = (await Promise.all(kept(again).map(async (was) => {
      const place = all.findIndex((r) => r.id === was.id), request = all[place];
      if (!request) return null;
      const theme = trialTheme(place);
      const drawn = was.brief && canBeDrawn(was.brief, schemas) ? await d.draw(was.brief, request.feeds, theme) : null;
      if (was.brief) d.name(was.brief, `${was.id}-${was.run}`);
      return { ...was, theme, score: scoreAnswer({ request, text: was.text, answer: was.brief ?? undefined, schemas, drawn }), ...(was.brief ? { marks: marksOf(was.brief, request.feeds, request.state, known[was.id]) } : {}) };
    }))).filter(Boolean);
  } else {
    answers = await runTrial({
      guide: g, requests: all, ask, draw: d.draw, known,
      runs: Number(arg("runs", 1)), look: has("look"), pick: !has("no-pick"), plan: has("plan"), parallel: Number(arg("parallel", 3)),
      each: (a) => {
        if (a.brief) d.name(a.brief, `${a.id}-${a.run}`);
        if (out) writeFileSync(join(out, `${a.id}-${a.run}.json`), JSON.stringify(a, null, 1));
        if (!has("quiet")) console.log(`${a.id} ${a.run}: ${isRightAnswer(a.score) ? "right" : "not right"}, ${a.calls} calls, ${a.seconds.toFixed(0)} s`);
      },
    });
  }
} finally {
  await d.close();
}
const feedsOf = (id) => all.find((r) => r.id === id)?.feeds;
console.log(`\n${trialSummary(answers, { quiet: has("quiet"), feedsOf }).join("\n")}`);
// The same data an hour on, where marks.json says what is wrong by then
const later = answers.flatMap((a) => { const m = a.brief && marksLater(a.brief, feedsOf(a.id), known[a.id]); return m ? [{ m, wrong: known[a.id].later.wrong.length }] : []; });
if (later.length) console.log(`an hour on, in ${later.length} answers: false marks on ${later.filter((x) => x.m.onWell.length).length} screens, missed ${later.reduce((n, x) => n + x.m.missed.length, 0)} of ${later.reduce((n, x) => n + x.wrong, 0)}`);
