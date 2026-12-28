import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FixedScreen } from "../demo/FixedScreen";
import { MessageScreen } from "../demo/MessageScreen";
import { PiecesScreen } from "../demo/PiecesScreen";
import { ReactiveScreen } from "../demo/ReactiveScreen";
import { STATES, SUBJECTS } from "../src";
import { ComposedScreen, type Screen } from "../src/composer";
import { readdirSync } from "node:fs";

/** Every theme the kit has: the files that hold a theme's rules. */
const THEME_NAMES = readdirSync("themes").filter((file) => file.endsWith(".rules.json")).map((file) => file.replace(".rules.json", "")).sort();

const clock = (hours: number, minutes = 0) => () => new Date(2026, 5, 1, hours, minutes);
const times = (html: string, word: RegExp) => [...html.matchAll(word)].length;
/** How many rows each frame of a column was given. */
const rowsOf = (html: string) => [...html.matchAll(/repeat\((\d+), var\(--m\)\)/g)].map((match) => Number(match[1]));

describe("the demo", () => {
  it.each(THEME_NAMES)("draws every screen in %s, whatever the hour", (theme) => {
    for (const hour of [0, 7, 11, 13, 19, 23]) {
      for (const html of [
        renderToStaticMarkup(<FixedScreen theme={theme} clock={clock(hour)} />),
        renderToStaticMarkup(<PiecesScreen theme={theme} clock={clock(hour)} />),
        ...[0, 1, 2].map((report) => renderToStaticMarkup(<ReactiveScreen theme={theme} clock={clock(hour)} report={report} />)),
      ]) {
        expect(html).toContain(`data-lcars-theme="${theme}"`);
        expect(times(html, /class="lc-frame /g)).toBe(3);
        expect(html).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it.each(THEME_NAMES)("draws a message with its time in blocks, in %s", (theme) => {
    const html = renderToStaticMarkup(<MessageScreen theme={theme} clock={clock(7)} />);
    expect(html).toContain("60 s left");
    expect([...html.matchAll(/message-block[^>]*><span class="lc-cap">([^<]*)/g)].map((match) => match[1])).toEqual(["10 s", "20 s", "30 s", "40 s", "50 s", "60 s"]);
    expect(html).toContain("Dismiss");
  });

  it("trades rows between the frames of a column, and none are lost", () => {
    const column = (hour: number, report: number) =>
      rowsOf(renderToStaticMarkup(<ReactiveScreen theme="slate" clock={clock(hour)} report={report} />)).slice(1);
    for (const hour of [0, 7, 11, 13, 19]) for (const report of [0, 1, 2]) expect(column(hour, report).reduce((a, b) => a + b)).toBe(11);
    // The weather has more to say in a gale, and the plan gives way
    expect(column(7, 2)[0]).toBeGreaterThan(column(7, 0)[0]);
    expect(column(7, 2)[1]).toBeLessThan(column(7, 0)[1]);
  });

  it("shows every state, and everything a piece can be about, on the sheet of pieces", () => {
    const html = renderToStaticMarkup(<PiecesScreen theme="slate" clock={clock(7)} />);
    for (const state of STATES) for (const kind of ["label", "value"]) expect(html).toMatch(new RegExp(`lc-blk ${kind} [^"]*t-${state}`));
    expect(html).toMatch(/lc-gauge-value"[^>]*>100%/);
    for (const subject of Object.keys(SUBJECTS)) expect(html).toMatch(new RegExp(`lc-blk label [^"]*s-${subject}`));
  });

  it("gives a part shown alone a way back, a record sheet too", () => {
    const record = { title: "Campsite record", fields: [{ label: "Hook-ups", value: "30 amp, water" }], name: "Site 14, Pine Hollow" };
    const screen = { title: "Site 14", columns: [{ width: 1, frames: [{ id: "site", title: "Site 14", about: "mission", bands: [{ rows: 14, widgets: [{ widget: "record-sheet", data: record }] }] }] }] } as unknown as Screen;
    const drawn = (onClose?: () => void) => renderToStaticMarkup(<ComposedScreen screen={screen} theme="slate" size={{ w: 1920, h: 1080 }} onClose={onClose} />);
    // On a screen of its own a sheet is its own frame; shown alone it stands in one, for the key
    expect(drawn()).not.toContain("Close");
    expect(drawn(() => {})).toMatch(/<button[^>]*>.*Close/);
  });
});
