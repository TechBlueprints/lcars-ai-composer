/**
 * The path a pointer follows into the feeds (bind.ts), and how it says
 * which entry of a list it means:
 *
 *   tanks.fresh.pct                            by the names of fields
 *   boats[to=Skarholm, leaves=14:50].pier      the entry with these in it
 *   limits.0                                   by its number, from 0
 *   .name                                      a field of the entry itself
 *
 * An entry is meant for as long as it is there. Where none has what the
 * path says, or more than one has, the path finds nothing: never the next
 * best one. By its number an entry is another one as soon as the list
 * moves; a model is no longer offered that where a list has names
 * (byNumber), and the saved screens that do it still work.
 */

type Feeds = Record<string, unknown>;
/** A field's name, a number in a list, or what an entry must have in it. */
type Step = string | Array<[field: string, value: string]>;

/** A path inside words. Whatever stands in brackets may hold anything but
 *  brackets and braces: names have spaces, dots and colons in them. */
const PATH = String.raw`(?:\.|\.?[A-Za-z_](?:[\w.-]|\[[^\][{}]*\])*)`;
/** "{path}", "{path:1}" (a figure's decimals) or "{path|24}" (a text of at
 *  most so many letters) in words. */
export const inWords = () => new RegExp(String.raw`\{(${PATH})(?::(\d))?(?:\|(\d{1,3}))?\}`, "g");

const plain = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const flat = (v: unknown) => String(v ?? "").toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, " ").trim();

