import { ArmStack, type ArmStackData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const trailer: ArmStackData = {
  blocks: [
    { id: "power", label: "Power", rows: 2 },
    { id: "bank", label: "03", rows: 1, figure: "86", figureNote: "Percent" },
    { id: "water", label: "Water", rows: 4 },
    { id: "air", label: "Air", rows: 3 },
  ],
};

const states: ArmStackData = {
  blocks: [
    { id: "a", label: "Hitch", rows: 1 },
    { id: "b", label: "Tyres", rows: 3, state: "warning" },
    { id: "c", label: "Brakes", rows: 2, state: "crisis" },
    { id: "d", label: "Awning", rows: 1, state: "idle" },
    { id: "e", label: "Level", rows: 2, state: "active" },
  ],
};

const many: ArmStackData = {
  blocks: Array.from({ length: 9 }, (_, i) => ({ id: String(i), label: `Zone ${i + 1}`, rows: 2 })),
};

const one: ArmStackData = { blocks: [{ id: "all", label: "All systems", rows: 1, figure: "1204", figureNote: "Watts in from the roof" }] };

function Lines({ n }: { n: number }) {
  return <span className="lc-line t-normal">{`Section of ${n} ${n === 1 ? "row" : "rows"}`}</span>;
}

/** The stack with a plain line in the body for each row it spans. */
function Shown({ title, rows, data }: { title: string; rows: number; data: ArmStackData }) {
  return (
    <DemoFrame title={title} rows={rows} about="generate" labels={false}>
      {(r) => (
        <>
          <ArmStack rows={r} data={data} />
          {Array.from({ length: r.n }, (_, i) =>
            data.blocks.some((b, k) => b.figure && k < r.n && data.blocks.slice(0, k).reduce((s, x) => s + x.rows, 0) === i) ? null : (
              <div key={i} className="lc-b lc-row" style={{ gridRow: r.at(i) }}>
                <Lines n={i + 1} />
              </div>
            ),
          )}
        </>
      )}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be. */
const longest: ArmStackData = {
  blocks: [
    { id: "a", label: "Warm room WMWM", rows: 3 },
    { id: "b", label: "MWMW WMWM MMW", rows: 1, figure: "1204", figureNote: "Litres since last Monday" },
    { id: "c", label: "Awnings, rooms", rows: 1, state: "warning" },
    { id: "d", label: "Mommwwommwmmww", rows: 2 },
  ],
};

export const demos: Demo[] = [
  { name: "Blocks of two, one, four and three rows; the one-row block sets a figure beside it", element: <Shown title="Trailer" rows={10} data={trailer} />, size: [52, 62], data: trailer },
  { name: "A block takes its section's state", element: <Shown title="Checks" rows={9} data={states} />, size: [52, 58], data: states },
  { name: "Nine blocks of two rows in six rows: each gets one, the last counts the rest", element: <Shown title="Zones" rows={6} data={many} />, size: [52, 42], data: many },
  { name: "One block fills the arm, and a long note beside its figure is drawn smaller", element: <Shown title="Solar" rows={4} data={one} />, size: [52, 32], data: one },
  { name: "Every name at its longest and widest: a tall block sets it on two lines, one long word is smaller", element: <Shown title="Bays" rows={7} data={longest} />, size: [44, 50], data: longest },
];
