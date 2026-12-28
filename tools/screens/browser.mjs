// A headless Chrome with a few pages open on the demo's described screen
// (dist-demo, ?screen=composed), for the scripts that draw many screens. A
// page draws screen after screen without being loaded again, so a screen
// takes a fraction of a second. Nothing here is installed: it starts the
// Chrome or Chromium the machine has (CHROME names another) and talks to it
// over its own debugging port. Build the demo first: npm run demo:build.
//
//   const b = await openBrowser({ pages: 4 });
//   const out = await b.each(jobs, async (page, job) => { ... });
//   await b.close();
//
//   page.size(w, h)      the window's size
//   page.draw(doc)       a ScreenDoc (src/composer/spec.ts); waits until still
//   page.feeds(feeds)    new data under the same description; waits until still
//   page.check()         what is wrong with what is drawn (checkDrawn)
//   page.screen()        the screen as arranged
//   page.run(js)         the body of an async function, in the page
//   page.shot(file)      a picture (jpeg), at most 1920 wide
//   page.shot(file, { x, y, width, height })
//                        a part of it at true size, in the window's own
//                        pixels: a join close up, which a whole screen at
//                        half size does not show
//   page.errors()        what the console said since the last draw
//   page.open(query)     another of the demo's screens ("screen=pieces&theme=amber"); waits until still
//   page.audit()         what the screen check finds on it (lcarsAudit)
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DEMO = join(ROOT, "dist-demo");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json", ".svg": "image/svg+xml" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** The browser to start: the one CHROME names, or the first of the usual places. */
function chromePath() {
  const usual = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const found = usual.find((path) => existsSync(path));
  if (!found) throw new Error("No Chrome or Chromium found: set CHROME to the browser's program");
  return found;
}

/** The built demo, served to the browser on a port of this machine only. */
async function serve() {
  if (!existsSync(join(DEMO, "index.html"))) throw new Error("dist-demo is not built: npm run demo:build");
  const server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
    const file = join(DEMO, path === "/" ? "index.html" : path);
    if (!file.startsWith(DEMO) || !existsSync(file) || !statSync(file).isFile()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(readFileSync(file));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${server.address().port}`, stop: () => { server.closeAllConnections(); server.close(); } };
}

export async function openBrowser({ pages = 4, cutoff = 1800 } = {}) {
  const site = await serve();
  const profile = mkdtempSync(join(tmpdir(), "lcars-screens-"));
  const chrome = spawn(chromePath(), ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--mute-audio", "--force-device-scale-factor=1", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  // A script that stops early, by a fault or by Ctrl-C, leaves no browser behind
  process.on("exit", () => chrome.kill("SIGKILL"));
  for (const sign of ["SIGINT", "SIGTERM"]) process.on(sign, () => process.exit(1));
  const stop = setTimeout(() => { console.log("CUTOFF: stopped"); chrome.kill("SIGKILL"); process.exit(2); }, cutoff * 1000);
  const address = await new Promise((r) => { let t = ""; chrome.stderr.on("data", (d) => { t += d; const m = t.match(/DevTools listening on (ws:\S+)/); if (m) r(m[1]); }); });
  const ws = new WebSocket(address);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = new Map();
  const hear = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { waiting.get(d.id)?.(d); waiting.delete(d.id); } else hear.get(d.sessionId)?.(d); };
  const send = (method, params = {}, sessionId) => new Promise((r) => { const n = ++id; waiting.set(n, r); ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) })); });

  async function page() {
    const { result: { targetId } } = await send("Target.createTarget", { url: "about:blank", newWindow: true, width: 1920, height: 1080 });
    const { result: { sessionId } } = await send("Target.attachToTarget", { targetId, flatten: true });
    const s = (method, params) => send(method, params, sessionId);
    let errs = [];
    hear.set(sessionId, (d) => {
      if (d.method === "Runtime.exceptionThrown") errs.push("exception: " + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text).slice(0, 300));
      if (d.method === "Runtime.consoleAPICalled" && d.params.type === "error") errs.push(d.params.args.map((a) => a.value ?? a.description).join(" ").slice(0, 300));
    });
    await s("Page.enable"); await s("Runtime.enable");
    let at = [0, 0];
    const run = async (code) => { const r = await s("Runtime.evaluate", { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? "threw"); return r.result?.result?.value; };
    const size = async (w, h) => { if (at[0] !== w || at[1] !== h) { at = [w, h]; await s("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false }); await sleep(120); } };
    // Still: every block and line where it was three looks in a row
    const still = () => run(`const sum = () => [...document.querySelectorAll('.lcars-screen .lc-blk, .lcars-screen .lc-b, .lcars-screen .lw-fit, .lcars-screen .lc-line')].reduce((n, e) => { const r = e.getBoundingClientRect(); return n + r.width * 3 + r.top + r.left; }, 0);
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)); const frame = () => new Promise((r) => requestAnimationFrame(r)); await frame(); await frame(); let was = -1, same = 0; for (let i = 0; i < 140 && same < 3; i++) { const now = Math.round(sum()); same = now === was ? same + 1 : 0; was = now; await wait(25); } return same >= 3;`);
    const go = async (query, ready) => {
      await s("Page.navigate", { url: `${site.base}/index.html?${query}` });
      for (let i = 0; i < 120; i++) { await sleep(250); try { if (await run(`return ${ready} && document.fonts.status === 'loaded'`)) break; } catch {} }
      await run("await document.fonts.load('20px \"Antonio Variable\"'); await document.fonts.ready;");
    };
    const load = async () => {
      await size(1920, 1080);
      await go("screen=composed", "!!window.lcarsCompose");
    };
    await load();
    return {
      size, run, still, load,
      draw: async (doc) => { errs = []; await run(`window.lcarsCompose.draw(${JSON.stringify(doc)})`); return still(); },
      feeds: async (feeds) => { await run(`window.lcarsCompose.feeds(${JSON.stringify(feeds)})`); return still(); },
      check: () => run("return window.lcarsCompose.check()"),
      open: async (query) => { errs = []; await go(query, "!!document.querySelector('.lcars-screen') && !!window.lcarsAudit"); return still(); },
      audit: () => run("return window.lcarsAudit()"),
      screen: () => run("return window.lcarsCompose.screen()"),
      // The check's own findings are read with check(), not from the console
      errors: () => [...new Set(errs)].filter((e) => !e.startsWith("LCARS audit")),
      shot: async (file, part) => { const r = await s("Page.captureScreenshot", { format: "jpeg", quality: part ? 92 : 85, clip: part ? { ...part, scale: 1 } : { x: 0, y: 0, width: at[0], height: at[1], scale: Math.min(1, 1920 / at[0], 1920 / at[1]) } }); if (r.result?.data) writeFileSync(file, Buffer.from(r.result.data, "base64")); },
    };
  }
  const all = await Promise.all(Array.from({ length: pages }, page));
  return {
    pages: all,
    each: async (jobs, work) => {
      const out = new Array(jobs.length);
      let next = 0;
      await Promise.all(all.map(async (p) => { while (next < jobs.length) { const i = next++; try { out[i] = await work(p, jobs[i], i); } catch (e) { out[i] = { error: String(e).slice(0, 300) }; await p.load().catch(() => {}); } } }));
      return out;
    },
    // The browser's own children may hold its error output open for minutes: let go of it, or the script does not end
    close: async () => { clearTimeout(stop); ws.close(); chrome.kill("SIGKILL"); chrome.stderr.destroy(); chrome.unref(); site.stop(); await sleep(300); try { rmSync(profile, { recursive: true, force: true }); } catch {} },
  };
}
