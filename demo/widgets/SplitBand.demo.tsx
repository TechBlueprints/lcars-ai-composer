import { SplitBand, type SplitBandData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A day on the road, in minutes: 480 in all. A tab's place is the minutes gone over 480. */
const day: SplitBandData = {
  bands: [
    {
      parts: [
        { name: "Drive", size: 190 },
        { name: "Lunch", size: 45 },
        { name: "Drive", size: 130 },
        { name: "Fuel", size: 20 },
        { name: "Drive", size: 95 },
      ],
      tabs: [
        { at: 190 / 480, code: "11:10" },
        { at: 235 / 480, code: "11:55" },
        { at: 365 / 480, code: "14:05" },
        { at: 1, code: "16:00" },
      ],
      callout: { at: 270 / 480, title: "Now 12:30", lines: ["212 of 410 mi", "On time"] },
    },
  ],
};

/** The same day as planned, over the day as it went. */
const pair: SplitBandData = {
  bands: [
    {
      parts: [
        { name: "Drive", size: 190 },
        { name: "Lunch", size: 45 },
        { name: "Drive", size: 130 },
        { name: "Fuel", size: 20 },
        { name: "Drive", size: 95 },
      ],
      tabs: [
        { at: 190 / 480, code: "11:10" },
        { at: 235 / 480, code: "11:55" },
      ],
      callout: { at: 0.62, title: "Planned", lines: ["8 h 00", "410 mi"] },
    },
    {
      parts: [
        { name: "Drive", size: 190 },
        { name: "Lunch", size: 60 },
        { name: "Drive", size: 70 },
        { name: "Stopped", size: 55, state: "warning" },
        { name: "Drive", size: 105, state: "active" },
      ],
      tabs: [
        { at: 190 / 480, code: "11:10" },
        { at: 250 / 480, code: "12:10" },
      ],
      callout: { at: 0.62, title: "So far", lines: ["45 min behind"], state: "warning" },
    },
  ],
};

/** A fresh tank, in gallons: what each use took, and what is left. */
const tank: SplitBandData = {
  bands: [
    {
      parts: [
        { name: "Showers", size: 14 },
        { name: "Dishes", size: 6 },
        { name: "Drinking", size: 3 },
        { name: "Left", size: 11, state: "active" },
        { name: "Reserve", size: 5, state: "crisis" },
        { name: "Not filled", size: 7, state: "idle" },
        { name: "To book", size: 4, state: "await" },
      ],
      tabs: [{ at: 0.5, code: "Half" }],
    },
  ],
};

const crowded: SplitBandData = {
  bands: [
    {
      parts: [
        { name: "Interstate", size: 40 },
        { name: "Mountain pass", size: 4 },
        { name: "State road", size: 18 },
        { name: "Ferry", size: 1 },
        { name: "County road", size: 9 },
        { name: "Gravel", size: 2 },
        { name: "Town", size: 6 },
        { name: "Campground loop", size: 3 },
      ],
      tabs: [
        { at: 0.02, code: "A" },
        { at: 0.4, code: "Exit 114" },
        { at: 0.4, code: "Exit 115" },
        { at: 0.41, code: "Exit 116" },
        { at: 0.98, code: "Gate" },
        { at: 1, code: "Site 42" },
      ],
    },
  ],
};

/** A callout asked for at the far end of a short band. */
const atEnd: SplitBandData = {
  bands: [
    {
      parts: [
        { name: "Interstate", size: 40 },
        { name: "State road", size: 18 },
        { name: "Gravel", size: 3, state: "warning" },
      ],
      tabs: [
        { at: 0.3, code: "Fuel" },
        { at: 0.9, code: "Gate" },
      ],
      callout: { at: 0.97, title: "Arrive 17:40", lines: ["Last 3 miles", "Gravel, 15 mph", "Gate closes 20:00"] },
    },
  ],
};

const bare: SplitBandData = { bands: [{ parts: [{ name: "All day at the site", size: 1 }] }] };

/** A working day whose parts have names of a few words, some of them short parts. */
const named: SplitBandData = {
  bands: [
    {
      parts: [
        { name: "Morning bake, prove", size: 3 },
        { name: "Deliveries to quay", size: 2 },
        { name: "Counter", size: 4 },
        { name: "Clean down the ovens", size: 0.4, state: "warning" },
        { name: "Stocktaking", size: 0.5 },
        { name: "Thermoregulation", size: 0.6 },
        { name: "Till", size: 1 },
        { name: "Close", size: 2 },
      ],
    },
  ],
};
/** The same day over a night with a callout: a name on lines keeps under the callout. */
const namedPair: SplitBandData = {
  bands: [
    named.bands[0],
    {
      parts: [
        { name: "Night shift handover", size: 1 },
        { name: "Dough", size: 5 },
        { name: "Refrigerator defrost", size: 0.5 },
        { name: "Proofing cabinet", size: 0.5 },
        { name: "Rest", size: 3 },
      ],
      tabs: [
        { at: 0.2, code: "04:00" },
        { at: 0.8, code: "11:30" },
      ],
      callout: { at: 0.5, title: "Now", lines: ["07:10", "Oven 2"] },
    },
  ],
};

const line = (row: number, text: string) => (
  <div className="lc-b lc-row" style={{ gridRow: row }}>
    <span className="lc-line t-normal">{text}</span>
  </div>
);

export const demos: Demo[] = [
  {
    name: "One band, two rows high: a day cut into its parts, with tabs at the times and a callout at now",
    element: (
      <DemoFrame title="Today" rows={4} about="mission">
        {(r) => (
          <>
            <SplitBand row={r.span(0, 1)} data={day} />
            {line(r.at(2), "Lunch at the lake")}
            {line(r.at(3), "Fuel before the pass")}
          </>
        )}
      </DemoFrame>
    ),
    size: [120, 40],
    data: day,
  },
  {
    name: "Two bands with their outer edges apart: the plan over the day so far, one part a warning and one in use",
    element: (
      <DemoFrame title="Plan and progress" rows={4} about="mission">
        {(r) => <SplitBand row={r.span(0, 3)} data={pair} />}
      </DemoFrame>
    ),
    size: [120, 40],
    data: pair,
  },
  {
    name: "Every state as a part: two states never share an edge, so the ground comes between them",
    element: (
      <DemoFrame title="Fresh water" rows={2} about="load">
        {(r) => <SplitBand row={r.span(0, 1)} data={tank} />}
      </DemoFrame>
    ),
    size: [120, 30],
    data: tank,
  },
  {
    name: "Crowded and narrow: eight parts, some slivers; a name that does not fit its part is a number, with the name in the key under the band; tabs at one point stand side by side; a tab on a part too short for it is not drawn",
    element: (
      <DemoFrame title="Route" rows={2} about="mission">
        {(r) => <SplitBand row={r.span(0, 1)} data={crowded} />}
      </DemoFrame>
    ),
    size: [70, 30],
    data: crowded,
  },
  {
    name: "A callout asked for at the far end stays inside the band, and a tab it would cover is not drawn",
    element: (
      <DemoFrame title="Route" rows={2} about="mission">
        {(r) => <SplitBand row={r.span(0, 1)} data={atEnd} />}
      </DemoFrame>
    ),
    size: [70, 30],
    data: atEnd,
  },
  {
    name: "One part and nothing else",
    element: (
      <DemoFrame title="Today" rows={2} about="mission">
        {(r) => <SplitBand row={r.span(0, 1)} data={bare} />}
      </DemoFrame>
    ),
    size: [70, 30],
    data: bare,
  },
  {
    name: "Names of a few words: one line, then lines; three parts too short for theirs show a number, and the key under the band says each, one in its state's colour",
    element: (
      <DemoFrame title="Bakery day" rows={3} about="mission">
        {(r) => <SplitBand row={r.span(0, 2)} data={named} />}
      </DemoFrame>
    ),
    size: [120, 34],
    data: named,
  },
  {
    name: "A pair with one key under both, numbered through; narrow, so more names are on lines or in the key",
    element: (
      <DemoFrame title="Bakery day and night" rows={5} about="mission">
        {(r) => <SplitBand row={r.span(0, 4)} data={namedPair} />}
      </DemoFrame>
    ),
    size: [80, 46],
    data: namedPair,
  },
];
