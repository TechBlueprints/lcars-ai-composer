import { TiltDial, type TiltDialData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A trailer being levelled, of our own. */
const parked: TiltDialData = { side: { value: 2.4, range: 5, within: 0.5, ends: ["Left low", "Right low"] }, length: { value: -0.3, range: 5, within: 0.5, ends: ["Nose low", "Nose high"] } };
const levelled: TiltDialData = { side: { value: 0.1, range: 5, within: 0.5 }, length: { value: 0.2, range: 5, within: 0.5 } };
const steep: TiltDialData = { side: { value: -14, range: 10, within: 1, ends: ["Left low", "Right low"], state: "crisis" }, length: { value: 7.5, range: 10, within: 1, ends: ["Nose low", "Nose high"], state: "serious" } };
const dish: TiltDialData = { side: { value: 22, range: 90, ends: ["West", "East"] }, length: { value: 41, range: 90, ends: ["Down", "Up"] } };
const lost: TiltDialData = { side: { value: 1.2, range: 5, within: 0.5, ends: ["Left low", "Right low"] }, length: { value: 0, range: 5, state: "idle", ends: ["Paused", "Paused"] } };

const show = (data: TiltDialData, rows = 7) => (
  <DemoFrame title="Tilt dial" rows={rows} about="talk">
    {(r) => <TiltDial row={r.span(0, rows - 1)} data={data} />}
  </DemoFrame>
);
export const demos: Demo[] = [
  { name: "a trailer, right side low", element: show(parked), size: [62, 54], data: parked },
  { name: "level", element: show(levelled), size: [62, 54], data: levelled },
  { name: "past the end of its scale", element: show(steep), size: [62, 54], data: steep },
  { name: "a dish, no level", element: show(dish), size: [62, 54], data: dish },
  { name: "one way paused, in a small frame", element: show(lost, 4), size: [46, 34], data: lost },
];
