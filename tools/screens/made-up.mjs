// Made-up data for any widget, from its schema: what the room is measured
// with (tools/room.mjs) and the stuffing of a random screen.
//
//   const rnd = seeded(7);
//   makeData("watch-list", rnd, "typical" | "longest" | "least" | "mixed")
//
// "typical" is what a thoughtful person would write, "longest" is every
// string at its limit and every list full, "least" only what is required
// with lists empty, "mixed" anything between. What a schema cannot say (a
// value lies on its own scale, a cell on its own chart) is put right after.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const PAGES = join(ROOT, "guide", "widgets");
export const SCHEMAS = Object.fromEntries(readdirSync(PAGES).filter((f) => f.endsWith(".schema.json")).map((f) => [f.replace(".schema.json", ""), JSON.parse(readFileSync(join(PAGES, f), "utf8"))]));
/** The widgets that stand in a frame's body. The arm stack is a frame's arm,
 *  the facing arms and the two-band frame are frames, and the readout grid
 *  and the reading panel name their rows on a frame's arm: none has a cell to
 *  be measured in. Running text is fed its words as they come
 *  (src/composer/names.ts, FRAME_PARTS and FED_PARTS). */
export const BODY_WIDGETS = Object.keys(SCHEMAS).filter((w) => !["arm-stack", "facing-arms", "band-frame", "running-text", "readout-grid", "reading-panel"].includes(w)).sort();

export function seeded(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.pick = (list) => list[Math.floor(f() * list.length)];
  return f;
}

const WORDS = ("oven kiln sourdough proofing rack harbour ferry ramp tide buoy greenhouse bench seedling valve pump filter cellar cask bottling hive queen super frame orchard row gate paddock mill sluice weir signal points siding yard tram depot rink ice boiler choir rehearsal stage lights pool chlorine lane library shelf returns workshop lathe drill compressor aquarium salinity heater skimmer trail summit hut beacon field mast antenna").split(" ");
const SHORT = "OK,ON,07,12,A4,N,E,3B,R2,GO,21,88,C1,T7".split(",");
const title = (s) => s[0].toUpperCase() + s.slice(1);

function text(rnd, max, min, mode, key) {
  if (mode === "longest" || (mode === "mixed" && rnd() < 0.15)) {
    // Real words up to the limit, wide letters among them
    let s = "";
    while (s.length < max) s += (s ? " " : "") + title(rnd.pick(WORDS));
    s = s.slice(0, max).trimEnd();
    return s.padEnd(max, "m");
  }
  if (max <= 4) return rnd.pick(SHORT).slice(0, max);
  if (/figure|value|now|note/.test(key) && max <= 12) return `${rnd.int(1, 99)}${rnd.pick([" %", " V", " F", " mi", ""])}`.slice(0, max);
  let s = title(rnd.pick(WORDS));
  while (s.length < max * 0.35 || s.length < min) s += " " + rnd.pick(WORDS);
  return s.slice(0, max).trimEnd();
}

