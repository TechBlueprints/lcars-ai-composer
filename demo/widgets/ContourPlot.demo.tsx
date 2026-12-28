import { useState } from "react";
import { ContourPlot, type ContourPlotData } from "lcars-ai-composer";
import { StepSlider } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { demoGround } from "./demoGround";

/** A hill of our own invention, as a grid of heights. */
const hill = (rows: number, cols: number, tops: Array<[number, number, number, number]>, base: number) =>
  Array.from({ length: rows }, (_, j) =>
    Array.from({ length: cols }, (_, i) => {
      const [x, y] = [i / (cols - 1), j / (rows - 1)];
      return Math.round(base + tops.reduce((sum, [cx, cy, high, wide]) => sum + high * Math.exp(-((x - cx) ** 2 + ((y - cy) * 0.66) ** 2) / wide ** 2), 0));
    }),
  );

/** Smoke over a county, in degrees, from a grid a feed would give. */
const smoke: ContourPlotData = {
  view: { north: 45.4, south: 44, west: 11, east: 13.8 },
  values: hill(9, 14, [[0.24, 0.36, 210, 0.2], [0.44, 0.56, 90, 0.22], [0.86, 0.2, 60, 0.16]], 18),
  unit: "AQI",
  levels: [
    { at: 50, label: "50" },
    { at: 100, label: "100", state: "concern" },
    { at: 150, label: "150", state: "warning" },
    { at: 200, label: "200", state: "crisis" },
  ],
  marks: [
    { id: "us", name: "Us", at: [44.42, 12.92], rank: "major", state: "active", lines: ["31 AQI"] },
    { id: "town", name: "Town", at: [44.98, 11.62], rank: "major" },
    { id: "next", name: "Tonight", at: [44.72, 12.14] },
  ],
  ruler: { at: 20, label: "20 km" },
  readout: { title: "Air at 14:00", rows: [{ label: "Worst", value: "228", state: "crisis" }, { label: "Here", value: "31" }, { label: "Tonight", value: "112", state: "warning" }, { label: "Wind", value: "14 km/h W" }] },
};

/** A piece of a picture, surveyed: heights, as far as the survey has come. */
const survey: ContourPlotData = {
  view: { x: [0, 600], y: [0, 400] },
  ground: { src: demoGround, dim: 0.15 },
  piece: { from: [150, 60], to: [450, 330] },
  values: hill(10, 11, [[0.3, 0.3, 46, 0.24], [0.74, 0.66, 38, 0.2], [0.2, 0.9, 24, 0.2]], 402),
  unit: "m",
  levels: [410, 420, 430, 440].map((at) => ({ at })),
  marks: [{ id: "site", name: "Site 14", at: [240, 168], state: "active", rank: "major" }],
  ruler: { at: 25, label: "25 m" },
  state: "active",
  readout: { title: "Survey", rows: [{ label: "Highest", value: "448 m" }, { label: "Lowest", value: "402 m" }, { label: "Fall", value: "3.1 %" }] },
};

/** Heat round a trailer, from nine sensors here and there. */
const sensors: ContourPlotData = {
  view: { x: [0, 12], y: [0, 8] },
  readings: [
    { at: [1.2, 1.4], value: 21 },
    { at: [3.4, 2.2], value: 24, name: "Awning" },
    { at: [6, 1.2], value: 26 },
    { at: [9.6, 2], value: 33, name: "Fridge vent" },
    { at: [10.8, 5.4], value: 27 },
    { at: [7.4, 4.6], value: 25 },
    { at: [4.6, 5.6], value: 22, name: "Table" },
    { at: [1.6, 6.4], value: 19 },
    { at: [8.8, 7], value: 23 },
  ],
  unit: "°C",
  levels: [{ at: 20 }, { at: 22 }, { at: 24 }, { at: 26 }, { at: 28, state: "warning" }, { at: 31, state: "crisis" }],
  ruler: { at: 1, label: "1 m" },
};

