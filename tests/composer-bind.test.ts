// What a pointer to an entry of a list finds, and what it does when the
// entry is gone, has a double, or stands elsewhere in its list.
import assert from "node:assert/strict";
import { test } from "vitest";
import { dead, follow, lost, pin, resolve, unclear } from "../src/composer/bind";
import { look, namesOf } from "../src/composer/path";

const feeds = () => ({
  now: "13:05",
  boats: [
    { to: "Skarholm", leaves: "13:20", pier: 1, state: "cancelled" },
    { to: "Nesby", leaves: "13:35", pier: 3, state: "on time" },
    { to: "Skarholm", leaves: "14:50", pier: 2, state: "on time" },
    { to: "St. Ann, north", leaves: "16:20", pier: 1, state: "on time" },
  ],
  people: [{ first: "Anna", last: "Reed", at: "Boathouse" }, { first: "Anna", last: "Lund", at: "Kitchen" }],
  limits: [2, 8],
  buses: [{ to: "Harbour", due_min: 4 }, { to: "Harbour", due_min: 24 }],
});
const PIER = "{boats[to=Skarholm, leaves=14:50].pier}";

test("an entry by what is in it", () => {
  assert.equal(resolve(`Pier ${PIER}`, feeds()), "Pier 2");
  assert.equal(resolve("{boats[to=Skarholm, leaves=14:50].pier:1}", feeds()), "2.0");
  assert.equal(resolve({ feed: "people[first=Anna, last=Lund].at" }, feeds()), "Kitchen");
  assert.equal(look('boats[to="skarholm"][leaves = 14:50].pier', feeds()), 2);
  assert.equal(look("boats[to=St. Ann, north].pier", feeds()), 1);
});
test("by number still works, for the saved screens", () => {
  assert.equal(resolve("{boats.2.pier} {boats[2].pier} {limits.1}", feeds()), "2 2 8");
});
test("the list moves and the entry is the same", () => {
  const f = feeds();
  f.boats.reverse();
  assert.equal(resolve(PIER, f), "2");
  f.boats.unshift({ to: "Skarholm", leaves: "14:40", pier: 9, state: "on time" });
  assert.equal(resolve(PIER, f), "2");
});
test("none, or more than one: nothing is shown and it is said", () => {
  const gone = feeds();
  gone.boats.splice(2, 1);
  assert.equal(resolve(PIER, gone), "--");
  assert.equal(resolve({ feed: "boats[to=Skarholm, leaves=14:50].state", is: { cancelled: "crisis" } }, gone), "warning");
  assert.deepEqual(lost({ a: PIER, b: PIER }, gone), [{ list: "boats", who: "Skarholm 14:50", there: 0 }]);
  const two = feeds();
  two.boats.push({ to: "Skarholm", leaves: "14:50", pier: 7, state: "on time" });
  assert.equal(resolve(PIER, two), "--");
  assert.equal(lost(PIER, two)[0].there, 2);
  assert.equal(lost(PIER, {})[0].there, 0);
});
test("a frame says which entry it lost, and a widget of nothing else gives way", () => {
  const f = feeds();
  f.boats.splice(2, 1);
  const brief = { title: "Boat", frames: [{ id: "a", title: "Next", about: "mission", widgets: [{ widget: "big-figure", data: { value: "{boats[to=Skarholm, leaves=14:50].leaves}", label: `Pier ${PIER}` } }, { widget: "big-figure", data: { value: "{now}", label: `Pier ${PIER}` } }] }] };
  const [frame] = follow(brief, f).frames;
  assert.deepEqual(frame.gone, [{ who: "Skarholm 14:50", there: 0 }]);
  assert.deepEqual(frame.widgets[0], { widget: "condition-band", data: { text: "Skarholm 14:50: not listed", state: "warning", ticks: "still" } });
  assert.deepEqual(frame.widgets[1].data, { value: "13:05", label: "Pier --" });
  assert.equal(follow(brief, feeds()).frames[0].gone, undefined);
});
test("a list cut to a name says when nobody has it, one cut to a state may be empty", () => {
  const cut = (field, is) => ({ each: "people", where: { field, is }, show: { name: "{.last}" } });
  assert.deepEqual(lost(cut(".first", "Oskar"), feeds()), [{ list: "people", who: "Oskar", there: 0 }]);
  assert.deepEqual(lost([cut(".first", "Anna"), cut(".at", "Lake")], feeds()), []);
  assert.match(unclear(cut(".last", "Lunt"), feeds())[0], /no entry of "people" is "Lunt"/);
});
test("what a model is told", () => {
  assert.match(dead("{boats[to=Skarholm].pier}", feeds())[0], /fits 2 entries of "boats", say which.*\[to=Skarholm, leaves=14:50\]/);
  assert.match(dead("{boats[to=Skarholmen].pier}", feeds())[0], /fits no entry/);
  assert.match(dead("{boats[to=Nesby].peer}", feeds())[0], /there is no/);
  assert.match(unclear({ feed: "boats.1.pier" }, feeds())[0], /number 1 is \[to=Nesby, leaves=13:35\]/);
  assert.deepEqual(unclear(["{limits.0}", "{buses.1.due_min}", PIER], feeds()), []);
  assert.match(unclear("{boats[to=Nesby.pier}", feeds())[0], /not a pointer/);
});
test("kept by its name, not by what changes", () => {
  assert.deepEqual(namesOf(feeds().boats), ["to", "leaves"]);
  assert.deepEqual(namesOf(feeds().people), ["first", "last"]);
  assert.equal(namesOf(feeds().buses), null);
  assert.equal(pin("{boats[pier=2].state}", feeds()), "{boats[to=Skarholm, leaves=14:50].state}");
  assert.equal(pin("{people[at=Kitchen].at:0}", feeds()), "{people[first=Anna, last=Lund].at:0}");
  assert.deepEqual(pin({ each: "boats", where: { field: ".to", is: "Skarholm" }, show: "{.pier}" }, feeds()), { each: "boats", where: { field: ".to", is: "Skarholm" }, show: "{.pier}" });
});
test("a frame says it once", () => {
  const f = feeds();
  f.boats.splice(2, 1);
  const one = (value) => ({ widget: "big-figure", data: { value } });
  const [frame] = follow({ title: "x", frames: [{ id: "a", title: "x", about: "mission", widgets: [one(PIER), one("{boats[to=Skarholm, leaves=14:50].leaves}"), one("{now}")] }] }, f).frames;
  assert.deepEqual(frame.widgets.map((w) => w.widget), ["condition-band", "big-figure"]);
});
test("what was copied from an entry the frame means points at it", () => {
  const frame = (data) => ({ title: "Boat", frames: [{ id: "a", title: "Skarholm", about: "mission", widgets: [{ widget: "big-figure", label: "Skarholm", data }, { widget: "header-table", data: { rows: [{ id: "skarholm", cells: [PIER, "Nesby", "45 min"] }] } }] }] });
  const [f] = pin(frame({ value: "14:50", label: "To Skarholm", state: "active" }), feeds()).frames;
  assert.deepEqual(f.widgets[0], { widget: "big-figure", label: "Skarholm", data: { value: "{boats[to=Skarholm, leaves=14:50].leaves}", label: "To Skarholm", state: "active" } });
  assert.deepEqual(f.widgets[1].data.rows[0], { id: "skarholm", cells: [PIER, "Nesby", "45 min"] });
  assert.equal(f.title, "Skarholm");
});
test("words that point at a whole list are sent back, a widget's own list is not", () => {
  const f = { tanks: [{ tank: "F1", wanted_c: [18, 20] }], by_hour: [1, 2, 3] };
  const rows = (cell) => ({ rows: [{ each: "tanks", show: { cells: ["{.tank}", cell] } }] });
  assert.match(unclear(rows("{.wanted_c} C"), f).join(), /whole list.*\{\.wanted_c\.0\} \{\.wanted_c\.1\}/);
  assert.deepEqual(unclear(rows("{.wanted_c.0} to {.wanted_c.1} C"), f), []);
  assert.deepEqual(unclear({ values: { feed: "by_hour" } }, f), []);
});
test("several conditions on a list must all hold", () => {
  const next = (where) => resolve([{ each: "boats", where, sort: ".leaves", most: 1, show: { v: "{.to} {.leaves}" } }], feeds()).map((x) => x.v);
  assert.deepEqual(next([{ field: ".to", is: "Skarholm" }, { field: ".state", not: "cancelled" }]), ["Skarholm 14:50"]);
  assert.deepEqual(next({ field: ".to", is: "Nesby" }), ["Nesby 13:35"]);
  assert.deepEqual(next([{ field: ".to", is: "Skarholm" }, { field: ".leaves", above: "23:00" }]), []);
  assert.deepEqual(lost([{ each: "boats", where: [{ field: ".state", is: "on time" }, { field: ".to", is: "Orrin" }], show: {} }], feeds()), [{ list: "boats", who: "Orrin", there: 0 }]);
});
test("a list cut or sorted by a field nobody has is sent back", () => {
  const cut = (more) => unclear([{ each: "boats", show: { v: "{.to}" }, ...more }], feeds());
  assert.match(cut({ where: { field: ".goes_to", is: "Nesby" } })[0], /no entry of "boats" has a field "\.goes_to"/);
  assert.match(cut({ sort: "-.time" })[0], /"\.time"/);
  assert.deepEqual(cut({ where: { field: ".to", is: "Nesby" }, sort: "-.leaves" }), []);
});