function conditions(text: string): Array<[string, string]> {
  // A comma may stand in a name; the next condition starts with its field
  return text.split(/,(?=\s*\.?[\w-]+\s*=)/).map((one) => {
    const at = one.indexOf("=");
    const [field, value] = at < 0 ? ["", one] : [one.slice(0, at), one.slice(at + 1).replace(/^=/, "")];
    return [field.trim().replace(/^\./, ""), value.trim().replace(/^(["'])(.*)\1$/, "$2")];
  });
}
function steps(path: string): Step[] {
  const out: Step[] = [];
  for (const m of path.matchAll(/\[([^\]]*)\]|([^.[\]]+)/g)) {
    if (m[2] !== undefined) out.push(m[2]);
    else if (/^\s*\d+\s*$/.test(m[1])) out.push(m[1].trim());
    else {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(...conditions(m[1]));
      else out.push(conditions(m[1]));
    }
  }
  return out;
}

/** A list's entries; of a list by name, each with its name as "key". */
export const listed = (list: unknown): unknown[] => (Array.isArray(list) ? list : plain(list) ? Object.entries(list).map(([key, v]) => (plain(v) ? { key, ...v } : { key, value: v })) : []);
const matching = (list: unknown, has: Array<[string, string]>) => listed(list).filter((e) => plain(e) && has.every(([field, value]) => field in e && flat(e[field]) === flat(value)));

/** An entry a path means and does not find, as the path says it. */
export interface Lost {
  /** The path of its list. */
  list: string;
  /** "Skarholm 14:50". */
  who: string;
  /** How many there are: 0, or more than one. */
  there: number;
}
interface Walked {
  value: unknown;
  lost?: Lost;
}
function walk(path: string, feeds: Feeds, own?: unknown): Walked {
  let at: unknown = path.startsWith(".") ? own : feeds;
  let been = "";
  for (const step of steps(path)) {
    if (Array.isArray(step)) {
      const found = matching(at, step);
      if (found.length !== 1) return { value: undefined, lost: { list: been, who: step.map(([, v]) => v).join(" "), there: found.length } };
      at = found[0];
      been += `[${step.map((s) => s.join("=")).join(", ")}]`;
      continue;
    }
    if (at === null || typeof at !== "object") return { value: undefined };
    at = (at as Record<string, unknown>)[step];
    been += `${been || path.startsWith(".") ? "." : ""}${step}`;
  }
  return { value: at };
}

/** What a path finds: undefined where there is nothing. */
export const look = (path: string, feeds: Feeds, own?: unknown): unknown => walk(path, feeds, own).value;
/** The entry a path means, where it cannot be found or told from others. */
export const lostOn = (path: string, feeds: Feeds, own?: unknown): Lost | undefined => walk(path, feeds, own).lost;

// ---- what names an entry ----

const TIME = /^\d{1,2}:\d{2}$/;
/** A number whose field gives its unit is a reading, and moves. */
const READING = /(^|_)(s|sec|min|mins|hours?|days?|pct|percent|c|f|kg|g|lb|l|ml|gal|m|km|mi|mm|cm|kmh|mph|w|kw|kwh|v|a|psi|ppm|bar|left|free|waiting|count)$/i;
const usable = (v: unknown) => (typeof v === "string" && v.trim() !== "" && v.length <= 48 && !/[\][{}=]/.test(v)) || Number.isInteger(v);
/** The fields that name an entry of a list: its name, or the first that is
 *  words or a time, and as many after it as it takes to tell every entry
 *  from the others. Null where nothing does. Numbers come last, and never one
 *  that is a reading; yes and no never name anything. */
export function namesOf(list: unknown): string[] | null {
  const all = listed(list);
  if (!all.length || !all.every(plain)) return null;
  const every = all as Record<string, unknown>[];
  const fields = Object.keys(every[0]).filter((k) => every.every((e) => usable(e[k])));
  const worded = fields.filter((k) => every.every((e) => typeof e[k] === "string"));
  const order = [...worded, ...fields.filter((k) => !worded.includes(k) && !READING.test(k))];
  const who = ["key", "name", "title"].find((k) => order.includes(k)) ?? order[0];
  if (!who) return null;
  const rest = order.filter((k) => k !== who);
  const apart = (keys: string[]) => new Set(every.map((e) => keys.map((k) => flat(e[k])).join("\n"))).size === every.length;
  if (apart([who])) return [who];
  for (const k of rest) if (apart([who, k])) return [who, k];
  for (const [i, k] of rest.entries()) for (const l of rest.slice(i + 1)) if (apart([who, k, l])) return [who, k, l];
  return null;
}
const nameIn = (entry: Record<string, unknown>, fields: string[]) => `[${fields.map((k) => `${k}=${String(entry[k]).trim()}`).join(", ")}]`;
/** How the entries of a list are named, for whoever has to choose one. */
export function callThem(list: unknown): string[] {
  const names = namesOf(list);
  return names ? (listed(list) as Record<string, unknown>[]).map((e) => nameIn(e, names)) : [];
}

/** The same path in its lasting form. A model says enough to tell an entry
 *  from the others as they are now; it is kept by what names it in its
 *  list, and by a time the model gave, and by nothing that changes. */
export function pinned(path: string, feeds: Feeds): string {
  if (path.startsWith(".") || !path.includes("[")) return path;
  let at: unknown = feeds;
  let out = "";
  for (const step of steps(path)) {
    if (Array.isArray(step)) {
      const found = matching(at, step);
      const names = namesOf(at);
      if (found.length !== 1 || !names) return path;
      const entry = found[0] as Record<string, unknown>;
      const times = step.filter(([k, v]) => !names.includes(k) && TIME.test(v)).map(([k]) => k);
      out += nameIn(entry, [...names, ...times]);
      at = entry;
    } else {
      out += `${out ? "." : ""}${step}`;
      at = plain(at) || Array.isArray(at) ? (at as Record<string, unknown>)[step] : undefined;
    }
  }
  return out;
}

/** The entry a path goes through last, as the path to it: "boats[to=X]". */
export const entryOf = (path: string): string | null => path.match(/^(.*\])[^\]]*$/)?.[1] ?? null;

/** A path that counts its way to an entry that has a name: where in the
 *  path, and the entry's name. */
export function byNumber(path: string, feeds: Feeds): { list: string; number: string; name: string } | null {
  if (path.startsWith(".")) return null;
  let at: unknown = feeds;
  let been = "";
  for (const step of steps(path)) {
    if (Array.isArray(step)) {
      const found = matching(at, step);
      if (found.length !== 1) return null;
      been += `[${step.map((s) => s.join("=")).join(", ")}]`;
      at = found[0];
      continue;
    }
    if (Array.isArray(at) && /^\d+$/.test(step)) {
      const names = namesOf(at);
      const entry = at[Number(step)];
      if (names && plain(entry)) return { list: been, number: step, name: nameIn(entry, names) };
    }
    if (at === null || typeof at !== "object") return null;
    at = (at as Record<string, unknown>)[step];
    been += `${been ? "." : ""}${step}`;
  }
  return null;
}
/** The path with every entry by its number, to hold two against each other. */
export function numbered(path: string, feeds: Feeds): string {
  let at: unknown = feeds;
  const out: string[] = [];
  for (const step of steps(path)) {
    if (Array.isArray(step)) {
      const found = matching(at, step);
      if (found.length !== 1) return path;
      out.push(String(listed(at).indexOf(found[0])));
      at = found[0];
    } else {
      out.push(step);
      at = at !== null && typeof at === "object" ? (at as Record<string, unknown>)[step] : undefined;
    }
  }
  return out.join(".");
}
