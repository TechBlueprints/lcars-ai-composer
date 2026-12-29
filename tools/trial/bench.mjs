// Random screens, no model: draws them, checks each, and says what broke.
// It is the measure of the page by itself: what a model's answer can hope
// for at best.
//
//   npm run trial:bench -- [--n=300] [--seed=1] [--parallel=4] [--shots=dir] [--out=file.json]
//                          [--placed] [--mode=typical] [--touch] [--feet]
//
// The screens are briefs of made-up data, which the arranger places. With
// --placed the columns, frames, rows and widths are random too (every row at
// least 3.5 units high, which is all that knows). A third are drawn on a
// display of 1920 by 1080, a third on one of 3840 by 2160 at half size, a
// third on a tall one, in the five themes by turns.
//
// Build first: npm run build && npm run demo:build.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { FOOT_SCHEMA, LEAST_ROW, TRIAL_THEMES, WIDGET_ROOM, checkSchema, rowsHeld, saysLeftOut } from "../../dist/index.js";
import { openBrowser } from "../screens/browser.mjs";
import { BODY_WIDGETS as BUILT, SCHEMAS, makeData, name, seeded } from "../screens/made-up.mjs";
import { arg, has } from "./shared.mjs";

// Those whose room has been measured
const BODY_WIDGETS = BUILT.filter((w) => WIDGET_ROOM[w]);
const N = Number(arg("n", 300)), seed0 = Number(arg("seed", 1)), placed = has("placed"), shots = arg("shots");
const SIZES = [{ name: "display", w: 1920, h: 1080, scale: 1 }, { name: "second", w: 3840, h: 2160, scale: 0.5 }, { name: "tall", w: 1080, h: 1920, scale: 0.5625 }];
const ABOUT = ["generate", "load", "mission", "link", "talk", "tell", "wait"];
const MODES = ["typical", "typical", "typical", "mixed", "longest", "least"];

function use(rnd) {
  const widget = rnd.pick(BODY_WIDGETS);
  const mode = arg("mode") ?? rnd.pick(MODES);
  const data = makeData(widget, rnd, mode);
  const bad = checkSchema(SCHEMAS[widget], data);
  if (bad.length) console.log("the made-up data is not right:", widget, bad.slice(0, 2).join("; "));
  return { widget, label: name(rnd), data, mode };
}
const title = (rnd) => name(rnd, 20);
function screen(rnd, size) {
  const h = 100 / size.scale, w = (h * size.w) / size.h;
  const most = Math.max(1, Math.floor(w / 45));
  const columns = Array.from({ length: rnd.int(1, Math.min(4, most)) }, () => {
    const frames = Array.from({ length: rnd.int(1, 3) }, () => ({ id: `f${rnd.int(0, 1e9)}`, title: title(rnd), about: rnd.pick(ABOUT), bands: Array.from({ length: rnd.int(1, 3) }, () => ({ rows: 1, widgets: Array.from({ length: rnd.pick([1, 1, 1, 2]) }, () => use(rnd)) })) }));
    while (rowsHeld(frames.map((f) => f.bands.length), h, LEAST_ROW) < frames.reduce((n, f) => n + f.bands.length, 0)) frames.pop();
    const bands = frames.flatMap((f) => f.bands);
    const held = rowsHeld(frames.map((f) => f.bands.length), h, LEAST_ROW);
    for (let left = rnd.int(Math.min(bands.length, held), held) - bands.length; left > 0; left--) rnd.pick(bands).rows++;
    return { width: Number((0.7 + rnd() * 0.8).toFixed(2)), frames };
  });
  return { title: title(rnd), columns };
}
function brief(rnd) {
  return { title: title(rnd), frames: Array.from({ length: rnd.int(1, 7) }, (_, i) => ({ id: `f${i}`, title: title(rnd), about: rnd.pick(ABOUT), matters: rnd.pick([1, 2, 2, 3]), widgets: Array.from({ length: rnd.pick([1, 1, 2, 2, 3]) }, () => use(rnd)) })) };
}