// ---- a mark that holds one figure against another (against.ts) ----
const club = () => ({
  now: "23:40",
  fine_within_psi: 2,
  hot_above_c: 60,
  most_psi: 50,
  weeks: [{ n: "One", planned_mi: 18, run_mi: 18 }, { n: "Two", planned_mi: 20, run_mi: 21 }, { n: "Three", planned_mi: 23, run_mi: 22 }, { n: "Four", planned_mi: 29, run_mi: 19 }],
  tyres: [{ at: "Front", psi: 43, wanted_psi: 44 }, { at: "Rear", psi: 58, wanted_psi: 65 }],
  walkers: [{ name: "Asta", raised: 510, goal: 500 }, { name: "Clea", raised: 250, goal: null }, { name: "Ines", raised: 399, goal: 400 }],
  trains: [{ to: "A", due: "23:46", expected: "23:46" }, { to: "B", due: "23:58", expected: "00:06" }, { to: "C", due: "00:10", expected: "00:09" }],
  classes: [{ name: "Clay", booked: 12, places: 12 }, { name: "Weld", booked: 7, places: 6 }, { name: "Loom", booked: 11, places: 12 }],
  bins: [{ of: "Rice", on_hand_kg: 40, used_per_day_kg: 50, days_left: 3 }],
  pool: { water_c: 27.4, wanted_c: 29 },
});
const tones = (each, state, f = club()) => resolve([{ each, show: { state } }], f).map((x) => x.state);
const SHORT = { feed: ".run_mi", below: { ".planned_mi": "warning" } };

