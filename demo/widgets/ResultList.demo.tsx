import { useState } from "react";
import { ResultList, type ResultListData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const stops: ResultListData = {
  status: "3 stops",
  items: [
    { id: "a", code: "01", label: "Pine Hollow", note: "42 mi", done: true },
    { id: "b", code: "02", label: "Lakeside Loop C", note: "118 mi", selected: true },
    { id: "c", code: "03", label: "Dry Creek Flats", note: "196 mi" },
  ],
};

const checks: ResultListData = {
  status: "Check",
  state: "warning",
  items: [
    { id: "a", code: "A", label: "Hitch pin", done: true },
    { id: "b", code: "B", label: "Chains crossed", done: true },
    { id: "c", code: "C", label: "Brake cable", state: "warning" },
    { id: "d", code: "D", label: "Stabilisers up", done: true },
    { id: "e", code: "E", label: "Awning stowed", state: "crisis" },
    { id: "f", code: "F", label: "Steps in" },
    { id: "g", code: "G", label: "Vents shut" },
  ],
};

const long: ResultListData = {
  status: "Networks in range",
  items: [
    { id: "a", code: "5G", label: "Campground office guests", note: "-61 dBm" },
    { id: "b", code: "2G", label: "Neighbour", note: "-80 dBm" },
  ],
};

const none: ResultListData = { status: "No match", state: "idle", items: [], empty: "Nothing within fifty miles" };

/** Plates as keys: a touch chooses the row. */
function Choosing() {
  const [chosen, setChosen] = useState("b");
  const data = { ...stops, items: stops.items.map((i) => ({ ...i, selected: i.id === chosen })) };
  return (
    <DemoFrame title="Tonight" rows={5} about="mission">
      {(r) => <ResultList rows={r} data={data} onPress={setChosen} />}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be. */
const longest: ResultListData = {
  status: "Eighteen letters..",
  items: [
    { id: "a", code: "WMW", label: "Thirty-two letters of one result", note: "-61 dBm.", selected: true },
    { id: "b", code: "M4W", label: "Campground office and the guests", note: "12:45 pm", done: true },
    { id: "c", code: "W2M", label: "Neighbour across the little road", state: "warning" },
  ],
};

export const demos: Demo[] = [
  {
    name: "Three results with room to spare: the status word two rows high, one row done, one chosen",
    element: (
      <DemoFrame title="Tonight" rows={5} about="mission">
        {(r) => <ResultList rows={r} data={stops} />}
      </DemoFrame>
    ),
    size: [56, 42],
    data: stops,
  },
  {
    name: "Plates as keys: touch one to choose it",
    element: <Choosing />,
    size: [56, 42],
    data: stops,
  },
  {
    name: "Seven results in room for five: the word takes one row, the last row counts the rest",
    element: (
      <DemoFrame title="Before leaving" rows={6} about="tell">
        {(r) => <ResultList rows={r} data={checks} />}
      </DemoFrame>
    ),
    size: [46, 46],
    data: checks,
  },
  {
    name: "A long status and a long name: both drawn smaller, neither cut",
    element: (
      <DemoFrame title="Link" rows={4} about="link">
        {(r) => <ResultList rows={r} data={long} />}
      </DemoFrame>
    ),
    size: [54, 38],
    data: long,
  },
  {
    name: "Nothing found: the word, and one dark row that says so",
    element: (
      <DemoFrame title="Fuel" rows={3} about="mission">
        {(r) => <ResultList rows={r} data={none} />}
      </DemoFrame>
    ),
    size: [46, 34],
    data: none,
  },
  {
    name: "Every string at its longest in a narrow frame: names on two lines of their plates",
    element: (
      <DemoFrame title="Link" rows={5} about="link">
        {(r) => <ResultList rows={r} data={longest} />}
      </DemoFrame>
    ),
    size: [46, 40],
    data: longest,
  },
];
