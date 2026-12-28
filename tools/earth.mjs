/**
 * Makes the Earth's land for the map widgets: earthFar.ts, for a world, and
 * earthNear.ts, for a country, both in src/widgets/ and read by earth.ts
 * there.
 *
 * From Natural Earth (naturalearthdata.com), which is in the public domain:
 * its land and its lakes at 1:10 million, release 5.1.2. The files are not
 * in this repository. Put these two in a folder of their own
 *
 *   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_land.geojson
 *   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_lakes.geojson
 *
 * and run, from the repository's root:
 *
 *   node tools/earth.mjs <that folder>
 *
 * It stops if a file is not the one named here. What it does to them: every
 * outline loses the points that lie within `off` degrees of the line between
 * those that stay (Douglas and Peucker), land smaller than `least` and
 * lakes smaller than `lake` square kilometres go, and what is left is
 * written as whole steps from one point to the next.
 */

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const FILES = {
  "ne_10m_land.geojson": "1ac90796408bc6ad6911d69448485d3c4dbf2190370080368a09976e1c9f7416",
  "ne_10m_lakes.geojson": "2d036f53dedec578001c5c30c2959ee7d4eebc1306900fa4367c49929ec8f2d9",
};

/** How coarse each is: `off` in degrees, `least` and `lake` in square
 *  kilometres, and how many whole steps a degree has. */
export const SETS = {
  earthFar: { off: 0.15, least: 1500, lake: 5000, steps: 20, says: "for a world, or a globe" },
  earthNear: { off: 0.045, least: 60, lake: 150, steps: 50, says: "for a country" },
};

const rad = (deg) => (deg * Math.PI) / 180;

/** Every outline of a file, holes too, as [longitude, latitude], without the
 *  last point, which is the first again. */
export const outlinesOf = (geojson) =>
  geojson.features.flatMap(({ geometry: g }) => (g ? (g.type === "Polygon" ? [g.coordinates] : g.coordinates).flat().map((ring) => ring.slice(0, -1)) : []));

/** An outline that runs down an edge of the map to a pole and back up the
 *  other, without that part: from one edge to the other, the pole left out,
 *  as earth.ts takes it. */
function openAtPole(ring) {
  if (!ring.some(([, lat]) => lat < -89.9)) return ring;
  const kept = ring.filter(([lon, lat], i) => {
    if (lat < -89.9) return false;
    // Of the points on an edge only the one where the coast comes to it
    const beside = [ring[(i + ring.length - 1) % ring.length], ring[(i + 1) % ring.length]];
    return Math.abs(lon) < 179.999 || beside.some(([l]) => Math.abs(l) < 179.999);
  });
  const start = kept.findIndex(([lon], i) => Math.abs(lon) > 179.999 && Math.abs(kept[(i + kept.length - 1) % kept.length][0]) > 179.999);
  return [...kept.slice(start), ...kept.slice(0, start)];
}

/** Square kilometres inside an outline. */
export function areaOf(ring) {
  let sum = 0;
  ring.forEach(([lon, lat], i) => {
    const [lon2, lat2] = ring[(i + 1) % ring.length];
    sum += rad(lon2 - lon) * (2 + Math.sin(rad(lat)) + Math.sin(rad(lat2)));
  });
  return Math.abs((sum * 6371 * 6371) / 2);
}

/** The points of a line that have to stay for it to be nowhere more than
 *  `off` degrees out. A degree across is as long as one down. */
