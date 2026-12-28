import { describe, expect, it } from "vitest";
import { allocateRows, columnHeight, rowsWithin, stackHeights } from "../src/allocate";
import { atLeast, levelOf, under, type Lines } from "../src/levels";

describe("sharing out a column's rows", () => {
  const calm = { min: 4, want: 6, max: 8 };

  it("gives everyone what they want when there is room", () => {
    expect(allocateRows(13, [calm, { min: 3, want: 7, max: 9 }])).toEqual([6, 7]);
  });

  it("serves the frame that needs to be seen before the others", () => {
    expect(allocateRows(10, [calm, { min: 3, want: 7, max: 9, urgent: true }])).toEqual([4, 6]);
    expect(allocateRows(12, [calm, { min: 3, want: 7, max: 9, urgent: true }])).toEqual([5, 7]);
  });

  it("gives spare rows out up to each one's most, then to the last", () => {
    expect(allocateRows(16, [calm, { min: 3, want: 7, max: 9 }])).toEqual([8, 8]);
    expect(allocateRows(20, [calm, { min: 3, want: 7, max: 9 }])).toEqual([8, 12]);
  });

  it("never gives a frame fewer than it can be drawn with", () => {
    expect(allocateRows(7, [calm, { min: 3, want: 7, max: 9 }])).toEqual([4, 3]);
  });

  it("uses every row, whatever is asked", () => {
    for (let total = 7; total < 30; total++) {
      const rows = allocateRows(total, [calm, { min: 3, want: 7, max: 9, urgent: total % 2 === 0 }]);
      expect(rows[0] + rows[1]).toBe(total);
    }
  });
});

describe("the heights of a column's frames", () => {
  it("add up to the column's", () => {
    const heights = stackHeights([{ n: 6, k: 0 }, { n: 7, k: 1 }]);
    expect(heights[0] + heights[1]).toBeCloseTo(columnHeight(2), 9);
  });

  it("make every row in the column as tall as every other", () => {
    const frames = [{ n: 5, k: 0 }, { n: 8, k: 2 }];
    const heights = stackHeights(frames);
    // --m, as lcars.css works it out from a frame's height
    const m = frames.map(({ n, k }, i) => (heights[i] - 13 - 4 - (n + k - 1) - k * 0.4) / n);
    expect(m[0]).toBeCloseTo(m[1], 9);
  });

  it("holds as many rows as fit, and at least one", () => {
    const [height] = stackHeights([{ n: 10, k: 1 }]);
    const m = (height - 13 - 4 - 10 - 0.4) / 10;
    expect(rowsWithin(height, m, 1)).toBe(10);
    expect(rowsWithin(height, m + 0.01, 1)).toBe(9);
    expect(rowsWithin(10, 4, 0)).toBe(1);
  });

  it("is a taller column on a screen drawn smaller", () => {
    expect(columnHeight(1, 0.5)).toBeCloseTo(200 - 2.4, 9);
  });
});

describe("the state a reading is in", () => {
  const charge: Lines = [under(50), under(30), under(20), under(10)];

  it("is the worst step whose line it has passed", () => {
    expect([80, 50, 49, 30, 29, 19, 9].map((value) => levelOf(value, charge))).toEqual([
      "normal", "normal", "concern", "concern", "warning", "serious", "crisis",
    ]);
  });

  it("skips a step the reading never gets to", () => {
    const rain: Lines = [atLeast(50), atLeast(80), null, null];
    expect([10, 50, 100].map((value) => levelOf(value, rain))).toEqual(["normal", "concern", "warning"]);
  });
});
