import { DemoFrame, type Demo } from "./demo";
import { FlatScale, type FlatScaleData } from "lcars-ai-composer";

const line: FlatScaleData = {
  scales: [
    {
      name: "Water line pressure",
      value: 47,
      unit: "psi",
      max: 100,
      zones: [
        { from: 0, to: 30, state: "crisis" },
        { from: 30, to: 40, state: "warning" },
        { from: 40, to: 65, state: "normal" },
        { from: 65, to: 100, state: "crisis" },
      ],
      marks: [{ at: 60, label: "Regulator" }],
    },
  ],
};
const low: FlatScaleData = { scales: [{ ...line.scales[0], value: 34 }] };

const road: FlatScaleData = {
  scales: [
    {
      name: "Miles to the pass",
      value: 212,
      min: 0,
      max: 410,
      marks: [{ at: 188, label: "Fuel" }, { at: 305, label: "Lunch" }, { at: 402, label: "Camp", state: "active" }],
    },
    {
      name: "Climb",
      value: 5200,
      unit: "ft",
      min: 0,
      max: 9000,
      marks: [{ at: 8740, label: "Summit" }],
    },
  ],
};

const most: FlatScaleData = {
  scales: [
    { name: "Refrigerator, rear shelf", value: 51, unit: "°", min: 20, max: 60, zones: [{ from: 45, to: 60, state: "crisis" }, { from: 41, to: 45, state: "warning" }, { from: 34, to: 41, state: "normal" }, { from: 20, to: 34, state: "crisis" }], marks: [{ at: 40, label: "Upper limit" }, { at: 41, label: "Warned" }, { at: 38, label: "Yesterday" }, { at: 20, label: "Lowest" }] },
    { name: "Alternator", value: null, unit: "A", max: 80, zones: [{ from: 0, to: 60, state: "normal" }, { from: 60, to: 80, state: "warning" }] },
    { name: "Outside", value: -14, unit: "°", min: -40, max: 40 },
    { name: "Hours of quiet", value: 27, text: "Too long", max: 24, zones: [{ from: 0, to: 20, state: "normal" }, { from: 20, to: 24, state: "warning" }] },
  ],
};

/** Every string as long as the schema lets it be, in little room. */
const whole: FlatScaleData = {
  scales: [
    { ...line.scales[0], name: "Water pressure behind the filter", text: "47.25 psi" },
    { ...line.scales[0], name: "Gas pressure after the regulator", text: "11 inches", value: 34 },
  ],
};

export const demos: Demo[] = [
  {
    name: "One reading on a scale with its good and bad ranges, and a mark where it should be",
    element: (
      <DemoFrame title="Water line" rows={3} about="load">
        {(r) => <FlatScale row={r.span(0, 1)} data={line} />}
      </DemoFrame>
    ),
    size: [100, 30],
    data: line,
  },
  {
    name: "The reading in a range worth watching",
    element: (
      <DemoFrame title="Water line" rows={3} about="load">
        {(r) => <FlatScale row={r.span(0, 1)} data={low} />}
      </DemoFrame>
    ),
    size: [100, 30],
    data: low,
  },
  {
    name: "Two scales with no ranges, only places on the way",
    element: (
      <DemoFrame title="The way there" rows={5} about="mission">
        {(r) => <FlatScale row={r.span(0, 4)} data={road} />}
      </DemoFrame>
    ),
    size: [110, 40],
    data: road,
  },
  {
    name: "The most it takes: four scales; names that would touch, no reading, below nothing, past its end",
    element: (
      <DemoFrame title="All four" rows={8} about="load">
        {(r) => <FlatScale row={r.span(0, 7)} data={most} />}
      </DemoFrame>
    ),
    size: [90, 56],
    data: most,
  },
  {
    name: "Three rows for four scales: the figures go, then the last scales, and a line says how many",
    element: (
      <DemoFrame title="All four" rows={3} about="load">
        {(r) => <FlatScale row={r.span(0, 2)} data={most} />}
      </DemoFrame>
    ),
    size: [64, 30],
    data: most,
  },
  {
    name: "Names and readings at their longest in a narrow frame: smaller, and whole",
    element: (
      <DemoFrame title="Pressure" rows={4} about="load">
        {(r) => <FlatScale row={r.span(0, 3)} data={whole} />}
      </DemoFrame>
    ),
    size: [40, 38],
    data: whole,
  },
];
