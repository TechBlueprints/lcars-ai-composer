import { CalloutPlan, type CalloutPlanData, type PlanPoint } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

// A travel trailer from the side, stencilled from boxes and circles: 120 long, 40 high
const trailer: CalloutPlanData = {
  size: [120, 40],
  body: [
    { box: [22, 6, 92, 24], round: 5 }, // the shell
    { poly: [[0, 27], [24, 23], [24, 30], [0, 29]] }, // the tongue
    { box: [50, 2, 16, 5], round: 1.5 }, // roof air
    { circle: [72, 32, 6] }, // wheels
    { circle: [86, 32, 6] },
    { box: [6, 20, 9, 8], round: 2 }, // gas bottles on the tongue
  ],
  parts: [
    { id: "door", shape: { box: [38, 11, 9, 18], round: 1.5 } },
    { id: "window-front", shape: { box: [26, 10, 8, 7], round: 1.5 } },
    { id: "window-mid", shape: { box: [52, 10, 14, 7], round: 1.5 } },
    { id: "window-rear", shape: { box: [98, 10, 12, 7], round: 1.5 } },
    { id: "fresh", shape: { box: [52, 22, 14, 6], round: 1 }, state: "warning" },
    { id: "battery", shape: { box: [27, 22, 8, 6], round: 1 } },
    { id: "grey", shape: { box: [96, 22, 14, 6], round: 1 } },
    { id: "hub-1", shape: { circle: [72, 32, 2.2] } },
    { id: "hub-2", shape: { circle: [86, 32, 2.2] } },
  ],
  points: [
    { id: "air", label: "Roof air", at: [58, 4] },
    { id: "gas", label: "Gas bottles", at: [10, 22] },
    { id: "door", label: "Door", at: [42, 14] },
    { id: "rear", label: "Rear window", at: [104, 13] },
    { id: "battery", label: "Battery 12.9 V", at: [31, 25] },
    { id: "fresh", label: "Fresh water 18%", at: [59, 25], state: "warning" },
    { id: "grey", label: "Grey water 40%", at: [103, 25] },
    { id: "tyre", label: "Tyres 62 PSI", at: [86, 35] },
  ],
};

// A small van from above, with one room in trouble and one off
const van: CalloutPlanData = {
  size: [100, 44],
  body: [
    { box: [4, 4, 92, 36], round: 6 },
    { box: [0, 14, 6, 16], round: 2 }, // bumper
  ],
  parts: [
    { id: "cab", shape: { box: [8, 8, 20, 28], round: 3 } },
    { id: "galley", shape: { box: [32, 8, 22, 10], round: 1.5 }, state: "crisis" },
    { id: "bench", shape: { box: [32, 26, 22, 10], round: 1.5 } },
    { id: "bed", shape: { box: [60, 8, 32, 28], round: 3 }, state: "idle" },
    { id: "hatch", shape: { circle: [76, 22, 5] } },
  ],
  points: [
    { id: "cab", label: "Cab", at: [18, 14] },
    { id: "galley", label: "Galley: smoke", at: [43, 13], state: "crisis" },
    { id: "bench", label: "Bench", at: [43, 31] },
    { id: "hatch", label: "Roof hatch", at: [76, 22], list: "above" },
    { id: "bed", label: "Bed: lights off", at: [84, 30], state: "idle" },
  ],
};

// Sixteen points in a low room; one has a label too long for its column, and the only reading
const crowded: CalloutPlanData = {
  size: [120, 30],
  body: [{ box: [2, 4, 116, 22], round: 4 }],
  parts: Array.from({ length: 8 }, (_, i) => ({ id: `bay-${i}`, shape: { box: [6 + i * 14, 8, 10, 14] as [number, number, number, number], round: 1 } })),
  points: Array.from({ length: 16 }, (_, i): PlanPoint => ({
    id: `p${i}`,
    label: i === 3 ? "Storage bay two, the long one" : `Bay ${Math.floor(i / 2) + 1} ${i % 2 ? "lower" : "upper"}`,
    ...(i === 3 ? { reading: "Latch open", state: "warning" as const } : {}),
    at: [11 + Math.floor(i / 2) * 14, i % 2 ? 19 : 11],
  })),
};

