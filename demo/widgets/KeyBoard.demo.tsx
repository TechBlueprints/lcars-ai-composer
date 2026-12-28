import { useState } from "react";
import { KeyBoard, typed, type KeyBoardData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const code: KeyBoardData = { label: "Gate code", value: "47", places: 5 };
const both: KeyBoardData = { keys: "both", label: "Name", value: "ELK MEADOW", extra: [".", "-"], enter: "Find" };
const arch: KeyBoardData = { layout: "arch", label: "Go to", value: "ELK MEADOW", extra: [".", "-", "'"], enter: "Find" };
const wrong: KeyBoardData = { label: "Gate code", value: "47120", places: 5, hide: true, state: "crisis" };
const temperature: KeyBoardData = { label: "Hold at", value: "", places: 4, extra: ["."], enter: "Set" };
const longest: KeyBoardData = { keys: "letters", label: "Name", value: "NORTH RIM CAMPGROUND LOOP D SITE 118", enter: "Save" };
const waiting: KeyBoardData = { layout: "arch", label: "Name this stop", places: 12, state: "await" };

function Live({ data, rows }: { data: KeyBoardData; rows: number }) {
  const [value, setValue] = useState(data.value ?? "");
  return (
    <DemoFrame title="Key board" rows={rows} about="talk" shade="b">
      {(r) => <KeyBoard row={r.span(0, rows - 1)} rows={rows} data={{ ...data, value }} onKey={(key) => setValue((was) => typed(was, key, data.places))} />}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: KeyBoardData = { label: "Name of the stop", value: "NORTH RIM CAMPGROUND LOOP D, SITE 118 A", enter: "Save all" };

export const demos: Demo[] = [
  { name: "a code of five figures: press the keys", element: <Live data={code} rows={5} />, size: [46, 40], data: code },
  { name: "letters and figures, flat", element: <Live data={both} rows={6} />, data: both },
  { name: "two wings", element: <Live data={arch} rows={8} />, size: [110, 56], data: arch },
  { name: "a code that was wrong, hidden", element: <Live data={wrong} rows={3} />, size: [62, 28], data: wrong },
  { name: "nothing keyed yet", element: <Live data={temperature} rows={6} />, size: [46, 44], data: temperature },
  { name: "a value too long for the window", element: <Live data={longest} rows={5} />, size: [62, 40], data: longest },
  { name: "two wings in a usual frame, waiting for a name", element: <Live data={waiting} rows={6} />, size: [84, 44], data: waiting },
  { name: "label and value at their longest in a narrow frame: the label takes two lines", element: <Live data={whole} rows={5} />, size: [46, 40], data: whole },
];
