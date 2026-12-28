import { Caption, Frame, ReadingPanel, ReadoutGrid, Seg, frameRows, type ReadingPanelData, type ReadoutGridData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** The air at a lake camp of our own. */
const air: ReadingPanelData = {
  figure: { value: "74°" },
  lines: [
    { id: "sky", label: "Now", text: "Fair, a light wind off the water", glyph: "⛅" },
    { id: "wind", label: "Wind", text: "8 mph from the west" },
    { id: "damp", label: "Damp", text: "Humidity 41 %" },
    { id: "night", label: "Tonight", text: "Low 31°, frost by morning", state: "concern" },
  ],
  boxes: [
    { id: "feels", label: "Feels", value: "72°" },
    { id: "uv", label: "UV", pill: "4", pillState: "concern" },
  ],
};

/** Not weather: a kiln that is too hot. */
const kiln: ReadingPanelData = {
  figure: { value: "1,240°", state: "warning" },
  lines: [
    { id: "a", label: "Kiln 2", text: "Over its set heat by 60°", state: "warning" },
    { id: "b", label: "Gas", text: "Steady" },
    { id: "c", label: "Ends", text: "Tonight at 11:20" },
  ],
  boxes: [{ id: "set", label: "Set", value: "1,180°" }],
};

/** Nothing read yet. */
const waiting: ReadingPanelData = { figure: { value: "—", state: "idle" }, lines: [{ id: "a", label: "Now", text: "Waiting for a first reading", state: "idle" }] };

/** Every string as long as the schema lets it be. */
const longest: ReadingPanelData = {
  figure: { value: "-40.5°" },
  lines: [
    { id: "a", label: "Twelve wide.", text: "Forty-eight letters of a line that is to stand..", glyph: "🌧" },
    { id: "b", label: "Wind", text: "Forty-eight letters of a line that is to stand..", pill: "11+", pillState: "crisis" },
    { id: "c", label: "Pressure", text: "Forty-eight letters of a line that is to stand..", state: "serious" },
  ],
  boxes: [
    { id: "x", label: "Feels..", value: "-40.5°" },
    { id: "y", label: "Index..", pill: "11+", pillState: "crisis" },
  ],
};

const shown = (title: string, rows: number, data: ReadingPanelData, about: "link" | "load" = "link") => (
  <DemoFrame title={title} rows={rows} about={about} labels={false}>
    {(r) => <ReadingPanel rows={r} data={data} />}
  </DemoFrame>
);

/** In a frame's side area, under a title, beside a readout grid. */
const days: ReadoutGridData = {
  name: "Forecast",
  columns: [
    { id: "d0", label: "Today" },
    { id: "d1", label: "Sat" },
    { id: "d2", label: "Sun" },
  ],
  rows: [
    { id: "sky", label: "Sky", cells: [{ text: "Fair" }, { text: "Showers" }, { text: "Clear" }] },
    { id: "temp", label: "Temp", cells: [{ figure: "74°", minor: "51°" }, { figure: "66°", minor: "48°" }, { figure: "79°", minor: "31°", minorState: "concern" }] },
    { id: "rain", label: "Rain", cells: [{ text: "10 %" }, { text: "70 %", state: "concern" }, { text: "—", state: "idle" }] },
    { id: "uv", label: "UV", cells: [{ pill: "4", pillState: "concern" }, { pill: "2", pillState: "normal" }, { pill: "9", pillState: "serious" }] },
  ],
};
const besideRows = frameRows([5]);
const beside = (
  <Frame
    arm="left"
    shade="a"
    about="link"
    rows={besideRows}
    armWidth="13vh"
    side="26vh"
    top={
      <Seg grow>
        <Caption>Lake camp</Caption>
      </Seg>
    }
    bottom={<Seg grow />}
  >
    <ReadingPanel rows={besideRows} side="Now" data={{ ...air, lines: air.lines.slice(0, 3) }} />
    <ReadoutGrid rows={besideRows} main data={days} />
  </Frame>
);

export const demos: Demo[] = [
  { name: "One reading large, four lines that go with it, two small boxed figures", element: shown("Lake camp", 4, air), size: [72, 40], data: air },
  { name: "Not weather: a kiln over its set heat, the reading in its state", element: shown("Firing", 3, kiln, "load"), size: [72, 34], data: kiln },
  { name: "In a frame's side area under a title, beside a readout grid", element: beside, size: [124, 42], data: air },
  { name: "Every string at its longest: a line is drawn smaller, never cut", element: shown("Outlook", 3, longest), size: [66, 34], data: longest },
  { name: "Before a first reading", element: shown("Lake camp", 2, waiting), size: [56, 28], data: waiting },
];
