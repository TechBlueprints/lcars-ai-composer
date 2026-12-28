import { DemoFrame, type Demo } from "./demo";
import { ZoneScale, type ZoneScaleData } from "lcars-ai-composer";

/** Three readings of a cold store, each with its own unit and ranges. */
const store: ZoneScaleData = {
  scales: [
    {
      name: "Fridge",
      value: 38,
      unit: "°",
      min: 20,
      max: 60,
      zones: [
        { from: 45, to: 60, state: "crisis", label: "Too warm" },
        { from: 41, to: 45, state: "warning", label: "Warm" },
        { from: 34, to: 41, state: "normal", label: "Safe" },
        { from: 20, to: 34, state: "crisis", label: "Freezing" },
      ],
    },
    {
      name: "Humidity",
      value: 71,
      unit: "%",
      zones: [
        { from: 80, to: 100, state: "crisis", label: "Wet" },
        { from: 65, to: 80, state: "warning", label: "Damp" },
        { from: 30, to: 65, state: "normal", label: "Good" },
        { from: 0, to: 30, state: "warning", label: "Dry" },
      ],
    },
    {
      name: "Battery",
      value: 11.62,
      unit: "V",
      min: 11,
      max: 15,
      about: "load",
      zones: [
        { from: 14.6, to: 15, state: "crisis", label: "Over" },
        { from: 13.2, to: 14.6, state: "normal", label: "Charging" },
        { from: 12.2, to: 13.2, state: "normal", label: "Rested" },
        { from: 11.8, to: 12.2, state: "warning", label: "Low" },
        { from: 11, to: 11.8, state: "crisis", label: "Flat" },
      ],
    },
  ],
};

/** As counted on the filmed scale: the same ranges and the same level. */
const filmed: ZoneScaleData = {
  scales: [
    {
      name: "As counted",
      value: 64,
      zones: [
        { from: 78, to: 97, state: "crisis" },
        { from: 67, to: 77, state: "warning" },
        { from: 37, to: 65, state: "normal" },
        { from: 20, to: 36, state: "warning" },
        { from: 0, to: 19, state: "idle" },
      ],
    },
  ],
};

/** The most it takes: six scales, long names, large and small numbers, no reading, a reading past the end. */
const tyre = (value: number | null, name: string) => ({
  name,
  value,
  unit: "psi",
  min: 40,
  max: 100,
  zones: [
    { from: 90, to: 100, state: "crisis" as const, label: "Too hard" },
    { from: 70, to: 90, state: "normal" as const, label: "Good" },
    { from: 60, to: 70, state: "concern" as const, label: "Soft" },
    { from: 40, to: 60, state: "serious" as const, label: "Flat" },
  ],
});
const most: ZoneScaleData = {
  scales: [
    tyre(81, "Front near"),
    tyre(66, "Front far"),
    tyre(52, "Rear offside"),
    tyre(null, "Rear far"),
    { name: "Metered", value: 88888, unit: "kWh", min: -20000, max: 99999, step: 1, zones: [{ from: -20000, to: 0, state: "idle" }, { from: 0, to: 99999, state: "normal" }] },
    { name: "Leak", value: 9, unit: "mA", min: 0, max: 0.5, zones: [{ from: 0.3, to: 0.5, state: "crisis" }, { from: 0, to: 0.3, state: "normal" }] },
  ],
};

/** Ranges out of order, one over another, one past the end and a gap: put in order, cut and left bare. */
const untidy: ZoneScaleData = {
  scales: [
    {
      name: "Water",
      value: 24,
      unit: "psi",
      min: -10,
      max: 90,
      zones: [
        { from: 50, to: 55, state: "warning", label: "High" },
        { from: 55, to: 140, state: "crisis", label: "Shut off now" },
        { from: 30, to: 50, state: "normal", label: "Good" },
        { from: 10, to: 35, state: "warning", label: "Weak" },
      ],
    },
    { name: "Heater", value: 0, unit: "°", max: 160, zones: [{ from: 0, to: 60, state: "idle", label: "Off" }, { from: 100, to: 130, state: "normal", label: "Hot" }, { from: 130, to: 160, state: "crisis", label: "Scalding" }] },
  ],
};

/** Every string as long as the schema lets it be, in little room. */
const whole: ZoneScaleData = {
  scales: [
    { ...store.scales[0], name: "Rear freezer", text: "38.25 deg" },
    { ...store.scales[1], name: "Condensation", text: "71 of 100" },
  ],
};

export const demos: Demo[] = [
  {
    name: "Three readings, each on its own scale: one good, one worth watching, one bad",
    element: (
      <DemoFrame title="Cold store" rows={6} about="load">
        {(r) => <ZoneScale row={r.span(0, 5)} data={store} />}
      </DemoFrame>
    ),
    size: [84, 44],
    data: store,
  },
  {
    name: "As counted on film: the ranges and the level of the original, in a frame of its height",
    element: (
      <DemoFrame title="One scale" rows={10} about="link">
        {(r) => <ZoneScale row={r.span(0, 9)} data={filmed} />}
      </DemoFrame>
    ),
    size: [36, 62],
    data: filmed,
  },
  {
    name: "The most it takes in the least room: six scales, words given up, one with no reading, one past its end",
    element: (
      <DemoFrame title="All six" rows={5} about="load">
        {(r) => <ZoneScale row={r.span(0, 4)} data={most} />}
      </DemoFrame>
    ),
    size: [74, 39],
    data: most,
  },
  {
    name: "Untidy ranges: out of order, overlapping, past the end, with a gap; a scale that goes below nothing",
    element: (
      <DemoFrame title="Two" rows={6} about="load">
        {(r) => <ZoneScale row={r.span(0, 5)} data={untidy} />}
      </DemoFrame>
    ),
    size: [70, 44],
    data: untidy,
  },
  {
    name: "Two rows of room: no scale, each name over its reading",
    element: (
      <DemoFrame title="Cold store" rows={2} about="load">
        {(r) => <ZoneScale row={r.span(0, 1)} data={store} />}
      </DemoFrame>
    ),
    size: [84, 24],
    data: store,
  },
  {
    name: "Six scales where there is width for five: the first, and how many are left out",
    element: (
      <DemoFrame title="Tyres" rows={6} about="load">
        {(r) => <ZoneScale row={r.span(0, 5)} data={most} />}
      </DemoFrame>
    ),
    size: [66, 44],
    data: most,
  },
  {
    name: "Names and readings at their longest in a narrow frame",
    element: (
      <DemoFrame title="Store" rows={7} about="load">
        {(r) => <ZoneScale row={r.span(0, 6)} data={whole} />}
      </DemoFrame>
    ),
    size: [40, 56],
    data: whole,
  },
];