// A rounded trailer of our own, whole: its side, and its plan from above to the same scale,
// with thirty things named, each with a reading, in every one of the screen's states
const whole: CalloutPlanData = {
  name: "Side",
  size: [130, 42],
  body: [
    { box: [20, 6, 102, 26], round: 11 }, // the shell
    { poly: [[0, 28], [24, 24], [24, 31], [0, 30]] }, // the tongue
    { box: [7, 18, 10, 11], round: 3 }, // gas bottles
    { box: [40, 3, 8, 4], round: 1 }, // roof vent
    { box: [58, 2, 16, 5], round: 1.5 }, // roof air
    { box: [82, 3.5, 26, 3], round: 1 }, // solar
    { circle: [68, 34, 6] }, // wheels
    { circle: [82, 34, 6] },
    { box: [119, 27, 6, 3], round: 1 }, // bumper
  ],
  parts: [
    { id: "awning", shape: { box: [30, 8, 46, 2], round: 1 }, state: "active" },
    { id: "door", shape: { box: [34, 12, 9, 19], round: 1.5 } },
    { id: "window-front", shape: { box: [24, 13, 7, 8], round: 2 } },
    { id: "window-mid", shape: { box: [48, 13, 16, 8], round: 2 } },
    { id: "window-rear", shape: { box: [100, 13, 15, 8], round: 2 }, state: "concern" },
    { id: "fridge-vent", shape: { box: [70, 12, 8, 11], round: 1 } },
    { id: "battery", shape: { box: [25, 24, 7, 6], round: 1 } },
    { id: "inverter", shape: { box: [46, 24, 8, 6], round: 1 }, state: "active" },
    { id: "shore", shape: { circle: [113, 26, 1.8] }, state: "idle" },
    { id: "step", shape: { box: [33, 32, 11, 2] } },
    { id: "hub-1", shape: { circle: [68, 34, 2.2] } },
    { id: "hub-2", shape: { circle: [82, 34, 2.2] }, state: "crisis" },
    { id: "vent", shape: { box: [41, 3.6, 6, 2.6] } },
    { id: "air", shape: { box: [60, 3, 12, 3] }, state: "idle" },
    { id: "solar", shape: { box: [83, 4.2, 24, 1.6] }, state: "active" },
    { id: "bottles", shape: { box: [8.5, 20, 7, 8], round: 2 } },
  ],
  points: [
    { id: "vent", label: "Roof vent", reading: "Open", at: [44, 5] },
    { id: "gas", label: "Propane", reading: "62%", at: [12, 22] },
    { id: "front", label: "Front window", reading: "Shut", at: [27, 16] },
    { id: "awning", label: "Awning", reading: "Out", at: [36, 9], state: "active" },
    { id: "door", label: "Door", reading: "Locked", at: [38.5, 20] },
    { id: "battery", label: "Battery", reading: "78%", at: [28.5, 27] },
    { id: "inverter", label: "Inverter", reading: "1.2 kW", at: [50, 27], state: "active" },
    { id: "mid", label: "Side window", reading: "Shut", at: [56, 17] },
    { id: "air", label: "Roof air", reading: "Off", at: [66, 4.5], state: "idle" },
    { id: "solar", label: "Solar", reading: "410 W", at: [95, 5], state: "active" },
    { id: "rear", label: "Rear window", reading: "Open", at: [107, 17], state: "concern" },
    { id: "fridge", label: "Fridge", reading: "3 °C", at: [74, 17] },
    { id: "shore", label: "Shore power", reading: "None", at: [113, 26], state: "idle" },
    { id: "tyre-1", label: "Front tyres", reading: "62 PSI", at: [68, 38] },
    { id: "tyre-2", label: "Rear tyres", reading: "21 PSI", at: [82, 38], state: "crisis" },
  ],
  second: {
    name: "From above",
    size: [130, 40],
    body: [
      { box: [20, 4, 102, 32], round: 9 }, // the shell
      { poly: [[1, 20], [24, 9], [24, 31]] }, // the tongue
      { circle: [11, 16.5, 3.6] }, // gas bottles
      { circle: [11, 23.5, 3.6] },
      { box: [119, 6, 6, 28], round: 1 }, // bumper
    ],
    parts: [
      { id: "bed", shape: { box: [24, 8, 22, 24], round: 4 } },
      { id: "galley", shape: { box: [50, 5.5, 22, 8], round: 1 } },
      { id: "hob", shape: { circle: [56, 9.5, 2.4] } },
      { id: "fridge", shape: { box: [74, 5.5, 8, 8], round: 1 } },
      { id: "dinette", shape: { box: [50, 26, 20, 8.5], round: 2 } },
      { id: "fresh", shape: { box: [52, 15.5, 16, 8.5], round: 1 }, state: "warning" },
      { id: "pump", shape: { circle: [72, 20, 1.8] }, state: "active" },
      { id: "heater", shape: { box: [74, 26, 8, 8.5], round: 1 } },
      { id: "furnace", shape: { box: [84, 26, 7, 8.5], round: 1 }, state: "idle" },
      { id: "bath", shape: { box: [93, 5.5, 25, 12], round: 2 } },
      { id: "fan", shape: { circle: [111, 11.5, 2.6] }, state: "await" },
      { id: "grey", shape: { box: [84, 15.5, 14, 8.5], round: 1 }, state: "concern" },
      { id: "black", shape: { box: [100, 19.5, 16, 8], round: 1 }, state: "serious" },
      { id: "wardrobe", shape: { box: [93, 29, 25, 5.5], round: 1 } },
      { id: "door", shape: { box: [34, 34.6, 9, 1.4] } },
    ],
    points: [
      { id: "hitch", label: "Hitch", reading: "Locked", at: [3, 20] },
      { id: "bed", label: "Bedroom", reading: "19 °C", at: [35, 20] },
      { id: "lights", label: "Lights", reading: "4 on", at: [30, 11] },
      { id: "hob", label: "Hob", reading: "Off", at: [56, 9.5], state: "idle" },
      { id: "fresh", label: "Fresh water", reading: "18%", at: [60, 20], state: "warning" },
      { id: "dinette", label: "Cabin", reading: "21 °C", at: [60, 30] },
      { id: "smoke", label: "Smoke alarm", reading: "OK", at: [47, 20] },
      { id: "pump", label: "Water pump", reading: "On", at: [72, 20], state: "active" },
      { id: "fridge", label: "Fridge door", reading: "Shut", at: [78, 9.5] },
      { id: "heater", label: "Water heater", reading: "49 °C", at: [78, 30] },
      { id: "furnace", label: "Furnace", reading: "Off", at: [87.5, 30], state: "idle" },
      { id: "grey", label: "Grey water", reading: "71%", at: [91, 20], state: "concern" },
      { id: "black", label: "Black water", reading: "91%", at: [108, 23.5], state: "serious" },
      { id: "fan", label: "Bath fan", reading: "No word", at: [111, 11.5], state: "await" },
      { id: "wardrobe", label: "Leak sensor", reading: "Dry", at: [105, 31.5] },
    ],
  },
};