// --feet: one frame in three has a reading for its bottom bar (spec.ts,
// Foot), and half of those an amount that runs. They come from a draw of
// their own, so the screens are the ones the same seed gives without it.
const UNITS = ["min", "s", "km", "%", "", "L", "steps", "kWh"];
const WHOLES = [3, 5, 8, 12, 15, 40, 45, 90, 100, 250, 600, 7.5, 1000, 86400];
function feet(doc, rnd) {
  for (const f of doc.brief ? doc.brief.frames : doc.screen.columns.flatMap((c) => c.frames)) {
    if (rnd() > 1 / 3) continue;
    const mode = rnd.pick(MODES);
    const text = mode === "longest" ? name(rnd, 28).padEnd(28, "m") : mode === "least" ? rnd.pick(["9 s", "OK", "3"]) : name(rnd, rnd.int(8, 28));
    const of = rnd.pick(WHOLES);
    f.foot = { text, ...(rnd() < 0.5 ? { run: { now: Number((rnd() * of).toFixed(rnd() < 0.3 ? 1 : 0)), of, unit: rnd.pick(UNITS) } } : {}) };
    const bad = checkSchema(FOOT_SCHEMA, f.foot, "foot");
    if (bad.length) console.log("the made-up reading is not right:", bad.slice(0, 2).join("; "));
  }
  return doc;
}
const withFeet = has("feet");

const jobs = Array.from({ length: N }, (_, i) => {
  const rnd = seeded(seed0 * 100000 + i);
  const size = SIZES[i % 3], theme = TRIAL_THEMES[Math.floor(i / 3) % TRIAL_THEMES.length];
  const doc = { theme, scale: size.scale, ...(placed ? { screen: screen(rnd, size) } : { brief: brief(rnd) }) };
  return { i, size, theme, doc: withFeet ? feet(doc, seeded(seed0 * 100000 + i + 50000)) : doc };
});
if (shots) mkdirSync(shots, { recursive: true });
const started = Date.now();
const b = await openBrowser({ pages: Number(arg("parallel", 4)), cutoff: 3600 });
// --touch: a screen at its full size is one a person touches. A part too
// dense to read then has a key VIEW (src/composer/dense.ts); each is
// pressed, and what opens is checked as the screen itself is ("opened: ...").
const touch = has("touch");
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const keysSaying = (word) => `[...document.querySelectorAll('.lcars-screen .lc-key')].filter((k) => k.textContent.trim().toLowerCase() === '${word}')`;
const out = await b.each(jobs, async (page, job) => {
  if (touch && job.size.scale === 1) job.doc.touch = true;
  await page.size(job.size.w, job.size.h);
  let still = await page.draw(job.doc);
  // The keys come a moment after the parts are drawn
  if (job.doc.touch) { await sleep(450); still = (await page.still()) && still; }
  const r = await page.check();
  const views = job.doc.touch ? await page.run(`return ${keysSaying("view")}.length`) : 0;
  for (let k = 0; k < views; k++) {
    const pressed = await page.run(`const key = ${keysSaying("view")}[${k}]; if (!key) return false; key.click(); return true`);
    await sleep(500);
    if (!pressed || !(await page.still())) r.found.push({ rule: "restless", what: `opened part ${k + 1}: ${pressed ? "still moving" : "its key is gone"}` });
    if (!(await page.run(`return ${keysSaying("close")}.length`))) r.found.push({ rule: "unopened", what: `part ${k + 1} did not open` });
    else {
      for (const f of (await page.check()).found) r.found.push({ ...f, what: `opened: ${f.what}` });
      await page.run(`${keysSaying("close")}[0].click()`);
      await sleep(250);
      await page.still();
    }
  }
  const drawn = await page.screen();
  // What each bottom bar with a reading came to: its words' size, its blocks
  const bars = withFeet ? await page.run(`return [...document.querySelectorAll('.lcars-screen .la-foot')].map((el) => ({ id: el.dataset.foot, words: ['full', 'small', 'two', 'tight'].find((k) => el.classList.contains(k)), blocks: [...el.parentElement.querySelectorAll('.la-run')].map((x) => ({ to: parseFloat(x.textContent), on: x.classList.contains('t-normal') })) }))`) : [];
  for (const f of drawn.columns.flatMap((c) => c.frames)) {
    if (!f.foot) continue;
    const bar = bars.find((x) => x.id === f.id);
    if (!bar) r.found.push({ rule: "unsaid", what: `"${f.foot.text}" is not in its frame's bottom bar` });
    // A block is lit while the amount is past where the one before it ends,
    // and the last one ends at the whole
    else if (bar.blocks.length && (bar.blocks.some((x, k) => x.on !== ((k ? bar.blocks[k - 1].to : 0) < f.foot.run.now)) || bar.blocks[bar.blocks.length - 1].to !== f.foot.run.of)) r.found.push({ rule: "unlit", what: `blocks ${bar.blocks.map((x) => `${x.to}${x.on ? "*" : ""}`).join(" ")} for ${f.foot.run.now} of ${f.foot.run.of}` });
  }
  for (const e of page.errors()) r.found.push({ rule: "console", what: e.slice(0, 160) });
  if (!still) r.found.push({ rule: "restless", what: "still moving after 4 s" });
  if (shots) await page.shot(join(shots, `${String(job.i).padStart(4, "0")}-${job.size.name}-${job.theme}.jpg`));
  // Frames left out are said on the screen, as it can be read there: each by
  // its name, or how many more there are
  const shown = new Set(drawn.columns.flatMap((c) => c.frames.map((f) => f.id)));
  const off = job.doc.brief ? job.doc.brief.frames.filter((f) => !shown.has(f.id)) : [];
  if (off.length && !saysLeftOut(r.words.map((w) => w.text), off.map((f) => f.title))) r.found.push({ rule: "unsaid", what: `${off.length} frames left out and no bar says so: ${off.map((f) => f.title).join(", ")}` });
  return { i: job.i, size: job.size.name, theme: job.theme, views, bars, ...r, left: off.map((f) => ({ id: f.id, matters: f.matters })), doc: job.doc, drawn };
});
await b.close();
if (arg("out")) writeFileSync(arg("out"), JSON.stringify(out));

