import { useState } from "react";
import { StepSlider, type StepSliderData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const lights: StepSliderData = { label: "Cabin", steps: 11, at: 7, value: "70 %" };
const fan: StepSliderData = { label: "Fan", steps: 4, at: 1, value: "Low" };
const heat: StepSliderData = { label: "Floor heat", steps: 7, at: 6, value: "Max", state: "warning" };
const locked: StepSliderData = { label: "Water heater", steps: 5, at: 0, value: "Off", disabled: true };
const bare: StepSliderData = { steps: 13, at: 4 };
const two: StepSliderData = { label: "Pump", steps: 2, at: 1, value: "On" };

/** Sliders that can be set: touch or drag along the row. */
function Setting() {
  const [cabin, setCabin] = useState(7);
  const [speed, setSpeed] = useState(1);
  const names = ["Off", "Low", "Mid", "High"];
  return (
    <DemoFrame title="Comfort" rows={3} about="load">
      {(r) => (
        <>
          <StepSlider row={r.at(0)} data={{ ...lights, at: cabin, value: `${cabin * 10} %` }} onChange={setCabin} />
          <StepSlider row={r.at(1)} data={{ ...fan, at: speed, value: names[speed] }} onChange={setSpeed} />
          <StepSlider row={r.at(2)} data={locked} onChange={() => {}} />
        </>
      )}
    </DemoFrame>
  );
}

const longest: StepSliderData = { label: "Bedroom ceilings", steps: 6, at: 3, value: "100.5%" };

export const demos: Demo[] = [
  {
    name: "Touch or drag: eleven steps, four steps, and one that cannot be set now",
    element: <Setting />,
    size: [62, 34],
    data: lights,
  },
  {
    name: "Shown, not set: at its end and wanting attention, two steps, and thirteen steps with no words",
    element: (
      <DemoFrame title="Levels" rows={3} about="generate">
        {(r) => (
          <>
            <StepSlider row={r.at(0)} data={heat} />
            <StepSlider row={r.at(1)} data={two} />
            <StepSlider row={r.at(2)} data={bare} />
          </>
        )}
      </DemoFrame>
    ),
    size: [62, 34],
    data: heat,
  },
  {
    name: "A narrow frame: the name is drawn smaller, the bar keeps its room",
    element: (
      <DemoFrame title="Heat" rows={2} about="load">
        {(r) => (
          <>
            <StepSlider row={r.at(0)} data={locked} />
            <StepSlider row={r.at(1)} data={fan} />
          </>
        )}
      </DemoFrame>
    ),
    size: [46, 28],
    data: locked,
  },
  {
    name: "The name at its longest in a narrow frame: two lines in its block",
    element: (
      <DemoFrame title="Lights" rows={2} about="load">
        {(r) => (
          <>
            <StepSlider row={r.at(0)} data={longest} />
            <StepSlider row={r.at(1)} data={{ ...longest, state: "warning" }} />
          </>
        )}
      </DemoFrame>
    ),
    size: [44, 28],
    data: longest,
  },
];