test("each entry by its own second figure; equal is not past it", () => {
  assert.deepEqual(tones("weeks", SHORT), ["normal", "normal", "warning", "warning"]);
  assert.deepEqual(tones("weeks", { feed: ".run_mi", above: { "{.planned_mi}": "concern" } }), ["normal", "concern", "normal", "normal"]);
});
test("equal counts where it is asked for", () => {
  assert.deepEqual(tones("classes", { feed: ".booked", is: { ".places": "warning" } }), ["warning", "normal", "normal"]);
  assert.deepEqual(tones("classes", { feed: ".booked", is: { ".places": "warning" }, above: { ".places": "serious" } }), ["warning", "serious", "normal"]);
  assert.deepEqual(resolve([{ each: "classes", show: { done: { feed: ".booked", is: { ".places": true }, above: { ".places": true } } } }], club()).map((x) => x.done), [true, true, false]);
});
test("a little past it is well where that is said", () => {
  assert.deepEqual(tones("tyres", { feed: ".psi", below: { ".wanted_psi": "warning" } }), ["warning", "warning"]);
  assert.deepEqual(tones("tyres", { feed: ".psi", below: { ".wanted_psi": "warning" }, by: 2 }), ["normal", "warning"]);
  assert.deepEqual(tones("tyres", { feed: ".psi", below: { ".wanted_psi": "warning" }, by: "fine_within_psi" }), ["normal", "warning"]);
  assert.deepEqual(tones("tyres", { feed: ".psi", below: { ".wanted_psi": "warning" }, by: { feed: "fine_within_psi" } }), ["normal", "warning"]);
  assert.match(unclear({ feed: "pool.water_c", below: { 20: "warning" }, by: [2] }, club())[0], /"by" beside "pool\.water_c"/);
  assert.match(dead({ feed: "pool.water_c", below: { 20: "warning" }, by: "slack_c" }, club())[0], /no "slack_c"/);
  assert.deepEqual(tones("tyres", { feed: ".psi", below: { ".wanted_psi": "warning" }, by: 7 }), ["normal", "normal"], "just that far is still well");
});
test("the mark follows when either figure changes", () => {
  const f = club();
  f.weeks[3].planned_mi = 19;
  f.weeks[0].run_mi = 17;
  assert.deepEqual(tones("weeks", SHORT, f), ["warning", "normal", "warning", "normal"]);
  const warm = { feed: "pool.water_c", below: { "pool.wanted_c": "warning" } };
  assert.equal(resolve(warm, f), "warning");
  f.pool.wanted_c = 27.4;
  assert.equal(resolve(warm, f), "normal");
});
test("a fixed line stays, alone or beside the other, and the farthest crossed counts", () => {
  assert.deepEqual(tones("weeks", { feed: ".run_mi", below: { 20: "warning" } }), ["warning", "normal", "normal", "warning"]);
  assert.deepEqual(tones("weeks", { feed: ".run_mi", below: { ".planned_mi": "concern", 20: "serious" } }), ["serious", "normal", "concern", "serious"]);
});
test("times of day, over midnight too", () => {
  assert.deepEqual(tones("trains", { feed: ".expected", above: { ".due": "warning" } }), ["normal", "warning", "normal"]);
  assert.deepEqual(tones("trains", { feed: ".expected", above: { ".due": "warning" }, by: 8 }), ["normal", "normal", "normal"]);
});
test("a missing figure gives no mark, and goes back when nobody has one", () => {
  const goal = { each: "walkers", show: { state: { feed: ".raised", below: { ".goal": "warning" } } } };
  assert.deepEqual(resolve([goal], club()).map((x) => x.state), ["normal", "normal", "warning"]);
  assert.deepEqual([dead([goal], club()), unclear([goal], club())], [[], []]);
  const f = club();
  f.walkers.forEach((w) => (w.goal = null));
  assert.match(unclear([goal], f)[0], /not two figures now/);
  assert.match(dead([{ each: "walkers", show: { state: { feed: ".raised", below: { ".gaol": "warning" } } } }], club())[0], /no "\.gaol" to hold "\.raised" against/);
  assert.match(dead({ feed: "pool.water_c", below: { "29 C": "warning" } }, club())[0], /a line is a number or a field/);
  delete f.pool.wanted_c;
  assert.equal(resolve({ feed: "pool.water_c", below: { "pool.wanted_c": "warning" } }, f), "normal");
});
test("different units, a neighbour's figure and a rate against an amount: no mark, and back", () => {
  const no = (each, state, says) => { assert.match(unclear([{ each, show: { state } }], club())[0] ?? "nothing", says); };
  assert.deepEqual(tones("bins", { feed: ".on_hand_kg", below: { ".used_per_day_kg": "warning" } }), ["normal"]);
  no("bins", { feed: ".on_hand_kg", below: { ".used_per_day_kg": "warning" } }, /kg\) and .* \(kg per day\) are in different units/);
  no("bins", { feed: ".on_hand_kg", below: { ".days_left": "warning" } }, /different units/);
  no("tyres", { feed: ".psi", below: { "tyres[at=Rear].wanted_psi": "warning" } }, /figure of another entry/);
  assert.match(unclear({ feed: "tyres[at=Rear].psi", below: { "tyres[at=Front].wanted_psi": "warning" } }, club())[0], /another entry/);
  assert.deepEqual(unclear({ feed: "tyres[at=Rear].psi", below: { "tyres[at=Rear].wanted_psi": "warning" } }, club()), []);
});
test("a list is cut by the same words", () => {
  const cut = (each, where) => resolve([{ each, where, show: { t: "{.n}{.name}{.to}{.at}" } }], club()).map((x) => x.t.replaceAll("--", ""));
  assert.deepEqual(cut("weeks", [{ field: ".run_mi", below: ".planned_mi" }]), ["Three", "Four"]);
  assert.deepEqual(cut("tyres", [{ field: ".psi", below: ".wanted_psi", by: 2 }]), ["Rear"]);
  assert.deepEqual(cut("classes", [{ field: ".booked", is: ".places" }]), ["Clay"]);
  assert.deepEqual(cut("trains", [{ field: ".expected", not: ".due" }]), ["B", "C"]);
  assert.deepEqual(cut("tyres", [{ field: ".psi", above: "most_psi" }]), ["Rear"], "a limit of the data");
  assert.deepEqual(cut("tyres", [{ field: ".psi", below: { feed: "most_psi" } }]), ["Front"]);
  assert.deepEqual(cut("tyres", [{ field: ".psi", below: "hot_above_c" }]), [], "psi is not held against a temperature");
  assert.deepEqual(cut("walkers", [{ field: ".raised", below: ".goal" }]), ["Ines"], "one without a goal is not short of it");
  assert.match(unclear([{ each: "weeks", where: [{ field: ".run_mi", below: ".plan" }], show: { t: "{.n}" } }], club())[0], /no entry of "weeks" has a field "\.plan"/);
});
test("a line that goes through an entry is kept by its name, and the entry gone is told", () => {
  const f = club(), a = { frames: [{ widgets: [{ widget: "big-figure", label: "Rear", data: { value: "{tyres[at=Rear, psi=58].psi}", state: { feed: "tyres[at=Rear, psi=58].psi", below: { "tyres[at=Rear, psi=58].wanted_psi": "warning" } } } }] }] };
  const kept = pin(a, f);
  assert.deepEqual(kept.frames[0].widgets[0].data.state, { feed: "tyres[at=Rear].psi", below: { "tyres[at=Rear].wanted_psi": "warning" } });
  f.tyres.pop();
  assert.equal(follow(kept, f).frames[0].widgets[0].widget, "condition-band");
});
test("a yes or no that only some entries have is a no for the others, and a list of values cuts a list", () => {
  const f = { jobs: [{ job: "Footings", late: true, step: "poured" }, { job: "Drains", step: "dug" }, { job: "Slab", late: false, step: "waiting" }] };
  const cut = (where) => resolve([{ each: "jobs", where, show: { t: "{.job}" } }], f).map((x) => x.t);
  assert.deepEqual(cut([{ field: ".late", is: false }]), ["Drains", "Slab"], "one with no word on it is not late");
  assert.deepEqual(cut([{ field: ".late", not: true }]), ["Drains", "Slab"]);
  assert.deepEqual(cut([{ field: ".late", is: true }]), ["Footings"]);
  assert.deepEqual(cut([{ field: ".step", not: ["poured", "dug"] }]), ["Slab"]);
  assert.deepEqual(cut([{ field: ".step", is: ["poured", "dug"] }]), ["Footings", "Drains"]);
});
test("a reading that is missing is trouble where it has a limit of its own, and off where it has not", () => {
  const f = { rooms: [{ room: "Dairy", temp_c: 3.5, max_c: 5 }, { room: "Fish", temp_c: null, max_c: 5 }, { room: "Meat", temp_c: 8.2, max_c: 5 }] };
  const tones = (state) => resolve([{ each: "rooms", show: { t: "{.room}", state } }], f).map((x) => x.state);
  assert.deepEqual(tones({ feed: ".temp_c", above: { "5": "warning" } }), ["normal", "warning", "warning"], "no reading cannot be told to be well");
  assert.deepEqual(tones({ feed: ".temp_c", above: { ".max_c": "crisis" } }), ["normal", "idle", "crisis"], "by a second figure of its own a missing one gives no mark");
  assert.deepEqual(tones({ worst: [{ feed: ".temp_c", above: { "5": "serious" } }, { feed: ".temp_c", below: { "0": "warning" } }] }), ["normal", "warning", "serious"]);
  assert.deepEqual(tones({ feed: ".temp_c", is: { null: "crisis" } }), ["normal", "crisis", "normal"], "a rule may say itself what no reading means");
});
test("a frame that shows a part the data calls old says so, and one that shows only fresh parts does not", () => {
  const f = { feed_health: { marks: "STALE: last read 2026-11-18, 37 days ago; it is read every hour when well", days: "fresh: read today", notes: "STALE: written from the marks of that day" }, marks: [{ course: "Chemistry", pct: 71 }], days: [{ day: "Mon", off: true }], notes: { first: "Lab report" } };
  const a = { title: "School", frames: [
    { id: "m", title: "Marks", about: "mission", widgets: [{ widget: "header-table", label: "Marks", data: { rows: [{ each: "marks", show: { cells: ["{.course}", "{.pct} %"] } }] } }] },
    { id: "d", title: "Days off", about: "mission", widgets: [{ widget: "watch-list", label: "Days", data: { groups: [{ items: [{ each: "days", show: { name: "{.day}" } }] }] } }] },
    { id: "n", title: "First", about: "mission", widgets: [{ widget: "big-figure", label: "First", data: { value: "{notes.first}" } }] },
  ] };
  const got = follow(a, f).frames;
  assert.deepEqual(got[0].old, [{ part: "marks", age: "37 days" }]);
  assert.equal(got[1].old, undefined);
  assert.deepEqual(got[2].old, [{ part: "notes" }], "old with no age given is still old");
  assert.equal(follow(a, { ...f, feed_health: undefined }).frames[0].old, undefined);
});

