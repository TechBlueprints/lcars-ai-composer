import { DemoFrame, type Demo } from "./demo";
import { LevelBank, type LevelBankData } from "lcars-ai-composer";

/** Sixteen battery cells, in volts: one low, one out of balance, one chosen. */
const volts = [3.31, 3.32, 3.31, 3.3, 3.32, 3.31, 3.19, 3.31, 3.32, 3.33, 3.31, 3.3, 3.42, 3.31, 3.32, 3.31];
const cells: LevelBankData = {
  min: 3.0,
  max: 3.5,
  chosen: 6,
  levels: volts.map((v, i) => ({
    value: v,
    label: String(i + 1).padStart(2, "0"),
    state: v < 3.25 ? "crisis" : v > 3.4 ? "warning" : "normal",
  })),
};

/** The chance of rain for each hour of a day, in percent. */
const chance = [5, 5, 5, 10, 10, 15, 20, 30, 45, 60, 75, 85, 90, 85, 70, 55, 40, 30, 20, 15, 10, 10, 5, 5];
const rain: LevelBankData = {
  levels: chance.map((v, i) => ({ value: v, label: i % 3 === 0 ? String(i).padStart(2, "0") : undefined, state: v >= 80 ? "warning" : "normal" })),
  chosen: 13,
};

/** As the designer drew it: twenty-one sliders all at the top, no labels. */
const full: LevelBankData = { levels: Array.from({ length: 21 }, () => ({ value: 100 })), chosen: 18 };

const most: LevelBankData = {
  levels: Array.from({ length: 32 }, (_, i) => ({ value: i % 7 === 3 ? null : (i * 37) % 101, label: String(i + 1), state: i === 20 ? "serious" : i === 9 ? "await" : "normal" })),
};

const few: LevelBankData = {
  levels: [
    { value: 62, label: "FR" },
    { value: 31, label: "GR", state: "active" },
    { value: 8, label: "BL", state: "concern" },
    { value: null, label: "LP" },
  ],
};

export const demos: Demo[] = [
  {
    name: "Sixteen readings of one kind, three rows high: one low and chosen, one high, labels on the bottom bar",
    element: (
      <DemoFrame title="Cells" rows={3} about="load">
        {(r) => <LevelBank row={r.span(0, 2)} data={cells} />}
      </DemoFrame>
    ),
    size: [80, 36],
    data: cells,
  },
  {
    name: "Twenty-four readings in order, with a label on every third",
    element: (
      <DemoFrame title="Rain by the hour" rows={4} about="link">
        {(r) => <LevelBank row={r.span(0, 3)} data={rain} />}
      </DemoFrame>
    ),
    size: [110, 42],
    data: rain,
  },
  {
    name: "As measured: twenty-one sliders all at the top, one chosen, no labels",
    element: (
      <DemoFrame title="Bank" rows={3} about="link">
        {(r) => <LevelBank row={r.span(0, 2)} data={full} />}
      </DemoFrame>
    ),
    size: [80, 36],
    data: full,
  },
  {
    name: "The most it takes, in a narrow frame: thirty-two sliders drawn thinner, some with no reading, labels given up",
    element: (
      <DemoFrame title="All" rows={3} about="load">
        {(r) => <LevelBank row={r.span(0, 2)} data={most} />}
      </DemoFrame>
    ),
    size: [56, 36],
    data: most,
  },
  {
    name: "The fewest: four sliders keep their size, and the frame is only as long as they need",
    element: (
      <DemoFrame title="Tanks" rows={3} about="load">
        {(r) => <LevelBank row={r.span(0, 2)} data={few} />}
      </DemoFrame>
    ),
    size: [56, 36],
    data: few,
  },
];