/** The most it may hold: a grid of 40 by 40, eight levels, twelve marks. */
const crowded: ContourPlotData = {
  view: { x: [0, 400], y: [0, 260] },
  values: Array.from({ length: 40 }, (_, j) => Array.from({ length: 40 }, (_, i) => (i > 33 && j > 34 ? null : 50 + 45 * Math.sin(i / 3.1) * Math.cos(j / 4.3) + ((i * j) % 7)))),
  levels: Array.from({ length: 8 }, (_, i) => ({ at: 10 + i * 12, state: i > 5 ? ("crisis" as const) : i > 3 ? ("warning" as const) : undefined })),
  marks: Array.from({ length: 12 }, (_, i) => ({ id: `m${i}`, name: `Marker number ${i + 1}`, at: [20 + ((i * 131) % 360), 20 + ((i * 83) % 220)], rank: i % 5 === 0 ? ("major" as const) : undefined })),
  lines: { across: [65, 130, 195].map((at) => ({ at, label: `Line ${at}` })), down: [100, 200, 300].map((at) => ({ at })) },
  ruler: { at: 20, label: "20 m" },
  state: "crisis",
  readout: { title: "Everything at once", rows: Array.from({ length: 7 }, (_, i) => ({ label: `Reading ${i + 1}`, value: i === 3 ? "A value longer than its own room" : String(100 + i * 37) })) },
};

const empty: ContourPlotData = { view: { x: [0, 10], y: [0, 6] }, levels: [], empty: "No sensors answer" };

/** The survey, stepped by hand: the lines are there once the front has passed. */
function Stepped() {
  const [step, setStep] = useState(6);
  return (
    <DemoFrame title="Survey" rows={9} about="link" labels={false}>
      {(r) => (
        <>
          <ContourPlot row={r.span(0, 7)} data={{ ...survey, swept: step / 10 }} />
          <StepSlider row={r.at(8)} data={{ steps: 11, at: step, label: "Done", value: `${step * 10} %`, state: "active" }} onChange={setStep} />
        </>
      )}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: ContourPlotData = {
  ...smoke,
  readout: { title: "Air quality at two today", rows: [{ label: "Worst anywhere", value: "228, by the river at noon today.", state: "crisis" }, { label: "Here, outside.", value: "31 and falling since one o'clock" }, { label: "Wind", value: "14 km/h W" }] },
};

export const demos: Demo[] = [
  {
    name: "A grid of values over the ground, by latitude and longitude, with what was read beside it",
    element: (
      <DemoFrame title="Smoke" rows={9} about="link" labels={false}>
        {(r) => <ContourPlot row={r.span(0, 8)} data={smoke} />}
      </DemoFrame>
    ),
    size: [118, 66],
    data: smoke,
  },
  {
    name: "A piece of a picture picked out and surveyed; step it, and the lines appear behind the front",
    element: <Stepped />,
    size: [112, 66],
    data: { ...survey, swept: 0.6 },
  },
  {
    name: "Readings taken here and there: the dots are what was measured, the lines are drawn between them",
    element: (
      <DemoFrame title="Heat round the trailer" rows={8} about="link" labels={false}>
        {(r) => <ContourPlot row={r.span(0, 7)} data={sensors} />}
      </DemoFrame>
    ),
    size: [96, 58],
    data: sensors,
  },
  {
    name: "The most it may hold, with a corner that is not known",
    element: (
      <DemoFrame title="Everything at once" rows={9} about="link" labels={false}>
        {(r) => <ContourPlot row={r.span(0, 8)} data={crowded} />}
      </DemoFrame>
    ),
    size: [118, 66],
    data: crowded,
  },
  {
    name: "With no readings it says so",
    element: (
      <DemoFrame title="Heat" rows={5} about="link" labels={false}>
        {(r) => <ContourPlot row={r.span(0, 4)} data={empty} />}
      </DemoFrame>
    ),
    size: [62, 40],
    data: empty,
  },
  {
    name: "A readout with values at their longest: under its label, whole",
    element: (
      <DemoFrame title="Smoke" rows={8} about="link" labels={false}>
        {(r) => <ContourPlot row={r.span(0, 7)} data={whole} />}
      </DemoFrame>
    ),
    size: [90, 60],
    data: whole,
  },
];
