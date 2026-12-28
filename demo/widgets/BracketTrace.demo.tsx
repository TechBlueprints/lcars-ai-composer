import { BracketTraces, type BracketTraceData, type Trace } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** Made-up readings that are the same every time: a steady wobble with a
 *  swell in the middle. */
function swell(count: number, seed: number, base: number, peak: number, at = 0.5, wide = 0.12): number[] {
  let s = seed;
  const noise = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  return Array.from({ length: count }, (_, i) => {
    const x = i / (count - 1 || 1);
    const hump = Math.exp(-(((x - at) / wide) ** 2));
    return Math.round((base * (0.6 + 0.4 * Math.abs(noise())) + peak * hump * (0.7 + 0.3 * Math.abs(noise()))) * 10) / 10;
  });
}

/** A day's curve: low at night, a dome by day. */
function dome(count: number, low: number, high: number, seed: number): number[] {
  let s = seed;
  const noise = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
  return Array.from({ length: count }, (_, i) => {
    const x = i / (count - 1);
    const sun = Math.max(0, Math.sin((x - 0.25) * 2 * Math.PI * 0.95));
    return Math.round((low + (high - low) * sun * (0.9 + 0.1 * noise())) * 10) / 10;
  });
}

// A trailer on the road: three things it feels, one of them too much
const road: BracketTraceData = {
  traces: [
    { id: "wind", name: "Crosswind", figure: "14 MPH", values: swell(40, 7, 6, 18), scale: { min: 0, max: 40, steps: 2 } },
    { id: "sway", name: "Sway", figure: "1.2 DEG", values: swell(40, 21, 0.5, 2.2, 0.45), scale: { min: 0, max: 4, steps: 2 } },
    {
      id: "hitch",
      name: "Hitch load",
      figure: "940 LB",
      state: "crisis",
      values: swell(40, 3, 240, 720, 0.5, 0.2),
      scale: { min: 0, max: 1000, steps: 2 },
    },
  ],
};

// One long trace, with the part being looked at between the brackets
const gusts: Trace = {
  id: "gusts",
  name: "Wind at the awning, last hour",
  figure: "31 MPH",
  state: "warning",
  values: swell(90, 11, 7, 30, 0.42, 0.09),
  scale: { min: 0, max: 40, steps: 2 },
  span: [0.24, 0.6],
  limits: [
    { level: 20, state: "warning" },
    { level: 32, state: "crisis" },
  ],
  rings: [38, 71],
};
const watch: BracketTraceData = { traces: [gusts] };

// A line against its scale, with ranges below it and a pointer at now
const battery: BracketTraceData = {
  traces: [
    {
      id: "volts",
      name: "Battery, today",
      figure: "12.1 V",
      kind: "line",
      state: "warning",
      values: [13.2, 13.1, 13.0, 12.9, 12.8, 12.8, 12.7, 12.9, 13.3, 13.6, 13.8, 13.7, 13.4, 13.1, 12.9, 12.7, 12.5, 12.4, 12.3, 12.2, 12.1],
      scale: { min: 11, max: 14, steps: 3 },
      limits: [
        { level: 12.2, state: "warning", side: "below" },
        { level: 11.6, state: "crisis", side: "below" },
      ],
      pointer: 12.1,
      rings: [20],
    },
    {
      id: "solar",
      name: "Solar, today",
      figure: "410 W",
      kind: "bars",
      values: dome(24, 0, 640, 5),
      scale: { min: 0, max: 800, steps: 4 },
      pointer: 410,
    },
  ],
};

