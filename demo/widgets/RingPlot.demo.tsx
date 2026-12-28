import { RingPlot, type RingPlotData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const wave = (n: number, f: (t: number) => number) => Array.from({ length: n }, (_, i) => Math.round(Math.max(0, Math.min(1, f(i / n))) * 100) / 100);
const bump = (t: number, at: number, wide: number) => Math.exp(-(((((t - at + 1.5) % 1) - 0.5) / wide) ** 2));

/** A day's power by the quarter hour, of our own: used outward, made inward. */
const day: RingPlotData = {
  values: wave(96, (t) => 0.16 + 0.5 * bump(t, 0.31, 0.035) + 0.85 * bump(t, 0.77, 0.06) + 0.07 * Math.sin(t * 170)),
  inner: wave(96, (t) => 1.05 * bump(t, 0.53, 0.12) - 0.08),
  scale: ["0", "3", "6", "9", "12", "15", "18", "21"],
  pointer: 0.69,
  limit: { over: 0.75, state: "warning" },
  centre: { value: "4.1", label: "kWh used" },
  marks: [
    { id: "b", at: 0.31, label: "Breakfast" },
    { id: "s", at: 0.53, label: "Most sun" },
    { id: "d", at: 0.77, label: "Air and oven", state: "warning" },
    { id: "n", at: 0.93, label: "Quiet hours" },
  ],
};
/** Where the wind came from. */
const wind: RingPlotData = {
  values: wave(16, (t) => 0.12 + 0.85 * bump(t, 0.63, 0.09) + 0.3 * bump(t, 0.1, 0.06)),
  scale: ["N", "E", "S", "W"],
  pointer: 0.63,
  centre: { value: "14", label: "mph SW" },
};
const crowded: RingPlotData = {
  values: wave(72, (t) => 0.5 + 0.4 * Math.sin(t * 40)),
  centre: { value: "12", label: "stops" },
  marks: Array.from({ length: 12 }, (_, i) => ({ id: String(i), at: 0.02 + i / 40, label: `Stop number ${i + 1}`, ...(i === 3 ? { state: "crisis" as const } : {}) })),
};
const gaps: RingPlotData = { values: wave(24, (t) => t).map((v, i) => (i % 5 === 2 ? null : v)), scale: ["Jan", "Apr", "Jul", "Oct"], centre: { value: "--", label: "no reading", state: "idle" } };
const empty: RingPlotData = { values: [], empty: "No readings yet" };

const show = (data: RingPlotData, rows = 10) => (
  <DemoFrame title="Ring plot" rows={rows} about="load">
    {(r) => <RingPlot row={r.span(0, rows - 1)} data={data} />}
  </DemoFrame>
);
/** Every string as long as the schema lets it be, in little room. */
const whole: RingPlotData = {
  ...day,
  scale: ["Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat.", "Sun."],
  centre: { value: "1,240.75", label: "kWh used now" },
  marks: [
    { id: "a", at: 0.1, label: "Breakfast, all of" },
    { id: "b", at: 0.4, label: "The most sunlight." },
    { id: "c", at: 0.62, label: "Air cond. and oven", state: "warning" },
    { id: "d", at: 0.9, label: "Quiet hours at ten" },
  ],
};

export const demos: Demo[] = [
  { name: "a day, by the quarter hour", element: show(day), size: [110, 76], data: day },
  { name: "where the wind came from", element: show(wind, 7), data: wind, size: [62, 54] },
  { name: "twelve names crowded on one side", element: show(crowded), size: [110, 76], data: crowded },
  { name: "readings missing", element: show(gaps, 7), size: [62, 54], data: gaps },
  { name: "the day in a small frame", element: show(day, 6), size: [84, 44], data: day },
  { name: "nothing read", element: show(empty, 5), size: [56, 38], data: empty },
  { name: "names at their longest in a small frame: whole in their boxes", element: show(whole, 6), size: [62, 44], data: whole },
];
