import { BandFrame, frameRows, type BandFrameData } from "lcars-ai-composer";
import type { Demo } from "./demo";

const tanks: BandFrameData = {
  title: "Tanks",
  note: "Read 14:20",
  blocks: [
    { id: "fresh", label: "Fresh", rows: 4 },
    { id: "grey", label: "Grey", rows: 4 },
    { id: "black", label: "Black", rows: 3 },
  ],
};

const states: BandFrameData = {
  title: "Checks before the road",
  blocks: [
    { id: "hitch", label: "Hitch", rows: 2, state: "active" },
    { id: "tyres", label: "Tyres", rows: 3, state: "warning" },
    { id: "brakes", label: "Brakes", rows: 2, state: "crisis" },
    { id: "awning", label: "Awning", rows: 1, state: "idle" },
  ],
};

const one: BandFrameData = { title: "Solar", blocks: [{ id: "all", label: "Roof", rows: 6 }] };

const eleven = frameRows([11]);
const eight = frameRows([8]);
const six = frameRows([6]);

function Lines({ rows, from, words }: { rows: ReturnType<typeof frameRows>; from: number; words: string[] }) {
  return (
    <>
      {words.map((w, i) => (
        <div key={i} className="lc-b lc-row" style={{ gridRow: rows.at(from + i) }}>
          <span className="lc-line t-normal">{w}</span>
        </div>
      ))}
    </>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: BandFrameData = {
  title: "All the tanks and the gas aboard",
  note: "Read today, 14:20.",
  blocks: [
    { id: "fresh", label: "Fresh tank", rows: 3 },
    { id: "gas", label: "Propanegas", rows: 3 },
  ],
};

export const demos: Demo[] = [
  {
    name: "Three blocks of four, four and three rows: the wide band 1.8 times the narrow one",
    element: (
      <BandFrame rows={eleven} about="link" data={tanks}>
        <Lines rows={eleven} from={0} words={["Fresh 62 percent", "Filled on Tuesday"]} />
        <Lines rows={eleven} from={4} words={["Grey 30 percent"]} />
        <Lines rows={eleven} from={8} words={["Black 12 percent"]} />
      </BandFrame>
    ),
    size: [62, 62],
    data: tanks,
  },
  {
    name: "The arm on the right, and a block takes its part's state",
    element: (
      <BandFrame rows={eight} about="generate" arm="right" data={states}>
        <Lines rows={eight} from={0} words={["Coupled and pinned"]} />
        <Lines rows={eight} from={2} words={["Rear left 58 PSI"]} />
        <Lines rows={eight} from={5} words={["Controller not found"]} />
      </BandFrame>
    ),
    size: [62, 50],
    data: states,
  },
  {
    name: "The two bands alike, as in the one flat drawing of such a frame: a person's proportion, and named",
    element: (
      <BandFrame rows={eleven} about="mission" armWidth="19.5vh" ratio={1} ratioBy="the owner, 2026-12-26, of one flat drawing: as it is drawn" data={tanks} />
    ),
    size: [62, 62],
    data: tanks,
  },
  {
    name: "One block fills the arm",
    element: (
      <BandFrame rows={six} about="load" data={one}>
        <Lines rows={six} from={0} words={["1204 watts in"]} />
      </BandFrame>
    ),
    size: [62, 42],
    data: one,
  },
  {
    name: "A title and a note at their longest in a narrow frame: smaller, then two lines",
    element: (
      <BandFrame rows={six} about="load" data={whole}>
        <Lines rows={six} from={0} words={["62 percent"]} />
      </BandFrame>
    ),
    size: [38, 42],
    data: whole,
  },
];
