import { DemoFrame, type Demo } from "./demo";
import { RingRoster, type RingRosterData } from "lcars-ai-composer";

// What is round a parked trailer, by bearing and distance
const around: RingRosterData = {
  title: "Near the trailer",
  range: { max: 5, rings: [1, 3, 5], unit: "mi" },
  gaps: ["N", "E", "S", "W"],
  marks: [
    { id: "store", name: "Camp store", figure: "0.6", bearing: 70, distance: 0.6, kind: "square" },
    { id: "dump", name: "Dump station", figure: "1.4", bearing: 200, distance: 1.4, kind: "square" },
    { id: "lake", name: "Lake trailhead", figure: "2.3", bearing: 320, distance: 2.3, kind: "triangle" },
    { id: "falls", name: "Falls overlook", figure: "3.1", bearing: 25, distance: 3.1, kind: "triangle" },
    { id: "fuel", name: "Fuel", figure: "4.0", bearing: 150, distance: 4, state: "warning" },
    { id: "town", name: "Town", figure: "4.8", bearing: 255, distance: 4.8 },
  ],
};

// A group whose places mean nothing: the things on a network
const network: RingRosterData = {
  title: "On the network",
  marks: [
    { id: "panel", name: "Panel", figure: ".214" },
    { id: "router", name: "Router", figure: ".1", kind: "diamond" },
    { id: "monitor", name: "Power monitor", figure: ".38" },
    { id: "cam", name: "Rear camera", figure: ".52", state: "warning" },
    { id: "tv", name: "Television", figure: ".61", state: "idle" },
    { id: "phone-1", name: "Phone one", figure: ".101" },
    { id: "phone-2", name: "Phone two", figure: ".102" },
  ],
};

// Twelve marks, long names, no figures, a low room: the roster holds what fits
const many: RingRosterData = {
  title: "Satellites in view, with a long title",
  range: { max: 90, rings: [30, 60, 90] },
  marks: Array.from({ length: 12 }, (_, i) => ({
    id: `s${i}`,
    name: i === 2 ? "The one with a very long name indeed" : `Satellite ${i + 1}`,
    bearing: (i * 67) % 360,
    distance: 12 + ((i * 29) % 75),
    state: i === 5 ? ("crisis" as const) : i === 8 ? ("concern" as const) : undefined,
  })),
};

const whole: RingRosterData = { ring: "whole", marks: [{ id: "one", name: "Only one", figure: "A1" }] };
const none: RingRosterData = { title: "In range", range: { max: 5 }, marks: [], empty: "Nothing in range" };

// Every string as long as the schema lets it be
const longest: RingRosterData = {
  title: "Forty letters of a title over the roster",
  marks: Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, name: ["Forty letters of a name in one row of it", "The boat house at the far end of the bay", "Short one"][i % 3], figure: i === 1 ? "12.75 KM" : `${i}.4`, state: i === 4 ? ("warning" as const) : undefined })),
};

export const demos: Demo[] = [
  {
    name: "Places round a trailer by bearing and distance: range rings, words in the gaps, shapes for kinds, one in a state",
    element: (
      <DemoFrame title="Nearby" rows={7} about="link">
        {(r) => <RingRoster row={r.span(0, 6)} data={around} />}
      </DemoFrame>
    ),
    size: [92, 52],
    data: around,
  },
  {
    name: "A group whose places mean nothing: the marks are spread evenly; one in a state, one off",
    element: (
      <DemoFrame title="Network" rows={6} about="link">
        {(r) => <RingRoster row={r.span(0, 5)} data={network} />}
      </DemoFrame>
    ),
    size: [84, 46],
    data: network,
  },
  {
    name: "Twelve marks in a low room, no figures: rows are numbered, the roster holds what fits, a long name is drawn smaller",
    element: (
      <DemoFrame title="Sky" rows={4} about="link">
        {(r) => <RingRoster row={r.span(0, 3)} data={many} />}
      </DemoFrame>
    ),
    size: [84, 36],
    data: many,
  },
  {
    name: "A narrow room: no roster, the ring alone; one mark in a whole ring",
    element: (
      <DemoFrame title="One" rows={4} about="link">
        {(r) => <RingRoster row={r.span(0, 3)} data={whole} />}
      </DemoFrame>
    ),
    size: [40, 36],
    data: whole,
  },
  {
    name: "No marks: the ring says so",
    element: (
      <DemoFrame title="Range" rows={4} about="link">
        {(r) => <RingRoster row={r.span(0, 3)} data={none} />}
      </DemoFrame>
    ),
    size: [62, 36],
    data: none,
  },
  {
    name: "Every string at its longest: the names on two lines, in higher rows",
    element: (
      <DemoFrame title="Long" rows={6} about="link">
        {(r) => <RingRoster row={r.span(0, 5)} data={longest} />}
      </DemoFrame>
    ),
    size: [70, 46],
    data: longest,
  },
];
