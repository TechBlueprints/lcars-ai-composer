import { BigFigure, type BigFigureData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const bank: BigFigureData = { value: "86", unit: "%", label: "House bank", level: 0.86 };
const low: BigFigureData = { value: "18", unit: "%", label: "Fresh water", level: 0.18, segments: 6, state: "warning" };
const empty: BigFigureData = { value: "4", unit: "%", label: "Propane", level: 0.04, state: "crisis" };
const count: BigFigureData = { value: "227", unit: "Mi", label: "To tonight's stop" };
const long: BigFigureData = { value: "12480", unit: "Wh", label: "Made by the roof since Monday", level: 0.6, segments: 8 };
const off: BigFigureData = { value: "", unit: "A", label: "Shore power", level: 0, state: "idle" };

/** A unit of four letters and nothing said beside it. */
const bare: BigFigureData = { value: "39", unit: "Watt" };

/** Every string as long as the schema lets it be, in little room. */
const longest: BigFigureData = { value: "12480", unit: "Watt", label: "Made by the roof since Monday am", level: 0.6, segments: 5 };

export const demos: Demo[] = [
  {
    name: "Two rows high: a level, a low level in six segments, and a crisis",
    element: (
      <DemoFrame title="Levels" rows={[2, 2, 2]} about="generate">
        {(r) => (
          <>
            <BigFigure row={r.span(0, 1)} data={bank} />
            <BigFigure row={r.span(2, 3)} data={low} />
            <BigFigure row={r.span(4, 5)} data={empty} />
          </>
        )}
      </DemoFrame>
    ),
    size: [62, 56],
    data: bank,
  },
  {
    name: "Three rows high, a number with no scale",
    element: (
      <DemoFrame title="Drive" rows={3} about="mission">
        {(r) => <BigFigure row={r.span(0, 2)} rows={3} data={count} />}
      </DemoFrame>
    ),
    size: [62, 38],
    data: count,
  },
  {
    name: "Five digits, eight segments and a long line in a narrow frame: the figure is drawn smaller, the line takes two lines, the segments give way",
    element: (
      <DemoFrame title="Solar" rows={2} about="generate">
        {(r) => <BigFigure row={r.span(0, 1)} data={long} />}
      </DemoFrame>
    ),
    size: [46, 28],
    data: long,
  },
  {
    name: "One row high, and a reading that is off",
    element: (
      <DemoFrame title="Inputs" rows={2} about="load">
        {(r) => (
          <>
            <BigFigure row={r.at(0)} rows={1} data={low} />
            <BigFigure row={r.at(1)} rows={1} data={off} />
          </>
        )}
      </DemoFrame>
    ),
    size: [46, 28],
    data: off,
  },
  {
    name: "One row high with a four-letter unit and no line beside it: the unit has the side to itself and keeps its size",
    element: (
      <DemoFrame title="Roof" rows={1} about="generate">
        {(r) => <BigFigure row={r.at(0)} rows={1} data={bare} />}
      </DemoFrame>
    ),
    size: [46, 20],
    data: bare,
  },
  {
    name: "Every string at its longest in a narrow frame, two rows high and one: the line takes the lines it needs",
    element: (
      <DemoFrame title="Roof" rows={[2, 1]} about="generate">
        {(r) => (
          <>
            <BigFigure row={r.span(0, 1)} data={longest} />
            <BigFigure row={r.at(2)} rows={1} data={longest} />
          </>
        )}
      </DemoFrame>
    ),
    size: [54, 36],
    data: longest,
  },
];
