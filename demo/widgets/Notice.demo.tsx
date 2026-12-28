import { DemoFrame, type Demo } from "./demo";
import { GridChart, Notice, type GridChartData, type NoticeData } from "lcars-ai-composer";

/** What the first one is cut into: a campground of our own invention. */
const campground: GridChartData = {
  columns: 14,
  rows: 8,
  areas: [
    { id: "north", name: "North loop", cells: ["A1:D2"], shade: 0 },
    { id: "east", name: "East loop", cells: ["J1:N3"], shade: 2 },
    { id: "lake", name: "Lake", cells: ["A7:D8"], shade: 1 },
    { id: "south", name: "South loop", cells: ["H7:N8"], shade: 0 },
  ],
  places: [
    { id: "gate", name: "Gate", at: "F7", rank: "major" },
    { id: "bath", name: "Bathhouse", at: "D2" },
    { id: "ramp", name: "Boat ramp", at: "C8" },
    { id: "trail", name: "Trailhead", at: "M2" },
    { id: "store", name: "Store", at: "K8" },
  ],
};

const flood: NoticeData = { title: "Flash flood warning", detail: "County weather office until Thu 18:00", state: "crisis" };
const lost: NoticeData = { title: "Link lost", state: "crisis" };
const long: NoticeData = { title: "Severe thunderstorm warning", detail: "Every campground on the lake until Thu 18:00", state: "crisis" };
const short: NoticeData = { title: "Fire", detail: "Smoke detector in the galley", state: "crisis" };
const tiny: NoticeData = { title: "Doors unlocked", detail: "Both", state: "warning", mark: "2" };
const ask: NoticeData = { title: "Leave now?", detail: "Park opens 08:30, 25 min away", state: "await" };
const told: NoticeData = { title: "Software updated", detail: "Restarted at 03:10", state: "normal" };

export const demos: Demo[] = [
  {
    name: "Cut into a chart: what it is, the rule, who says so and until when, one width, and the ring",
    element: (
      <DemoFrame title="Campground" rows={9} about="mission">
        {(r) => (
          <>
            <GridChart row={r.span(0, 8)} data={campground} />
            <Notice row={r.span(3, 5)} data={flood} />
          </>
        )}
      </DemoFrame>
    ),
    size: [92, 59],
    data: flood,
  },
  {
    name: "A title alone, as the look shows a lost link: no rule and no ring",
    element: (
      <DemoFrame title="Camera" rows={5} about="link">
        {(r) => <Notice row={r.span(0, 4)} data={lost} />}
      </DemoFrame>
    ),
    size: [66, 39],
    data: lost,
  },
  {
    name: "Waiting on a person",
    element: (
      <DemoFrame title="Today" rows={3} about="mission">
        {(r) => <Notice row={r.span(0, 2)} data={ask} />}
      </DemoFrame>
    ),
    size: [66, 29],
    data: ask,
  },
  {
    name: "Nothing wrong",
    element: (
      <DemoFrame title="System" rows={3} about="link">
        {(r) => <Notice row={r.span(0, 2)} data={told} />}
      </DemoFrame>
    ),
    size: [66, 29],
    data: told,
  },
  {
    name: "The longest it takes, in a narrow frame: both lines broken in two, so that the letters can be larger",
    element: (
      <DemoFrame title="Weather" rows={4} about="mission">
        {(r) => <Notice row={r.span(0, 3)} data={long} />}
      </DemoFrame>
    ),
    size: [58, 34],
    data: long,
  },
  {
    name: "The same in a frame narrower still",
    element: (
      <DemoFrame title="Weather" rows={5} about="mission" armWidth="9vh">
        {(r) => <Notice row={r.span(0, 4)} data={long} />}
      </DemoFrame>
    ),
    size: [38, 39],
    data: long,
  },
  {
    name: "A title much shorter than its second line: each keeps its own letters",
    element: (
      <DemoFrame title="Safety" rows={3} about="link">
        {(r) => <Notice row={r.span(0, 2)} data={short} />}
      </DemoFrame>
    ),
    size: [58, 29],
    data: short,
  },
  {
    name: "A second line much shorter than its title; a warning, with a count in the ring",
    element: (
      <DemoFrame title="Security" rows={3} about="link">
        {(r) => <Notice row={r.span(0, 2)} data={tiny} />}
      </DemoFrame>
    ),
    size: [58, 29],
    data: tiny,
  },
];