function make(schema, rnd, mode, key, root, depth = 0) {
  if (schema.$ref) return make(schema.$ref.replace(/^#\//, "").split("/").reduce((at, k) => at?.[k], root), rnd, mode, key, root, depth);
  if (schema.enum) return schema.enum.includes("normal") ? (rnd() < 0.7 ? "normal" : rnd.pick(schema.enum)) : rnd.pick(schema.enum);
  if (schema.const !== undefined) return schema.const;
  const forms = schema.oneOf ?? (schema.type ? null : schema.anyOf);
  // "Nothing here" is a form too (a place left empty): what is made up is something
  if (forms) return make(rnd.pick(forms.some((f) => f.type !== "null") ? forms.filter((f) => f.type !== "null") : forms), rnd, mode, key, root, depth);
  const type = [].concat(schema.type)[0];
  if (type === "boolean") return rnd() < 0.5;
  if (type === "integer" || type === "number") {
    const lo = schema.minimum ?? 0, hi = schema.maximum ?? Math.max(lo + 1, 100);
    const n = mode === "longest" ? hi - rnd() * (hi - lo) * 0.3 : lo + rnd() * (hi - lo);
    return type === "integer" ? Math.round(n) : Number(n.toFixed(2));
  }
  if (type === "string") return text(rnd, Math.min(schema.maxLength ?? 24, 400), schema.minLength ?? 0, mode, key);
  if (type === "array") {
    if (schema.prefixItems) return schema.prefixItems.map((s) => make(s, rnd, mode, key, root, depth + 1));
    const lo = schema.minItems ?? 0, hi = schema.maxItems ?? 8;
    const n = mode === "least" ? lo : mode === "longest" ? hi : mode === "typical" ? Math.max(lo, Math.min(hi, rnd.int(Math.min(3, hi), Math.max(3, Math.min(hi, 7))))) : rnd.int(lo, hi);
    return Array.from({ length: n }, () => make(schema.items ?? {}, rnd, mode, key, root, depth + 1));
  }
  if (type === "object") {
    const out = {};
    for (const [k, sub] of Object.entries(schema.properties ?? {})) {
      const must = (schema.required ?? []).includes(k);
      if (!must && (mode === "least" || rnd() < (mode === "longest" ? 0.05 : mode === "typical" ? 0.35 : 0.5))) continue;
      out[k] = make(sub, rnd, mode, k, root, depth + 1);
    }
    return out;
  }
  return "";
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const wave = (rnd, n, lo, hi) => { let v = lo + (hi - lo) * rnd(); return Array.from({ length: n }, () => { v = clamp(v + (rnd() - 0.5) * (hi - lo) * 0.25, lo, hi); return Number(v.toFixed(2)); }); };
const cellAt = (rnd, d) => String.fromCharCode(65 + rnd.int(0, d.columns - 1)) + rnd.int(1, d.rows);

/** A view of one of its three kinds, and every position in it: made-up
 *  numbers that lie outside the view leave a map empty, and prove nothing. */
function placed(d, rnd) {
  const kind = rnd.int(0, 2);
  // Open sea, so that it is no place in particular
  const v = kind === 0 ? { x: [0, 1], y: [0, 1] } : kind === 1 ? { x: [0, 24], y: [100, 0] } : { x: [-40, -28], y: [20, 12] };
  if (kind === 0) delete d.view;
  else d.view = kind === 1 ? v : { north: 20, south: 12, west: -40, east: -28 };
  const at = ([a, b], k) => Number((a + (b - a) * k).toFixed(3));
  const spot = (x, y) => (kind === 2 ? [at(v.y, y), at(v.x, x)] : [at(v.x, x), at(v.y, y)]);
  const inside = () => 0.06 + 0.88 * rnd();
  const any = () => spot(inside(), inside());
  const path = (n) => { let x = inside(), y = inside(); return Array.from({ length: n }, () => { const p = spot(x, y); x = clamp(x + (rnd() - 0.5) * 0.3, 0.04, 0.96); y = clamp(y + (rnd() - 0.5) * 0.3, 0.04, 0.96); return p; }); };
  const spread = (all, side) => all?.forEach((l, i) => (l.at = at(side, (i + 1) / (all.length + 1))));
  spread(d.lines?.across, v.y);
  spread(d.lines?.down, v.x);
  for (const p of d.patches ?? []) {
    const x = 0.2 + 0.6 * rnd(), y = 0.2 + 0.6 * rnd(), n = p.points.length, r = 0.08 + 0.12 * rnd();
    p.points = p.points.map((_, i) => spot(x + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)));
  }
  for (const t of d.tracks ?? []) { t.points = path(t.points.length); if (t.marker) t.marker.at = t.points.length - 1; }
  if (d.route) d.route.points = path(d.route.points.length);
  for (const one of [...(d.marks ?? []), ...(d.nodes ?? []), ...(d.readings ?? []), ...(d.cross ? [d.cross] : [])]) one.at = any();
  // In the view's unit across, or in kilometres: this sea is 1280 km wide
  const wide = kind === 2 ? 1280 : Math.abs(v.x[1] - v.x[0]);
  for (const n of d.nodes ?? []) if (n.reach) n.reach = n.reach.map((_, i) => Number((wide * (0.04 + 0.05 * i)).toFixed(3)));
  if (d.scale) d.scale.length = Number((wide / 5).toFixed(2));
  if (d.links) { const ids = d.nodes.map((_, i) => i); d.links = ids.length < 2 ? [] : d.links.slice(0, ids.length).map((l) => ({ ...l, from: rnd.pick(ids), to: rnd.pick(ids) })).filter((l) => l.from !== l.to); }
  if (d.piece) d.piece = { from: spot(0.1, 0.1), to: spot(0.9, 0.9) };
  delete d.ground;
}
/** What a schema cannot say. */
const RIGHT = {
  "bracket-trace": (d, rnd, mode) => { for (const t of d.traces ?? []) {
    t.scale = { min: 0, max: rnd.pick([10, 40, 100, 400]), steps: rnd.pick([2, 4]) };
    t.values = mode === "least" ? [] : wave(rnd, rnd.int(12, mode === "longest" ? 400 : 96), 0, t.scale.max);
    if (t.span) { const a = rnd() * 0.5; t.span = [Number(a.toFixed(2)), Number((a + 0.3).toFixed(2))]; }
    for (const l of t.limits ?? []) l.level = Number((t.scale.max * rnd()).toFixed(1));
    if (t.pointer !== undefined) t.pointer = t.values.at(-1) ?? 0;
    if (t.rings) t.rings = t.rings.map(() => rnd.int(0, Math.max(0, t.values.length - 1)));
  } },
  "signal-strip": (d, rnd, mode) => { const n = mode === "least" ? 0 : rnd.int(12, mode === "longest" ? 240 : 96); for (const s of d.series) s.values = wave(rnd, n, 10, 90); if (d.min !== undefined) d.min = 0; if (d.max !== undefined) d.max = 100; },
  "level-bank": (d, rnd) => { d.min = 0; d.max = 100; d.levels = d.levels.map((l) => ({ ...l, value: rnd() < 0.04 ? null : rnd.int(0, 100) })); if (d.chosen !== undefined) d.chosen = rnd.int(0, d.levels.length - 1); },
  "step-slider": (d, rnd) => { d.at = rnd.int(0, d.steps - 1); },
  "round-pad": (d, rnd) => { if (d.position) d.position.at = rnd.int(1, d.position.of); if (d.off) d.off = [...new Set(d.off)]; },
  "split-band": (d, rnd) => { for (const b of d.bands) { b.parts.forEach((p) => (p.size = rnd.int(1, 10))); b.tabs?.sort((x, y) => x.at - y.at); } },
  "ring-roster": (d, rnd) => { if (d.range) { d.range.max = 5; if (d.range.rings) d.range.rings = [1, 2.5, 4].slice(0, d.range.rings.length); if (d.gaps) d.gaps = ["N", "E", "S", "W"]; for (const m of d.marks) { m.bearing = rnd.int(0, 360); m.distance = Number((rnd() * 5).toFixed(1)); } } else for (const m of d.marks) { delete m.bearing; delete m.distance; } },
  // A place is a card or nothing; when it came is a program's to say
  "picture-board": (d) => { d.cards = d.cards.map((c) => (c && typeof c === "object" ? c : null)); for (const c of d.cards) if (c) delete c.since; },
  // Every place has a part of the ground to itself, in degrees with no view given or in a plan's own numbers
  "numbered-marks": (d, rnd) => {
    const near = rnd() < 0.6;
    if (near) delete d.view; else d.view = { x: [0, 100], y: [0, 60] };
    const n = d.places.length, across = Math.max(1, Math.ceil(Math.sqrt(n * 2))), down = Math.max(1, Math.ceil(n / across));
    const spot = (x, y) => (near ? [Number((16 + 0.08 * (1 - y)).toFixed(4)), Number((-34 + 0.12 * x).toFixed(4))] : [Number((100 * x).toFixed(1)), Number((60 * y).toFixed(1))]);
    d.places.forEach((p, i) => { p.at = spot(0.06 + (0.88 * ((i % across) + 0.25 + 0.5 * rnd())) / across, 0.08 + (0.84 * (Math.floor(i / across) + 0.25 + 0.5 * rnd())) / down); delete p.picture; });
    if (d.home) d.home = spot(0.5, 0.5);
    delete d.ground;
  },
  "grid-chart": (d, rnd) => {
    for (const a of d.areas ?? []) for (const k of ["cells", "fringe"]) if (a[k]) a[k] = a[k].slice(0, 3).map(() => { const c = rnd.int(0, d.columns - 1), r = rnd.int(1, d.rows); return `${String.fromCharCode(65 + c)}${r}:${String.fromCharCode(65 + Math.min(d.columns - 1, c + rnd.int(0, 3)))}${Math.min(d.rows, r + rnd.int(0, 2))}`; });
    for (const p of d.places ?? []) p.at = cellAt(rnd, d);
    if (d.route) d.route.stops = d.places?.length > 1 ? d.places.slice(0, 5).map((p) => p.id) : ["A1", cellAt(rnd, d)];
    if (d.scale) d.scale.cells = rnd.int(1, Math.max(1, Math.floor(d.columns / 2)));
    for (const b of d.bands ?? []) { const a = rnd.int(0, d.columns - 1); b.from = String.fromCharCode(65 + a); b.to = String.fromCharCode(65 + Math.min(d.columns - 1, a + 2)); }
    if (d.chosen) d.chosen.cells = cellAt(rnd, d);
    delete d.ground;
  },
  "callout-plan": (d, rnd) => { const one = (v) => {
    v.size = [130, 42];
    const box = () => { const x = rnd.int(4, 100), y = rnd.int(4, 28); return { box: [x, y, rnd.int(6, 24), rnd.int(4, 12)] }; };
    v.body = v.body.length ? [{ box: [6, 4, 118, 32], round: 6 }, { circle: [90, 36, 5] }] : [];
    if (v.parts) v.parts = v.parts.slice(0, 6).map((p) => ({ ...p, shape: box() }));
    if (v.points) v.points = v.points.map((p) => ({ ...p, at: [rnd.int(8, 120), rnd.int(6, 34)] }));
    // Brackets lie along the body, each over its own stretch, and every second
    // one reaches into the next, so that some stand in a second row. No random
    // number is drawn for them.
    if (v.spans) { const each = 112 / v.spans.length; v.spans = v.spans.map((s, i) => ({ ...s, from: Math.round(8 + i * each), to: Math.round(Math.min(122, 8 + (i + 1) * each - 4 + (i % 2 ? 12 : 0))) })); }
  }; one(d); if (d.second) one(d.second); },
  "record-sheet": (d) => { delete d.picture; delete d.pictureCaption; },
  // A list at every depth, each of three to seven, is a fan of a hundred keys
  // and a tree of two hundred ends: nobody writes one. But for "longest",
  // which is all a schema allows, a fan has up to six groups of up to four
  // with a third ring under two of them, and a tree three roots with three
  // under each and two under those, and each name is one word under nine
  // letters, as the widgets' pages ask. Shares are of a like size: one a
  // twentieth of its neighbour is a sliver that holds no word.
  "key-fan": (d, rnd, mode) => {
    if (mode !== "longest") {
      d.groups = d.groups.slice(0, 6);
      const short = (list) => list?.forEach((k) => { k.label = k.label.split(" ")[0].slice(0, 8); short(k.items); });
      short(d.groups);
      d.groups.forEach((g, i) => { if (g.items) g.items = g.items.slice(0, 4); g.items?.forEach((k, j) => { if (k.items && i < 2 && j === 0) k.items = k.items.slice(0, 3).map(({ items, ...leaf }) => leaf); else delete k.items; }); });
    }
    const walk = (list) => list?.forEach((g) => { if (g.share !== undefined) g.share = Number((1 + rnd()).toFixed(2)); walk(g.items); });
    walk(d.groups);
  },
  "key-tree": (d, rnd, mode) => {
    if (mode === "longest") return;
    const short = (k) => ({ ...k, label: k.label.split(" ")[0].slice(0, 8), ...(k.value ? { value: k.value.split(" ")[0].slice(0, 8) } : {}) });
    const cut = (list, most, deeper) => list?.slice(0, most[0]).map((k) => { const { feeds, ...one } = short(k); return feeds && most.length > 1 && deeper ? { ...one, feeds: cut(feeds, most.slice(1), deeper) } : one; });
    d.roots = d.roots.slice(0, 3).map((r) => ({ ...short(r), ...(r.feeds ? { feeds: cut(r.feeds, [3, 2], true) } : {}), ...(r.above ? { above: cut(r.above, [2], false) } : {}) }));
  },
  // A piece of open sea in degrees, or a plan in its own units. Every place
  // and every area has a square of the view to itself: two made-up things
  // on one spot hide each other's names, and prove nothing about the room.
  "place-map": (d, rnd) => {
    const near = rnd() < 0.5;
    const n = d.places.length, cells = n + (d.areas?.length ?? 0), across = Math.max(1, Math.ceil(Math.sqrt(cells * 2))), down = Math.max(1, Math.ceil(cells / across));
    d.view = near ? { north: 20, south: 12, west: -40, east: -28 } : { x: [0, 100], y: [0, 60] };
    // Across and down the view as shares of it, then in its own terms: latitude first in degrees
    const spot = (x, y) => (near ? [Number((20 - 8 * y).toFixed(2)), Number((-40 + 12 * x).toFixed(2))] : [Number((100 * x).toFixed(1)), Number((60 * y).toFixed(1))]);
    const cell = (i) => spot(0.06 + (0.88 * ((i % across) + 0.25 + 0.5 * rnd())) / across, 0.08 + (0.84 * (Math.floor(i / across) + 0.25 + 0.5 * rnd())) / down);
    d.places.forEach((p, i) => (p.at = cell(i)));
    // A reach in kilometres on a map in degrees (this sea is 1280 km wide), else in the plan's units
    (d.areas ?? []).forEach((a, i) => { delete a.outline; a.at = cell(n + i); a.reach = near ? rnd.int(40, 140) : rnd.int(4, 12); });
    if (d.links) d.links = n < 2 ? [] : d.links.slice(0, n).map((l) => ({ ...l, from: rnd.int(0, n - 1), to: rnd.int(0, n - 1) })).filter((l) => l.from !== l.to);
    if (d.sun) { if (near) d.sun = [rnd.int(-23, 23), rnd.int(-170, 170)]; else delete d.sun; }
    if (d.chosen !== undefined) { if (n) d.chosen = 0; else delete d.chosen; }
    delete d.land; delete d.ground;
  },
  // Everything within sight of one point of the world, latitude first, each
  // place and area in a square of its own
  "globe-plot": (d, rnd) => {
    const c = [rnd.int(-30, 30), rnd.int(-170, 170)];
    const lon = (v) => Number((((v + 540) % 360) - 180).toFixed(1));
    const n = d.places?.length ?? 0, cells = n + (d.areas?.length ?? 0), across = Math.max(1, Math.ceil(Math.sqrt(cells))), down = Math.max(1, Math.ceil(cells / across));
    const cell = (i) => [Number((c[0] + 40 - (80 * (Math.floor(i / across) + 0.25 + 0.5 * rnd())) / down).toFixed(1)), lon(c[1] - 45 + (90 * ((i % across) + 0.25 + 0.5 * rnd())) / across)];
    if (d.view) d.view = c;
    if (d.sun) d.sun = [rnd.int(-23, 23), rnd.int(-170, 170)];
    (d.places ?? []).forEach((p, i) => { p.at = cell(i); if (p.up !== undefined) p.up = Number((0.05 + 0.1 * rnd()).toFixed(3)); });
    for (const t of d.tracks ?? []) { let at = [clamp(c[0] + (rnd() - 0.5) * 60, -70, 70), c[1] + (rnd() - 0.5) * 60]; t.points = t.points.slice(0, 12).map(() => (at = [Number(clamp(at[0] + (rnd() - 0.5) * 8, -80, 80).toFixed(1)), lon(at[1] + 2 + rnd() * 6)])); if (t.up !== undefined) t.up = Number((0.05 + 0.1 * rnd()).toFixed(3)); }
    (d.areas ?? []).forEach((a, i) => { delete a.outline; a.at = cell(n + i); a.reach = rnd.int(3, 9); });
    delete d.land;
  },

  "track-plot": placed,
  "range-net": placed,
  "contour-plot": (d, rnd) => {
    placed(d, rnd);
    if (d.values) { const w = d.values[0].length; d.values = d.values.map(() => wave(rnd, w, 0, 100)); delete d.readings; }
    for (const r of d.readings ?? []) r.value = rnd.int(0, 100);
    d.levels.forEach((l, i) => (l.at = Math.round((100 * (i + 1)) / (d.levels.length + 1))));
    if (d.ruler) d.ruler.at = rnd.int(10, 90);
  },
  // Rooms side by side, four to a row, and its points in them
  "level-plan": (d, rnd) => { for (const l of d.levels) {
    l.rooms.forEach((r, i) => { delete r.outline; r.box = [(i % 4) * 5, Math.floor(i / 4) * 4, 5, 4]; });
    const deep = 4 * Math.max(1, Math.ceil(l.rooms.length / 4)), wide = 5 * Math.max(1, Math.min(4, l.rooms.length));
    for (const p of [...(l.points ?? []), ...(l.ways ?? [])]) p.at = [Number((wide * (0.05 + 0.9 * rnd())).toFixed(1)), Number((deep * (0.05 + 0.9 * rnd())).toFixed(1))];
    if (d.here) d.here.at = [wide / 2, deep / 2];
  } },
  "bearing-plot": (d, rnd) => {
    d.rings.forEach((r, i) => (r.at = 5 * (i + 1)));
    const far = 5 * d.rings.length;
    for (const c of d.contacts ?? []) { c.bearing = rnd.int(0, 359); c.distance = Number((far * (0.08 + 0.9 * rnd())).toFixed(1)); if (c.up !== undefined) c.up = Number((far * 0.2 * rnd()).toFixed(1)); }
    for (const z of d.zones ?? []) { z.from = rnd.int(0, 300); z.to = z.from + rnd.int(20, 60); if (z.near !== undefined) z.near = far * 0.3; if (z.far !== undefined) z.far = far * 0.8; }
    d.rim?.forEach((r, i) => (r.at = Math.round((360 * i) / d.rim.length)));
    if (d.course) d.course.bearing = rnd.int(0, 359);
    delete d.ground;
  },
};

export function makeData(widget, rnd, mode = "typical") {
  const schema = SCHEMAS[widget];
  const d = make(schema, rnd, mode, "", schema);
  RIGHT[widget]?.(d, rnd, mode);
  // Every id its own
  let n = 0;
  const ids = (v) => { if (Array.isArray(v)) v.forEach(ids); else if (v && typeof v === "object") { if ("id" in v) v.id = `n${n++}`; Object.values(v).forEach(ids); } };
  ids(d);
  // What points at another entry by its id
  for (const l of d.links ?? []) if (typeof l.from === "number" && d.nodes) { l.from = d.nodes[l.from].id; l.to = d.nodes[l.to].id; }
  if (widget === "level-plan" && d.levels.length) { if (d.chosen) d.chosen = d.levels[0].id; if (d.here) d.here.level = d.levels[0].id; }
  if (d.route && d.places?.length > 1) d.route.stops = d.places.slice(0, 5).map((p) => p.id);
  if (widget === "place-map") { for (const l of d.links ?? []) { l.from = d.places[l.from].id; l.to = d.places[l.to].id; } if (typeof d.chosen === "number") d.chosen = d.places[d.chosen].id; }
  // A card is of something on the globe
  if (widget === "globe-plot" && d.cards) { const of = [...(d.places ?? []), ...(d.tracks ?? []), ...(d.areas ?? [])].map((x) => x.id); d.cards = d.cards.slice(0, of.length).map((card, i) => ({ ...card, of: of[i] })); }
  if (d.items && widget !== "switch-rows") { let one = false; for (const i of d.items) if (i.selected) { if (one) delete i.selected; one = true; } }
  return d;
}
export const name = (rnd, max = 14) => text(rnd, max, 3, "typical", "label");
