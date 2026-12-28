// What the trial's scripts share: the arguments, the files of the trial, and
// a drawing in a Chrome without a window. They read the built kit and draw
// the built demo: npm run build and npm run demo:build first.
import { mkdirSync, readFileSync, readdirSync, renameSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { trialRequests } from "../../dist/index.js";
import { openBrowser } from "../screens/browser.mjs";
import { ROOT } from "../screens/made-up.mjs";

export const arg = (k, d) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=") ?? d;
export const has = (k) => process.argv.includes(`--${k}`);
const file = (name) => JSON.parse(readFileSync(join(ROOT, "trial", name), "utf8"));

/** The sets of requests there are: "" is the 26 of the trial itself. */
export const SETS = readdirSync(join(ROOT, "trial")).filter((f) => /^requests.*\.json$/.test(f)).map((f) => f.replace(/^requests-?|\.json$/g, "")).sort();
/** --set=held-out: one set's requests. */
export function requests(set = arg("set", "")) {
  if (!SETS.includes(set)) throw new Error(`no set "${set}": there are ${SETS.map((s) => s || "(none: the 26)").join(", ")}`);
  const only = arg("only")?.split(",");
  return trialRequests(file(`requests${set ? `-${set}` : ""}.json`)).filter((r) => !only || only.includes(r.id));
}
export const guide = () => JSON.parse(readFileSync(join(ROOT, "guide", "composer", "guide.json"), "utf8"));
export const marks = () => file("marks.json").requests;
export const reactions = () => file("react.json").cases;

/** --model=file.mjs: a way to a model, the file's `ask`. */
export async function model() {
  const path = arg("model");
  if (!path) throw new Error("say which model: --model=path/to/file.mjs, a file that exports `ask` (tools/trial/stand-in.mjs shows the form, and is a stand-in with no model in it)");
  const made = await import(pathToFileURL(resolve(process.cwd(), path)).href);
  if (typeof made.ask !== "function") throw new Error(`${path} exports no \`ask\``);
  return made.ask;
}

/** The answers a run kept in a folder, in the order of their names. */
export const kept = (dir) => readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));

/**
 * A browser with `pages` pages, and `draw` for runTrial: a brief over its
 * data in a theme at 1920 by 1080, read with the drawing's check. With
 * `shots`, a picture of every drawing is kept there; `name(brief, as)` gives
 * the last picture of a brief its lasting name.
 */
export async function drawing({ pages = Number(arg("parallel", 3)), shots = arg("shots"), cutoff = 3600 } = {}) {
  if (shots) mkdirSync(shots, { recursive: true });
  const b = await openBrowser({ pages, cutoff });
  const free = [...b.pages];
  const waiting = [];
  const take = () => (free.length ? Promise.resolve(free.pop()) : new Promise((r) => waiting.push(r)));
  const give = (page) => (waiting.length ? waiting.shift()(page) : free.push(page));
  /** Something done with a page nobody else has meanwhile. */
  const withPage = async (work) => { const page = await take(); try { return await work(page); } catch (e) { await page.load().catch(() => {}); throw e; } finally { give(page); } };
  const read = async (page) => ({ screen: (await page.screen()) ?? { title: "", columns: [] }, check: await page.check(), errors: page.errors() });
  const shotOf = new Map();
  let n = 0;
  const draw = (brief, feeds, theme) => withPage(async (page) => {
    await page.size(1920, 1080);
    await page.draw({ theme, scale: 1, feeds, brief });
    const drawn = await read(page);
    if (shots) { const to = join(shots, `drawing-${++n}.jpg`); await page.shot(to); shotOf.set(brief, to); }
    return drawn;
  });
  const name = (brief, as) => { const from = shotOf.get(brief); if (from && existsSync(from)) renameSync(from, join(shots, `${as}.jpg`)); };
  return { draw, name, withPage, read, shots, close: () => b.close() };
}
