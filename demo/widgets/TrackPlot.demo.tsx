import { useEffect, useMemo, useState } from "react";
import { LiveGround, StepSlider, TrackPlot, type GroundBounds, type MapLibrary, type Place, type TrackPlotData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { demoGround } from "./demoGround";

/** A storm of our own invention and the road we are on, in degrees. */
const storm: TrackPlotData = {
  view: { north: 46.2, south: 43.4, west: 10, east: 16 },
  lines: {
    across: [46, 45.5, 45, 44.5, 44, 43.5].map((at) => ({ at, label: `${at.toFixed(1)} N` })),
    down: [11, 12, 13, 14, 15].map((at) => ({ at, label: `${at} E` })),
  },
  tracks: [
    { id: "storm", points: [[46.05, 10.2], [45.7, 11.2], [45, 12.1], [44.35, 13], [43.7, 14.4]], state: "warning", marker: { at: 1.7, name: "Storm cell", lines: ["45 km/h, south-east"] } },
    { id: "us", points: [[43.8, 10.6], [44.1, 12.2], [44.35, 13], [44.9, 14.6], [45.5, 15.3]], state: "active", marker: { at: 0.8, name: "Us", own: true } },
  ],
  marks: [
    { id: "fuel", name: "Fuel stop", at: [44.68, 13.9] },
    { id: "camp", name: "Tonight", at: [45.5, 15.3], rank: "major", state: "active" },
  ],
  cross: { at: [44.35, 13], across: "44.35", down: "17:40" },
};

/** One thing on its way, and where it was heading before the wind turned:
 *  hours across, kilometres north down the side. */
const turned: TrackPlotData = {
  view: { x: [12, 24], y: [30, 0] },
  lines: { across: [25, 15, 5].map((at) => ({ at, label: `${at} km` })), down: [13, 15, 17, 19, 21, 23].map((at) => ({ at, label: `${at}:00` })) },
  tracks: [
    { id: "was", points: [[12.4, 6], [16.5, 11], [20, 20], [23.6, 24]], state: "idle", faint: true },
    { id: "now", points: [[12.4, 6], [16.5, 11], [20, 14], [23.6, 12]], state: "crisis", marker: { at: 1.4, name: "Smoke front" } },
  ],
  marks: [
    { id: "ridge", name: "Ridge fire", at: [18.2, 21], gone: true },
    { id: "camp", name: "Camp", at: [22.4, 11.4], state: "active" },
  ],
};

/** Over a picture of the ground, in metres, with no lines of its own. */
const walk: TrackPlotData = {
  view: { x: [0, 600], y: [0, 400] },
  ground: { src: demoGround, dim: 0.3 },
  tracks: [{ id: "walk", points: [[240, 168], [180, 100], [84, 88], [72, 144], [156, 176], [240, 168]], state: "active", marker: { at: 3.4, name: "Dog walk" } }],
  marks: [{ id: "site", name: "Site 14", at: [240, 168], rank: "major", state: "active" }],
  cross: { at: [120, 300], down: "Lake", state: "await" },
};

/** Over a live map: real places round a mountain lake anyone may visit,
 *  so that one can see each mark stand where the map has the place. */
const lake: GroundBounds = { north: 43, south: 42.88, west: -122.21, east: -121.99 };
const round: TrackPlotData = {
  view: lake,
  tracks: [{ id: "drive", points: [[42.9098, -122.1402], [42.9287, -122.1686], [42.9625, -122.1476], [42.9813, -122.0838], [42.9585, -122.0318]], state: "active", marker: { at: 1.6, name: "Us", own: true } }],
  marks: [
    { id: "lodge", name: "Lodge", at: [42.9098, -122.1402], rank: "major" },
    { id: "island", name: "Island", at: [42.9386, -122.1475] },
    { id: "peak", name: "Highest point", at: [42.9229, -122.0162] },
  ],
};

/** A burn with a smaller hot spot wholly inside it: both in trouble, and
 *  room for one name only where they lie. */
const within: TrackPlotData = {
  view: { x: [0, 120], y: [80, 0] },
  lines: { across: [70, 50, 30, 10].map((at) => ({ at, label: `${at} km` })), down: [10, 30, 50, 70, 90, 110].map((at) => ({ at, label: String(at) })) },
  patches: [
    { id: "burn", name: "Burn area", points: [[14, 62], [50, 70], [96, 62], [106, 40], [84, 20], [40, 16], [16, 34]], state: "serious" },
    { id: "hot", name: "Hot spot", points: [[42, 50], [62, 54], [80, 48], [78, 34], [58, 28], [42, 36]], state: "concern" },
  ],
  tracks: [{ id: "road", points: [[4, 8], [30, 10], [60, 8], [90, 12], [117, 8]], state: "active", marker: { at: 1.4, own: true, name: "Us" } }],
  marks: [{ id: "post", name: "Fire post", at: [6, 72] }],
};

/** Patches of ground with a road through them, one boundary being watched. */
const country: TrackPlotData = {
  view: { x: [0, 120], y: [80, 0] },
  lines: { across: [70, 50, 30, 10].map((at) => ({ at, label: `${at} km` })), down: [10, 30, 50, 70, 90, 110].map((at) => ({ at, label: String(at) })) },
  patches: [
    { id: "forest", name: "National forest", points: [[4, 74], [34, 78], [52, 66], [48, 40], [26, 34], [8, 48]], shade: 1 },
    { id: "closed", name: "Closed", points: [[62, 76], [104, 76], [112, 52], [84, 40], [62, 52]], straight: true, state: "crisis", ruled: true },
    { id: "lake", name: "Lake", points: [[60, 30], [84, 28], [92, 14], [74, 5], [56, 12]], shade: 0 },
  ],
  tracks: [{ id: "road", points: [[4, 14], [26, 22], [46, 24], [58, 40], [76, 34], [100, 32], [117, 44]], state: "active", marker: { at: 1.5, own: true, name: "Us" } }],
  marks: [
    { id: "a", name: "Water", at: [46, 24] },
    { id: "b", name: "Dump station", at: [100, 32] },
    { id: "c", name: "Lookout", at: [30, 60] },
  ],
};

/** The most it may hold: six tracks, sixteen marks, twelve lines each way. */
const crowded: TrackPlotData = {
  view: { x: [0, 60], y: [1250, 50] },
  lines: { across: Array.from({ length: 12 }, (_, i) => ({ at: 1200 - i * 100, label: `Level ${1200 - i * 100} m` })), down: Array.from({ length: 12 }, (_, i) => ({ at: 2.5 + i * 5, label: `Day ${i + 1}` })) },
  tracks: Array.from({ length: 6 }, (_, i) => ({
    id: `t${i}`,
    points: [[1, 1130 - i * 180], [18, 170 + i * 192], [37, 1070 - i * 144], [59, 230 + i * 168]] as Place[],
    state: (["normal", "active", "warning", "crisis", "await", "idle"] as const)[i],
    faint: i === 5,
    marker: { at: 0.45 + i * 0.42, name: `Walker ${i + 1} of the long party` },
  })),
  marks: Array.from({ length: 16 }, (_, i) => ({ id: `m${i}`, name: `Shelter ${i + 1}`, at: [((i * 37) % 100) * 0.6, 50 + ((i * 53) % 100) * 12] as Place, gone: i % 7 === 3 })),
  cross: { at: [30, 650], across: "650 m", down: "Halfway" },
};

const empty: TrackPlotData = { lines: { across: [{ at: 0.25, label: "North" }, { at: 0.75, label: "South" }], down: [{ at: 0.2 }, { at: 0.5 }, { at: 0.8 }] }, empty: "Nothing moving" };

/** The storm, stepped by hand from hour to hour: the marker moves along
 *  its track, and what lies ahead of it is what is still to come. */
function Stepped() {
  const [hour, setHour] = useState(2);
  const at = (n: number) => (hour / 6) * n;
  const now: TrackPlotData = {
    ...storm,
    cross: undefined,
    tracks: (storm.tracks ?? []).map((t) => ({ ...t, marker: { ...t.marker, at: at(4) } })),
  };
  return (
    <DemoFrame title="Storm, hour by hour" rows={9} about="link" labels={false}>
      {(r) => (
        <>
          <TrackPlot row={r.span(0, 7)} data={now} />
          <StepSlider row={r.at(8)} data={{ steps: 7, at: hour, label: "Hour", value: `${14 + hour}:00`, state: "active" }} onChange={setHour} />
        </>
      )}
    </DemoFrame>
  );
}

/** The kit names no map, so this demo is here only when the page's address
 *  names one: `&tiles=` where its pictures come from, with {z}, {x} and
 *  {y}, and `&credit=` whose map it is. The map library is fetched then,
 *  and not before. */
const asked = typeof window === "undefined" ? null : new URLSearchParams(window.location.search);
const tiles = asked?.get("tiles");
const credit = asked?.get("credit");

function OverLiveMap({ tiles, credit, rows = 8, bare }: { tiles: string; credit: string; /** How many of the frame's eight rows the plot takes. */ rows?: number; /** With no frame round it. */ bare?: boolean }) {
  const [library, setLibrary] = useState<MapLibrary | null>(null);
  useEffect(() => {
    let live = true;
    void Promise.all([import("leaflet"), import("leaflet/dist/leaflet.css")]).then(([leaflet]) => live && setLibrary(() => leaflet.default));
    return () => {
      live = false;
    };
  }, []);
  const map = useMemo(() => (library ? { library, tiles, credit } : null), [library, tiles, credit]);
  const plot = (row: string) =>
    map ? (
      <LiveGround bounds={lake} map={map}>
        {(view, under) => <TrackPlot row={row} data={{ ...round, view }} under={under} />}
      </LiveGround>
    ) : (
      <TrackPlot row={row} data={round} />
    );
  if (bare) return <div style={{ display: "grid", height: "100%" }}>{plot("1")}</div>;
  return (
    <DemoFrame title="Round the lake" rows={8} about="link" labels={rows < 8 ? undefined : false}>
      {(r) => plot(r.span(0, rows - 1))}
    </DemoFrame>
  );
}

export const demos: Demo[] = [
  {
    name: "Two tracks that meet, by latitude and longitude: each with its marker, a cross on the meeting point and its values at the ends",
    element: (
      <DemoFrame title="Storm and road" rows={10} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 9)} data={storm} />}
      </DemoFrame>
    ),
    size: [104, 70],
    data: storm,
  },
  {
    name: "Before and after: the faint track is where it was heading, the two arcs are what is gone",
    element: (
      <DemoFrame title="Smoke" rows={7} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 6)} data={turned} />}
      </DemoFrame>
    ),
    size: [84, 52],
    data: turned,
  },
  {
    name: "Patches of ground with a road through them; the ticks mark a boundary that is being watched",
    element: (
      <DemoFrame title="The road north" rows={9} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 8)} data={country} />}
      </DemoFrame>
    ),
    size: [104, 64],
    data: country,
  },
  {
    name: "An area in trouble inside a graver one: the graver one's name says +1 for it",
    element: (
      <DemoFrame title="Burn" rows={9} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 8)} data={within} />}
      </DemoFrame>
    ),
    size: [104, 64],
    data: within,
  },
  {
    name: "Stepped by hand with a slider under it",
    element: <Stepped />,
    size: [104, 64],
  },
  {
    name: "Over a picture of the ground, with no lines of its own",
    element: (
      <DemoFrame title="Morning walk" rows={7} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 6)} data={walk} />}
      </DemoFrame>
    ),
    size: [84, 52],
    data: walk,
  },
  {
    name: "The most it may hold, with long names",
    element: (
      <DemoFrame title="Long party" rows={10} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 9)} data={crowded} />}
      </DemoFrame>
    ),
    size: [104, 70],
    data: crowded,
  },
  {
    name: "A plot with nothing on it says so",
    element: (
      <DemoFrame title="Tracks" rows={5} about="link" labels={false}>
        {(r) => <TrackPlot row={r.span(0, 4)} data={empty} />}
      </DemoFrame>
    ),
    size: [62, 40],
    data: empty,
  },
  ...(tiles && credit
    ? [
        {
          name: "Over a live map: the places stand where the map has them",
          element: <OverLiveMap tiles={tiles} credit={credit} />,
          size: [104, 58] as [number, number],
          data: round,
        },
        {
          name: "A live map in a frame's upper rows: it lies under the top bar and the arm, and ends with the plot",
          element: <OverLiveMap tiles={tiles} credit={credit} rows={6} />,
          size: [104, 58] as [number, number],
          data: round,
        },
        {
          name: "A live map with no frame to say whose it is: the credit stays on the map",
          element: <OverLiveMap tiles={tiles} credit={credit} bare />,
          size: [70, 40] as [number, number],
          data: round,
        },
      ]
    : []),
];
