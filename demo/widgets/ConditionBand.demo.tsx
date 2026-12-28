import { ConditionBand, type ConditionBandData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const storm: ConditionBandData = { text: "Storm warning", state: "crisis" };
const quiet: ConditionBandData = { text: "Quiet hours", state: "normal", ticks: "still" };
const leaving: ConditionBandData = { text: "Leaving in 20 minutes", state: "active", progress: 0.6 };
const generator: ConditionBandData = { text: "Generator running", state: "warning", at: "start" };
const waiting: ConditionBandData = { text: "Confirm the booking", state: "await", ticks: "none" };
const long: ConditionBandData = { text: "Severe thunderstorm warning", state: "serious" };
const off: ConditionBandData = { text: "Shore power off", state: "idle", ticks: "still" };
const concern: ConditionBandData = { text: "Wind rising", state: "concern" };

const line = (row: number, text: string) => (
  <div className="lc-b lc-row" style={{ gridRow: row }}>
    <span className="lc-line t-normal">{text}</span>
  </div>
);

export const demos: Demo[] = [
  {
    name: "A condition over a frame's lines: the ticks spread from the words to both ends and start again",
    element: (
      <DemoFrame title="Weather" rows={5} about="link">
        {(r) => (
          <>
            {line(r.at(0), "Wind 38 gusting 55")}
            {line(r.at(1), "Rain from 16:00")}
            <ConditionBand row={r.at(2)} data={storm} />
            {line(r.at(3), "Awning in")}
            {line(r.at(4), "Stabilisers down")}
          </>
        )}
      </DemoFrame>
    ),
    size: [90, 40],
    data: storm,
  },
  {
    name: "Every state: fine and still, in use with a share filled, concern, warning with its words at the start, serious, off, and waiting with no ticks",
    element: (
      <DemoFrame title="States" rows={7} about="load">
        {(r) => (
          <>
            <ConditionBand row={r.at(0)} data={quiet} />
            <ConditionBand row={r.at(1)} data={leaving} />
            <ConditionBand row={r.at(2)} data={concern} />
            <ConditionBand row={r.at(3)} data={generator} />
            <ConditionBand row={r.at(4)} data={long} />
            <ConditionBand row={r.at(5)} data={off} />
            <ConditionBand row={r.at(6)} data={waiting} />
          </>
        )}
      </DemoFrame>
    ),
    size: [90, 52],
    data: leaving,
  },
  {
    name: "A tall band, two rows high: words and ticks grow with it",
    element: (
      <DemoFrame title="Weather" rows={4} about="link">
        {(r) => (
          <>
            <ConditionBand row={r.span(0, 1)} data={storm} />
            {line(r.at(2), "Wind 38 gusting 55")}
            {line(r.at(3), "Rain from 16:00")}
          </>
        )}
      </DemoFrame>
    ),
    size: [90, 36],
    data: generator,
  },
  {
    name: "Long words in a narrow band: the ticks give way first, then the words are drawn smaller, never cut",
    element: (
      <DemoFrame title="Weather" rows={3} about="link">
        {(r) => (
          <>
            <ConditionBand row={r.at(0)} data={long} />
            <ConditionBand row={r.at(1)} data={{ ...long, at: "start" }} />
            <ConditionBand row={r.at(2)} data={waiting} />
          </>
        )}
      </DemoFrame>
    ),
    size: [44, 30],
    data: long,
  },
];
