// What room each widget really needs, by drawing it alone in cells of many
// sizes until it breaks. src/composer/room.json is written by hand from
// what the first of these prints, and held to the drawing by the second.
// Both draw the built demo in a headless browser (tools/screens/browser.mjs)
// and read the built kit: npm run build and npm run demo:build first.
//
//   npm run room:sweep -- [--widgets=a,b] [--m=4.2] [--out=file.json]
//     for each widget, on typical and on longest data: at each number of
//     rows, the least width at which nothing is wrong with it
//   npm run room:verify -- [--n=8] [--widgets=a,b] [--out=file.json]
//     holds room.json to the drawing, in every theme: each widget at the
//     least room, and at the room it wants, that roomNeeded gives it for its
//     data. Ends with a fault if one does not hold.
import { writeFileSync } from "node:fs";
import { MOST_WIDE, WIDGET_ROOM, benchSize, roomNeeded, widthNeeded } from "../dist/index.js";
import { openBrowser } from "./screens/browser.mjs";
import { BODY_WIDGETS, makeData, seeded } from "./screens/made-up.mjs";

const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=") ?? d;
const widgets = arg("widgets")?.split(",") ?? BODY_WIDGETS;
const M = Number(arg("m", 4.2));
const THEMES = ["slate", "violet", "ziggy", "amber", "ice"];
/** Pixels to a unit on a display 1080 high. */
const PX = 10.8;

/** The window and the document that give one widget a cell of `w` units by
 *  `rows` rows `m` units high. */
export function bench(widget, data, rows, w, m = M, theme = "slate") {
  const size = benchSize(rows, w, m);
  return { size: [Math.round(size.w * PX), Math.round(size.h * PX)], doc: { theme, scale: 100 / size.h, screen: { title: "", columns: [{ width: 1, frames: [{ id: "f", title: "Bench", about: "load", bands: [{ rows, widgets: [{ widget, label: "Part", data }] }] }] }] } } };
}
export async function drawBench(page, ...of) {
  const b = bench(...of);
  await page.size(...b.size);
  await page.draw(b.doc);
  const r = await page.check();
  // The frame's own name does not fit a very narrow bench: not the widget's fault
  r.found = r.found.filter((f) => f.rule !== "untitled" && f.rule !== "thin");
  return r;
}

if (process.argv.includes("--sweep")) {
  const WIDTHS = [12, 16, 20, 24, 28, 32, 36, 40, 46, 52, 60, 70, 82, 96, 112, 130, 150];
  const jobs = widgets.flatMap((widget) => [["typical", 1], ["typical", 2], ["longest", 4]].map(([mode, seed]) => ({ widget, mode, data: makeData(widget, seeded(seed * 77 + widget.length), mode) })));
  const b = await openBrowser({ pages: Number(arg("parallel", 4)) });
  const out = await b.each(jobs, async (page, job) => {
    const at = {};
    for (const rows of [1, 2, 3, 5, 8, 12]) {
      let lo = 0, hi = WIDTHS.length, last = null;
      while (lo < hi) { const mid = (lo + hi) >> 1; const r = await drawBench(page, job.widget, job.data, rows, WIDTHS[mid]); if (r.found.length) { lo = mid + 1; last = last ?? r.found[0]; if (mid === WIDTHS.length - 1) last = r.found[0]; } else hi = mid; }
      if (lo === WIDTHS.length) { at[rows] = `never (${last?.rule} ${last?.what.slice(0, 40)})`; continue; }
      const r = await drawBench(page, job.widget, job.data, rows, WIDTHS[lo]);
      at[rows] = { least: WIDTHS[lo], left: r.counted.reduce((n, c) => n + c.n, 0), fit: r.cells[0].fit, full: r.cells[0].full };
    }
    return { widget: job.widget, mode: job.mode, data: job.data, at };
  });
  await b.close();
  if (arg("out")) writeFileSync(arg("out"), JSON.stringify(out));
  const size = (d) => { const n = []; const walk = (v, k) => { if (Array.isArray(v)) { n.push(`${k} ${v.length}`); if (v.length && v[0] && typeof v[0] === "object") v.slice(0, 1).forEach((x) => Object.entries(x).forEach(([kk, vv]) => walk(vv, kk))); } else if (v && typeof v === "object") Object.entries(v).forEach(([kk, vv]) => walk(vv, kk)); }; walk(d, "data"); return n.slice(0, 5).join(", "); };
  for (const r of out) { if (r.error) { console.log(r.error); continue; } console.log(`${r.widget} [${r.mode}; ${size(r.data)}]`); console.log("   " + Object.entries(r.at).map(([rows, v]) => `${rows}r: ${typeof v === "string" ? v : `${v.least}${v.left ? ` (-${v.left})` : ""}${v.fit < 1 ? ` fit ${v.fit}` : ""}`}`).join(" | ")); }
  process.exit(0);
}