// Four across, with long names, in every other state
const states: BracketTraceData = {
  traces: [
    { id: "a", name: "Fresh water pump pressure", figure: "42 PSI", state: "active", values: swell(30, 2, 20, 30), scale: { min: 0, max: 60, steps: 3 } },
    { id: "b", name: "Generator", figure: "ASK", state: "await", kind: "bars", values: dome(18, 2, 30, 9), scale: { min: 0, max: 40, steps: 2 } },
    { id: "c", name: "Shore power", figure: "OFF", state: "idle", kind: "line", values: [0, 0, 0, 0, 0, 0], scale: { min: 0, max: 50, steps: 2 } },
    { id: "d", name: "Grey tank sensor", values: [], scale: { min: 0, max: 100, steps: 2 } },
  ],
  empty: "No signal",
};

// More values than there are bars for, one value, and no trace at all
const limits: BracketTraceData = {
  traces: [
    { id: "many", name: "240 readings", figure: "96 BARS", values: swell(240, 17, 10, 60, 0.6, 0.2), scale: { min: 0, max: 100, steps: 2 } },
    { id: "one", name: "One reading", figure: "-2.5", kind: "line", values: [-2.5], scale: { min: -5, max: 5, steps: 4 }, pointer: -2.5 },
  ],
};
const none: BracketTraceData = { traces: [], empty: "No readings" };

/** Names and figures as long as the schema lets them be, four across a narrow frame. */
const longest: BracketTraceData = {
  traces: ["Fresh water pump in the rear bay", "Generator under the kitchen seat", "Thirty-two letters of one trace.", "Shore power at the far pedestal"].map((name, i) => ({
    id: `x${i}`, name, figure: ["1013.2 HPA", "98.6 PSI", "12.75 KW", "OFF"][i], values: i === 3 ? [] : swell(24, 3 + i, 20, 60), scale: { min: 0, max: 100, steps: 2 },
  })),
  empty: "None since noon.",
};

export const demos: Demo[] = [
  {
    name: "Three readings side by side, one over its limit",
    element: (
      <DemoFrame title="On the road" rows={5} about="link">
        {(r) => <BracketTraces row={r.span(0, 4)} rows={5} data={road} />}
      </DemoFrame>
    ),
    size: [96, 44],
    data: road,
  },
  {
    name: "One long trace: the brackets stand round a part of it, two places are ringed, the scale shows its ranges",
    element: (
      <DemoFrame title="Awning watch" rows={5} about="link">
        {(r) => <BracketTraces row={r.span(0, 4)} rows={5} data={watch} />}
      </DemoFrame>
    ),
    size: [96, 44],
    data: watch,
  },
  {
    name: "A line with low ranges and a pointer; bars from the foot",
    element: (
      <DemoFrame title="Power" rows={6} about="load">
        {(r) => <BracketTraces row={r.span(0, 5)} rows={6} data={battery} />}
      </DemoFrame>
    ),
    size: [96, 48],
    data: battery,
  },
  {
    name: "Four across: in use, waiting on a person, off, and one with no values. Long names are drawn smaller",
    element: (
      <DemoFrame title="Systems" rows={4} about="load">
        {(r) => <BracketTraces row={r.span(0, 3)} rows={4} data={states} />}
      </DemoFrame>
    ),
    size: [110, 40],
    data: states,
  },
  {
    name: "240 values are gathered into 96 bars; one value is a level line",
    element: (
      <DemoFrame title="Limits" rows={4} about="link">
        {(r) => <BracketTraces row={r.span(0, 3)} rows={4} data={limits} />}
      </DemoFrame>
    ),
    data: limits,
  },
  {
    name: "Three rows, the least: two for the window and one for its name. And an empty list",
    element: (
      <DemoFrame title="Small" rows={3} about="link">
        {(r) => <BracketTraces row={r.span(0, 2)} rows={3} data={none} />}
      </DemoFrame>
    ),
    size: [44, 30],
    data: none,
  },
  {
    name: "Names at their longest, four across a narrow frame: three lines in the row for the name",
    element: (
      <DemoFrame title="Long" rows={4} about="load">
        {(r) => <BracketTraces row={r.span(0, 3)} rows={4} data={longest} />}
      </DemoFrame>
    ),
    size: [66, 40],
    data: longest,
  },
];
