import { HeaderTable, SOLID_ARM, type HeaderTableData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A battery bank of our own: four batteries. */
const bank: HeaderTableData = {
  about: "load",
  columns: [
    { id: "name", label: "Battery" },
    { id: "volts", label: "Volts" },
    { id: "amps", label: "Amps" },
    { id: "temp", label: "Temp" },
    { id: "charge", label: "Charge" },
  ],
  rows: [
    { id: "1", cells: ["Front left", "13.31", "+4.2", "21", "86 %"] },
    { id: "2", cells: ["Front right", "13.30", "+4.1", "21", "86 %"] },
    { id: "3", cells: ["Rear left", "13.28", "+3.9", "24", "84 %"] },
    { id: "4", cells: ["Rear right", "13.12", "+1.0", "33", "71 %"], state: "warning" },
  ],
};

/** Every state a row can be in. */
const levels: HeaderTableData = {
  columns: [
    { id: "tank", label: "Tank" },
    { id: "level", label: "Level" },
    { id: "state", label: "State", align: "left" },
  ],
  rows: [
    { id: "a", cells: ["Fresh", "62 %", "Fine"] },
    { id: "b", cells: ["Grey", "71 %", "Concern"], state: "concern" },
    { id: "c", cells: ["Black", "80 %", "Warning"], state: "warning" },
    { id: "d", cells: ["Propane 1", "9 %", "Serious"], state: "serious" },
    { id: "e", cells: ["Propane 2", "0 %", "Crisis"], state: "crisis" },
    { id: "f", cells: ["Hot water", "-", "Waiting on you"], state: "await" },
    { id: "g", cells: ["Spare", "-", "No sensor"], state: "idle" },
  ],
};

/** The most a table may hold: eight columns, and more rows than fit. */
const crowded: HeaderTableData = {
  about: "link",
  columns: ["Stop", "Arrive", "Leave", "Nights", "Site", "Hookups", "Distance", "Booked"].map((label, i) => ({ id: String(i), label })),
  rows: Array.from({ length: 16 }, (_, i) => ({
    id: String(i),
    cells: [`Campground ${i + 1}`, `0${(i % 9) + 1}-12`, `0${(i % 9) + 3}-12`, "2", String(10 + i * 3), i % 2 ? "30 A" : "50 A", `${120 + i * 35} km`, i % 4 ? "Yes" : "No"],
    state: i % 4 ? undefined : ("await" as const),
  })),
};

/** Words at their longest in a narrow table. */
const long: HeaderTableData = {
  about: "mission",
  columns: [
    { id: "a", label: "Reservation" },
    { id: "b", label: "Confirmation" },
    { id: "c", label: "Check-in time" },
  ],
  rows: [
    { id: "1", cells: ["Lakeside campground", "LK-2291-4470", "After 15:00"] },
    { id: "2", cells: ["Harbour ferry, vehicle", "HF-88120-B", "Before 07:40"] },
  ],
};

const empty: HeaderTableData = {
  columns: [
    { id: "a", label: "Fault" },
    { id: "b", label: "Since" },
  ],
  rows: [],
  empty: "No faults",
};

/** Titles in boxes, each over a few columns, as on a tyre chart. */
const boxed: HeaderTableData = {
  about: "load",
  groups: [
    { id: "van", label: "Tow vehicle", span: 3 },
    { id: "trailer", label: "Trailer", span: 3 },
  ],
  columns: [
    { id: "a", label: "Wheel" },
    { id: "b", label: "psi" },
    { id: "c", label: "deg F" },
    { id: "d", label: "Wheel", align: "left" },
    { id: "e", label: "psi" },
    { id: "f", label: "deg F" },
  ],
  rows: [
    { id: "1", cells: ["FL", "44", "88", "FL", "65", "91"] },
    { id: "2", cells: ["FR", "44", "89", "FR", "65", "92"] },
    { id: "3", cells: ["RL", "46", "93", "RL", "64", "94"] },
    { id: "4", cells: ["RR", "46", "92", "RR", "65", "93"] },
  ],
};

/** Every string at its longest in one column, the others short: the long one gets the width. */
const uneven: HeaderTableData = {
  columns: [
    { id: "p", label: "Pitch" },
    { id: "w", label: "Who has it now", align: "left" },
    { id: "n", label: "Nights" },
    { id: "k", label: "Vehicle length" },
  ],
  rows: [
    { id: "a", cells: ["A4", "Northern Rowing Club, 2", "3", "7.4 m"] },
    { id: "b", cells: ["A5", "Waiting for a deposit...", "2", "11 m"], state: "warning" },
    { id: "c", cells: ["A6", "Twenty-four letters here", "5", "9 m"] },
  ],
};

/** Every string at its longest in every column. */
const longest: HeaderTableData = {
  columns: Array.from({ length: 5 }, (_, i) => ({ id: String(i), label: "Fourteen chars" })),
  rows: Array.from({ length: 3 }, (_, i) => ({ id: String(i), cells: Array.from({ length: 5 }, () => "Twenty-four letters here") })),
};

export const demos: Demo[] = [
  {
    name: "A battery bank",
    data: bank,
    element: (
      <DemoFrame title="Batteries" rows={5} about="load">
        {(r) => <HeaderTable row={r.span(0, 4)} rows={5} data={bank} />}
      </DemoFrame>
    ),
  },
  {
    name: "Every state",
    data: levels,
    element: (
      <DemoFrame title="Tanks" rows={5} about="load">
        {(r) => <HeaderTable row={r.span(0, 4)} rows={5} data={levels} />}
      </DemoFrame>
    ),
  },
  {
    name: "Eight columns, and more rows than fit",
    data: crowded,
    size: [120, 44],
    element: (
      <DemoFrame title="Route" rows={6} about="link">
        {(r) => <HeaderTable row={r.span(0, 5)} rows={6} data={crowded} />}
      </DemoFrame>
    ),
  },
  {
    name: "Long words, narrow",
    data: long,
    size: [51, 34],
    element: (
      <DemoFrame title="Booked" rows={4} about="mission" armWidth={SOLID_ARM}>
        {(r) => <HeaderTable row={r.span(0, 3)} rows={4} data={long} />}
      </DemoFrame>
    ),
  },
  {
    name: "One row of the frame: headers alone",
    data: bank,
    size: [62, 24],
    element: (
      <DemoFrame title="Batteries" rows={2} about="load">
        {(r) => <HeaderTable row={r.at(0)} rows={1} data={bank} />}
      </DemoFrame>
    ),
  },
  {
    name: "Empty",
    data: empty,
    size: [62, 30],
    element: (
      <DemoFrame title="Faults" rows={3} about="link">
        {(r) => <HeaderTable row={r.span(0, 2)} rows={3} data={empty} />}
      </DemoFrame>
    ),
  },
  {
    name: "Titles in boxes over the columns",
    data: boxed,
    element: (
      <DemoFrame title="Tyres" rows={5} about="load">
        {(r) => <HeaderTable row={r.span(0, 4)} rows={5} data={boxed} />}
      </DemoFrame>
    ),
  },
  {
    name: "One column of long words among short ones: the columns share the width by what is in them",
    element: (
      <DemoFrame title="Pitches" rows={4} about="mission">
        {(r) => <HeaderTable row={r.span(0, 3)} rows={4} data={uneven} />}
      </DemoFrame>
    ),
    size: [54, 36],
    data: uneven,
  },
  {
    name: "Every string at its longest: figures on two lines of their rows",
    element: (
      <DemoFrame title="Long" rows={6} about="link">
        {(r) => <HeaderTable row={r.span(0, 5)} rows={6} data={longest} />}
      </DemoFrame>
    ),
    size: [70, 46],
    data: longest,
  },
];