if (process.argv.includes("--verify")) {
  const n = Number(arg("n", 8));
  const unknown = widgets.filter((w) => !WIDGET_ROOM[w]);
  const known = widgets.filter((w) => WIDGET_ROOM[w]);
  const jobs = known.flatMap((widget) => Array.from({ length: n }, (_, i) => {
    const mode = i % 4 === 3 ? "longest" : i % 4 === 2 ? "mixed" : "typical";
    const data = makeData(widget, seeded(9000 + i * 31 + widget.length), mode);
    const theme = THEMES[i % THEMES.length];
    return [["least", 3.6], ["least", 6.5], ["want", 4.6]].map(([kind, m]) => ({ widget, mode, data, theme, kind, m }));
  }).flat());
  const b = await openBrowser({ pages: Number(arg("parallel", 4)) });
  const out = await b.each(jobs, async (page, job) => {
    const first = roomNeeded(job.widget, job.data, job.m, 400);
    // At its least: one column of its own, at the least rows
    const rows = job.kind === "least" ? first.least : roomNeeded(job.widget, job.data, job.m, widthNeeded(job.widget, job.data, first.want, job.m).want).want;
    const w = Math.max(10, widthNeeded(job.widget, job.data, rows, job.m)[job.kind]);
    const data = WIDGET_ROOM[job.widget].across ? { ...job.data, [WIDGET_ROOM[job.widget].across.field]: 1 } : job.data;
    const r = await drawBench(page, job.widget, data, rows, w, job.m, job.theme);
    return { ...job, rows, w, found: r.found, left: r.counted.reduce((s, c) => s + c.n, 0), fit: r.cells[0]?.fit, full: r.cells[0]?.full };
  });
  await b.close();
  if (arg("out")) writeFileSync(arg("out"), JSON.stringify(out));
  let ok = 0;
  for (const widget of known) {
    const mine = out.filter((r) => r.widget === widget), bad = mine.filter((r) => r.error || r.found?.length || (r.kind === "want" && r.left && r.rows < 12 && r.w < MOST_WIDE));
    ok += mine.length - bad.length;
    const w = mine.filter((r) => r.kind === "want" && !r.error);
    console.log(`${widget.padEnd(16)} ${mine.length - bad.length}/${mine.length}  full ${(w.reduce((s, r) => s + r.full, 0) / w.length).toFixed(2)}  ${bad.slice(0, 3).map((r) => (r.error ? `[${r.error.slice(0, 80)}]` : `[${r.mode} ${r.kind} ${r.rows}r x ${r.w.toFixed(0)} m${r.m} ${r.theme}: ${r.found[0] ? `${r.found[0].rule} ${r.found[0].what.slice(0, 60)}` : `left ${r.left}`}]`)).join(" ")}`);
  }
  for (const widget of unknown) console.log(`${widget.padEnd(16)} no measured room in room.json`);
  console.log(`${ok} of ${out.length} hold`);
  process.exit(ok === out.length && !unknown.length ? 0 : 1);
}
