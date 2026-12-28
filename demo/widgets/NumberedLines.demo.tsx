import { NumberedLines, type NumberedLinesData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const leaving: NumberedLinesData = {
  lines: [
    { id: "a", text: "Dump and flush tanks", done: true },
    { id: "b", text: "Disconnect shore power", done: true },
    { id: "c", text: "Raise stabilisers", current: true },
    { id: "d", text: "Hitch and cross chains" },
    { id: "e", text: "Check lights with a helper" },
  ],
};

const day: NumberedLinesData = {
  start: 8,
  lines: [
    { id: "a", text: "Breakfast at the lodge", note: "8:00" },
    { id: "b", text: "Trailhead shuttle", note: "9:15" },
    { id: "c", text: "Ridge loop", note: "9:40" },
    { id: "d", text: "Lunch by the lake", note: "12:30" },
    { id: "e", text: "Ranger talk", note: "14:00", state: "warning" },
    { id: "f", text: "Shuttle back", note: "16:20" },
    { id: "g", text: "Dinner", note: "18:30" },
    { id: "h", text: "Night sky walk", note: "21:00" },
  ],
};

const long: NumberedLinesData = {
  lines: [
    { id: "a", text: "Shut the propane at both cylinders", note: "2 min" },
    { id: "b", text: "Vent", state: "crisis" },
  ],
};

const report: NumberedLinesData = {
  numbers: false,
  lines: [
    { id: "a", text: "Link encrypted" },
    { id: "b", text: "Password required", state: "await" },
    { id: "c", text: "Signal 88 percent", current: true },
  ],
};

const none: NumberedLinesData = { lines: [], empty: "Nothing left to do" };

const shown = (title: string, rows: number, data: NumberedLinesData, about: "tell" | "mission" = "tell") => (
  <DemoFrame title={title} rows={rows} about={about}>
    {(r) => <NumberedLines rows={r} data={data} />}
  </DemoFrame>
);

/** Every string as long as the schema lets it be. */
const longest: NumberedLinesData = {
  start: 9,
  lines: [
    { id: "a", text: "Forty letters of a line that is to stand", note: "12 min", current: true },
    { id: "b", text: "Lock the hatch over the rear storage bay", note: "17:45" },
    { id: "c", text: "Tell the office that the pitch is free..", note: "Before", state: "warning" },
  ],
};

export const demos: Demo[] = [
  { name: "Five steps: two done, one being done now", element: shown("Leaving", 5, leaving), size: [56, 42], data: leaving },
  { name: "Eight lines from number 8 in room for five, each with a time: the one that wants attention is shown, the last row counts the rest", element: shown("Today", 5, day, "mission"), size: [56, 42], data: day },
  { name: "A long line is drawn smaller, not cut; a line in crisis", element: shown("Gas", 2, long), size: [62, 28], data: long },
  { name: "Three lines without numbers: a report, not a list in order", element: shown("Link", 3, report), size: [50, 34], data: report },
  { name: "An empty list says so", element: shown("Leaving", 2, none), size: [46, 28], data: none },
  { name: "Lines at their longest in a narrow frame: two lines of words in a row", element: shown("Leaving", 3, longest), size: [52, 34], data: longest },
];
