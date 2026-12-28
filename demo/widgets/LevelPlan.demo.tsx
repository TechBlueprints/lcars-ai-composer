import { useState } from "react";
import { LevelPlan, type LevelPlanData, type LevelRoom } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A house of our own invention, in metres. */
const house: LevelPlanData = {
  levels: [
    {
      id: "up",
      name: "Upstairs",
      note: "Two windows open",
      rooms: [
        { id: "bed1", name: "Main bedroom", box: [2, 0, 4.6, 4.2], value: "19 °C" },
        { id: "bath", name: "Bathroom", box: [6.6, 0, 2.4, 2.6], value: "Window open", state: "warning" },
        { id: "bed2", name: "Yellow room", box: [9, 0, 3.6, 4.2], value: "Lamp on", state: "active" },
        { id: "landing", name: "Landing", box: [6.6, 2.6, 2.4, 3.8] },
        { id: "stairs", name: "Stairs", box: [6.6, 6.4, 2.4, 1.6], stairs: true },
        { id: "study", name: "Study", box: [2, 4.2, 4.6, 3.8], value: "20 °C" },
        { id: "linen", name: "Linen", box: [9, 4.2, 1.1, 1.4] },
        { id: "bed3", name: "Guest room", outline: [[10.1, 4.2], [12.6, 4.2], [12.6, 8], [9, 8], [9, 5.6], [10.1, 5.6]] },
      ],
    },
    {
      id: "ground",
      name: "Ground floor",
      note: "All doors shut",
      rooms: [
        { id: "living", name: "Living room", box: [0, 0, 6.6, 5], value: "21 °C" },
        { id: "kitchen", name: "Kitchen", box: [6.6, 0, 6, 4], value: "22 °C" },
        { id: "pantry", name: "Pantry", box: [12.6, 0, 1.4, 2] },
        { id: "utility", name: "Utility room", box: [12.6, 2, 1.4, 2], value: "Washing" },
        { id: "hall", name: "Hall", outline: [[6.6, 4], [14, 4], [14, 8], [9, 8], [9, 6.4], [6.6, 6.4]] },
        { id: "stairs", name: "Stairs", box: [6.6, 6.4, 2.4, 1.6], stairs: true },
        { id: "office", name: "Office", box: [0, 5, 4.2, 3], value: "In a call", state: "active" },
        { id: "wc", name: "Toilet", box: [4.2, 5, 2.4, 3] },
      ],
      ways: [{ at: [11.5, 8], heading: 0 }, { at: [0, 2.4], heading: 90 }],
      points: [{ id: "cat", name: "Cat", at: [4.8, 3.9] }],
    },
    {
      id: "cellar",
      name: "Cellar",
      note: "Water on the floor",
      rooms: [
        { id: "boiler", name: "Boiler", box: [6.6, 0, 3, 3], value: "58 °C" },
        { id: "store", name: "Store", box: [6.6, 3, 6, 3.4], value: "Wet", state: "crisis" },
        { id: "wine", name: "Wine", box: [9.6, 0, 3, 3], value: "12 °C" },
        { id: "stairs", name: "Stairs", box: [6.6, 6.4, 2.4, 1.6], stairs: true },
      ],
      points: [{ id: "leak", name: "Leak sensor", at: [7.4, 5.7], state: "crisis" }],
    },
  ],
  chosen: "ground",
  here: { level: "ground", at: [10.6, 2.8] },
  unit: "m",
};

/** A plain trailer: its roof, its cabin, and what hangs under the floor. */
const trailer: LevelPlanData = {
  levels: [
    {
      id: "roof",
      name: "Roof",
      note: "Three panels in the sun",
      rooms: [
        { id: "front", name: "Panel 1", box: [0.5, 0.3, 1.7, 1.9], value: "212 W" },
        { id: "fan", name: "Fan", box: [2.4, 0.8, 0.6, 0.8], state: "active" },
        { id: "mid", name: "Panel 2", box: [3.2, 0.3, 1.7, 1.9], value: "208 W" },
        { id: "ac", name: "Air conditioner", box: [5.1, 0.7, 1, 1.1] },
        { id: "rear", name: "Panel 3", box: [6.3, 0.3, 1.7, 1.9], value: "96 W", state: "concern" },
      ],
    },
    {
      id: "cabin",
      name: "Cabin",
      note: "Four asleep",
      rooms: [
        { id: "bed", name: "Bedroom", box: [0, 0, 2.2, 2.5], value: "18 °C" },
        { id: "shower", name: "Shower", box: [2.2, 0, 0.9, 1.1] },
        { id: "toilet", name: "Toilet", box: [2.2, 1.5, 0.9, 1] },
        { id: "galley", name: "Galley", box: [3.1, 0, 2.2, 1.1], value: "Fridge 4 °C" },
        { id: "closet", name: "Closet", box: [3.1, 1.7, 0.7, 0.8] },
        { id: "aisle", name: "Aisle", outline: [[2.2, 1.1], [5.3, 1.1], [5.3, 1.7], [3.1, 1.7], [3.1, 1.5], [2.2, 1.5]] },
        { id: "bunks", name: "Bunks", box: [3.8, 1.7, 1.5, 0.8] },
        { id: "lounge", name: "Lounge", box: [5.3, 0, 3.2, 2.5], value: "Lamp on", state: "active" },
      ],
      ways: [{ at: [4.6, 2.5], heading: 0 }],
    },
    {
      id: "under",
      name: "Underfloor",
      note: "Empty the grey tank tomorrow",
      rooms: [
        { id: "gas", name: "Propane", box: [8.5, 0.8, 0.7, 0.9], value: "61 %" },
        { id: "fresh", name: "Fresh water", box: [5.4, 0.4, 2, 1.7], value: "74 %" },
        { id: "axle1", name: "Front axle", box: [4.4, 0, 0.7, 2.5] },
        { id: "axle2", name: "Rear axle", box: [3.5, 0, 0.7, 2.5] },
        { id: "grey", name: "Grey water", box: [1.6, 0.4, 1.7, 1.7], value: "82 %", state: "warning" },
        { id: "black", name: "Black water", box: [0.3, 0.4, 1.2, 1.7], value: "40 %" },
      ],
    },
  ],
  chosen: "cabin",
  unit: "m",
};

