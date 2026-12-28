import { useState } from "react";
import { SwitchRows, type SwitchRowsData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A trailer's 12 volt circuits, of our own. */
const circuits: SwitchRowsData = {
  about: "load",
  all: "All off",
  items: [
    { id: "galley", name: "Galley lights", code: "L1", on: true },
    { id: "bed", name: "Bedroom lights", code: "L2", on: false },
    { id: "awning", name: "Awning lights", code: "L3", on: false },
    { id: "pump", name: "Water pump", code: "P", on: true },
    { id: "fan", name: "Roof fan", code: "F", on: true },
    { id: "heat", name: "Tank heaters", code: "H", on: false },
  ],
};

/** Every state a row can be in. */
const levels: SwitchRowsData = {
  items: [
    { id: "a", name: "Fine, on", code: "1", on: true },
    { id: "b", name: "Fine, off", code: "2", on: false },
    { id: "c", name: "Warning", code: "3", on: true, state: "warning" },
    { id: "d", name: "Crisis", code: "4", on: true, state: "crisis" },
    { id: "e", name: "Waiting on you", code: "5", on: false, state: "await" },
    { id: "f", name: "Cannot switch", code: "6", on: false, state: "idle" },
  ],
};

/** The most a list may hold: 24 rows, in three columns, with other words. */
const crowded: SwitchRowsData = {
  about: "link",
  columns: 3,
  words: ["Open", "Shut"],
  all: "Shut all",
  items: Array.from({ length: 24 }, (_, i) => ({ id: String(i), name: `Vent ${i + 1}`, code: String.fromCharCode(65 + (i % 6)), on: i % 3 === 0 })),
};

/** Long names, no marks, no rail. */
const long: SwitchRowsData = {
  about: "mission",
  items: [
    { id: "a", name: "Quiet hours reminder", on: true },
    { id: "b", name: "Leave-by announcement", on: false },
    { id: "c", name: "Low water warning", on: true },
  ],
};

const empty: SwitchRowsData = { items: [], empty: "No circuits", all: "All off" };

/** Keys that keep what was pressed. */
function Live({ data, rows }: { data: SwitchRowsData; rows: number }) {
  const [on, setOn] = useState(() => new Set(data.items.filter((i) => i.on).map((i) => i.id)));
  const live = { ...data, items: data.items.map((i) => ({ ...i, on: on.has(i.id) })) };
  return (
    <DemoFrameFor data={live} rows={rows}>
      {(row) => (
        <SwitchRows
          row={row}
          rows={rows}
          data={live}
          onSwitch={(id, to) =>
            setOn((was) => {
              const next = new Set(was);
              to ? next.add(id) : next.delete(id);
              return next;
            })
          }
          onAll={() => setOn(new Set())}
        />
      )}
    </DemoFrameFor>
  );
}

function DemoFrameFor({ data, rows, children }: { data: SwitchRowsData; rows: number; children: (row: string) => React.ReactNode }) {
  return (
    <DemoFrame title="Switches" rows={rows} about={data.about ?? "load"} labels={false}>
      {(r) => children(r.span(0, rows - 1))}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be. */
const longest: SwitchRowsData = {
  about: "load",
  words: ["Opens", "Shuts"],
  all: "Shut all now",
  items: [
    { id: "a", name: "Rear storage bay light", code: "WMW", on: true },
    { id: "b", name: "Twenty-two letters, on", code: "R2", on: false },
    { id: "c", name: "Bathroom floor heating", code: "MWM", on: true, state: "warning" },
  ],
};

export const demos: Demo[] = [
  { name: "A trailer's circuits (press them)", data: circuits, element: <Live data={circuits} rows={7} /> },
  { name: "Every state", data: levels, element: <Live data={levels} rows={6} /> },
  { name: "24 rows in three columns, other words", data: crowded, size: [150, 50], element: <Live data={crowded} rows={9} /> },
  { name: "Too many for one column: a count", data: { ...crowded, columns: 1 }, size: [62, 40], element: <Live data={{ ...crowded, columns: 1 }} rows={6} /> },
  { name: "Long names, narrow, no rail", data: long, size: [44, 30], element: <Live data={long} rows={3} /> },
  { name: "Empty", data: empty, size: [62, 26], element: <Live data={empty} rows={2} /> },
  { name: "Every string at its longest, narrow: the names on two lines of their rows", data: longest, size: [48, 36], element: <Live data={longest} rows={4} /> },
];
