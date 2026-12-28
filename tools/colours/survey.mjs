// npm run colours:survey -- <image> [--rows N] [--top N]
//
// Lists the flat colours of a frame, largest area first, each with a point
// where it can be measured. This is where a new theme's table starts: pick
// the roles from this list, then record each one's point in the table.
import { flatColours, lightest, toHex } from "./lib.mjs";
import { decode } from "./frames.mjs";

const args = process.argv.slice(2);
const path = args.find((arg) => !arg.startsWith("--") && args[args.indexOf(arg) - 1] !== "--rows" && args[args.indexOf(arg) - 1] !== "--top");
const option = (name, fallback) => (args.includes(name) ? Number(args[args.indexOf(name) + 1]) : fallback);

if (!path) {
  console.error("usage: node tools/colours/survey.mjs <image> [--rows N] [--top N]");
  process.exit(2);
}

const image = decode(path);
const rows = option("--rows", image.height);
const top = option("--top", 30);

console.log(`${image.width}x${image.height}${image.lossy ? ", a JPEG: values can be one level off between decoders" : ""}`);
console.log(`flat colours in the first ${rows} rows, by area:`);
for (const { colour, pixels, at } of flatColours(image, { rows }).slice(0, top)) {
  console.log(`  ${toHex(colour)}  ${String(pixels).padStart(8)} px  for example at ${at.join(",")}`);
}
const white = lightest(image, { rows, minPixels: 50 });
if (white) console.log(`lightest colour held by 50 pixels or more: ${toHex(white.colour)} (${white.pixels} px)`);