test("a text that may be left out and is written empty is left out, one that must be there is not", async () => {
  const { checkSchema } = await import("../src/composer/schema");
  const schema = { type: "object", required: ["name"], properties: { name: { type: "string", minLength: 1 }, unit: { type: "string", minLength: 1, maxLength: 4 } } };
  assert.deepEqual(checkSchema(schema, { name: "Air", unit: "" }), []);
  assert.deepEqual(checkSchema(schema, { name: "", unit: "F" }), ["data.name: shorter than 1"]);
  assert.deepEqual(checkSchema(schema, { name: "Air", unit: "degrees" }), ["data.unit: longer than 4"]);
});

test("a long name stays whole for a thing in trouble, and where two would read the same shortened", () => {
  const row = (more = {}) => ({ items: [{ each: "stops", show: { name: "{.name|24}", note: "{.note|12}", ...more } }] });
  const names = (made) => made.items.map((i) => i.name);
  // Two of three share their first words: those two stay whole, the third is shortened
  const there = { stops: [{ name: "Upper Lake Lodge at the North Landing", level: 2, note: "Open" }, { name: "Upper Lake Lodge at the South Landing", level: 9, note: "Open" }, { name: "Northernmost Upper Terrace Reserve", level: 9, note: "Shut" }] };
  assert.deepEqual(names(resolve(row(), there)), ["Upper Lake Lodge at the North Landing", "Upper Lake Lodge at the South Landing", "Northernmost Upper"]);
  // In trouble by its own state: whole, and so is what else is said of it
  const troubled = resolve(row({ state: { feed: ".level", below: { 5: "warning" } } }), { stops: [there.stops[0], there.stops[2]] });
  assert.deepEqual(names(troubled), ["Upper Lake Lodge at the North Landing", "Northernmost Upper"]);
  assert.deepEqual(troubled.items.map((i) => i.state), ["warning", "normal"]);
  assert.deepEqual(names(resolve({ items: [{ name: "{stops.2.name|24}", state: "crisis" }, { name: "{stops.2.name|24}", state: "idle" }] }, there)), ["Northernmost Upper Terrace Reserve", "Northernmost Upper"]);
});

