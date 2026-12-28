import { useState } from "react";
import { KeyFan, type FanKey, type KeyFanData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A trailer's lights and comforts, of our own. */
const rooms: KeyFanData = {
  centre: { value: "3 on", label: "Lights" },
  groups: [
    { id: "bed", label: "Bedroom", about: "mission", items: [{ id: "bl", label: "Lights" }, { id: "br", label: "Read" }, { id: "bf", label: "Fan" }] },
    { id: "bath", label: "Bath", about: "link", items: [{ id: "tl", label: "Lights" }, { id: "tf", label: "Fan", state: "idle" }] },
    { id: "galley", label: "Galley", about: "load", items: [{ id: "gl", label: "Lights", state: "active" }, { id: "gh", label: "Hood" }, { id: "gu", label: "Under" }] },
    { id: "lounge", label: "Lounge", about: "talk", items: [{ id: "ll", label: "Lights", state: "active" }, { id: "la", label: "Awning" }] },
    { id: "all", label: "All off", share: 1.2 },
  ],
  foot: [
    { id: "n", label: "Nt", on: false },
    { id: "m", label: "Mv", on: true },
    { id: "d", label: "Dy", on: false },
    { id: "a", label: "Aw", on: false },
    { id: "q", label: "Qt", on: false },
  ],
};

/** Where a day's power went, three rings deep, nothing to press. */
const power: KeyFanData = {
  centre: { value: "4.1", label: "kWh today" },
  groups: [
    { id: "air", label: "Air", share: 1.9, about: "load", items: [{ id: "f", label: "Front", share: 1.2, items: [{ id: "f1", label: "Night" }, { id: "f2", label: "Day" }] }, { id: "r", label: "Rear", share: 0.7 }] },
    { id: "cook", label: "Cook", share: 0.8, about: "mission", items: [{ id: "k", label: "Kettle" }, { id: "o", label: "Oven" }] },
    { id: "cold", label: "Fridge", share: 0.7, about: "link" },
    { id: "rest", label: "Rest", share: 0.7, about: "talk", items: [{ id: "tv", label: "TV" }, { id: "net", label: "Network" }, { id: "li", label: "Lights" }] },
  ],
};

const levels: KeyFanData = {
  centre: { value: "2", label: "need a look", state: "crisis" },
  groups: (["normal", "active", "concern", "warning", "serious", "crisis", "idle", "await"] as const).map((state) => ({ id: state, label: state, state })),
};
const many: KeyFanData = {
  centre: { value: "36" },
  groups: Array.from({ length: 10 }, (_, i): FanKey => ({ id: `g${i}`, label: `G${i + 1}`, about: (["mission", "link", "talk", "load"] as const)[i % 4], items: Array.from({ length: 4 }, (_, j) => ({ id: `g${i}-${j}`, label: `${i + 1}.${j + 1}` })) })),
};
const two: KeyFanData = { groups: [{ id: "y", label: "Leave now" }, { id: "n", label: "Stay the night", state: "await" }] };
const empty: KeyFanData = { groups: [], empty: "No rooms" };

function Live({ data, rows = 10 }: { data: KeyFanData; rows?: number }) {
  const [on, setOn] = useState(data.foot);
  const [picked, setPicked] = useState<string>();
  const light = (k: FanKey): FanKey => ({ ...k, state: picked === k.id ? "active" : k.state, items: k.items?.map(light) });
  return (
    <DemoFrame title="Key fan" rows={rows} about="mission">
      {(r) => <KeyFan row={r.span(0, rows - 1)} data={{ ...data, foot: on, groups: data.groups.map(light) }} onPick={setPicked} onFoot={(id, now) => setOn((was) => was?.map((k) => (k.id === id ? { ...k, on: now } : k)))} />}
    </DemoFrame>
  );
}
const show = (data: KeyFanData, rows = 10) => (
  <DemoFrame title="Key fan" rows={rows} about="load" shade="b">
    {(r) => <KeyFan row={r.span(0, rows - 1)} data={data} />}
  </DemoFrame>
);

/** Every string as long as the schema lets it be, in little room. */
const whole: KeyFanData = {
  centre: { value: "1,240.75", label: "kilowatt hours" },
  groups: ["Bedroom, front", "Weatherstation", "Galley + oven.", "Lounge, awning"].map((label, i) => ({ id: label, label, about: (["mission", "link", "load", "talk"] as const)[i], items: [{ id: `${i}a`, label: "Ceiling lights" }, { id: `${i}b`, label: "Fan" }] })),
  foot: [
    { id: "n", label: "Ngt", on: false },
    { id: "m", label: "Mov", on: true },
    { id: "d", label: "Day", on: false },
  ],
};

export const demos: Demo[] = [
  { name: "rooms and what is in them: press one", element: <Live data={rooms} />, size: [84, 78], data: rooms },
  { name: "three rings, only read", element: show(power), size: [84, 78], data: power },
  { name: "every state", element: show(levels, 8), size: [72, 62], data: levels },
  { name: "more groups than it holds", element: show(many), size: [84, 78], data: many },
  { name: "two answers", element: <Live data={two} rows={6} />, size: [56, 48], data: two },
  { name: "nothing to choose", element: show(empty, 5), size: [56, 40], data: empty },
  { name: "names at their longest in a small frame", element: show(whole, 8), size: [60, 62], data: whole },
];
