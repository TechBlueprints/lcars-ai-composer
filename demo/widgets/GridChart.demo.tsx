import { GridChart, type GridChartData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { demoGround } from "./demoGround";

/** A campground of our own invention. */
const campground: GridChartData = {
  columns: 12,
  rows: 8,
  areas: [
    { id: "north", name: "North loop", cells: ["B1:E3"], shade: 0 },
    { id: "east", name: "East loop", cells: ["G1:K3", "J4:K4"], shade: 2 },
    { id: "meadow", name: "Meadow", cells: ["F5:H6"], state: "idle" },
    { id: "lake", name: "Lake", cells: ["B6:D8", "E7:E8"], shade: 1 },
    { id: "low", name: "Wet ground", cells: ["I6:L8"], state: "warning" },
  ],
  places: [
    { id: "gate", name: "Gate", at: "A5", rank: "major" },
    { id: "office", name: "Office", at: "C5" },
    { id: "ours", name: "Our site", at: "H2", rank: "major", state: "active", tag: "14" },
    { id: "bath", name: "Bathhouse", at: "D2" },
    { id: "water", name: "Water", at: "F4", dx: 0.2 },
    { id: "dump", name: "Dump station", at: "A7", state: "await", tag: "Book" },
    { id: "ramp", name: "Boat ramp", at: "D7" },
    { id: "trail", name: "Trailhead", at: "L2" },
    { id: "ford", name: "Ford", at: "J7", state: "crisis" },
  ],
  route: { stops: ["gate", "office", "F5", "F2", "ours"] },
  legend: [{ label: "Loop" }, { label: "Lake", shade: 1 }, { label: "Closed", state: "idle" }, { label: "Warning", state: "warning" }],
  scale: { cells: 2, label: "100 m" },
};

/** Every state an area and a place can be in. */
const levels: GridChartData = {
  columns: 8,
  rows: 4,
  areas: [
    { id: "a", name: "Fine", cells: ["A1:B2"] },
    { id: "b", name: "In use", cells: ["C1:D2"], state: "active" },
    { id: "c", name: "Warning", cells: ["E1:F2"], state: "warning" },
    { id: "d", name: "Crisis", cells: ["G1:H2"], state: "crisis" },
    { id: "e", name: "Off", cells: ["A3:B4"], state: "idle" },
    { id: "f", name: "Concern", cells: ["C3:D4"], state: "concern" },
    { id: "g", name: "Serious", cells: ["E3:F4"], state: "serious" },
    { id: "h", name: "Waiting", cells: ["G3:H4"], state: "await" },
  ],
  places: [
    { id: "1", name: "Pump", at: "A2", dy: 0.8 },
    { id: "2", name: "Pump", at: "C2", dy: 0.8, state: "active", tag: "On" },
    { id: "3", name: "Pump", at: "E2", dy: 0.8, state: "warning", tag: "Hot" },
    { id: "4", name: "Pump", at: "H2", dx: 0.8, dy: 0.8, state: "crisis", tag: "Fault" },
    { id: "5", name: "Pump", at: "A4", dy: 0.8, state: "idle" },
    { id: "8", name: "Pump", at: "H4", dx: 0.8, dy: 0.8, state: "await", tag: "Reset" },
  ],
};

/** The most a chart may hold: 26 by 20 cells, forty places. */
const crowded: GridChartData = {
  columns: 26,
  rows: 20,
  areas: [
    { id: "w", name: "West car park", cells: ["A1:H12"] },
    { id: "e", name: "East car park, overflow", cells: ["N3:Z14"], shade: 2 },
    { id: "s", name: "Service yard", cells: ["F15:R20"], state: "idle" },
  ],
  places: Array.from({ length: 40 }, (_, i) => ({
    id: `p${i}`,
    name: i % 8 === 0 ? `Charging bay ${i / 8 + 1} north` : `Row ${i + 1}`,
    at: `${"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[(i * 7) % 26]}${((i * 3) % 20) + 1}`,
    rank: i % 8 === 0 ? ("major" as const) : ("minor" as const),
    state: i === 16 ? ("active" as const) : undefined,
  })),
  route: { stops: ["p0", "p8", "p16", "N13"] },
  legend: [{ label: "Car park" }, { label: "Overflow", shade: 2 }, { label: "Staff only", state: "idle" }],
  scale: { cells: 5, label: "50 m" },
};

/** A small grid with names too long for their room. */
const long: GridChartData = {
  columns: 3,
  rows: 2,
  areas: [{ id: "a", name: "Upper storage and tools", cells: ["A1"] }, { id: "b", name: "Bed", cells: ["B1:C2"], shade: 1 }],
  places: [
    { id: "x", name: "Fire extinguisher (kitchen)", at: "C1", rank: "major", tag: "Check", state: "warning" },
    { id: "y", name: "First aid kit, upper shelf", at: "A2" },
  ],
};

/** Two columns: no room for a long name on one line, and one of them is in trouble. */
const narrow: GridChartData = {
  columns: 2,
  rows: 12,
  places: [
    { id: "a", name: "Water heater bypass valve 2", at: "B3", state: "warning" },
    { id: "b", name: "Grey tank outlet", at: "A6", rank: "major" },
    { id: "c", name: "Propane changeover regulator", at: "A9" },
    { id: "d", name: "Pump", at: "B10", state: "warning" },
  ],
};

const empty: GridChartData = { columns: 10, rows: 6, empty: "No sites yet" };

/** The same campground laid over a picture of it: smoke drifting in from
 *  the west thins out cell by cell, a block is picked out, and two plates
 *  name the halves. */
const overGround: GridChartData = {
  columns: 12,
  rows: 8,
  ground: { src: demoGround, dim: 0.35 },
  bands: [
    { from: "A", to: "F", label: "West side" },
    { from: "G", to: "L", label: "East side" },
  ],
  areas: [
    { id: "smoke", name: "Smoke", cells: ["A3:E7"], fringe: ["F3:F7", "A2:E2", "A8:E8", "G4:G6"], state: "warning" },
    { id: "ours", cells: ["I4"], state: "active" },
    { id: "full", cells: ["J3", "K4", "H5"], state: "idle" },
  ],
  places: [
    { id: "site", name: "Our site", at: "I4", rank: "major", state: "active", tag: "14" },
    { id: "gate", name: "Gate", at: "A5", rank: "major" },
    { id: "ramp", name: "Boat ramp", at: "C7" },
  ],
  chosen: { cells: "H3:K6", label: "East loop" },
  legend: [{ label: "Smoke", state: "warning" }, { label: "Ours", state: "active" }, { label: "Taken", state: "idle" }],
  scale: { cells: 2, label: "100 m" },
};

export const demos: Demo[] = [
  {
    name: "A campground: tinted areas, named places, a route from the gate, a legend and a scale",
    element: (
      <DemoFrame title="Pine Hollow campground" rows={10} about="link" labels={false}>
        {(r) => <GridChart row={r.span(0, 9)} data={campground} />}
      </DemoFrame>
    ),
    size: [104, 70],
    data: campground,
  },
  {
    name: "Every state of an area and of a place",
    element: (
      <DemoFrame title="States" rows={7} about="load" labels={false}>
        {(r) => <GridChart row={r.span(0, 6)} data={levels} />}
      </DemoFrame>
    ),
    size: [104, 56],
    data: levels,
  },
  {
    name: "The most it may hold: 26 by 20 cells and forty places. Past 24 places a minor one is a dot without its name",
    element: (
      <DemoFrame title="Car parks" rows={10} about="link" labels={false}>
        {(r) => <GridChart row={r.span(0, 9)} data={crowded} />}
      </DemoFrame>
    ),
    size: [104, 70],
    data: crowded,
  },
  {
    name: "Over a picture of the ground: washes that thin out at the edge, single cells, title plates and a block picked out",
    element: (
      <DemoFrame title="Pine Hollow, from above" rows={10} about="link" labels={false}>
        {(r) => <GridChart row={r.span(0, 9)} data={overGround} />}
      </DemoFrame>
    ),
    size: [104, 70],
    data: overGround,
  },
  {
    name: "Long names in little room are drawn smaller, never cut",
    element: (
      <DemoFrame title="Trailer, front" rows={6} about="load" labels={false}>
        {(r) => <GridChart row={r.span(0, 5)} data={long} />}
      </DemoFrame>
    ),
    size: [62, 48],
    data: long,
  },
  {
    name: "Two columns wide: a place in trouble whose name is too long for one line has it on two; another that long is counted",
    element: (
      <DemoFrame title="Service bay" rows={12} about="load" labels={false}>
        {(r) => <GridChart row={r.span(0, 11)} data={narrow} />}
      </DemoFrame>
    ),
    size: [40, 80],
    data: narrow,
  },
  {
    name: "A chart with nothing on it says so",
    element: (
      <DemoFrame title="Sites" rows={5} about="link" labels={false}>
        {(r) => <GridChart row={r.span(0, 4)} data={empty} />}
      </DemoFrame>
    ),
    size: [62, 40],
    data: empty,
  },
];
