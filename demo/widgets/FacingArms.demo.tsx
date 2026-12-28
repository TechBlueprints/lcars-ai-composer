import { frameRows } from "lcars-ai-composer";
import { CalloutPlan, type CalloutPlanData } from "lcars-ai-composer";
import { FacingArms, type FacingArmsData } from "lcars-ai-composer";
import { GlobePlot, type GlobePlotData } from "lcars-ai-composer";
import type { Demo } from "./demo";
import { demos as globes } from "./GlobePlot.demo";

// A travel trailer from the side, 124 long and 40 high, its systems on the arms
const trailer: CalloutPlanData = {
  size: [124, 40],
  body: [
    { box: [24, 5, 96, 26], round: 9 },
    { poly: [[0, 28], [26, 24], [26, 31], [0, 30]] },
    { circle: [76, 33, 6] },
    { circle: [90, 33, 6] },
  ],
  parts: [
    { id: "door", shape: { box: [42, 11, 9, 19], round: 1.5 } },
    { id: "front", shape: { box: [29, 11, 9, 8], round: 1.5 } },
    { id: "bed", shape: { box: [98, 18, 18, 7], round: 1.5 } },
    { id: "galley", shape: { box: [55, 18, 16, 8], round: 1 } },
    { id: "fresh", shape: { box: [55, 27, 14, 3], round: 0.5 }, state: "warning" },
    { id: "bank", shape: { box: [29, 23, 9, 6], round: 1 }, state: "active" },
  ],
  points: [
    { id: "bank", label: "House bank", reading: "86%", at: [33, 26], state: "active", list: "above" },
    { id: "galley", label: "Galley", at: [63, 22], list: "above" },
    { id: "fresh", label: "Fresh water", reading: "18%", at: [62, 28.5], state: "warning" },
    { id: "bed", label: "Bed", at: [107, 21], list: "above" },
    { id: "tyre", label: "Tyres", reading: "62 PSI", at: [90, 33] },
    { id: "hitch", label: "Hitch", at: [4, 29] },
  ],
};

const systems: FacingArmsData = {
  title: "Trailer, door side",
  note: "Read 14:20",
  left: [
    { id: "power", label: "Power", rows: 3, state: "active" },
    { id: "gas", label: "Gas", rows: 2 },
    { id: "water", label: "Water", rows: 4, state: "warning" },
    { id: "hitch", label: "Hitch", rows: 1 },
  ],
  right: [
    { id: "air", label: "Air", rows: 3 },
    { id: "doors", label: "Doors", rows: 2 },
    { id: "heat", label: "Heat", rows: 4, state: "idle" },
    { id: "tyres", label: "Tyres", rows: 1 },
  ],
};

const alike: FacingArmsData = {
  title: "The world",
  left: [
    { id: "a", label: "01", rows: 2 },
    { id: "b", label: "02", rows: 3 },
    { id: "c", label: "03", rows: 1 },
    { id: "d", label: "04", rows: 4 },
    { id: "e", label: "05", rows: 2 },
  ],
};

const tight: FacingArmsData = {
  title: "Every bay of the storage, north",
  note: "Counted on 24 Dec.",
  left: Array.from({ length: 9 }, (_, i) => ({ id: `l${i}`, label: `Bay ${i + 1}`, rows: 2, state: i === 2 ? ("crisis" as const) : undefined })),
  right: [{ id: "all", label: "All bays", rows: 1 }],
};

const tenRows = frameRows([10]);
const twelve = frameRows([12]);
const six = frameRows([6]);

/** Every string as long as the schema lets it be, in little room. */
const whole: FacingArmsData = {
  title: "Everything on the door side, now",
  note: "Read today, 14:20.",
  left: [
    { id: "a", label: "Fresh tank", rows: 3 },
    { id: "b", label: "Compressor", rows: 1, state: "warning" },
    { id: "c", label: "Rear & bed", rows: 2 },
  ],
};

export const demos: Demo[] = [
  {
    name: "A trailer between its systems: each block a system in its state",
    element: (
      <FacingArms rows={tenRows} about="generate" data={systems}>
        <CalloutPlan row={tenRows.span(0, 9)} data={trailer} />
      </FacingArms>
    ),
    size: [122, 66],
    data: systems,
  },
  {
    name: "A map between two arms cut alike: only the left one has words",
    element: (
      <FacingArms rows={twelve} about="link" data={alike}>
        <GlobePlot row={twelve.span(0, 11)} data={globes[0].data as GlobePlotData} />
      </FacingArms>
    ),
    size: [110, 74],
    data: alike,
  },
  {
    name: "Little room: a long title, nine blocks in six rows, and one block for the whole arm",
    element: (
      <FacingArms rows={six} about="load" data={tight}>
        <div className="lc-b lc-row" style={{ gridRow: six.at(0) }}>
          <span className="lc-line t-normal">Nothing drawn yet</span>
        </div>
      </FacingArms>
    ),
    size: [62, 42],
    data: tight,
  },
  {
    name: "Every word at its longest in a narrow place: a bar's words are smaller, and on lines",
    element: (
      <FacingArms rows={frameRows([6])} about="load" data={whole}>
        <div className="lc-b lc-row" style={{ gridRow: frameRows([6]).at(0) }}>
          <span className="lc-line t-normal">All shut</span>
        </div>
      </FacingArms>
    ),
    size: [48, 42],
    data: whole,
  },
];
