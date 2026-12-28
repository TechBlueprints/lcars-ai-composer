import { useState } from "react";
import { RoundPad, type PadKey, type RoundPadData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const map: RoundPadData = { label: "Move the map", centre: "Fit" };
const camera: RoundPadData = { label: "Rear camera", centre: "Go", off: ["up", "left"], position: { at: 1, of: 6 } };
const bare: RoundPadData = {};
const locked: RoundPadData = { label: "Awning, locked while driving", off: ["up", "right", "down", "left", "centre"], state: "idle" };

/** A pad that steps through eight stops: the dots follow, and the keys at
 *  each end go dark. */
function Stepping() {
  const [at, setAt] = useState(3);
  const of = 8;
  const press = (k: PadKey) => setAt((n) => (k === "centre" ? 1 : Math.max(1, Math.min(of, n + (k === "right" || k === "down" ? 1 : -1)))));
  const off: PadKey[] = [...(at === 1 ? (["left", "up"] as const) : []), ...(at === of ? (["right", "down"] as const) : [])];
  return (
    <DemoFrame title="Route" rows={4} about="mission">
      {(r) => <RoundPad row={r.span(0, 3)} data={{ label: "Stops on the way", centre: "1st", off, position: { at, of } }} onPress={press} />}
    </DemoFrame>
  );
}

const longest: RoundPadData = { label: "Forty-eight letters to say what these keys move.", centre: "WMW", position: { at: 5, of: 12 } };

export const demos: Demo[] = [
  {
    name: "Four rows high, a word on the centre key",
    element: (
      <DemoFrame title="Chart" rows={4} about="mission">
        {(r) => <RoundPad row={r.span(0, 3)} data={map} />}
      </DemoFrame>
    ),
    size: [56, 40],
    data: map,
  },
  {
    name: "Touch it: it steps through eight stops, and the keys at each end go dark",
    element: <Stepping />,
    size: [56, 40],
    data: { label: "Stops on the way", centre: "1st", position: { at: 3, of: 8 } },
  },
  {
    name: "Five rows high at an edge: two keys dark, and a pad with nothing but its keys at three rows",
    element: (
      <DemoFrame title="Cameras" rows={[5, 3]} about="link">
        {(r) => (
          <>
            <RoundPad row={r.span(0, 4)} rows={5} data={camera} />
            <RoundPad row={r.span(5, 7)} rows={3} data={bare} />
          </>
        )}
      </DemoFrame>
    ),
    size: [62, 66],
    data: camera,
  },
  {
    name: "Every key dark, with a long line in a narrow frame",
    element: (
      <DemoFrame title="Awning" rows={3} about="load">
        {(r) => <RoundPad row={r.span(0, 2)} rows={3} data={locked} />}
      </DemoFrame>
    ),
    size: [40, 34],
    data: locked,
  },
  {
    name: "The label at its longest over twelve steps: as many lines as it needs, and smaller for them",
    element: (
      <DemoFrame title="Route" rows={3} about="mission">
        {(r) => <RoundPad row={r.span(0, 2)} rows={3} data={longest} />}
      </DemoFrame>
    ),
    size: [42, 34],
    data: longest,
  },
];
