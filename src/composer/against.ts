/**
 * The line a state or a cut goes by. It is a number written down, for a
 * limit that is fixed, or another figure of the data, for a thing that is
 * well or not by its own wanted value:
 *
 *   {"feed": ".temp_c", "above": {"1250": "crisis"}}             a fixed line
 *   {"feed": ".run_mi", "below": {".planned_mi": "warning"}}    its own
 *
 * Which side is trouble is said by "above" or "below". Standing on the line
 * is not past it; where that counts too, "is" says so. "by" is how far past
 * it a thing may be and still be well.
 *
 * Two figures are held against each other only where both are there, both
 * are numbers or both times of day, and their fields do not name different
 * units. Else there is no mark: a wrong one would look as sure as a right
 * one. Whoever wrote the pointer is told (crossed).
 */
import { entryOf, look, numbered } from "./path";

type Feeds = Record<string, unknown>;

const CLOCK = /^([01]?\d|2[0-3]):([0-5]\d)$/;
/** A figure: a number, or a time of day in minutes. */
type Figure = { n: number; clock: boolean };
export function figure(v: unknown): Figure | null {
  if (typeof v === "number") return Number.isFinite(v) ? { n: v, clock: false } : null;
  if (typeof v !== "string" || v.trim() === "") return null;
  const at = v.trim().match(CLOCK);
  if (at) return { n: Number(at[1]) * 60 + Number(at[2]), clock: true };
  return Number.isFinite(Number(v)) ? { n: Number(v), clock: false } : null;
}
/** How far the first lies above the second. Two times of day more than 20
 *  hours apart lie on either side of midnight: 00:06 is eight minutes after
 *  23:58, and 08:00 is long before 21:00. */
function gap(a: Figure, b: Figure): number | null {
  if (a.clock !== b.clock) return null;
  const d = a.n - b.n;
  // Sums of tenths are not exact in a computer, and equal is not past
  return a.clock ? (Math.abs(d) > 1200 ? d - Math.sign(d) * 1440 : d) : Math.round(d * 1e9) / 1e9;
}

/** What a line names, as a path; null where it is a number or a time. The
 *  braces a field has in words are not needed here, and do no harm. */
export function lineOf(key: string): string | null {
  const path = key.trim().replace(/^\{(.*)\}$/, "$1");
  return path === "" || figure(path) ? null : path;
}

/** The same for what stands as a value: "limits.max_c" or, as pointers are
 *  written elsewhere, {"feed": "limits.max_c"}. */
export const pathIn = (v: unknown): string | null => {
  const at = v && typeof v === "object" ? (v as { feed?: unknown }).feed : v;
  return typeof at === "string" ? lineOf(at) : null;
};

// ---- units, as far as a field's name gives them ----

const UNITS: Record<string, string> = Object.fromEntries(
  ["mi mile miles", "km", "m", "cm", "mm", "ft", "h hr hrs hour hours", "min mins minute minutes", "s sec secs seconds", "day days", "week weeks", "pct percent", "c", "f", "kg", "g", "lb lbs", "oz", "t", "l litre litres liter liters", "ml", "gal", "kmh", "mph", "w watt watts", "kw", "wh", "kwh", "v volt volts", "a amp amps", "psi", "bar", "ppm", "ppt", "mbps", "cent cents"].flatMap((all) => all.split(" ").map((one) => [one, all.split(" ")[0]])),
);
/** The unit in a field's name: "wanted_psi", "days_left", "used_per_day_kg"
 *  (kg/day). One letter is a unit only as the last word of the name, and
 *  "pressure_min" beside "pressure_max" is the least, not minutes. */