// One view filled to its limit: 44 points, each with a reading, given in no order
const full: CalloutPlanData = {
  size: [180, 36],
  body: [
    { box: [3, 3, 174, 30], round: 5 },
    { box: [0, 12, 5, 12], round: 1 }, // the two terminals
    { box: [175, 12, 5, 12], round: 1 },
  ],
  parts: Array.from({ length: 22 }, (_, i) => ({
    id: `cell-${i}`,
    shape: { box: [6.6 + i * 7.6, 7, 6, 22] as [number, number, number, number], round: 1 },
    ...(i === 16 ? { state: "crisis" as const } : i === 6 ? { state: "warning" as const } : {}),
  })),
  points: Array.from({ length: 44 }, (_, i): PlanPoint => {
    const cell = (i * 7) % 22; // real data would not come in the drawing's order
    const volts = i < 22;
    return {
      id: `p${i}`,
      label: `Cell ${String(cell + 1).padStart(2, "0")}`,
      reading: volts ? (cell === 16 ? "2.71 V" : `3.${28 + ((cell * 3) % 9)} V`) : cell === 6 ? "41 °C" : `${21 + ((cell * 5) % 6)} °C`,
      at: [9.6 + cell * 7.6, volts ? 11 : 25],
      ...(volts && cell === 16 ? { state: "crisis" as const } : !volts && cell === 6 ? { state: "warning" as const } : {}),
    };
  }),
};

const bare: CalloutPlanData = { size: [100, 40], body: [{ box: [10, 8, 80, 24], round: 6 }, { circle: [30, 32, 6] }, { circle: [70, 32, 6] }] };
const nothing: CalloutPlanData = { size: [100, 40], body: [], empty: "No plan" };

/** What the engineering sheets add: line work in two colours, a boxed
 *  reading, a notice joined to its part, and stretches in brackets. */