function thin(line, off) {
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const todo = [[0, line.length - 1]];
  while (todo.length) {
    const [from, to] = todo.pop();
    const [a, b] = [line[from], line[to]];
    const narrow = Math.cos(rad((a[1] + b[1]) / 2));
    const [dx, dy] = [(b[0] - a[0]) * narrow, b[1] - a[1]];
    const long = dx * dx + dy * dy;
    let [far, at] = [off, 0];
    for (let i = from + 1; i < to; i++) {
      const [x, y] = [(line[i][0] - a[0]) * narrow, line[i][1] - a[1]];
      const t = long ? Math.max(0, Math.min(1, (x * dx + y * dy) / long)) : 0;
      const d = Math.hypot(x - t * dx, y - t * dy);
      if (d > far) [far, at] = [d, i];
    }
    if (at) {
      keep[at] = 1;
      todo.push([from, at], [at, to]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

/** An outline with fewer points. One that comes to the date line keeps
 *  where it does, so that its two parts still meet there. */
function thinned(ring, off) {
  const fixed = ring.flatMap(([lon], i) => (Math.abs(lon) > 179.999 ? [i] : []));
  if (fixed.length < 2) {
    // The two ends of its longest way across
    const far = (from) => ring.reduce((best, p, i) => (Math.hypot(p[0] - from[0], p[1] - from[1]) > Math.hypot(ring[best][0] - from[0], ring[best][1] - from[1]) ? i : best), 0);
    const one = far(ring[0]);
    fixed.splice(0, fixed.length, ...[one, far(ring[one])].sort((a, b) => a - b));
  }
  return fixed.flatMap((from, k) => {
    const to = fixed[(k + 1) % fixed.length];
    const part = to > from ? ring.slice(from, to + 1) : [...ring.slice(from), ...ring.slice(0, to + 1)];
    return thin(part, off).slice(0, -1);
  });
}

/** One set of outlines, in whole steps of `1 / steps` degrees. */
export function work(rings, { off, least, steps }) {
  return rings
    .map(openAtPole)
    .filter((ring) => ring.length > 2 && (areaOf(ring) >= least || ring.some(([, lat]) => lat < -80)))
    .map((ring) => thinned(ring, off).map(([lon, lat]) => [Math.round(lat * steps), Math.round(lon * steps)]))
    .map((ring) => ring.filter(([a, b], i) => i === 0 || a !== ring[i - 1][0] || b !== ring[i - 1][1]))
    .filter((ring) => ring.length > 2)
    .sort((a, b) => b.length - a.length);
}

const SIGNS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
/** A whole number as signs of six bits: five of the number, lowest first,
 *  and one that says more follow. */
function signs(n) {
  let [left, out] = [n < 0 ? -2 * n - 1 : 2 * n, ""];
  do {
    out += SIGNS[(left & 31) | (left > 31 ? 32 : 0)];
    left >>= 5;
  } while (left);
  return out;
}
/** Outlines as text: each point as the steps from the one before it, and a
 *  blank between two outlines. */
export const pack = (rings) =>
  rings
    .map((ring) => ring.map(([a, b], i) => signs(a - (i ? ring[i - 1][0] : 0)) + signs(b - (i ? ring[i - 1][1] : 0))).join(""))
    .join(" ");

function main(folder) {
  const [land, lakes] = Object.entries(FILES).map(([name, sum]) => {
    const text = readFileSync(join(folder, name));
    if (createHash("sha256").update(text).digest("hex") !== sum) throw new Error(`${name} is not the file of release 5.1.2`);
    return outlinesOf(JSON.parse(text));
  });
  const into = join(dirname(fileURLToPath(import.meta.url)), "../src/widgets");
  for (const [name, set] of Object.entries(SETS)) {
    // An island in a lake is smaller than the lake, so it never stays alone
    const made = { land: work(land, set), lakes: work(lakes, { ...set, least: set.lake }) };
    const count = (rings) => `${rings.length} outlines of ${rings.reduce((n, ring) => n + ring.length, 0)} points`;
    const text = `/** The Earth's land ${set.says}: ${count(made.land)}, and its
 *  lakes: ${count(made.lakes)}. No more than ${set.off} degrees out.
 *  Written by tools/earth.mjs, which says how, from Natural Earth
 *  (public domain). Read by earth.ts. */
export const steps = ${set.steps};
export const land =
  "${pack(made.land)}";
export const lakes =
  "${pack(made.lakes)}";
`;
    writeFileSync(join(into, `${name}.ts`), text);
    console.log(`${name}.ts: land ${count(made.land)}, lakes ${count(made.lakes)}, ${text.length} bytes`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw new Error("Say which folder the two files are in");
  main(process.argv[2]);
}
