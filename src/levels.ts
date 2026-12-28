// Where a reading changes state.
//
// A reading has four steps past normal, mildest first: a concern, a warning,
// serious, and a crisis. Where each one starts is the owner's to say, reading
// by reading; the lines are data, and belong beside the readings, not in the
// kit. A theme with fewer steps draws some of them alike (ThemeRules.fold).

import type { State } from "./colourRules";

type Test = (value: number) => boolean;

/** One reading's lines: where each step starts. It runs until the next one's
 *  line. null: the reading never gets there. */
export type Lines = readonly [concern: Test | null, warning: Test | null, serious: Test | null, crisis: Test | null];

export const under = (line: number): Test => (value) => value < line;
export const over = (line: number): Test => (value) => value > line;
export const atLeast = (line: number): Test => (value) => value >= line;
export const atMost = (line: number): Test => (value) => value <= line;

const STEPS = ["concern", "warning", "serious", "crisis"] as const satisfies readonly State[];

/** The state a reading is in: its worst step, or normal inside every line. */
export function levelOf(value: number, lines: Lines): State {
  for (let step = STEPS.length - 1; step >= 0; step--) if (lines[step]?.(value)) return STEPS[step];
  return "normal";
}