const zones: CalloutPlanData = {
  ...trailer,
  parts: [
    ...trailer.parts!.map((p) => (p.id === "fresh" ? { ...p, state: undefined } : p.id === "grey" ? { ...p, state: "crisis" as const, note: "Leak under the floor" } : p.id.startsWith("window") || p.id === "door" ? { ...p, line: "strong" as const } : p)),
  ],
  points: [
    { id: "air", label: "Roof air", at: [58, 4] },
    { id: "gas", label: "Gas bottles", at: [10, 22] },
    { id: "battery", label: "Battery", reading: "12.9 V", at: [31, 25], box: true },
    { id: "fresh", label: "Fresh water", reading: "68%", at: [59, 25], box: true },
    { id: "rear", label: "Rear window", at: [104, 13] },
  ],
  spans: [
    { id: "lounge", label: "Lounge", from: 24, to: 49 },
    { id: "galley", label: "Galley", from: 50, to: 80 },
    { id: "bath", label: "Bath: closed", from: 82, to: 112, side: "above", state: "warning" },
    { id: "frame", label: "New frame", from: 24, to: 92, side: "below" },
  ],
};

/** Edge labels and readings as long as the schema lets them be, in a narrow frame. */
const longest: CalloutPlanData = {
  ...bare,
  points: [
    { id: "a", at: [20, 14], label: "Thirty-two letters of one label.", reading: "Latch open 2" },
    { id: "b", at: [40, 18], label: "Storage under the bed, far end", reading: "41 F" },
    { id: "c", at: [60, 14], label: "Pump behind the kitchen drawers", state: "warning" },
    { id: "d", at: [80, 18], label: "Awning" },
  ],
};

export const demos: Demo[] = [
  {
    name: "A trailer from the side: eight points named, one part and its point in a state",
    element: (
      <DemoFrame title="Trailer" rows={7} about="load">
        {(r) => <CalloutPlan row={r.span(0, 6)} data={trailer} />}
      </DemoFrame>
    ),
    size: [110, 52],
    data: trailer,
  },
  {
    name: "A van from above: a part in a crisis, a part that is off, a point told which list to use",
    element: (
      <DemoFrame title="Van" rows={6} about="link">
        {(r) => <CalloutPlan row={r.span(0, 5)} data={van} />}
      </DemoFrame>
    ),
    size: [96, 46],
    data: van,
  },
  {
    name: "Sixteen points in a low room: eight to an edge, all named; a label too long for its column is drawn smaller",
    element: (
      <DemoFrame title="Storage" rows={5} about="link">
        {(r) => <CalloutPlan row={r.span(0, 4)} data={crowded} />}
      </DemoFrame>
    ),
    size: [110, 44],
    data: crowded,
  },
  {
    name: "A whole screen: a trailer's side and its plan to one scale, thirty things named with a reading each, in every state",
    element: (
      <DemoFrame title="Trailer" rows={14} about="load">
        {(r) => <CalloutPlan row={r.span(0, 13)} data={whole} />}
      </DemoFrame>
    ),
    size: [172, 92],
    data: whole,
  },
  {
    name: "The same two views in a frame among others: what is in trouble is named first, and what does not fit is a dot",
    element: (
      <DemoFrame title="Trailer" rows={7} about="load">
        {(r) => <CalloutPlan row={r.span(0, 6)} data={whole} />}
      </DemoFrame>
    ),
    size: [110, 52],
    data: whole,
  },
  {
    name: "One view across a whole screen, at its limit: 44 points given in no order, eleven to a list, no line crossing another",
    element: (
      <DemoFrame title="Pack" rows={14} about="load">
        {(r) => <CalloutPlan row={r.span(0, 13)} data={full} />}
      </DemoFrame>
    ),
    size: [172, 92],
    data: full,
  },
  {
    name: "No points: the object alone, as large as the room allows",
    element: (
      <DemoFrame title="Outline" rows={3} about="link">
        {(r) => <CalloutPlan row={r.span(0, 2)} data={bare} />}
      </DemoFrame>
    ),
    size: [52, 30],
    data: bare,
  },
  {
    name: "No shapes: it says so",
    element: (
      <DemoFrame title="Outline" rows={3} about="link">
        {(r) => <CalloutPlan row={r.span(0, 2)} data={nothing} />}
      </DemoFrame>
    ),
    size: [52, 30],
    data: nothing,
  },
  {
    name: "Two line colours, boxed readings, a notice joined to its part, and stretches in brackets",
    element: (
      <DemoFrame title="Trailer" rows={8} about="load">
        {(r) => <CalloutPlan row={r.span(0, 7)} data={zones} />}
      </DemoFrame>
    ),
    size: [130, 58],
    data: zones,
  },
  {
    name: "Labels at their longest in a narrow frame: the lists of names are wider, and the object smaller for them",
    element: (
      <DemoFrame title="Long" rows={4} about="link">
        {(r) => <CalloutPlan row={r.span(0, 3)} data={longest} />}
      </DemoFrame>
    ),
    size: [64, 36],
    data: longest,
  },
];
