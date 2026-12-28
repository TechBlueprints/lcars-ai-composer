// The screen check on every screen of the demo, in every theme: the fixed
// screen, the reactive one at its three reports, the pieces, each widget's
// sheet, and the seven described screens, which are held to the check of a
// drawing as well (checkDrawn) on a display of 1920 by 1080, on one of 3840
// by 2160 drawn at half size and on one of 1280 by 800. It ends with a
// fault where anything is found or the console has an error.
//
//   npm run demo:build && npm run screens:check
//   npm run screens:check -- --themes=amber,ice --only=pieces,KeyFan
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { openBrowser } from "./browser.mjs";
import { ROOT } from "./made-up.mjs";

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=") ?? d;
const THEMES = arg("themes", "slate,ziggy,amber,ice,violet").split(",");
const only = arg("only")?.split(",");
const WIDGETS = readdirSync(join(ROOT, "demo", "widgets")).filter((f) => f.endsWith(".demo.tsx")).map((f) => f.replace(".demo.tsx", ""));
const SAVED = readdirSync(join(ROOT, "demo", "compose")).filter((f) => f.endsWith(".json")).map((f) => f.replace(".json", ""));
const HD = [1920, 1080];

const views = [
  ["fixed", "screen=fixed&at=07:35"],
  ["reactive 0", "screen=reactive&at=07:35&report=0"],
  ["reactive 1", "screen=reactive&at=09:10&report=1"],
  ["reactive 2", "screen=reactive&at=10:50&report=2"],
  ["message", "screen=message&at=07:35"],
  ["pieces", "screen=pieces&at=07:35"],
  ...WIDGETS.map((w) => [w, `screen=widgets&widget=${w}`]),
].filter(([name]) => !only || only.includes(name.split(" ")[0]));
const jobs = THEMES.flatMap((theme) => [
  ...views.map(([name, query]) => ({ name: `${name}, ${theme}`, query: `${query}&theme=${theme}`, size: HD })),
  ...SAVED.filter((name) => !only || only.includes(name)).flatMap((name) => [
    { name: `described ${name}, ${theme}`, query: `screen=composed&saved=${name}&theme=${theme}`, size: HD, drawn: true },
    { name: `described ${name}, ${theme}, 3840 by 2160 at half size`, query: `screen=composed&saved=${name}&theme=${theme}&scale=0.5`, size: [3840, 2160], drawn: true },
    { name: `described ${name}, ${theme}, 1280 by 800`, query: `screen=composed&saved=${name}&theme=${theme}`, size: [1280, 800], drawn: true },
  ]),
]);

const b = await openBrowser({ pages: Number(arg("parallel", 4)), cutoff: 3600 });
const out = await b.each(jobs, async (page, job) => {
  await page.size(...job.size);
  await page.open(job.query);
  const found = (await page.audit()).map((f) => `${f.rule}: ${f.what}`);
  // The drawing's check holds the audit's findings too: only what it adds
  if (job.drawn) for (const f of (await page.run("return window.lcarsCompose.check()")).found) if (!found.some((line) => line.includes(f.what))) found.push(`${f.rule}: ${f.what}`);
  return { found, errors: page.errors() };
});
await b.close();
let wrong = 0;
out.forEach((r, i) => {
  const lines = r.error ? [r.error] : [...r.found, ...r.errors.map((e) => `console: ${e}`)];
  if (!lines.length) return;
  wrong += lines.length;
  console.log(jobs[i].name);
  for (const line of lines.slice(0, 12)) console.log(`   ${line.slice(0, 200)}`);
});
console.log(wrong ? `${wrong} found on ${jobs.length} screens` : `nothing found on ${jobs.length} screens`);
process.exit(wrong ? 1 : 0);
