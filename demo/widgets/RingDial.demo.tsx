import { RingDial, type RingDialData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const water: RingDialData = {
  level: 0.62,
  value: "62",
  unit: "%",
  label: "Fresh water",
  marks: [{ at: 0.2, label: "Fill soon" }],
};
const load: RingDialData = {
  level: 0.84,
  value: "25.2",
  unit: "A",
  label: "Shore power draw",
  segments: 30,
  state: "warning",
  marks: [
    { at: 0.8, label: "Shed loads" },
    { at: 1, label: "Breaker, 30 A", state: "crisis" },
  ],
};
const hot: RingDialData = { level: 0.97, value: "211", unit: "F", label: "Transmission", segments: 12, state: "crisis", marks: [{ at: 0.9, state: "crisis" }] };
const bare: RingDialData = { level: 0.4 };
const off: RingDialData = { level: 0, value: "--", unit: "PSI", label: "Tyre, left rear, no sensor heard for an hour", state: "idle" };
const limits: RingDialData = {
  level: 0.71,
  value: "71",
  unit: "%",
  label: "Grey water",
  marks: [
    { at: 0.6, label: "Empty at a full stop" },
    { at: 0.9, label: "Stop the long shower", state: "crisis" },
  ],
};
const wide: RingDialData = { level: 0.5, value: "12480", unit: "WH", label: "Made today", segments: 36 };

/** Every string as long as the schema lets it be, in little room. */
const whole: RingDialData = {
  level: 0.71,
  value: "12480",
  unit: "gals",
  label: "Grey water in both tanks since Monday, 7 o'clock",
  marks: [
    { at: 0.5, label: "Empty at a full stop" },
    { at: 0.7, label: "Shorter showers now." },
    { at: 0.9, label: "Stop the long shower", state: "crisis" },
  ],
};

export const demos: Demo[] = [
  {
    name: "Three rows high: a level with one limit marked",
    element: (
      <DemoFrame title="Tanks" rows={3} about="load">
        {(r) => <RingDial row={r.span(0, 2)} data={water} />}
      </DemoFrame>
    ),
    size: [50, 34],
    data: water,
  },
  {
    name: "Four rows high, thirty segments, two limits, wanting attention",
    element: (
      <DemoFrame title="Power in" rows={4} about="generate">
        {(r) => <RingDial row={r.span(0, 3)} rows={4} data={load} />}
      </DemoFrame>
    ),
    size: [62, 40],
    data: load,
  },
  {
    name: "Twelve segments in a crisis, and a ring with nothing but its level",
    element: (
      <DemoFrame title="Drive" rows={[3, 3]} about="mission">
        {(r) => (
          <>
            <RingDial row={r.span(0, 2)} data={hot} />
            <RingDial row={r.span(3, 5)} data={bare} />
          </>
        )}
      </DemoFrame>
    ),
    size: [46, 56],
    data: hot,
  },
  {
    name: "Two rows high in a narrow frame: off with a long line, and five digits drawn smaller",
    element: (
      <DemoFrame title="Sensors" rows={[2, 2]} about="link">
        {(r) => (
          <>
            <RingDial row={r.span(0, 1)} rows={2} data={off} />
            <RingDial row={r.span(2, 3)} rows={2} data={wide} />
          </>
        )}
      </DemoFrame>
    ),
    size: [40, 40],
    data: off,
  },
  {
    name: "Two limits with words at their longest in a narrow frame: each takes the lines it needs",
    element: (
      <DemoFrame title="Waste" rows={3} about="load">
        {(r) => <RingDial row={r.span(0, 2)} data={limits} />}
      </DemoFrame>
    ),
    size: [40, 34],
    data: limits,
  },
  {
    name: "A label and three limits at their longest in a narrow frame: all of them smaller together",
    element: (
      <DemoFrame title="Waste" rows={3} about="load">
        {(r) => <RingDial row={r.span(0, 2)} data={whole} />}
      </DemoFrame>
    ),
    size: [46, 34],
    data: whole,
  },
];
