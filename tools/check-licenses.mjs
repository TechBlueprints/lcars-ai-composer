// Reads package-lock.json and judges every package's declared licence by the
// rules in CONTRIBUTING.md. It fails on a GNU licence anywhere, and on any
// licence outside the permitted set in what the kit runs on. Development
// tools under other licences are listed so that they stay visible.
import { readFileSync } from "node:fs";
import { isTypeface, judgeLicence } from "./lib/rules.mjs";

const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const manifest = JSON.parse(readFileSync("package.json", "utf8"));

// A package named as a dependency or a peer is something the kit runs on,
// even when the lockfile marks it as installed for development.
const runsOn = new Set([
  ...Object.keys(manifest.dependencies ?? {}),
  ...Object.keys(manifest.peerDependencies ?? {}),
]);

const failures = [];
const notes = new Map();
let count = 0;

for (const [where, entry] of Object.entries(lock.packages ?? {})) {
  if (where === "") continue;
  count += 1;
  const name = entry.name ?? where.slice(where.lastIndexOf("node_modules/") + "node_modules/".length);
  const topLevel = where === `node_modules/${name}`;
  const dev = !(topLevel && runsOn.has(name)) && Boolean(entry.dev || entry.devOptional);
  const { ok, note } = judgeLicence(entry.license, { dev, typeface: isTypeface(name) });
  if (!ok) {
    failures.push(`  ${name}@${entry.version}: ${note}`);
  } else if (note) {
    notes.set(note, [...(notes.get(note) ?? []), name]);
  }
}

for (const [note, names] of [...notes].sort()) {
  const unique = [...new Set(names)].sort();
  console.log(`check:licenses: note: ${note}: ${unique.join(", ")}`);
}

if (failures.length > 0) {
  console.error(`check:licenses: ${failures.length} package(s) refused`);
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`check:licenses: ${count} packages in the lockfile, none refused`);
