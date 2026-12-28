import { BearingPlot, type BearingContact, type BearingPlotData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { demoGround } from "./demoGround";

const compass = [{ at: 0, label: "N" }, { at: 90, label: "E" }, { at: 180, label: "S" }, { at: 270, label: "W" }];

/** Round a camp of our own invention: smoke in the west, the way out. */
const camp: BearingPlotData = {
  rings: [{ at: 5, label: "5 km" }, { at: 10, label: "10" }, { at: 20, label: "20" }],
  rim: compass,
  zones: [
    { id: "smoke", name: "Smoke", from: 238, to: 292, near: 6, state: "warning" },
    { id: "fire", name: "Fire", from: 256, to: 274, near: 14, state: "crisis" },
  ],
  contacts: [
    { id: "fuel", name: "Fuel", bearing: 48, distance: 8 },
    { id: "town", name: "Town", bearing: 112, distance: 16, rank: "major" },
    { id: "water", name: "Water", bearing: 160, distance: 4 },
    { id: "clinic", name: "Clinic", bearing: 118, distance: 18.4 },
    { id: "ridge", name: "Lookout", bearing: 8, distance: 12 },
    { id: "far", name: "City", bearing: 205, distance: 64, lines: ["64 km"] },
  ],
  course: { bearing: 112 },
};

/** What flies over, by bearing, distance and height. */
const overhead: BearingPlotData = {
  look: "tilted",
  rings: [{ at: 10, label: "10 km" }, { at: 20, label: "20" }, { at: 40, label: "40" }],
  rim: compass,
  contacts: [
    { id: "a", name: "Airliner", bearing: 70, distance: 31, up: 10700, heading: 250, rank: "major", lines: ["10,700 m"] },
    { id: "b", name: "Airliner", bearing: 318, distance: 26, up: 9100, heading: 140, rank: "major", lines: ["9,100 m"] },
    { id: "c", name: "Light plane", bearing: 196, distance: 14, up: 1400, heading: 20, lines: ["1,400 m"] },
    { id: "d", name: "Helicopter", bearing: 128, distance: 9, up: 600, heading: 300, state: "active", lines: ["600 m, coming here"] },
    { id: "e", name: "Glider", bearing: 262, distance: 30, up: 2300, heading: 90, lines: ["2,300 m"] },
  ],
};

/** The planets as they stand tonight, on rings the same way apart. */
const planets: BearingPlotData = {
  look: "tilted",
  even: true,
  rings: [0.39, 0.72, 1, 1.52, 5.2, 9.5].map((at) => ({ at })),
  centre: { name: "Sun", size: 4, state: "warning" },
  contacts: [
    { id: "me", name: "Mercury", bearing: 40, distance: 0.39, size: 1, orbit: true },
    { id: "ve", name: "Venus", bearing: 292, distance: 0.72, size: 2, orbit: true },
    { id: "ea", name: "Earth", bearing: 118, distance: 1, size: 2, orbit: true, state: "active", rank: "major" },
    { id: "ma", name: "Mars", bearing: 214, distance: 1.52, size: 1, orbit: true },
    { id: "ju", name: "Jupiter", bearing: 70, distance: 5.2, size: 4, orbit: true, lines: ["Up from 19:10"] },
    { id: "sa", name: "Saturn", bearing: 250, distance: 9.5, size: 3, orbit: true, lines: ["Sets 21:40"] },
  ],
};

/** What lies ahead on the road: distances that grow fast. */
const ahead: BearingPlotData = {
  look: "ahead",
  top: 40,
  rings: [1, 5, 10, 25, 50, 100, 200].map((at) => ({ at, label: `${at} km` })),
  rim: [{ at: 340, label: "-60" }, { at: 10, label: "-30" }, { at: 40, label: "0" }, { at: 70, label: "30" }, { at: 100, label: "60" }],
  zones: [{ id: "rain", name: "Rain", from: 12, to: 52, near: 60, far: 160, state: "warning" }],
  contacts: [
    { id: "fuel", name: "Fuel", bearing: 66, distance: 7, lines: ["7 km"] },
    { id: "rest", name: "Rest area", bearing: 20, distance: 22, lines: ["22 km"] },
    { id: "town", name: "Town", bearing: 88, distance: 46, rank: "major", lines: ["46 km"] },
    { id: "camp", name: "Tonight", bearing: 44, distance: 178, rank: "major", state: "active", lines: ["178 km, 16:20"] },
    { id: "low", name: "Low bridge", bearing: -28, distance: 3, state: "crisis", lines: ["3.4 m"] },
  ],
};

/** Over a picture of the ground, looking one way. */
const walk: BearingPlotData = {
  rings: [{ at: 100, label: "100 m" }, { at: 200, label: "200" }],
  rim: [{ at: 0, label: "N" }],
  top: 20,
  ground: { src: demoGround, dim: 0.35 },
  zones: [{ id: "look", from: 330, to: 40 }],
  contacts: [
    { id: "dog", name: "Dog", bearing: 12, distance: 142, heading: 70, state: "active", rank: "major" },
    { id: "gate", name: "Gate", bearing: 262, distance: 130 },
    { id: "bath", name: "Bathhouse", bearing: 130, distance: 88 },
  ],
};

/** The most it may hold: twenty-four things, nine rings, six zones. */
const crowded: BearingPlotData = {
  rings: Array.from({ length: 9 }, (_, i) => ({ at: (i + 1) * 10, label: `${(i + 1) * 10} km` })),
  rim: Array.from({ length: 12 }, (_, i) => ({ at: i * 30, label: String(i * 30) })),
  zones: (["warning", "crisis", "active", "idle", "await", undefined] as const).map((state, i) => ({ id: `z${i}`, name: `Sector ${i + 1}`, from: i * 60 + 5, to: i * 60 + 40, near: 25 + i * 5, far: 90 - i * 6, state })),
  contacts: Array.from({ length: 24 }, (_, i): BearingContact => ({ id: `c${i}`, name: `Contact number ${i + 1}`, bearing: (i * 47) % 360, distance: 12 + ((i * 29) % 84), heading: i % 3 === 0 ? (i * 31) % 360 : undefined, state: ([undefined, undefined, "warning", undefined, "crisis"] as const)[i % 5], rank: i % 6 === 0 ? "major" : "minor" })),
  course: { bearing: 200, state: "active" },
};

const empty: BearingPlotData = { rings: [{ at: 10, label: "10 km" }, { at: 20, label: "20" }], rim: compass, contacts: [], empty: "Nothing within 20 km" };

export const demos: Demo[] = [
  {
    name: "Round: rings for distance, zones by bearing, a course, and one thing farther than the rim",
    element: (
      <DemoFrame title="Round camp" rows={10} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 9)} data={camp} />}
      </DemoFrame>
    ),
    size: [84, 72],
    data: camp,
  },
  {
    name: "Tilted: what is above the plane stands on a thin line over its place",
    element: (
      <DemoFrame title="Overhead" rows={9} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 8)} data={overhead} />}
      </DemoFrame>
    ),
    size: [104, 66],
    data: overhead,
  },
  {
    name: "Tilted, with bodies on their rings",
    element: (
      <DemoFrame title="The planets tonight" rows={8} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 7)} data={planets} />}
      </DemoFrame>
    ),
    size: [112, 58],
    data: planets,
  },
  {
    name: "Ahead: only what lies in front, on distances that grow fast",
    element: (
      <DemoFrame title="On the road ahead" rows={10} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 9)} data={ahead} />}
      </DemoFrame>
    ),
    size: [104, 72],
    data: ahead,
  },
  {
    name: "Round, over a picture of the ground, turned so that we look up the screen; the finer net is where we look",
    element: (
      <DemoFrame title="Where the dog is" rows={8} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 7)} data={walk} />}
      </DemoFrame>
    ),
    size: [84, 58],
    data: walk,
  },
  {
    name: "The most it may hold",
    element: (
      <DemoFrame title="Twenty-four contacts" rows={10} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 9)} data={crowded} />}
      </DemoFrame>
    ),
    size: [104, 72],
    data: crowded,
  },
  {
    name: "With nothing near, the rings stay and it says so",
    element: (
      <DemoFrame title="Overhead" rows={7} about="link" labels={false}>
        {(r) => <BearingPlot row={r.span(0, 6)} data={empty} />}
      </DemoFrame>
    ),
    size: [62, 52],
    data: empty,
  },
];
