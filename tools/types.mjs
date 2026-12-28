// Part of npm run build, after the type declarations are written. Two
// things are put right in dist/**/*.d.ts, and the build fails if either is
// left undone.
//
// 1. A source file imports its own stylesheet, and the declaration written
//    from it keeps that line. The build gathers every stylesheet into
//    dist/lcars.css, so the line would name a file that is not there. Those
//    lines are taken out.
// 2. The source names its neighbours without an ending ("./chrome"). A
//    project that resolves modules as Node does needs the ending, so each
//    is written as the built file is named ("./chrome.js", "./composer/index.js").
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const stylesheet = /^import "\.[^"]*\.css";\r?\n/gm;
const neighbour = /(\bfrom\s+|\bimport\s*\(\s*|^import\s+)(["'])(\.{1,2}\/[^"']+)\2/gm;

let taken = 0;
let ended = 0;
const left = [];
for (const name of readdirSync(dist, { recursive: true }).map(String)) {
  if (!name.endsWith(".d.ts")) continue;
  const path = join(dist, name);
  const text = readFileSync(path, "utf8");
  const next = text
    .replace(stylesheet, () => (taken++, ""))
    .replace(neighbour, (all, before, quote, to) => {
      if (/\.(js|json)$/.test(to)) return all;
      const at = join(dirname(path), to);
      const as = existsSync(`${at}.d.ts`) ? `${to}.js` : existsSync(join(at, "index.d.ts")) ? `${to}/index.js` : null;
      if (!as) return left.push(`${name}: "${to}" is not among the declarations`), all;
      ended++;
      return `${before}${quote}${as}${quote}`;
    });
  if (next !== text) writeFileSync(path, next);
  if (/^\s*(import|export)\b[^\n]*\.css["']/m.test(next)) left.push(`${name}: still names a stylesheet`);
}
if (left.length > 0) {
  console.error(`types: ${left.length} declaration(s) not put right\n  ${left.join("\n  ")}`);
  process.exit(1);
}
console.log(`types: ${taken} stylesheet imports taken out of the declarations, ${ended} neighbours named as built`);
