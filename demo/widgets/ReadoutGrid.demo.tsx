import { ReadoutGrid, type ReadoutGridData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** Three days at a lake camp of our own. */
const days: ReadoutGridData = {
  name: "Forecast",
  columns: [
    { id: "d0", label: "Today", now: true },
    { id: "d1", label: "Sat" },
    { id: "d2", label: "Sun" },
  ],
  rows: [
    { id: "sky", label: "Sky", cells: [{ text: "Fair" }, { text: "Showers" }, { text: "Clear" }] },
    {
      id: "temp",
      label: "Temp",
      cells: [
        { glyph: "⛅", figure: "74°", minor: "51°" },
        { glyph: "🌧", figure: "66°", minor: "48°" },
        { glyph: "☀", figure: "79°", minor: "31°", minorState: "concern" },
      ],
    },
    { id: "rain", label: "Rain", cells: [{ text: "10 %" }, { text: "70 %", state: "concern" }, { text: "—", state: "idle" }] },
    { id: "uv", label: "UV", cells: [{ pill: "4", pillState: "concern" }, { pill: "2", pillState: "normal" }, { pill: "9", pillState: "serious" }] },
    { id: "sun", label: "Sun", small: true, cells: [{ text: "6:12 – 8:41" }, { text: "6:13 – 8:40" }, { text: "6:14 – 8:38" }] },
  ],
};

/** Not weather: four ferries and what each is doing. */
const ferries: ReadoutGridData = {
  name: "Ferries",
  columns: ["Heron", "Tern", "Gannet", "Skua"].map((label, i) => ({ id: String(i), label })),
  rows: [
    { id: "leaves", label: "Leaves", cells: [{ figure: "9:40" }, { figure: "10:10" }, { text: "Held", state: "warning" }, { figure: "11:30" }] },
    { id: "load", label: "Load", cells: [{ pill: "62", pillState: "normal" }, { pill: "88", pillState: "warning" }, { pill: "100", pillState: "crisis" }, { pill: "12", pillState: "normal" }] },
    { id: "berth", label: "Berth", cells: [{ text: "North 2" }, { text: "North 1" }, { text: "South" }, { text: "At sea", state: "idle" }] },
  ],
};

/** More rows than the frame has room for: each says how much it matters. */
const many: ReadoutGridData = {
  name: "Kilns",
  columns: [
    { id: "a", label: "Kiln 1" },
    { id: "b", label: "Kiln 2", now: true },
  ],
  rows: [
    { id: "heat", label: "Heat", rank: 0, cells: [{ figure: "1,180°" }, { figure: "640°" }] },
    { id: "door", label: "Door", rank: 4, cells: [{ text: "Shut" }, { text: "Shut" }] },
    { id: "gas", label: "Gas", rank: 1, cells: [{ text: "Steady" }, { text: "Low", state: "warning" }] },
    { id: "cone", label: "Cone", rank: 5, cells: [{ figure: "6" }, { figure: "04" }] },
    { id: "ends", label: "Ends", rank: 2, small: true, cells: [{ text: "Tonight 11:20" }, { text: "Tomorrow 4:05" }] },
    { id: "vent", label: "Vent", rank: 6, cells: [{ text: "Open" }, { text: "Open" }] },
  ],
};

/** Every string as long as the schema lets it be, in little room. */
const longest: ReadoutGridData = {
  name: "Twelve wide.",
  columns: ["Wednesday.", "Thursday..", "Saturday.."].map((label, i) => ({ id: String(i), label })),
  rows: [
    { id: "a", label: "Twelve wide.", cells: [{ text: "Sixteen letters." }, { glyph: "⛅", figure: "100.5°", minor: "-40.5°" }, { text: "Thunderstorms..." }] },
    { id: "b", label: "Sunrise set.", small: true, cells: [{ text: "10:12 – 10:41 pm" }, { text: "10:13 – 10:40 pm" }, { text: "10:14 – 10:38 pm" }] },
    { id: "c", label: "Index", cells: [{ pill: "11+", pillState: "crisis" }, { pill: "100", pillState: "serious" }, { pill: "0", pillState: "normal" }] },
  ],
};

const waiting: ReadoutGridData = { name: "Forecast", columns: [{ id: "d0", label: "Today" }], rows: [] };

const shown = (title: string, rows: number, data: ReadoutGridData, about: "link" | "load" | "wait" = "link") => (
  <DemoFrame title={title} rows={rows} about={about} labels={false}>
    {(r) => <ReadoutGrid rows={r} data={data} />}
  </DemoFrame>
);

export const demos: Demo[] = [
  { name: "Three days: words, a figure with a lesser one, a figure on a scale in a pill, two times in small print; today's header is lit", element: shown("Lake camp", 6, days), size: [78, 46], data: days },
  { name: "Not weather: four ferries, a cell in each state it can be in", element: shown("Crossings", 4, ferries, "wait"), size: [92, 36], data: ferries },
  { name: "Six rows in room for three: the rows that matter most stay, in their own order", element: shown("Firing", 4, many, "load"), size: [62, 36], data: many },
  { name: "Every string at its longest in a narrow frame: a row is drawn smaller, never cut", element: shown("Outlook", 4, longest), size: [58, 36], data: longest },
  { name: "Before any row has come", element: shown("Lake camp", 3, waiting), size: [46, 30], data: waiting },
];
