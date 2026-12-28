import type { State } from "lcars-ai-composer";
import { DataMatrix, type DataMatrixData, type MatrixCell } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** Made-up cells: codes that step, a few in each state. */
function cells(n: number, every: Partial<Record<number, State>>, code: (i: number) => string): MatrixCell[] {
  return Array.from({ length: n }, (_, i) => ({ code: code(i), state: every[i] }));
}

const cellsOfBank: DataMatrixData = {
  columns: 12,
  cells: cells(48, { 3: "active", 4: "active", 17: "warning", 30: "crisis", 44: "idle", 45: "idle", 46: "idle", 47: "idle" }, (i) =>
    String(328 + ((i * 7) % 9)),
  ),
};

const month: DataMatrixData = {
  columns: 7,
  lines: 1,
  cells: cells(28, { 0: "idle", 1: "idle", 9: "active", 15: "warning", 16: "warning", 22: "await" }, (i) => String(i + 1).padStart(2, "0")),
};

const breakers: DataMatrixData = {
  columns: 14,
  cells: cells(70, { 5: "crisis", 20: "active", 21: "active" }, (i) => `B${i + 1}`),
};

const bare: DataMatrixData = { columns: 6, cells: cells(18, { 2: "active", 7: "warning", 12: "idle" }, () => "") };

const none: DataMatrixData = { columns: 8, cells: [], empty: "No cells reporting" };

const shown = (title: string, rows: number, data: DataMatrixData) => (
  <DemoFrame title={title} rows={rows} about="generate">
    {(r) => <DataMatrix row={r.span(0, rows - 1)} rows={rows} data={data} />}
  </DemoFrame>
);

/** Codes of four wide letters, sixteen across. */
const widest: DataMatrixData = {
  columns: 16,
  cells: Array.from({ length: 64 }, (_, i) => ({ code: i % 5 ? `M${String(10 + i)}W` : "WMWM", state: i % 9 === 4 ? ("active" as const) : i % 13 === 7 ? ("warning" as const) : undefined })),
};

export const demos: Demo[] = [
  { name: "Forty-eight cells twelve wide, two lines to a row, in every state", element: shown("Cells", 2, cellsOfBank), size: [70, 28], data: cellsOfBank },
  { name: "One line to a row: the days of four weeks, codes at block size", element: shown("Days", 4, month), size: [56, 38], data: month },
  { name: "Seventy cells in room for fifty-six: the last counts the rest", element: shown("Breakers", 2, breakers), size: [70, 28], data: breakers },
  { name: "Cells with no codes, in a narrow frame", element: shown("Zones", 2, bare), size: [36, 28], data: bare },
  { name: "An empty matrix says so", element: shown("Cells", 2, none), size: [56, 28], data: none },
  {
    name: "Sixteen codes of four wide letters across: all of them one size smaller, none cut",
    element: (
      <DemoFrame title="Codes" rows={2} about="link">
        {(r) => <DataMatrix row={r.span(0, 1)} rows={2} data={widest} />}
      </DemoFrame>
    ),
    size: [72, 26],
    data: widest,
  },
];
