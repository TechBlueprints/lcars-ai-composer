// What a screen a model made does when its data or its display changes and
// no model is asked again: the answers a run kept (npm run trial -- --out=dir)
// are drawn, then their data is changed under them (trial/react.json), an
// entry they mean is taken out or doubled, and they are drawn on other
// displays.
//
//   npm run trial:react -- --in=dir [--set=held-out] [--shots=dir] [--parallel=3] [--quiet]
//
// Build first: npm run build && npm run demo:build.
import { join } from "node:path";
import { SAYS_MOVED, TRIAL_DISPLAYS, changesFor, movesOf, saysAmong, trialTheme, wrongAfterChange } from "../../dist/index.js";
import { arg, drawing, has, kept, reactions, requests } from "./shared.mjs";

if (!arg("in")) throw new Error("say which answers: --in=dir, the folder a run kept them in (npm run trial -- --out=dir)");
const all = requests(), cases = reactions();
const d = await drawing();
const jobs = kept(arg("in")).filter((a) => a.brief && all.some((r) => r.id === a.id));
const out = (await Promise.all(jobs.map((ans) => d.withPage(async (page) => {
  const place = all.findIndex((r) => r.id === ans.id), feeds = all[place].feeds, theme = trialTheme(place), res = [];
  const look = async (kind, change = {}, moved = false) => {
    const { screen, check, errors } = await d.read(page);
    const clean = [...check.found.map((f) => `${f.widget ?? "-"} ${f.rule}: ${f.what.slice(0, 80)}`), ...errors.map((e) => `console: ${e.slice(0, 100)}`)];
    const wrong = wrongAfterChange(change, check, screen);
    if (moved && !SAYS_MOVED.test(check.words.map((w) => w.text).join(" | "))) wrong.push("does not say so");
    res.push({ id: ans.id, run: ans.run, kind, clean, wrong });
    if (d.shots && ans.run === 1) await page.shot(join(d.shots, `${ans.id}-${kind.replaceAll(" ", "-")}.jpg`));
    return check;
  };
  const draw = (scale = 1) => page.draw({ theme, scale, feeds, brief: ans.brief });
  await page.size(1920, 1080);
  await draw();
  const asMade = (await look("as made")).words.map((w) => w.text).join(" ");
  const c = cases.find((x) => x.id === ans.id);
  for (const change of c ? changesFor(c, feeds) : []) {
    // A list the screen does not show (nobody asked for it) has nothing to grow
    if (change.had && !change.had.some((n) => saysAmong(asMade, n))) continue;
    await page.feeds(change.feeds);
    await look(change.kind, change);
  }
  for (const moved of movesOf(ans.brief, feeds).cases) {
    await page.feeds(moved.feeds);
    await look(moved.kind === "out" ? "an entry it means goes" : "an entry it means has a double", {}, true);
  }
  for (const display of TRIAL_DISPLAYS) {
    await page.size(display.w, display.h);
    await draw(display.scale);
    await look(display.name);
  }
  return res;
}).catch((e) => (console.log("not run:", ans.id, String(e).slice(0, 200)), []))))).flat();
await d.close();
for (const kind of [...new Set(out.map((r) => r.kind))]) {
  const g = out.filter((r) => r.kind === kind);
  console.log(`${kind}: holds ${g.filter((r) => !r.clean.length && !r.wrong.length).length} of ${g.length}; drawn clean ${g.filter((r) => !r.clean.length).length}; follows the data ${g.filter((r) => !r.wrong.length).length}`);
  if (!has("quiet")) for (const r of g.filter((x) => x.clean.length || x.wrong.length).slice(0, 8)) console.log(`    ${r.id} ${r.run}: ${[...r.wrong, ...r.clean].slice(0, 3).join("; ").slice(0, 230)}`);
}
