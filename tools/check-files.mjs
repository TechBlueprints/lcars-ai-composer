// Fails when the repository tracks a file it must not hold: a font, a sound,
// a video, or an image outside the folder for this kit's own screens. Fails
// too when a stylesheet the kit ships, built or not, has a typeface in it or
// fetches something.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { judgeFile, judgeStylesheet } from "./lib/rules.mjs";

const tracked = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter(Boolean);

const refused = [];
for (const path of tracked) {
  const why = judgeFile(path);
  if (why) refused.push(`  ${path}: ${why}`);
}

if (refused.length > 0) {
  console.error(`check:files: ${refused.length} file(s) may not be in the repository`);
  console.error(refused.join("\n"));
  process.exit(1);
}
console.log(`check:files: ${tracked.length} tracked files, none refused`);

const stylesheets = ["dist", "src", "src/widgets", "themes"]
  .filter((folder) => existsSync(folder))
  .flatMap((folder) => readdirSync(folder).filter((name) => name.endsWith(".css")).map((name) => `${folder}/${name}`));
const faults = stylesheets
  .map((path) => [path, judgeStylesheet(readFileSync(path, "utf8"))])
  .filter(([, why]) => why);
if (!stylesheets.includes("dist/lcars.css")) faults.push(["dist/lcars.css", "it is not built (npm run build)"]);
if (faults.length > 0) {
  console.error(`check:files: ${faults.length} stylesheet(s) refused`);
  console.error(faults.map(([path, why]) => `  ${path}: ${why}`).join("\n"));
  process.exit(1);
}
console.log(`check:files: ${stylesheets.length} stylesheets, none with a typeface in it`);
