// A stand-in for a model, with no model in it: a program that answers every
// request with plain tables of all the data it was sent, and reads no
// sentence. It shows the form a way to a model has (`ask`), and lets the
// trial be run from end to end without one:
//
//   npm run trial -- --model=tools/trial/stand-in.mjs
//
// Its tables point at the data, so they are true and stay true; what it
// cannot do is choose, lead with the answer, or mark what is in trouble, and
// the score says so.
//
// A way to a model of your own is a file like this one that exports `ask`:
//
//   export async function ask({ kind, system, user, turns, schema }) {
//     // kind: "pick", "screen" or "look". Send `system`, then `user`, then
//     // `turns` (what was said after it) to your model, hold it to `schema`
//     // if your server can, and give back the model's words.
//     return text;
//   }

const words = (key) => String(key).replace(/[_-]+/g, " ").trim();
const short = (text, most) => (text.length > most ? text.slice(0, most).trim() : text);
const plain = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const single = (v) => ["string", "number", "boolean"].includes(typeof v);
/** A field a pointer can name: "21:00" as a field's name cannot be pointed at. */
const named = (key) => /^[A-Za-z_]\w*$/.test(key);
const id = (text, n) => `${String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 12) || "part"}-${n}`;

/** The data a prompt holds: the JSON after "The data:", up to the first
 *  empty line. Long data is shown cut, which keeps its shape. */
export function dataIn(user) {
  const from = user.indexOf("The data:\n\n");
  if (from < 0) return {};
  const rest = user.slice(from + 11);
  try {
    return JSON.parse(rest.slice(0, rest.indexOf("\n\n")));
  } catch {
    return {};
  }
}

/** One table for a list of entries: a column for each of the first six
 *  fields that hold one thing, a row for each entry. */
function listTable(path, list) {
  const first = list.find(plain);
  const fields = first ? Object.keys(first).filter((k) => named(k) && single(first[k])).slice(0, 6) : [];
  const name = words(path.split(".").pop());
  if (!fields.length) return { widget: "header-table", label: short(name, 14), data: { columns: [{ id: "c0", label: short(name, 14) }], rows: [{ each: path, most: 20, show: { cells: ["{.}"] } }] } };
  return { widget: "header-table", label: short(name, 14), data: { columns: fields.map((k, i) => ({ id: `c${i}`, label: short(words(k), 14), ...(typeof first[k] === "string" ? { align: "left" } : {}) })), rows: [{ each: path, most: 20, show: { cells: fields.map((k) => `{.${k}}`) } }] } };
}
/** One table for the facts that stand alone: what, and its value. */
function factTable(label, facts) {
  return { widget: "header-table", label: short(label, 14), data: { columns: [{ id: "what", label: short(label, 14), align: "left" }, { id: "is", label: "Now" }], rows: facts.slice(0, 20).map(([what, path], i) => ({ id: `r${i}`, cells: [short(words(what), 24), `{${path}}`] })) } };
}

/** A brief of plain tables over all of the data. */
export function tablesOf(feeds) {
  const tables = [];
  const alone = [];
  for (const [key, part] of Object.entries(feeds)) {
    if (!named(key)) continue;
    if (single(part)) alone.push([key, key]);
    else if (Array.isArray(part)) { if (part.length) tables.push({ title: words(key), use: listTable(key, part) }); }
    else if (plain(part)) {
      const facts = Object.entries(part).filter(([k, v]) => named(k) && single(v)).map(([k]) => [k, `${key}.${k}`]);
      if (facts.length) tables.push({ title: words(key), use: factTable(words(key), facts) });
      for (const [k, v] of Object.entries(part)) if (named(k) && Array.isArray(v) && v.length) tables.push({ title: `${words(key)} ${words(k)}`, use: listTable(`${key}.${k}`, v) });
    }
  }
  if (alone.length) tables.unshift({ title: "Now", use: factTable("Now", alone) });
  const frames = tables.slice(0, 6).map(({ title, use }, n) => ({ id: id(title, n), title: short(title, 24) || "Data", about: "load", matters: 2, widgets: [use] }));
  return { title: "All of it", frames: frames.length ? frames : [{ id: "none", title: "No data", about: "tell", matters: 1, widgets: [{ widget: "big-figure", label: "Data", data: { value: "NONE", label: "Nothing was sent" } }] }], unmet: [] };
}

export async function ask({ kind, user }) {
  const feeds = dataIn(user);
  if (kind === "pick") return JSON.stringify({ widgets: ["header-table"], feeds: Object.keys(feeds).slice(0, 6) });
  if (kind === "look") return JSON.stringify({ missing: [], unmarked: [], extra: [] });
  return JSON.stringify(tablesOf(feeds));
}
