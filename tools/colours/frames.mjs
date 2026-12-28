// Reading the tables and the frames from disk. Frames are never in the
// repository: they sit in research-local/frames/, which git ignores.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import jpeg from "jpeg-js";
import { PNG } from "pngjs";

const here = dirname(fileURLToPath(import.meta.url));

/** Where frames are looked for unless --frames says otherwise. */
export const FRAMES_DIR = join(here, "..", "..", "research-local", "frames");

/** Every theme's table, from the JSON files beside this one. */
export function readTables() {
  return readdirSync(here)
    .filter((name) => name.endsWith(".json"))
    .sort()
    .map((name) => ({ file: `tools/colours/${name}`, table: JSON.parse(readFileSync(join(here, name), "utf8")) }));
}

/**
 * Decode an image file.
 * @returns {{ width: number, height: number, data: Uint8Array, lossy: boolean }}
 */
export function decode(path) {
  const bytes = readFileSync(path);
  const kind = extname(path).toLowerCase();
  if (kind === ".png") {
    const png = PNG.sync.read(bytes);
    return { width: png.width, height: png.height, data: png.data, lossy: false };
  }
  if (kind === ".jpg" || kind === ".jpeg") {
    const image = jpeg.decode(bytes, { useTArray: true, maxMemoryUsageInMB: 1024 });
    return { width: image.width, height: image.height, data: image.data, lossy: true };
  }
  throw new Error(`${path}: only PNG and JPEG frames are read`);
}

/**
 * Open the frame a table names, and make sure it is the same file the
 * table's values were measured from.
 * @returns {{ image: object | null, problem: string | null, missing: boolean }}
 */
export function openFrame(frame, dir = FRAMES_DIR) {
  const path = join(dir, frame.file);
  if (!existsSync(path)) return { image: null, missing: true, problem: `${frame.file} is not in ${dir}` };
  const sha = createHash("sha256").update(readFileSync(path)).digest("hex");
  if (sha !== frame.sha256) {
    return { image: null, missing: false, problem: `${frame.file} is not the file that was measured (its sha256 differs)` };
  }
  const image = decode(path);
  if (image.width !== frame.size[0] || image.height !== frame.size[1]) {
    return { image: null, missing: false, problem: `${frame.file} is ${image.width}x${image.height}, not ${frame.size.join("x")}` };
  }
  return { image, missing: false, problem: null };
}
