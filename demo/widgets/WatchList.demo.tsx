import { SOLID_ARM, WatchList, type WatchListData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A travel trailer of our own: what is on board, by kind. */
const trailer: WatchListData = {
  groups: [
    {
      about: "generate",
      items: [
        { id: "solar", name: "Solar", status: "410 W", on: true },
        { id: "alt", name: "Alternator", status: "Not towing" },
        { id: "gen", name: "Generator", status: "Stowed", state: "idle" },
      ],
    },
    {
      about: "load",
      items: [
        { id: "ac", name: "Air con", status: "Cooling to 23", on: true },
        { id: "fridge", name: "Fridge", status: "3 deg", on: true },
        { id: "heater", name: "Water heater", status: "Off" },
        { id: "pump", name: "Water pump", status: "Idle" },
      ],
    },
    {
      about: "link",
      items: [
        { id: "shore", name: "Shore power", status: "30 A", on: true },
        { id: "wifi", name: "Camp Wi-Fi", status: "Weak" },
        { id: "cell", name: "Cellular", status: "4 bars", on: true },
      ],
    },
    {
      about: "mission",
      items: [
        { id: "book", name: "Tonight", status: "Site 14, to Friday", on: true },
        { id: "next", name: "Next stop", status: "Not booked" },
      ],
    },
  ],
};

/** Every state a row can be in, on and off. */
const levels: WatchListData = {
  groups: [
    {
      items: [
        { id: "a", name: "Fine", status: "Closed" },
        { id: "b", name: "In play", status: "Open", on: true },
        { id: "c", name: "Concern", status: "Open 20 min", state: "concern", on: true },
        { id: "d", name: "Warning", status: "Open 1 h", state: "warning", on: true },
        { id: "e", name: "Serious", status: "Open, rain due", state: "serious", on: true },
        { id: "f", name: "Crisis", status: "Open, raining", state: "crisis", on: true },
        { id: "g", name: "Waiting", status: "Confirm lock", state: "await" },
        { id: "h", name: "Off", status: "No sensor", state: "idle" },
      ],
    },
  ],
};

/** The most a list may hold: six kinds of eight. */
const crowded: WatchListData = {
  columns: 3,
  groups: (["generate", "load", "link", "mission", "talk", "load"] as const).map((about, g) => ({
    about,
    items: Array.from({ length: 8 }, (_, i) => ({
      id: `${g}-${i}`,
      name: `Circuit ${g * 8 + i + 1}`,
      status: i % 3 === 0 ? "Drawing" : "Idle",
      on: i % 3 === 0,
    })),
  })),
};

/** Names and statuses at their longest. */
const long: WatchListData = {
  groups: [
    {
      about: "link",
      items: [
        { id: "a", name: "Campground Wi-Fi", status: "Signed in, slow at night", on: true },
        { id: "b", name: "Satellite internet", status: "Dish stowed for travel" },
        { id: "c", name: "Cellular backup", status: "Roaming, 2 GB left", state: "warning", on: true },
      ],
    },
    {
      about: "talk",
      items: [{ id: "d", name: "Family tablets", status: "Three of four at home", on: true }],
    },
  ],
};

const empty: WatchListData = { groups: [], empty: "No sensors" };

const one: WatchListData = { groups: [{ about: "load", items: [{ id: "tank", name: "Fresh tank", status: "62 %", on: true }] }] };

/** Every string as long as the schema lets it be. */
const longest: WatchListData = {
  groups: [
    {
      about: "link",
      items: [
        { id: "a", name: "Wide MMMM WWWW MMM", status: "Twenty-eight letters of news", on: true },
        { id: "b", name: "Satellite internet", status: "Dish stowed for the journey.", state: "warning" },
        { id: "c", name: "Campground network", status: "Off" },
      ],
    },
  ],
};

export const demos: Demo[] = [
  {
    name: "A trailer's systems, by kind",
    data: trailer,
    size: [70, 70],
    element: (
      <DemoFrame title="On board" rows={14} about="mission" labels={false}>
        {(r) => <WatchList row={r.span(0, 13)} rows={14} data={trailer} />}
      </DemoFrame>
    ),
  },
  {
    name: "Every state",
    data: levels,
    element: (
      <DemoFrame title="Hatches" rows={8} about="load">
        {(r) => <WatchList row={r.span(0, 7)} rows={8} data={levels} />}
      </DemoFrame>
    ),
  },
  {
    name: "Too many: three columns, then a count",
    data: crowded,
    size: [150, 50],
    element: (
      <DemoFrame title="Circuits" rows={9} about="load">
        {(r) => <WatchList row={r.span(0, 8)} rows={9} data={crowded} />}
      </DemoFrame>
    ),
  },
  {
    name: "Long names and statuses",
    data: long,
    element: (
      <DemoFrame title="Links" rows={6} about="link">
        {(r) => <WatchList row={r.span(0, 5)} rows={6} data={long} />}
      </DemoFrame>
    ),
  },
  {
    name: "Narrow",
    data: long,
    size: [45, 34],
    element: (
      <DemoFrame title="Links" rows={6} about="link" armWidth={SOLID_ARM}>
        {(r) => <WatchList row={r.span(0, 5)} rows={6} data={long} />}
      </DemoFrame>
    ),
  },
  {
    name: "One row",
    data: one,
    size: [62, 26],
    element: (
      <DemoFrame title="Water" rows={2} about="load">
        {(r) => <WatchList row={r.span(0, 1)} rows={2} data={one} />}
      </DemoFrame>
    ),
  },
  {
    name: "Empty",
    data: empty,
    size: [62, 22],
    element: (
      <DemoFrame title="Sensors" rows={2} about="link">
        {(r) => <WatchList row={r.span(0, 1)} rows={2} data={empty} />}
      </DemoFrame>
    ),
  },
  {
    name: "Every string at its longest in a list 26 wide: names and statuses on two lines",
    data: longest,
    size: [38, 32],
    element: (
      <DemoFrame title="Links" rows={4} about="link" armWidth={SOLID_ARM}>
        {(r) => <WatchList row={r.span(0, 3)} rows={4} data={longest} />}
      </DemoFrame>
    ),
  },
];
