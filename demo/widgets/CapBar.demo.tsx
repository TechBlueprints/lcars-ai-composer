import { CapBar, type CapBarData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const plain: CapBarData = { title: "Fresh water", tag: "Tank 01" };
const atEnd: CapBarData = { title: "Grey water", titleAt: "end", caps: "end" };
const long: CapBarData = { title: "Propane and furnace", tag: "LP 02" };
const bare: CapBarData = { title: "Roof", caps: "none" };

const line = (row: number, text: string) => (
  <div className="lc-b lc-row" style={{ gridRow: row }}>
    <span className="lc-line t-normal">{text}</span>
  </div>
);

const longest: CapBarData = { title: "Thirty-six letters of a title, whole", tag: "Ten chars." };

export const demos: Demo[] = [
  {
    name: "A cap bar heads each part of a frame's body; the second has its title and one cap at the far end",
    element: (
      <DemoFrame title="Tanks" rows={[3, 3]} about="load">
        {(r) => (
          <>
            <CapBar row={r.at(0)} data={plain} />
            {line(r.at(1), "62 percent")}
            {line(r.at(2), "Filled on Tuesday")}
            <CapBar row={r.at(3)} data={atEnd} />
            {line(r.at(4), "31 percent")}
            {line(r.at(5), "Empty at the next stop")}
          </>
        )}
      </DemoFrame>
    ),
    size: [70, 48],
    data: plain,
  },
  {
    name: "A tall bar, two rows high, and a bar with no caps",
    element: (
      <DemoFrame title="Sections" rows={5} about="generate">
        {(r) => (
          <>
            <CapBar row={r.span(0, 1)} tall data={plain} />
            {line(r.at(2), "62 percent")}
            <CapBar row={r.at(3)} data={bare} />
            {line(r.at(4), "Panels clear")}
          </>
        )}
      </DemoFrame>
    ),
    size: [70, 42],
    data: bare,
  },
  {
    name: "A long title in a narrow bar is drawn smaller, and the tag gives way",
    element: (
      <DemoFrame title="Gas" rows={2} about="load">
        {(r) => (
          <>
            <CapBar row={r.at(0)} data={long} />
            {line(r.at(1), "Both bottles open")}
          </>
        )}
      </DemoFrame>
    ),
    size: [44, 26],
    data: long,
  },
  {
    name: "At the far end, with one cap",
    element: (
      <DemoFrame title="Waste" rows={2} about="load" arm="right">
        {(r) => (
          <>
            <CapBar row={r.at(0)} data={atEnd} />
            {line(r.at(1), "31 percent")}
          </>
        )}
      </DemoFrame>
    ),
    size: [56, 26],
    data: atEnd,
  },
  {
    name: "A title at its longest in a narrow frame: two lines in the bar's height",
    element: (
      <DemoFrame title="Long" rows={2} about="mission">
        {(r) => (
          <>
            <CapBar row={r.at(0)} data={longest} />
            <CapBar row={r.at(1)} data={{ ...longest, titleAt: "end", caps: "end" }} />
          </>
        )}
      </DemoFrame>
    ),
    size: [46, 28],
    data: longest,
  },
];