test("the page's own id for an entry of a list is short, whatever the list is called", () => {
  const there = { school_calendar: { days_with_no_school_this_term: [{ title: "Winter break" }, { title: "Spring break" }] } };
  const made = resolve({ items: [{ each: "school_calendar.days_with_no_school_this_term", show: { label: "{.title}" } }] }, there);
  assert.deepEqual(made.items.map((i) => i.label), ["Winter break", "Spring break"]);
  assert.equal(new Set(made.items.map((i) => i.id)).size, 2);
  for (const i of made.items) assert.ok(i.id.length <= 32, i.id);
});

test("a name from the data that is longer than its place is shortened to whole words, and is not held against the answer", async () => {
  const { capTo, checkSchema } = await import("../src/composer/schema");
  const { held } = await import("../src/composer/bind");
  const { inWords } = await import("../src/composer/path");
  const schema = { type: "object", properties: { unit: { type: "string", maxLength: 4 }, rows: { type: "array", items: { type: "object", properties: { cells: { type: "array", items: { anyOf: [{ type: "string", maxLength: 24 }, { type: "object", properties: { text: { type: "string", maxLength: 24 } } }] } } } } } } };
  const data = { unit: "{u}", rows: [{ each: "places", show: { cells: ["{.name}", "{.walk_min} min", "{.name} at {.opens}", "{.dist_km:1} km to {.name}", "A sentence of the model's own that is much too long"] } }, { cells: [{ text: "{places.0.name}" }] }] };
  const got = capTo(schema, data, inWords);
  assert.equal(got.unit, "{u}", "a place of four letters is no place for a long name");
  assert.deepEqual(got.rows[0].show.cells, ["{.name|24}", "{.walk_min|20} min", "{.name} at {.opens}", "{.dist_km:1} km to {.name}", "A sentence of the model's own that is much too long"], "a text put together from several pointers still goes back");
  assert.equal(got.rows[1].cells[0].text, "{places.0.name|24}");
  const there = { u: "percent", places: [{ name: "Northernmost Upper Terrace Reserve", walk_min: 12, opens: "09:30", dist_km: 1.26 }, { name: "Quay", walk_min: 3, opens: "2026-12-25 09:30:00 local time", dist_km: 0.2 }] };
  // What is drawn: the first whole words that fit, and no mark of a cut. A
  // text put together from several pointers has no limit and stays as it is
  const drawn = resolve(got, there);
  assert.deepEqual(drawn.rows[0].cells, ["Northernmost Upper", "12 min", "Northernmost Upper Terrace Reserve at 09:30", "1.3 km to Northernmost Upper Terrace Reserve", "A sentence of the model's own that is much too long"]);
  assert.equal(drawn.rows[1].cells[0], "Quay");
  assert.equal(drawn.rows[2].cells[0].text, "Northernmost Upper");
  assert.ok(!JSON.stringify(drawn).includes("…"), "nothing drawn ends in an ellipsis");
  // What the answer's form is checked on: the long name is not its fault, the model's own long sentence is
  const form = resolve(got, there, undefined, 0, true);
  assert.equal(form.rows[0].cells[0].length, 24);
  assert.equal(form.rows[2].cells[0].text.length, 24);
  const wrong = checkSchema(schema, form);
  assert.equal(wrong.filter((e) => /rows\.0\.cells\.0|rows\.2/.test(e)).length, 0, wrong.join("; "));
  assert.ok(checkSchema(schema, resolve(data, there)).length > 0, "without the mark a long name is still held against the answer");
  const { shortened } = await import("../src/composer/bind");
  assert.equal(shortened("Quay", 24), "Quay");
  assert.equal(shortened("Harbour Light and Fog Signal Station", 18), "Harbour Light", "not left on a joining word");
  assert.equal(shortened("Quay House - North Landing Stage", 12), "Quay House", "not left on a dash");
  assert.equal(shortened("Northernmost", 8), "Northernmost", "a first word longer than the place stays whole");
  assert.equal(shortened("2026-12-25 09:30:00 +01:00", 12), "2026-12-25 09:30:00 +01:00", "a text with no letters is no name");
  for (const [text, most] of [["Northernmost Upper Terrace Reserve", 24], ["Harbour Light and Fog Signal Station", 18]] as const) assert.ok(text.startsWith(shortened(text, most)) && !shortened(text, most).endsWith(" "));
  assert.equal(held("Quay", 24), "Quay");
  assert.equal(held("Northernmost Upper Terrace Reserve", 24).length, 24);
  assert.equal(pin({ frames: [{ widgets: [{ widget: "header-table", data: { rows: [{ cells: ["{boats.2.pier|8}"] }] } }] }] }, feeds()).frames[0].widgets[0].data.rows[0].cells[0].endsWith("|8}"), true, "a kept answer keeps the limit");
});

test("what a frame's bottom bar says follows the data, and says so when its entry is gone", () => {
  const frame = (to: string) => ({ id: "f", title: "Boats", about: "link" as const, matters: 1 as const, foot: { text: `Pier {boats[to=${to}].pier}, as of {now}`, run: { now: { feed: "limits.0" }, of: 8, unit: "min" } }, widgets: [{ widget: "big-figure", data: { value: "{now}" } }] });
  const drawn = (to: string) => follow({ title: "T", frames: [frame(to)] } as never, feeds()) as unknown as { frames: { foot: unknown; gone?: unknown }[] };
  const there = drawn("Nesby").frames[0];
  assert.deepEqual(there.foot, { text: "Pier 3, as of 13:05", run: { now: 2, of: 8, unit: "min" } });
  assert.equal(there.gone, undefined);
  assert.deepEqual(drawn("Lindo").frames[0].gone, [{ who: "Lindo", there: 0 }]);
});