// ---- what broke ----
const good = out.filter((r) => r && !r.error);
const clean = good.filter((r) => !r.found.length);
console.log(`${out.length} screens in ${((Date.now() - started) / 1000).toFixed(0)} s, ${good.reduce((n, r) => n + r.cells.length, 0)} widgets drawn; not drawn at all: ${out.length - good.length}`);
const pc = (a, n) => `${a} of ${n} (${Math.round((100 * a) / Math.max(1, n))} %)`;
console.log(`nothing wrong: ${pc(clean.length, good.length)}`);
if (withFeet) {
  const bars = good.flatMap((r) => r.bars), asked = good.flatMap((r) => r.drawn.columns.flatMap((c) => c.frames)).filter((f) => f.foot);
  const n = (k) => bars.filter((x) => x.words === k).length;
  console.log(`readings in a bottom bar: ${bars.length} of ${asked.length} asked on drawn frames; words full size ${n("full")}, small ${n("small")}, on two lines ${n("two")}, least size ${n("tight")}; an amount asked ${asked.filter((f) => f.foot.run).length}, drawn as blocks ${bars.filter((x) => x.blocks.length).length}`);
}
if (touch) console.log(`touched screens: ${good.filter((r) => r.doc.touch).length}, with a part to open: ${good.filter((r) => r.views).length}, parts opened: ${good.reduce((n, r) => n + (r.views ?? 0), 0)}`);
for (const s of SIZES) { const g = good.filter((r) => r.size === s.name); console.log(`  ${s.name}: ${pc(g.filter((r) => !r.found.length).length, g.length)}`); }
for (const t of TRIAL_THEMES) { const g = good.filter((r) => r.theme === t); console.log(`  ${t}: ${pc(g.filter((r) => !r.found.length).length, g.length)}`); }
const tally = {}, cells = {}, rules = {};
for (const r of good) for (const k of new Set(r.found.map((f) => `${f.widget ?? "-"} ${f.rule}`))) tally[k] = (tally[k] ?? 0) + 1;
for (const r of good) for (const c of r.cells) cells[c.widget] = (cells[c.widget] ?? 0) + 1;
for (const r of good) for (const k of new Set(r.found.map((f) => f.rule))) rules[k] = (rules[k] ?? 0) + 1;
console.log("screens with each fault:", Object.entries(rules).sort((x, y) => y[1] - x[1]).map(([k, n]) => `${k} ${n}`).join(", ") || "none");
console.log("by widget (screens with it wrong, of times drawn):");
for (const k of Object.keys(cells).sort()) console.log(`  ${k} (${cells[k]}): ${Object.entries(tally).filter(([t]) => t.startsWith(`${k} `)).map(([t, n]) => `${t.split(" ")[1]} ${n}`).join(", ") || "nothing"}`);
if (rules.console) for (const r of good) for (const f of r.found) if (f.rule === "console") { console.log("  console:", f.what.replace(/\s+/g, " ").slice(0, 150)); break; }
if (!has("quiet")) for (const r of good.filter((x) => x.found.length).slice(0, 30)) console.log(`  ${r.i} ${r.size} ${r.theme}: ${r.found.slice(0, 2).map((f) => `${f.widget ?? "-"} ${f.rule}: ${String(f.what).slice(0, 90)}`).join("; ")}`);
