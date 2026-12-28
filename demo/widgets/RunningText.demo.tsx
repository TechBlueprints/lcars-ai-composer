import { useEffect, useState } from "react";
import { DemoFrame, type Demo } from "./demo";
import { RunningText, type RunningTextData } from "lcars-ai-composer";

const short: RunningTextData = { text: "The gate opens at 08:30.", state: "growing" };
const answer: RunningTextData = {
  text: "Rain reaches the lake at about three and stays until dinner.\nThe morning is dry, so walk the loop first and leave the museum for the afternoon.\nBring the ponchos: the bus stop has no roof.",
  state: "growing",
};
const long: RunningTextData = {
  text:
    "The ferry leaves from the north pier every twenty minutes until six, and every forty after that.\n" +
    "Go across before lunch, while the light is on the far shore. The path there is flat and takes an hour at a walk. " +
    "Half way along it a bakery sells bread from its back window, and it is shut on Mondays.\n" +
    "In the afternoon the wind turns and the crossing gets rough. If anyone minds that, come back by the bridge: " +
    "the number four bus stops at both ends of it.\n" +
    "Supper is at seven. The table is by the window, and the kitchen knows about the nuts.",
  state: "done",
};
const broken: RunningTextData = { text: "The road over the pass is closed from Tuesday, so the way round by the", state: "broken" };
const word: RunningTextData = { text: "Llanfairpwllgwyngyllgogerychwyrndrobwllllantysiliogogogoch is the next stop.", state: "done" };
const none: RunningTextData = { text: "", state: "growing" };

/** The long one, a few words at a time, over and over. */
function Writing() {
  const words = long.text.split(/(?<=\s)/);
  const [n, setN] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setN((was) => (was + 3) % (words.length + 60)), 120);
    return () => window.clearInterval(timer);
  }, [words.length]);
  const all = n >= words.length;
  return (
    <DemoFrame title="As it is written" rows={7} about="generate">
      {(r) => <RunningText key={n < 3 ? "first" : "rest"} row={r.span(0, 6)} data={{ text: words.slice(0, n + 1).join(""), state: all ? "done" : "growing" }} />}
    </DemoFrame>
  );
}

const demo = (name: string, title: string, rows: number, size: [number, number], data: RunningTextData): Demo => ({
  name,
  element: (
    <DemoFrame title={title} rows={rows} about="generate">
      {(r) => <RunningText row={r.span(0, rows - 1)} data={data} />}
    </DemoFrame>
  ),
  size,
  data,
});

export const demos: Demo[] = [
  demo("A few words so far, as large as it gets", "Reply", 6, [92, 49], short),
  demo("More of them: the letters have stepped down", "Reply", 7, [92, 54], answer),
  demo("More than the room holds: the first lines have moved up, whole", "Reply", 5, [80, 39], long),
  { name: "As it is written, over and over", element: <Writing />, size: [92, 54], data: long },
  demo("The writer stopped before the end", "Reply", 6, [80, 44], broken),
  demo("A word longer than the line, in a narrow frame", "Next stop", 5, [48, 39], word),
  demo("Nothing written yet", "Reply", 3, [62, 29], none),
];
