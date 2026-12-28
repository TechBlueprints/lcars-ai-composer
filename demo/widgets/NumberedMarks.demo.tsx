import { NumberedMarks, PictureBoard, Touched, type NumberedMarksData, type NumberedPlace, type PictureBoardData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { SCENES } from "./pictures";

/** A lake of our own, out in open sea so that it is no place in particular. */
const at = (north: number, east: number): [number, number] => [16.2 + north / 100, -34.6 + east / 100];
const place = (id: string, name: string, line: string, north: number, east: number, more: Partial<NumberedPlace> = {}): NumberedPlace => ({ id, name, ...(line ? { line } : null), at: at(north, east), ...more });

const lake: NumberedMarksData = {
  name: "Round the lake",
  places: [
    place("p1", "Heron Point", "3 min", 6.2, 2.1),
    place("p2", "The Narrows", "5 min", 3.4, 7.8),
    place("p3", "Old Boathouse", "7 min", 1.1, 3.0, { about: "talk" }),
    place("p4", "Ridge Lookout", "9 min", 7.6, 10.4),
    place("p5", "Mill Weir", "11 min", 0.4, 11.6),
    place("p6", "Alder Landing", "13 min", 4.6, 0.2),
    place("p7", "Stone Bridge", "15 min", 8.4, 5.6),
  ],
  home: at(4.4, 5.0),
};

/** Places too near each other to stand apart: one ring for them, and a line out to each. */
const town: NumberedMarksData = {
  name: "In town",
  places: [
    place("t1", "Market Hall", "", 5.0, 5.0),
    place("t2", "Clock Tower", "", 5.05, 5.04),
    place("t3", "Old Bakery", "", 4.97, 5.07),
    place("t4", "Corn Exchange", "", 5.02, 4.95),
    place("t5", "Quay Steps", "4 min", 2.2, 9.4),
    place("t6", "Lifeboat House", "", 2.24, 9.45),
    place("t7", "North Battery", "12 min", 8.3, 1.4),
  ],
  home: at(5.01, 5.01),
};

/** Positions in a plan's own numbers, not degrees. */
const yard: NumberedMarksData = {
  name: "The yard",
  view: { x: [0, 120], y: [0, 70] },
  places: [
    { id: "a", name: "Slip", line: "Hauling out", at: [22, 18], about: "wait" },
    { id: "b", name: "Paint shed", at: [64, 12] },
    { id: "c", name: "Crane", line: "In use", at: [96, 40] },
    { id: "d", name: "Chandlery", at: [40, 54] },
  ],
};

/** Every string as long as the schema lets it be, in little room. */
const longest: NumberedMarksData = {
  name: "Round the lake",
  places: lake.places.slice(0, 5).map((p) => ({ ...p, name: "The Old Boathouse at the Narrows", line: "Sixteen letters." })),
};

const none: NumberedMarksData = { name: "Round the lake", places: [], empty: "No places near by" };

const shown = (title: string, data: NumberedMarksData, about: "mission" | "link" = "mission") => (
  <DemoFrame title={title} rows={10} about={about} labels={false}>
    {(r) => <NumberedMarks row={r.span(0, 9)} data={data} />}
  </DemoFrame>
);

/** Beside the board of the same places, on a screen that is touched: a touch on a mark lights its card. */
const board: PictureBoardData = {
  layout: "compact",
  cards: lake.places.map((p, i) => ({ id: p.id, name: p.name, picture: { src: SCENES[i], alt: p.name }, value: p.line, about: p.about })),
};
const beside = (
  <Touched.Provider value>
    <DemoFrame title="Round the lake" rows={[7, 12]} about="mission" labels={false}>
      {(r) => (
        <>
          <NumberedMarks row={r.span(0, 6)} data={lake} />
          <PictureBoard row={r.span(7, 18)} data={board} />
        </>
      )}
    </DemoFrame>
  </Touched.Provider>
);

export const demos: Demo[] = [
  { name: "Seven places, numbered as the things beside the map are: the first has a second ring, and a dot says where the reader is", element: shown("Round the lake", lake), size: [124, 72], data: lake },
  { name: "Places too near to stand apart share one ring, with a line out to each one's number and name", element: shown("In town", town, "link"), size: [124, 72], data: town },
  { name: "Positions in a plan's own numbers", element: shown("The yard", yard, "link"), size: [100, 60], data: yard },
  { name: "Beside the board of the same places, on a screen that is touched: a touch on a mark lights its card", element: beside, size: [110, 140], data: lake },
  { name: "Every string at its longest in a small room: words with no room are left out, the numbers stay", element: shown("Round the lake", longest), size: [70, 44], data: longest },
  { name: "No places", element: shown("Round the lake", none), size: [70, 44], data: none },
];
