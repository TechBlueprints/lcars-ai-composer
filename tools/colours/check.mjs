// npm run colours:check
//
// Measures every colour a theme's table says came from a frame, and fails
// when the frame does not hold that colour at that point, or the point is
// not a flat spot. It then reports how far each value a designer published
// sits from what the frame has in the same role.
//
// Frames are not in the repository. Without them this says so and stops
// without failing; with --strict a missing frame is a failure.
//
//   node tools/colours/check.mjs [--strict] [--frames <dir>]
import { apart, judgeMeasured, parseHex, tableProblems } from "./lib.mjs";
import { FRAMES_DIR, openFrame, readTables } from "./frames.mjs";
import { citeLacks, formatCite } from "./cite.mjs";

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const dir = args.includes("--frames") ? args[args.indexOf("--frames") + 1] : FRAMES_DIR;

let failed = false;
let skipped = false;
let unfinished = 0;

for (const { file, table } of readTables()) {
  console.log(`\n${table.theme}  (${file})`);
  const problems = tableProblems(table);
  if (problems.length > 0) {
    for (const problem of problems) console.log(`  FAIL  ${problem}`);
    failed = true;
    continue;
  }

  const frames = new Map();
  for (const [key, frame] of Object.entries(table.frames)) {
    const opened = openFrame(frame, dir);
    frames.set(key, opened);
    if (opened.missing) {
      console.log(`  SKIP  frame ${key}: ${opened.problem}`);
      skipped = true;
    } else if (opened.problem) {
      console.log(`  FAIL  frame ${key}: ${opened.problem}`);
      failed = true;
    }
  }

  for (const [key, frame] of Object.entries(table.frames)) {
    if (!frame.cite) continue;
    const lacks = citeLacks(frame.cite);
    console.log(`  cite  frame ${key}: ${formatCite(frame.cite)}${lacks.length > 0 ? `  (no ${lacks.join(", no ")} yet)` : ""}`);
    if (lacks.length > 0) unfinished += 1;
  }

  const measured = new Map();
  for (const entry of table.colours) {
    const label = `${entry.name.padEnd(18)} ${entry.value}`;
    if (entry.source === "chosen") {
      console.log(`  --    ${label}  chosen: ${entry.why}`);
      continue;
    }
    if (entry.source === "designer") {
      console.log(`  --    ${label}  published by ${entry.who}`);
      continue;
    }
    const { image } = frames.get(entry.frame);
    if (!image) continue;
    const tolerance = image.lossy ? 1 : 0;
    const result = judgeMeasured(entry, image, tolerance);
    measured.set(entry.name, result.measured);
    const where = entry.method === "lightest" ? "the lightest colour" : `at ${entry.at.join(",")}`;
    if (result.ok) {
      const note = result.off === 0 ? "" : `  (this decoder reads ${result.measured}, ${result.off} level off)`;
      console.log(`  ok    ${label}  ${where}${note}`);
    } else {
      console.log(`  FAIL  ${label}  ${result.problem}`);
      failed = true;
    }
  }

  const published = table.designer;
  if (published) {
    console.log(`  published by ${published.who}: ${published.what}`);
    for (const item of published.values) {
      const parts = (item.nearest ?? []).map((name) => {
        const entry = table.colours.find((colour) => colour.name === name);
        const frameValue = measured.get(name);
        const tableOff = apart(parseHex(item.value), parseHex(entry.value));
        return frameValue
          ? `${name} ${entry.value} is ${tableOff} levels away (the frame reads ${frameValue})`
          : `${name} ${entry.value} is ${tableOff} levels away`;
      });
      console.log(`  --    ${item.value}  ${parts.join("; ")}`);
    }
  }
}

if (failed) {
  console.error("\ncolours:check: FAILED");
  process.exit(1);
}
if (unfinished > 0) {
  console.log(`\ncolours:check: ${unfinished} filmed frame${unfinished === 1 ? " has a citation" : "s have citations"} that someone with the footage can finish (see tools/colours/README.md).`);
}
if (skipped) {
  console.log("\ncolours:check: not run in full. Put the frames in research-local/frames/ (see tools/colours/README.md).");
  process.exit(strict ? 2 : 0);
}
console.log("\ncolours:check: every measured colour holds");
