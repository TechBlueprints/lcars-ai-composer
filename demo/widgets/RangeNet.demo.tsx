import { RangeNet, type NetLink, type NetNode, type RangeNetData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { demoGround } from "./demoGround";
import { PicturePanel, Touched, type PicturePanelData, type Place } from "lcars-ai-composer";

/** What we can reach on this charge, and a storm and how far it will be
 *  in half an hour, an hour and two: kilometres each way. */
const charge: RangeNetData = {
  view: { x: [0, 340], y: [200, 0] },
  lines: { across: [150, 100, 50].map((at, i) => ({ at, label: "ABC"[i] })), down: [50, 100, 150, 200, 250, 300].map((at, i) => ({ at, label: String(i + 1) })) },
  nodes: [
    { id: "us", name: "Us", at: [122, 92], reach: [40, 68, 92], rank: "major", state: "active", lines: ["Battery 61 %", "92 km left"] },
    { id: "storm", name: "Storm cell", at: [214, 70], reach: [28, 52, 86], rank: "major", state: "crisis", lines: ["45 km/h, west"] },
    { id: "c1", name: "Charger", at: [78, 130] },
    { id: "c2", name: "Charger", at: [160, 146] },
    { id: "c3", name: "Charger", at: [268, 132] },
    { id: "t1", name: "Fuel", at: [40, 60] },
    { id: "t2", name: "Tonight", at: [306, 40], state: "active" },
  ],
  scale: { length: 50, label: "50 km" },
};

/** A net of radio nodes across a campground, one of them off. */
const mesh: RangeNetData = {
  view: { x: [0, 900], y: [0, 560] },
  nodes: [
    { id: "gate", name: "Gate", at: [150, 380], reach: [190], rank: "major" },
    { id: "hall", name: "Hall", at: [420, 270], reach: [210], rank: "major" },
    { id: "ridge", name: "Ridge", at: [700, 170], reach: [180], rank: "major", state: "idle" },
    { id: "dock", name: "Dock", at: [690, 430], reach: [170], rank: "major", state: "warning", lines: ["Battery 12 %"] },
    ...([[70, 300, "01"], [90, 470, "02"], [240, 460, "03"], [330, 170, "04"], [480, 120, "05"], [540, 330, "06"], [400, 420, "07"], [800, 90, "08"], [820, 240, "09"], [780, 500, "10"], [610, 510, "11"]] as const).map(([x, y, name]): NetNode => ({ id: name, name, at: [x, y], state: name === "08" || name === "09" ? "idle" : undefined })),
  ],
  links: [
    { from: "gate", to: "hall" },
    { from: "hall", to: "ridge", state: "crisis", broken: true },
    { from: "hall", to: "dock" },
    { from: "ridge", to: "dock", state: "crisis", broken: true },
    ...["01", "02", "03"].map((to): NetLink => ({ from: "gate", to })),
    ...["04", "05", "06", "07"].map((to): NetLink => ({ from: "hall", to })),
    ...["10", "11"].map((to): NetLink => ({ from: "dock", to })),
  ],
};

/** Where on a drive there is a signal: masts and a road, in degrees. */
const about: RangeNetData = {
  view: { north: 45.2, south: 44, west: 11, east: 13.6 },
  lines: { across: [45, 44.6, 44.2].map((at) => ({ at, label: `${at.toFixed(1)} ` })), down: [11.4, 12, 12.6, 13.2].map((at) => ({ at, label: at.toFixed(1) })) },
  nodes: [
    { id: "a", name: "Mast 4", at: [44.34, 11.5], reach: [26] },
    { id: "b", name: "Mast 7", at: [44.78, 12.06], reach: [22] },
    { id: "c", name: "Mast 9", at: [44.5, 12.86], reach: [30], beam: { heading: 300, width: 60 } },
    { id: "d", name: "Mast 12", at: [45.02, 13.1], reach: [20], state: "idle" },
  ],
  route: { points: [[44.1, 11.1], [44.36, 11.62], [44.62, 12.0], [44.66, 12.5], [44.82, 12.95], [45.12, 13.4]] },
  scale: { length: 20, label: "20 km" },
};

/** Over a picture of the ground: three taps and how far the hose runs. */
const taps: RangeNetData = {
  view: { x: [0, 600], y: [0, 400] },
  ground: { src: demoGround, dim: 0.35 },
  nodes: [
    { id: "n", name: "North tap", at: [142, 100], reach: [70] },
    { id: "m", name: "Middle tap", at: [300, 175], reach: [70] },
    { id: "e", name: "East tap", at: [445, 105], reach: [70], state: "crisis", lines: ["Shut off"] },
    { id: "us", name: "Site 14", at: [196, 132], rank: "major", state: "active" },
  ],
  scale: { length: 100, label: "100 m" },
};

/** The most it may hold: forty points, sixty links, a long route. */
const crowded: RangeNetData = {
  view: { x: [0, 1000], y: [0, 620] },
  lines: { across: Array.from({ length: 12 }, (_, i) => ({ at: 25 + i * 52, label: `L${i + 1}` })), down: Array.from({ length: 12 }, (_, i) => ({ at: 40 + i * 84, label: `-${i + 1}` })) },
  nodes: Array.from({ length: 40 }, (_, i): NetNode => ({
    id: `n${i}`,
    name: i % 8 === 0 ? `Weather station ${i + 1}` : `Node ${i + 1}`,
    at: [40 + ((i * 271) % 930), 30 + ((i * i * 53 + i * 167) % 570)],
    rank: i % 8 === 0 ? "major" : "minor",
    reach: i % 8 === 0 ? [60, 110, 150] : i % 5 === 0 ? [80] : undefined,
    state: ([undefined, undefined, "warning", undefined, "crisis", undefined, "idle"] as const)[i % 7],
  })),
  links: Array.from({ length: 60 }, (_, i): NetLink => ({ from: `n${i % 40}`, to: `n${(i * 7 + 3) % 40}`, broken: i % 9 === 0 })),
  route: { points: Array.from({ length: 12 }, (_, i): Place => [20 + i * 86, 310 + 220 * Math.sin(i * 1.1)]) },
  scale: { length: 200, label: "200 m" },
};

const empty: RangeNetData = { nodes: [], empty: "No nodes heard" };

/** The mesh on a screen that is touched, beside the picture of one of its
 *  nodes: that node has a ring to touch, which lights the picture. The
 *  dock names a picture that is not on the screen, and has none. */
const watched: RangeNetData = { ...mesh, nodes: mesh.nodes.map((n) => (n.id === "hall" ? { ...n, picture: "pic-hall" } : n.id === "dock" ? { ...n, picture: "pic-dock" } : n)) };
const hall: PicturePanelData = {
  id: "pic-hall",
  picture: {
    src: "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#b8c6d8"/><rect y="600" width="1600" height="300" fill="#59606b"/><rect x="400" y="380" width="800" height="240" fill="#9a4a3a"/><path d="M360 390 L800 250 L1240 390Z" fill="#7a3a2e"/></svg>'),
    alt: "A long hall with a red roof",
  },
  caption: "Hall, from the gate",
  note: "07:40",
};

export const demos: Demo[] = [
  {
    name: "Three distances each, graded from the middle out; where two reaches lie over each other they add up",
    element: (
      <DemoFrame title="Range on this charge" rows={9} about="link" labels={false}>
        {(r) => <RangeNet row={r.span(0, 8)} data={charge} />}
      </DemoFrame>
    ),
    size: [112, 66],
    data: charge,
  },
  {
    name: "One distance each: a rim. What is off keeps an empty ring, and the links that are down are broken",
    element: (
      <DemoFrame title="Radio net" rows={9} about="link" labels={false}>
        {(r) => <RangeNet row={r.span(0, 8)} data={mesh} />}
      </DemoFrame>
    ),
    size: [104, 66],
    data: mesh,
  },
  {
    name: "By latitude and longitude, with a route: heavy where it is within reach, a dot where it comes in or goes out",
    element: (
      <DemoFrame title="Signal on the drive" rows={9} about="link" labels={false}>
        {(r) => <RangeNet row={r.span(0, 8)} data={about} />}
      </DemoFrame>
    ),
    size: [104, 66],
    data: about,
  },
  {
    name: "Over a picture of the ground",
    element: (
      <DemoFrame title="Water" rows={8} about="link" labels={false}>
        {(r) => <RangeNet row={r.span(0, 7)} data={taps} />}
      </DemoFrame>
    ),
    size: [84, 58],
    data: taps,
  },
  {
    name: "The most it may hold",
    element: (
      <DemoFrame title="Forty points" rows={10} about="link" labels={false}>
        {(r) => <RangeNet row={r.span(0, 9)} data={crowded} />}
      </DemoFrame>
    ),
    size: [112, 72],
    data: crowded,
  },
  {
    name: "A net with nothing in it says so",
    element: (
      <DemoFrame title="Radio net" rows={5} about="link" labels={false}>
        {(r) => <RangeNet row={r.span(0, 4)} data={empty} />}
      </DemoFrame>
    ),
    size: [62, 40],
    data: empty,
  },
  {
    name: "On a screen that is touched, beside the picture of one of its nodes: that node has a ring to touch, which lights its picture",
    element: (
      <Touched.Provider value>
        <DemoFrame title="Mesh and a camera" rows={[9, 6]} about="link" labels={false}>
          {(r) => (
            <>
              <RangeNet row={r.span(0, 8)} data={watched} />
              <PicturePanel row={r.span(9, 14)} data={hall} />
            </>
          )}
        </DemoFrame>
      </Touched.Provider>
    ),
    size: [110, 96],
    data: watched,
  },
];
