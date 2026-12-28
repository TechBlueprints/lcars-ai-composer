import { citeProblems, publishedProblems } from "./cite.mjs";
// Measuring colours from a decoded frame, and judging a theme's table of
// colours against it. Everything here is a plain function over an image in
// memory, so tests can run it on images they build themselves.
//
// An image is { width, height, data }, with data as RGBA bytes row by row.

/** How far apart the pixels of a sampled spot may be for it to count as flat. */
export const FLAT = 2;

/** The kinds of source a colour may have. See CONTRIBUTING.md. */
export const SOURCES = ["frame", "designer", "chosen"];

/** @param {string} hex "#rrggbb" @returns {[number, number, number]} */
export function parseHex(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex ?? "");
  if (!m) throw new Error(`not a colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

/** @param {number[]} c @returns {string} "#rrggbb" */
export function toHex(c) {
  return "#" + c.slice(0, 3).map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** The largest difference in any one channel. */
export function apart(a, b) {
  return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2]));
}

function pixel(image, x, y) {
  const i = (y * image.width + x) * 4;
  return [image.data[i], image.data[i + 1], image.data[i + 2]];
}

/**
 * The colour of a spot: the median of each channel over a square window,
 * and how far the window's pixels spread. A spread above FLAT means the
 * window crosses an edge or a pattern, and its "colour" is no colour that
 * is on the frame.
 * @returns {{ colour: number[], spread: number }}
 */
export function sample(image, x, y, radius = 1) {
  if (x - radius < 0 || y - radius < 0 || x + radius >= image.width || y + radius >= image.height) {
    throw new Error(`the point ${x},${y} is outside the ${image.width}x${image.height} frame`);
  }
  const channels = [[], [], []];
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const p = pixel(image, x + dx, y + dy);
      for (let c = 0; c < 3; c += 1) channels[c].push(p[c]);
    }
  }
  let spread = 0;
  const colour = channels.map((values) => {
    values.sort((a, b) => a - b);
    spread = Math.max(spread, values[values.length - 1] - values[0]);
    return values[(values.length - 1) >> 1];
  });
  return { colour, spread };
}

/**
 * The lightest colour that at least `minPixels` pixels hold, in the first
 * `rows` rows. This is how a frame's white is read: it lives in lettering,
 * where no spot is flat.
 * @returns {{ colour: number[], pixels: number } | null}
 */
export function lightest(image, { rows = image.height, minPixels = 1 } = {}) {
  const counts = new Map();
  const end = Math.min(rows, image.height) * image.width * 4;
  for (let i = 0; i < end; i += 4) {
    const key = (image.data[i] << 16) | (image.data[i + 1] << 8) | image.data[i + 2];
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  let best = null;
  for (const [key, pixels] of counts) {
    if (pixels < minPixels) continue;
    const colour = [key >> 16, (key >> 8) & 255, key & 255];
    const light = colour[0] + colour[1] + colour[2];
    if (!best || light > best.light) best = { colour, pixels, light };
  }
  return best && { colour: best.colour, pixels: best.pixels };
}

/**
 * Every flat colour of a frame, largest area first: the starting point for
 * a new theme. A pixel counts when the square around it is flat.
 * @returns {{ colour: number[], pixels: number, at: [number, number] }[]}
 */
export function flatColours(image, { rows = image.height, radius = 2, within = 1 } = {}) {
  const found = new Map();
  const bottom = Math.min(rows, image.height) - radius;
  for (let y = radius; y < bottom; y += 1) {
    for (let x = radius; x < image.width - radius; x += 1) {
      const centre = pixel(image, x, y);
      let flat = true;
      for (let dy = -radius; flat && dy <= radius; dy += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          if (apart(pixel(image, x + dx, y + dy), centre) > within) {
            flat = false;
            break;
          }
        }
      }
      if (!flat) continue;
      // Neighbouring levels count as one colour, so a decoder's rounding
      // does not split an area in two.
      const key = ((centre[0] >> 1) << 16) | ((centre[1] >> 1) << 8) | (centre[2] >> 1);
      const entry = found.get(key);
      if (entry) entry.pixels += 1;
      else found.set(key, { colour: centre, pixels: 1, at: [x, y] });
    }
  }
  return [...found.values()].sort((a, b) => b.pixels - a.pixels);
}

/**
 * Measure one colour of the table on its frame and say whether the table's
 * value holds. `tolerance` is how many levels a channel may be off: 0 for a
 * lossless frame, 1 for a JPEG, whose decoders round differently.
 * @returns {{ ok: boolean, measured: string | null, off: number | null, problem: string | null }}
 */
export function judgeMeasured(entry, image, tolerance) {
  const want = parseHex(entry.value);
  if (entry.method === "lightest") {
    const got = lightest(image, { rows: entry.rows, minPixels: entry.minPixels ?? 1 });
    if (!got) return { ok: false, measured: null, off: null, problem: "no colour is held by enough pixels" };
    const off = apart(got.colour, want);
    return {
      ok: off <= tolerance,
      measured: toHex(got.colour),
      off,
      problem: off <= tolerance ? null : `the lightest colour is ${toHex(got.colour)}`,
    };
  }
  const [x, y] = entry.at;
  const { colour, spread } = sample(image, x, y, entry.radius ?? 1);
  const off = apart(colour, want);
  if (spread > FLAT) {
    return {
      ok: false,
      measured: toHex(colour),
      off,
      problem: `the spot at ${x},${y} is not flat: its pixels are ${spread} levels apart`,
    };
  }
  return {
    ok: off <= tolerance,
    measured: toHex(colour),
    off,
    problem: off <= tolerance ? null : `the frame has ${toHex(colour)} at ${x},${y}`,
  };
}

const isHex = (value) => typeof value === "string" && /^#[0-9a-f]{6}$/.test(value);
const isPoint = (at) => Array.isArray(at) && at.length === 2 && at.every((n) => Number.isInteger(n) && n >= 0);

/**
 * What is wrong with a theme's table, as sentences. An empty list means it
 * is well formed. It does not look at any frame.
 * @returns {string[]}
 */
export function tableProblems(table) {
  const problems = [];
  if (typeof table?.theme !== "string" || !/^[a-z][a-z0-9-]*$/.test(table.theme)) {
    problems.push("the table needs a theme name in lower case");
  }
  const frames = table?.frames ?? {};
  for (const [key, frame] of Object.entries(frames)) {
    if (typeof frame.what !== "string" || frame.what.length < 20) problems.push(`frame ${key}: say what it is`);
    if (typeof frame.file !== "string" || frame.file.includes("/")) problems.push(`frame ${key}: file is a bare file name`);
    if (!isPoint(frame.size)) problems.push(`frame ${key}: size is [width, height]`);
    if (!/^[0-9a-f]{64}$/.test(frame.sha256 ?? "")) problems.push(`frame ${key}: sha256 of the file is missing`);
    const { published: piece, ...rest } = frame;
    if (/https?:|www\./i.test(JSON.stringify(rest))) problems.push(`frame ${key}: no links outside "published"; where a filmed frame's picture is found is not recorded here`);
    if (piece !== undefined) for (const problem of publishedProblems(piece)) problems.push(`frame ${key}: ${problem}`);
    if (frame.cite !== undefined) for (const problem of citeProblems(frame.cite)) problems.push(`frame ${key}: ${problem}`);
  }
  const names = new Set();
  for (const entry of table?.colours ?? []) {
    const name = entry.name ?? "(unnamed)";
    if (!/^--[a-z][a-z0-9-]*$/.test(entry.name ?? "")) problems.push(`${name}: the name is a CSS variable`);
    if (names.has(name)) problems.push(`${name}: listed twice`);
    names.add(name);
    if (!isHex(entry.value)) problems.push(`${name}: the value is "#rrggbb" in lower case`);
    if (typeof entry.role !== "string" || entry.role.length < 4) problems.push(`${name}: say what the colour is for`);
    if (!SOURCES.includes(entry.source)) {
      problems.push(`${name}: the source is one of ${SOURCES.join(", ")}`);
    } else if (entry.source === "frame") {
      if (!frames[entry.frame]) problems.push(`${name}: its frame is not in the table`);
      if (entry.method === "lightest") {
        if (!Number.isInteger(entry.minPixels)) problems.push(`${name}: "lightest" needs minPixels`);
      } else if (!isPoint(entry.at)) {
        problems.push(`${name}: a measured colour needs the point it was measured at`);
      }
    } else if (entry.source === "designer") {
      if (typeof entry.who !== "string" || typeof entry.what !== "string") {
        problems.push(`${name}: say who published the value and where it is printed`);
      }
    } else if (typeof entry.why !== "string" || entry.why.length < 20) {
      problems.push(`${name}: a chosen colour says why it was chosen`);
    }
  }
  const published = table?.designer;
  if (published) {
    if (typeof published.who !== "string" || typeof published.what !== "string") {
      problems.push("designer: say who published the values and where they are printed");
    }
    for (const item of published.values ?? []) {
      if (!isHex(item.value)) problems.push(`designer ${item.printed ?? "?"}: the value is "#rrggbb" in lower case`);
      for (const name of item.nearest ?? []) {
        if (!names.has(name)) problems.push(`designer ${item.value}: ${name} is not in the table`);
      }
    }
    const { page, image, ...words } = published;
    if (/https?:|www\./i.test(JSON.stringify(words))) problems.push("designer: no links outside page and image");
    if (page !== undefined || image !== undefined) {
      for (const problem of publishedProblems({ by: "XX", page, image, which: image === undefined ? "the page" : undefined })) problems.push(`designer: ${problem}`);
    }
  }
  return problems;
}
