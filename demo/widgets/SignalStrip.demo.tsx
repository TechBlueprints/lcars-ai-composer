import { SignalStrip, type SignalStripData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A made-up reading: a slow wave with a smaller, faster one on it. */
const wave = (n: number, base: number, swing: number, turns: number, phase = 0) =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    return +(base + swing * Math.sin(turns * 6.283 * t + phase) + swing * 0.22 * Math.sin(turns * 31 * t + phase * 2)).toFixed(2);
  });

const volts: SignalStripData = {
  tag: "DC 01",
  title: "House bank, volts, last day",
  now: "13.2 V",
  lamps: [true, true, false, true],
  series: [{ id: "v", values: wave(96, 12.9, 0.5, 1) }],
  min: 12,
  max: 14,
};

const two: SignalStripData = {
  tag: "Air",
  title: "Inside and outside, degrees",
  now: "71 F",
  lamps: [true, false],
  series: [
    { id: "in", values: wave(72, 70, 3, 1, 1), state: "warning" },
    { id: "out", values: wave(72, 58, 14, 1) },
  ],
};

const few: SignalStripData = { tag: "LTE", title: "Signal", now: "3 bars", series: [{ id: "s", values: [2, 3, 3, 1, 3], state: "crisis" }] };

const long: SignalStripData = {
  tag: "Tank 02",
  title: "Grey water, percent full, since emptying",
  now: "31 %",
  lamps: [true, true, true, false, false, false],
  series: [{ id: "g", values: wave(240, 20, 11, 0.5, 4.7) }],
  min: 0,
  max: 100,
};

const none: SignalStripData = { tag: "Wind", title: "Gusts, miles an hour", series: [{ id: "w", values: [] }], empty: "No readings yet" };

const shown = (title: string, rows: number, data: SignalStripData) => (
  <DemoFrame title={title} rows={rows} about="generate">
    {(r) => <SignalStrip row={r.span(0, rows - 1)} data={data} />}
  </DemoFrame>
);

/** Every string as long as the schema lets it be, in little room. */
const whole: SignalStripData = { ...volts, tag: "Bank 0.1", title: "House battery bank in volts, last 24 hrs", now: "13.24 volt", lamps: [true, true, false, true, false, false] };

export const demos: Demo[] = [
  { name: "One trace on a fixed scale, three rows high", element: shown("Power", 3, volts), size: [78, 34], data: volts },
  { name: "Two traces: the reading, and what it is compared with drawn quieter", element: shown("Air", 4, two), size: [78, 38], data: two },
  { name: "Five readings in a narrow frame, in crisis", element: shown("Link", 2, few), size: [40, 26], data: few },
  { name: "Two hundred and forty readings and a long name: the name is drawn smaller", element: shown("Waste", 3, long), size: [64, 32], data: long },
  { name: "No readings: the grid, and words that say so", element: shown("Wind", 2, none), size: [52, 26], data: none },
  { name: "Every word at its longest in a narrow frame: the name takes two lines", element: shown("Power", 3, whole), size: [52, 32], data: whole },
];