/** One level alone: a floor plan and nothing else. */
const alone: LevelPlanData = {
  levels: [
    {
      id: "wash",
      name: "Washhouse",
      note: "Open until 22:00",
      rooms: [
        { id: "men", name: "Showers east", box: [0, 0, 4, 5], value: "2 free" },
        { id: "women", name: "Showers west", box: [6, 0, 4, 5], value: "Full", state: "warning" },
        { id: "laundry", name: "Laundry", box: [4, 0, 2, 3], value: "1 free" },
        { id: "porch", name: "Porch", box: [4, 3, 2, 2] },
      ],
      ways: [{ at: [5, 5], heading: 0 }],
    },
  ],
  here: { level: "wash", at: [5, 4.4], heading: 0 },
  unit: "m",
};

/** The most it may hold: eight levels, 24 rooms. */
const crowded: LevelPlanData = {
  levels: Array.from({ length: 8 }, (_, k) => ({
    id: `l${k}`,
    name: k === 3 ? "A long level name" : `Level ${8 - k}`,
    note: "Forty letters is as long as a note may be",
    rooms: Array.from({ length: k === 2 ? 24 : 6 + k }, (_, i): LevelRoom => ({
      id: `r${i}`,
      name: i % 5 === 4 ? `Long room name ${i + 1}` : `Room ${i + 1}`,
      box: [(i % 8) * 3, Math.floor(i / 8) * 4, 3, 4],
      value: i % 3 === 0 ? `${12 + i} °C` : undefined,
      state: i === 9 ? "crisis" : i === 14 ? "warning" : i === 3 ? "active" : undefined,
    })),
  })),
  chosen: "l2",
  unit: "m",
};

const empty: LevelPlanData = { levels: [], empty: "No plan of this building" };

function Choosing({ data, title, rows }: { data: LevelPlanData; title: string; rows: number }) {
  const [chosen, setChosen] = useState(data.chosen);
  return (
    <DemoFrame title={title} rows={rows} about="link" labels={false}>
      {(r) => <LevelPlan row={r.span(0, rows - 1)} data={{ ...data, chosen }} onLevel={setChosen} />}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: LevelPlanData = {
  ...house,
  levels: house.levels.map((l, i) => ({ ...l, name: ["Upstairs, sleeping", "Ground floor, back", "Cellar + workshop."][i] ?? l.name, note: ["Two windows open since breakfast; one stuck.", "All doors shut; oven still warm at 14:20 now", "Water on the floor by the pump since one am."][i] ?? l.note })),
};

export const demos: Demo[] = [
  { name: "A house: touch a tab to see that level; a tab wears the gravest state on its level", element: <Choosing data={house} title="House" rows={8} />, size: [150, 62], data: house },
  { name: "The same house upstairs, in less room: names that do not fit stand at the side", element: <Choosing data={{ ...house, chosen: "up" }} title="House" rows={6} />, size: [118, 48], data: { ...house, chosen: "up" } },
  { name: "The cellar, in trouble", element: <Choosing data={{ ...house, chosen: "cellar" }} title="House" rows={6} />, size: [118, 48], data: { ...house, chosen: "cellar" } },
  { name: "A plain trailer, long and narrow", element: <Choosing data={trailer} title="Trailer" rows={7} />, size: [150, 54], data: trailer },
  { name: "Its roof, in little room", element: <Choosing data={{ ...trailer, chosen: "roof" }} title="Trailer" rows={5} />, size: [100, 40], data: { ...trailer, chosen: "roof" } },
  {
    name: "The same trailer, under the floor",
    element: <Choosing data={{ ...trailer, chosen: "under" }} title="Trailer" rows={7} />,
    size: [150, 54],
    data: { ...trailer, chosen: "under" },
  },
  {
    name: "One level alone, on a screen nobody touches",
    element: (
      <DemoFrame title="Washhouse" rows={6} about="link" labels={false}>
        {(r) => <LevelPlan row={r.span(0, 5)} data={alone} />}
      </DemoFrame>
    ),
    size: [92, 46],
    data: alone,
  },
  { name: "The most it may hold", element: <Choosing data={crowded} title="Everything at once" rows={9} />, size: [160, 66], data: crowded },
  {
    name: "With no plan it says so",
    element: (
      <DemoFrame title="House" rows={4} about="link" labels={false}>
        {(r) => <LevelPlan row={r.span(0, 3)} data={empty} />}
      </DemoFrame>
    ),
    size: [62, 34],
    data: empty,
  },
  { name: "Names and what is said at their longest in a narrow frame: a second line in the head", element: <Choosing data={whole} title="House" rows={9} />, size: [100, 66], data: whole },
];
