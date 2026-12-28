import { ProgressRun, type ProgressRunData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const one: ProgressRunData = { runs: [{ id: "map", name: "Maps", level: 0.36, value: "36%", left: "0:08:34", about: "link" }] };

const several: ProgressRunData = {
  runs: [
    { id: "drive", name: "Drive", level: 0.62, value: "186 mi", left: "1 h 50", about: "mission" },
    { id: "charge", name: "Battery", level: 0.81, value: "81%", left: "0 h 40", about: "generate" },
    { id: "fill", name: "Fresh water", level: 0.12, value: "4 gal", left: "0 h 25", about: "load" },
    { id: "photos", name: "Photos", level: 1, value: "240", left: "Done", about: "talk" },
  ],
};

const levels: ProgressRunData = {
  leftName: "To go",
  runs: [
    { id: "a", name: "Fine", level: 0.5, value: "50", left: "0:20" },
    { id: "b", name: "Slow", level: 0.3, value: "30", left: "2:40", state: "warning" },
    { id: "c", name: "Failed", level: 0.7, value: "70", left: "--", state: "crisis" },
    { id: "d", name: "Waiting", level: 0.01, value: "1", left: "--", state: "await" },
    { id: "e", name: "Paused", level: 0.4, value: "40", left: "--", state: "idle" },
  ],
};

const many: ProgressRunData = { runs: Array.from({ length: 9 }, (_, i) => ({ id: String(i), name: `Load ${i + 1}`, level: i / 8, value: `${Math.round((i / 8) * 100)}%`, left: `${8 - i} min` })) };
const bare: ProgressRunData = { runs: [{ id: "a", name: "Bread proofing", level: 0.45 }, { id: "b", name: "Dishwasher", level: 0.9 }] };
const long: ProgressRunData = { leftName: "Remaining", runs: [{ id: "a", name: "Downloading maps", level: 0.02, value: "1,204 of 60,000", left: "11:42:08", about: "link" }] };
const empty: ProgressRunData = { runs: [] };

const show = (data: ProgressRunData, rows: number) => (
  <DemoFrame title="Progress" rows={rows} about="mission">
    {(r) => <ProgressRun row={r.span(0, rows - 1)} rows={rows} data={data} />}
  </DemoFrame>
);

/** Every string as long as the schema lets it be, in little room. */
const whole: ProgressRunData = {
  leftName: "Until done",
  runs: [
    { id: "a", name: "Downloading maps", level: 0.4, value: "1,204 of 60,000", left: "11 h 42 m", about: "link" },
    { id: "b", name: "Fresh water tank", level: 0.7, value: "31 of 44 gallons", left: "Before six", about: "load", state: "warning" },
  ],
};

export const demos: Demo[] = [
  { name: "one job, in a wide frame", element: show(one, 2), size: [110, 24], data: one },
  { name: "four jobs of different kinds", element: show(several, 5), size: [84, 40], data: several },
  { name: "every state, in a usual frame", element: show(levels, 6), data: levels },
  { name: "nine jobs where six fit", element: show(many, 6), data: many },
  { name: "names alone", element: show(bare, 3), size: [62, 28], data: bare },
  { name: "words too long for their places", element: show(long, 2), size: [84, 24], data: long },
  { name: "nothing under way", element: show(empty, 2), size: [62, 24], data: empty },
  { name: "every word at its longest in a narrow frame: the figures take two lines", element: show(whole, 3), size: [54, 30], data: whole },
];
