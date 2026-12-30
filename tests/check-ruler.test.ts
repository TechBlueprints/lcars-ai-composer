import { afterEach, expect, test, vi } from "vitest";
import { drawnAt } from "../src/composer/dense";

/** A screen laid out in a window 1080 high, with the padding it has all round. */
const screen = (drawn: number, style: Record<string, string>) => {
  vi.stubGlobal("getComputedStyle", () => ({ borderTopWidth: "0px", borderBottomWidth: "0px", ...style }));
  return { getBoundingClientRect: () => ({ height: drawn }) } as unknown as Element;
};
afterEach(() => vi.unstubAllGlobals());

test("a screen at its own size is drawn at 1, its padding counted", () => {
  const style = { boxSizing: "content-box", height: "1054.08px", paddingTop: "12.96px", paddingBottom: "12.96px" };
  expect(drawnAt(screen(1080, style))).toBeCloseTo(1, 6);
  expect(drawnAt(screen(540, style))).toBeCloseTo(0.5, 6);
});

test("a box sized by its border has its padding in its height", () => {
  expect(drawnAt(screen(1080, { boxSizing: "border-box", height: "1080px", paddingTop: "12.96px", paddingBottom: "12.96px" }))).toBeCloseTo(1, 6);
});

test("a screen that is not laid out is taken as drawn at its size", () => {
  expect(drawnAt(screen(0, { boxSizing: "content-box", height: "auto", paddingTop: "0px", paddingBottom: "0px" }))).toBe(1);
});
