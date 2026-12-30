import { FlowDiagram, type FlowDiagramData } from "lcars-ai-composer";
import type { Demo } from "./demo";

const water: FlowDiagramData = {
  about: "load",
  stages: [
    { parts: [{ id: "fresh", kind: "tank", name: "Fresh tank", note: "62 percent" }], link: { label: "Cold", state: "active" } },
    { parts: [{ id: "pump", kind: "unit", name: "Pump", note: "Running", state: "active" }], link: { state: "active" } },
    {
      parts: [
        { id: "heater", kind: "unit", name: "Water heater", note: "49 degrees" },
        { id: "cold", kind: "node", name: "T1" },
      ],
      link: { label: "To taps", state: "active" },
    },
    {
      parts: [
        { id: "galley", kind: "block", name: "Galley" },
        { id: "shower", kind: "block", name: "Shower", note: "In use", state: "active" },
        { id: "basin", kind: "block", name: "Basin" },
      ],
      link: { label: "Waste" },
    },
    { parts: [{ id: "grey", kind: "tank", name: "Grey tank", note: "41 percent" }] },
  ],
  taps: [{ code: "V1" }, { code: "V2" }, { code: "V3" }, { code: "D1" }, { code: "D2" }],
  tapsLabel: "Valves",
};

const power: FlowDiagramData = {
  about: "generate",
  stages: [
    {
      parts: [
        { id: "roof", kind: "block", name: "Roof panels", note: "410 watts", state: "active" },
        { id: "shore", kind: "block", name: "Shore power", note: "Not plugged in", state: "idle" },
      ],
      link: { label: "Charge", state: "active" },
    },
    { parts: [{ id: "bank", kind: "tank", name: "House bank", note: "13.2 volts" }], link: { label: "12 volts" } },
    {
      parts: [
        { id: "inv", kind: "unit", name: "Inverter", note: "Fault: over heat", state: "crisis" },
        { id: "dc", kind: "block", name: "Lights and fans", note: "9 amps" },
      ],
    },
  ],
  taps: [{ code: "F1" }, { code: "F2", state: "crisis" }, { code: "F3" }, { code: "F4" }],
  tapsLabel: "Fuses",
};

const two: FlowDiagramData = {
  about: "load",
  stages: [
    { parts: [{ id: "tank", kind: "tank", name: "Propane", note: "Low: 12 percent", state: "warning" }], link: { label: "Shut", state: "idle" } },
    { parts: [{ id: "stove", kind: "block", name: "Stove", note: "Off", state: "idle" }] },
  ],
  taps: Array.from({ length: 8 }, (_, i) => ({ code: `V${i + 1}` })),
  tapsLabel: "Valves",
};

/** As much as the schema allows, every string at its longest. */
const full: FlowDiagramData = {
  about: "link",
  stages: Array.from({ length: 5 }, (_, s) => ({
    parts: Array.from({ length: 3 }, (_, p) => ({
      id: `s${s}p${p}`,
      kind: (["tank", "unit", "block", "node"] as const)[(s + p) % 4],
      name: (s + p) % 4 === 3 ? "N999" : "Twenty characters ok",
      note: "Twenty-four characters x",
      state: s === 2 && p === 1 ? ("serious" as const) : undefined,
    })),
    link: { label: "Twelve chars", state: s === 1 ? ("await" as const) : undefined },
  })),
  taps: Array.from({ length: 10 }, (_, i) => ({ code: `T${i + 1}`, state: i === 3 ? ("warning" as const) : undefined })),
  tapsLabel: "Twelve chars",
};

/** Unequal stages: one feeds three, three feed two, two feed one. */
const fan: FlowDiagramData = {
  about: "mission",
  stages: [
    { parts: [{ id: "a", kind: "tank", name: "Source" }], link: { state: "active" } },
    {
      parts: [
        { id: "b1", kind: "unit", name: "Filter one" },
        { id: "b2", kind: "unit", name: "Filter two" },
        { id: "b3", kind: "unit", name: "Filter three", note: "Blocked", state: "crisis" },
      ],
      link: { state: "crisis" },
    },
    {
      parts: [
        { id: "c1", kind: "node", name: "J1" },
        { id: "c2", kind: "node", name: "J2" },
      ],
    },
    { parts: [{ id: "d", kind: "tank", name: "Store" }] },
  ],
};

const one: FlowDiagramData = { about: "load", stages: [{ parts: [{ id: "x", kind: "tank", name: "Black tank", note: "Empty" }] }] };

const none: FlowDiagramData = { stages: [], empty: "Nothing plumbed in" };

const drawn = (data: FlowDiagramData, name: string, size: [number, number] = [96, 40]): Demo => ({
  name,
  element: <FlowDiagram data={data} />,
  size,
  data,
});

/** Every string as long as the schema lets it be, in little room. */
const whole: FlowDiagramData = {
  about: "load",
  tapsLabel: "Relief valve",
  taps: [{ code: "V101" }, { code: "V102", state: "crisis" }, { code: "D201" }],
  stages: ["Fresh water, by door", "Pump under rear seat", "Heater, gas+electric", "Shower & basin taps."].map((name, i) => ({
    parts: [{ id: `p${i}`, kind: (["tank", "unit", "block", "unit"] as const)[i], name, note: "Read this morning, 7:05.", state: i === 1 ? "active" : undefined }],
    link: i < 3 ? { label: "Under 45 psi" } : undefined,
  })),
};

/** Names where the schema asks for a code: a program that feeds the widget
 *  itself may send them, and none is cut. */
const named: FlowDiagramData = {
  about: "load",
  stages: [
    { parts: [{ id: "tank", kind: "tank", name: "Fresh water", note: "62 percent" }], link: { label: "Feed", state: "active" } },
    { parts: [{ id: "valve", kind: "node", name: "Shutoff valve", note: "Open", state: "active" }, { id: "v2", kind: "node", name: "V2", note: "Shut", state: "idle" }], link: { label: "Cold" } },
    { parts: [{ id: "taps", kind: "block", name: "Taps" }] },
  ],
  taps: [{ code: "F1" }, { code: "Drain", state: "warning" }, { code: "Low point drain" }],
  tapsLabel: "Valves",
};

export const demos: Demo[] = [
  drawn(water, "Water, five stages: one part, then two, then three, joined by lines that turn; valves on the bus"),
  drawn(power, "Power, with a part in a crisis and one that is off", [78, 36]),
  drawn(fan, "One feeds three, three feed two, two feed one; the fault is in a part and in the line after it", [78, 44]),
  drawn(full, "As much as it holds: five stages of three, ten taps, every string at its longest", [110, 52]),
  drawn(two, "Two parts and a shut line; eight taps where three fit, so the last counts the rest", [52, 26]),
  drawn(one, "One part: no lines", [40, 14]),
  drawn(none, "No parts", [40, 10]),
  drawn(whole, "Every word at its longest in a narrow frame", [62, 40]),
  // No `data`: it is more than the schema lets a model send
  { name: "A node and two taps named by more than a code: whole, in a longer box", element: <FlowDiagram data={named} />, size: [78, 36] },
];
