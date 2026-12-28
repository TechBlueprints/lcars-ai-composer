import { DemoFrame, type Demo } from "./demo";
import { SlotRows, type SlotRowsData } from "lcars-ai-composer";

/** Which nights each pitch of a campground is free, over a month. */
const nights: SlotRowsData = {
  columns: 31,
  figure: "count",
  marks: [
    { at: 0, label: "1" },
    { at: 4, label: "Fri 5" },
    { at: 11, label: "Fri 12" },
    { at: 18, label: "Fri 19" },
    { at: 25, label: "Fri 26" },
  ],
  rows: [
    { name: "Pitch 04", filled: [[0, 3], [7, 10], [14, 17], [21, 24], [28, 30]] },
    { name: "Pitch 07", filled: [[2, 2], [15, 15]], state: "warning" },
    { name: "Pitch 11", filled: [[0, 30]] },
    { name: "Pitch 12", filled: [], state: "crisis" },
    { name: "Pitch 18", filled: [[8, 11], [20, 27]] },
  ],
};

/** As counted on film: nine rows of 31 by 4, some all but gone, some coming back, some whole. */
const scatter = (share: number, seed: number): Array<[number, number]> => {
  const out: Array<[number, number]> = [];
  let x = seed;
  for (let i = 0; i < 124; i++) {
    x = (x * 16807) % 2147483647;
    if (x / 2147483647 < share) out.push([i, i]);
  }
  return out;
};
const filmed: SlotRowsData = {
  columns: 31,
  lines: 4,
  figure: "none",
  rows: [
    { name: "417", filled: [[0, 123]] },
    { name: "028", filled: [[0, 123]] },
    { name: "350", filled: scatter(0.92, 31), state: "active" },
    { name: "602", filled: [[0, 123]] },
    { name: "194", filled: scatter(0.15, 11), state: "crisis" },
    { name: "233", filled: scatter(0.6, 7), state: "active" },
    { name: "710", filled: scatter(0.17, 97), state: "crisis" },
    { name: "586", filled: [[0, 123]] },
    { name: "941", filled: scatter(0.13, 5), state: "crisis" },
  ],
};

/** The quarter hours each link was up, so far today. */
const links: SlotRowsData = {
  columns: 24,
  lines: 4,
  until: 58,
  marks: [0, 6, 12, 18].map((h) => ({ at: h, label: String(h).padStart(2, "0") })),
  rows: [
    { name: "Satellite", filled: [[0, 57]] },
    { name: "Cellular 1", filled: [[0, 21], [26, 57]], state: "normal" },
    { name: "Cellular 2", filled: [[0, 8], [30, 31]], state: "crisis" },
    { name: "Campground", filled: null },
  ],
};

/** The most it takes: 62 columns, more rows than room, long names, runs that overlap and run over the end. */
const most: SlotRowsData = {
  columns: 62,
  lines: 4,
  marks: Array.from({ length: 12 }, (_, i) => ({ at: i * 5, label: `Wk ${i + 1}` })),
  rows: Array.from({ length: 12 }, (_, i) => ({
    name: ["Water pump", "Furnace fan", "Front cabin", "A"][i % 4],
    filled: [[i * 3, i * 20 + 6], [i * 9, i * 9 + 40], [200, 900 + i]] as Array<[number, number]>,
    state: (["normal", "active", "concern", "serious", "await", "idle", "normal", "warning", "normal", "crisis", "normal", "normal"] as const)[i],
  })),
};

const none: SlotRowsData = { columns: 7, rows: [], empty: "No pitches found" };
const week: SlotRowsData = {
  columns: 7,
  lines: 2,
  rows: [
    { name: "Dishes", filled: [[0, 6], [8, 13]] },
    { name: "Bins", filled: [[0, 13]] },
  ],
};

/** Every string as long as the schema lets it be, in little room. */
const whole: SlotRowsData = {
  columns: 14,
  rows: [
    { name: "Pitch by oak", filled: [[0, 3], [7, 10]] },
    { name: "Thunderstorm", filled: [[2, 12]], state: "warning" },
    { name: "Long, narrow", filled: [[0, 13]] },
  ],
};

export const demos: Demo[] = [
  {
    name: "One row a pitch, one slot a night: which nights are free, with a count and the Fridays marked",
    element: (
      <DemoFrame title="Free nights" rows={6} about="mission">
        {(r) => <SlotRows row={r.span(0, 5)} rows={6} data={nights} />}
      </DemoFrame>
    ),
    size: [80, 44],
    data: nights,
  },
  {
    name: "As counted on film: nine rows of 31 by 4; red ones all but gone, two coming back with a bright line passing, the rest whole",
    element: (
      <DemoFrame title="Nine rows" rows={9} about="link">
        {(r) => <SlotRows row={r.span(0, 8)} rows={9} data={filmed} />}
      </DemoFrame>
    ),
    size: [57, 59],
    data: filmed,
  },
  {
    name: "Quarter hours in columns of an hour: the slots still to come are dots, and count for nothing",
    element: (
      <DemoFrame title="Links today" rows={5} about="link">
        {(r) => <SlotRows row={r.span(0, 4)} rows={5} data={links} />}
      </DemoFrame>
    ),
    size: [74, 39],
    data: links,
  },
  {
    name: "The most it takes, in a narrow frame: 62 columns by 4, twelve rows in seven rows of room, words that would meet left out",
    element: (
      <DemoFrame title="All" rows={7} about="load">
        {(r) => <SlotRows row={r.span(0, 6)} rows={7} data={most} />}
      </DemoFrame>
    ),
    size: [62, 49],
    data: most,
  },
  {
    name: "One row of room for five things: the first, and how many more",
    element: (
      <DemoFrame title="Free nights" rows={2} about="mission">
        {(r) => <SlotRows row={r.span(1, 1)} rows={1} data={nights} />}
      </DemoFrame>
    ),
    size: [80, 24],
    data: nights,
  },
  {
    name: "Few slots: a week of two halves a day. The figure stands by its strip",
    element: (
      <DemoFrame title="Chores" rows={2} about="mission">
        {(r) => <SlotRows row={r.span(0, 1)} rows={2} data={week} />}
      </DemoFrame>
    ),
    size: [66, 24],
    data: week,
  },
  {
    name: "Nothing to show",
    element: (
      <DemoFrame title="Free nights" rows={2} about="mission">
        {(r) => <SlotRows row={r.span(0, 1)} rows={2} data={none} />}
      </DemoFrame>
    ),
    size: [66, 24],
    data: none,
  },
  {
    name: "Names at their longest in a narrow frame: smaller, and whole",
    element: (
      <DemoFrame title="Pitches" rows={3} about="mission">
        {(r) => <SlotRows row={r.span(0, 2)} rows={3} data={whole} />}
      </DemoFrame>
    ),
    size: [50, 32],
    data: whole,
  },
];
