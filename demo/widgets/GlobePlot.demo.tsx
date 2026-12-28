/** Demos of the globe plot. The home world is our own invention; the Earth's
 *  land is earth.ts's, and the Moon's places are where they are. */

import type { Demo } from "./demo";
import { DemoFrame } from "./demo";
import { GlobePlot, sunOver, type GlobePlotData } from "lcars-ai-composer";
import { smoothRing, type Place } from "lcars-ai-composer";

/** Land of our own invention, in latitude and longitude. */
const land: Place[][] = [
  smoothRing([[58, -62], [66, -38], [61, -12], [48, -6], [44, -22], [31, -18], [22, -34], [30, -52], [41, -49], [47, -66]], 6),
  smoothRing([[12, -30], [8, -14], [-6, -9], [-21, -16], [-38, -27], [-31, -38], [-14, -41], [2, -44]], 6),
  smoothRing([[38, 14], [52, 24], [57, 48], [44, 66], [28, 62], [17, 47], [24, 30], [21, 17], [30, 9]], 6),
  smoothRing([[-14, 28], [-9, 44], [-22, 58], [-37, 52], [-41, 35], [-28, 24]], 6),
  smoothRing([[4, 96], [18, 118], [9, 146], [-13, 151], [-27, 130], [-19, 104]], 6),
  smoothRing([[34, -118], [46, -141], [31, -163], [12, -152], [9, -129], [22, -112]], 6),
  smoothRing([[-7, 12], [-4, 17], [-9, 20], [-13, 15]], 4),
  smoothRing([[9, 24], [13, 28], [9, 33], [5, 28]], 4),
  // A cap of ice round the south pole
  Array.from({ length: 60 }, (_, i): Place => [-71 + 3 * Math.sin(i * 0.52) + 1.6 * Math.sin(i * 1.36), i * 6 - 180]),
];

const voyage: GlobePlotData = {
  name: "The home world",
  view: [18, 2],
  degrees: true,
  sun: [-12, -48],
  land,
  areas: [{ id: "storm", name: "Storm", at: [6, 5], reach: 9, state: "warning" }],
  tracks: [{ id: "ship", name: "Ferry", points: [[25, -36], [16, -10], [22, 20]], here: 0.42, state: "active" }],
  places: [
    { id: "north", name: "North harbour", at: [46, -22], rank: "major" },
    { id: "cove", name: "Cove", at: [25, -36] },
    { id: "ridge", name: "Ridge", at: [44, 40] },
    { id: "delta", name: "Delta", at: [22, 20] },
    { id: "cape", name: "Cape", at: [-30, -32] },
    { id: "station", name: "Ice station", at: [-66, -45], state: "crisis", lines: ["No answer since 04:10"] },
  ],
  cards: [
    { of: "ship", rows: [{ label: "Speed", value: "31 km/h" }, { label: "To Delta", value: "2,140 km" }, { label: "Due", value: "Tue 18:30" }] },
    { of: "storm", name: "Storm in the strait", rows: [{ label: "Wind", value: "96 km/h" }, { label: "Heading", value: "North-west" }] },
    { of: "station", rows: [{ label: "Last heard", value: "04:10" }, { label: "Outside", value: "-41 °C" }] },
  ],
};

/** A circle round the world tilted to the equator, from west to east. */
const round = (tilt: number, start: number, from: number, to: number): Place[] =>
  Array.from({ length: 25 }, (_, i) => {
    const a = ((from + ((to - from) * i) / 24) * Math.PI) / 180;
    const t = (tilt * Math.PI) / 180;
    return [(Math.asin(Math.sin(t) * Math.sin(a)) * 180) / Math.PI, start + (Math.atan2(Math.cos(t) * Math.sin(a), Math.cos(a)) * 180) / Math.PI];
  });

const orbit: GlobePlotData = {
  name: "The station's orbit",
  view: [28, -96],
  net: 30,
  land: "earth",
  tracks: [{ id: "station", name: "Station", points: round(51.6, -170, -30, 200), up: 0.066, here: 0.44, state: "active" }],
  areas: [{ id: "sees", at: [47.9, -108.7], reach: 20 }],
  places: [{ id: "us", name: "Us", at: [28.4, -81.6], rank: "major", state: "active" }],
  cards: [
    { of: "station", rows: [{ label: "Height", value: "418 km" }, { label: "Next pass", value: "19:42" }, { label: "Highest", value: "64° up" }] },
    { of: "us", name: "From here", rows: [{ label: "Look", value: "North-west" }, { label: "For", value: "6 min" }] },
  ],
};

const clear: GlobePlotData = { ...orbit, land: undefined };

const moon: GlobePlotData = {
  name: "The Moon",
  view: [0, 0],
  net: 30,
  sun: [1, 62],
  places: [
    { id: "tycho", name: "Tycho", at: [-43.3, -11.4] },
    { id: "copernicus", name: "Copernicus", at: [9.6, -20.1] },
    { id: "plato", name: "Plato", at: [51.6, -9.4] },
    { id: "eleven", name: "First landing", at: [0.7, 23.5], rank: "major" },
    { id: "langrenus", name: "Langrenus", at: [-8.9, 60.9] },
  ],
};