export function unitOf(path: string, beside: string[] = []): string | null {
  const field = path.replace(/\[[^\]]*\]/g, "").split(".").pop() ?? "";
  if (/_?min$/.test(field) && beside.includes(field.replace(/min$/, "max"))) return null;
  const words = field.toLowerCase().split("_");
  const per = words.indexOf("per");
  const each = per >= 0 ? words[per + 1] : undefined;
  const rest = words.filter((_, i) => per < 0 || (i !== per && i !== per + 1));
  const of = rest.map((w, i) => (w.length > 1 || (i === rest.length - 1 && rest.length > 1) ? UNITS[w] : undefined)).filter(Boolean).pop();
  if (each !== undefined) return `${of ?? ""}/${UNITS[each] ?? each}`;
  return of ?? null;
}
/** Whether two fields may be held against each other: not where both name
 *  their units and these differ, nor a rate against an amount. */
const alike = (a: string | null, b: string | null) => {
  const [x, xPer] = (a ?? "").split("/"), [y, yPer] = (b ?? "").split("/");
  return xPer === yPer && (!x || !y || x === y);
};
const parent = (path: string, feeds: Feeds, own: unknown): string[] => {
  const up = path.replace(/\.?[^.[\]]+$/, "");
  const at = up === "" ? (path.startsWith(".") ? own : feeds) : look(up, feeds, own);
  return at && typeof at === "object" ? Object.keys(at) : [];
};
const units = (path: string, feeds: Feeds, own: unknown) => unitOf(path, parent(path, feeds, own));

/** Whether two paths are of two entries of one list: a thing is not well or
 *  ill by its neighbour's figure. */
function neighbours(a: string, b: string, feeds: Feeds, each?: string): boolean {
  const list = (path: string) => entryOf(path)?.replace(/\[[^\]]*\]$/, "");
  if (!list(b)) return false;
  if (a.startsWith(".")) return each !== undefined && list(b) === each;
  return list(a) === list(b) && numbered(entryOf(a)!, feeds) !== numbered(entryOf(b)!, feeds);
}

/** What is wrong with holding `feed` against `line`, in words for whoever
 *  wrote it. `each`: the list whose entry `own` is. */
export function crossed(feed: string, line: string, feeds: Feeds, own?: unknown, each?: string): string | null {
  const a = look(feed, feeds, own), b = look(line, feeds, own);
  // A field that is not there at all is told elsewhere (dead)
  if (a === undefined || b === undefined) return null;
  if (feed === line) return `"${feed}" is held against itself`;
  if (neighbours(feed, line, feeds, each)) return `"${feed}" is held against "${line}", the figure of another entry; take the one of the same entry`;
  const [x, y] = [units(feed, feeds, own), units(line, feeds, own)];
  if (!alike(x, y)) return `"${feed}" (${x?.replace("/", " per ").trim() || "no unit"}) and "${line}" (${y?.replace("/", " per ").trim() || "no unit"}) are in different units and cannot be held against each other`;
  const [m, n] = [figure(a), figure(b)];
  if (!m || !n || gap(m, n) === null) return `"${feed}" and "${line}" are not two figures now, so nothing can be marked by them`;
  return null;
}

/** How far `value` is past a line on that side: more than 0 is past it, and
 *  null where the two cannot be held against each other. */
export function past(side: "above" | "below", value: unknown, feed: string, key: string, by: unknown, feeds: Feeds, own?: unknown): number | null {
  const path = lineOf(key), v = figure(value);
  const line = figure(path === null ? key : look(path, feeds, own));
  if (!v || !line || (path !== null && !alike(units(feed, feeds, own), units(path, feeds, own)))) return null;
  const d = gap(v, line);
  const more = pathIn(by);
  const slack = by === undefined || by === null ? 0 : figure(more ? look(more, feeds, own) : by)?.n;
  // How much is still well is not known: no mark
  if (d === null || slack === undefined) return null;
  return Math.round(((side === "above" ? d : -d) - Math.abs(slack)) * 1e9) / 1e9;
}
/** Whether a value stands on a line that is a figure of the data. */
export function on(value: unknown, key: string, feeds: Feeds, own?: unknown): boolean {
  const path = lineOf(key);
  if (path === null) return false;
  const v = figure(value), line = figure(look(path, feeds, own));
  return !!v && !!line && gap(v, line) === 0;
}