const away: GlobePlotData = {
  name: "The home world",
  view: [10, 20],
  land,
  sun: sunOver(new Date(Date.UTC(2026, 11, 25, 15, 0))),
  places: [
    { id: "delta", name: "Delta", at: [22, 20], rank: "major" },
    { id: "far", name: "West point", at: [22, -140], state: "warning" },
  ],
  cards: [{ of: "far", rows: [{ label: "Rain", value: "In 20 min" }] }],
};

const crowded: GlobePlotData = {
  name: "The home world",
  view: [12, 8],
  degrees: true,
  sun: [18, 70],
  land,
  areas: Array.from({ length: 6 }, (_, i) => ({ id: `a${i}`, name: `Area ${i + 1}`, at: [-50 + i * 22, -58 + ((i * 47) % 130)] as Place, reach: 6 + i, state: (["warning", "active", "crisis"] as const)[i % 3] })),
  tracks: Array.from({ length: 6 }, (_, i) => ({ id: `t${i}`, name: `Track ${i + 1}`, points: [[-40 + i * 14, -80 + i * 9], [35 - i * 11, 70 - i * 8]] as Place[], here: 0.15 + i * 0.14, up: i % 2 ? 0.1 : 0 })),
  places: Array.from({ length: 24 }, (_, i) => ({ id: `p${i}`, name: i % 5 ? `Place ${i + 1}` : `A longer place name ${i + 1}`, at: [-66 + ((i * 53) % 134), -70 + ((i * 89) % 160)] as Place, rank: i % 6 ? ("minor" as const) : ("major" as const), state: i % 7 ? undefined : ("warning" as const) })),
  cards: [
    { of: "t2", name: "A card's name may be as long as this", rows: Array.from({ length: 5 }, (_, i) => ({ label: `Label ${i + 1}`, value: i ? `${i * 1234}` : "A value as long as may be" })) },
    { of: "p6", rows: Array.from({ length: 5 }, (_, i) => ({ label: `Label ${i + 1}`, value: `${i * 77}` })) },
    { of: "a2", rows: Array.from({ length: 5 }, (_, i) => ({ label: `Label ${i + 1}`, value: `${i * 9}` })) },
  ],
};

const bare: GlobePlotData = { name: "The home world", land, empty: "No ships at sea" };

/** Every string as long as the schema lets it be, in little room. */
const whole: GlobePlotData = {
  ...voyage,
  cards: [
    { of: "ship", name: "The night ferry to the eastern delta", rows: [{ label: "Speed on water", value: "31 kilometres an hour, now" }, { label: "Due", value: "Tue 18:30" }] },
    { of: "station", rows: [{ label: "Last heard at.", value: "04:10 on Friday, by radio." }] },
  ],
};

export const demos: Demo[] = [
  {
    name: "A world with land on it: a ship under way, a storm's reach, the night side, and three things read out",
    element: (
      <DemoFrame title="At sea" rows={10} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 9)} data={voyage} />}
      </DemoFrame>
    ),
    size: [124, 72],
    data: voyage,
  },
  {
    name: "The Earth: a track high over the ground, and how far one sees from there",
    element: (
      <DemoFrame title="Overhead tonight" rows={8} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 7)} data={orbit} />}
      </DemoFrame>
    ),
    size: [104, 58],
    data: orbit,
  },
  {
    name: "Without land one sees through it, and the track goes on behind",
    element: (
      <DemoFrame title="Overhead tonight" rows={8} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 7)} data={clear} />}
      </DemoFrame>
    ),
    size: [104, 58],
    data: clear,
  },
  {
    name: "A world without outlines that the sun lights: the Moon, some days before full",
    element: (
      <DemoFrame title="The Moon" rows={7} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 6)} data={moon} />}
      </DemoFrame>
    ),
    size: [62, 52],
    data: moon,
  },
  {
    name: "What is behind the world is marked at its edge",
    element: (
      <DemoFrame title="The other side" rows={6} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 5)} data={away} />}
      </DemoFrame>
    ),
    size: [92, 46],
    data: away,
  },
  {
    name: "The most it may hold",
    element: (
      <DemoFrame title="Everything at once" rows={10} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 9)} data={crowded} />}
      </DemoFrame>
    ),
    size: [124, 72],
    data: crowded,
  },
  {
    name: "With nothing on it the world stays, and it says so",
    element: (
      <DemoFrame title="At sea" rows={6} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 5)} data={bare} />}
      </DemoFrame>
    ),
    size: [62, 46],
    data: bare,
  },
  {
    name: "Cards with names and values at their longest: a value takes two lines beside its label",
    element: (
      <DemoFrame title="World" rows={9} about="link" labels={false}>
        {(r) => <GlobePlot row={r.span(0, 8)} data={whole} />}
      </DemoFrame>
    ),
    size: [90, 66],
    data: whole,
  },
];
