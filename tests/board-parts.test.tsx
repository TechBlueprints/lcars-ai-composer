// The parts that came from a travel display's own screens: the readout grid,
// the reading panel, the picture board and the numbered marks.
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Frame, MovingPicture, NumberedMarks, PictureBoard, PictureCard, ReadingPanel, ReadoutGrid, Seg, Strip, StripName, boardLattice, drawMark, frameRows, keptRows, markInFront, viewRound, type ReadoutGridRow } from "../src";

const rows = frameRows([5]);
const inFrame = (node: ReactNode) =>
  renderToStaticMarkup(
    <Frame arm="left" about="link" rows={rows} armWidth="12vh" top={<Seg grow />} bottom={<Seg grow />}>
      {node}
    </Frame>,
  );
const count = (html: string, part: string) => html.split(part).length - 1;

describe("a readout grid", () => {
  const row = (id: string, rank?: number): ReadoutGridRow => ({ id, label: id, rank, cells: [{ text: "x" }] });
  it("keeps the rows that matter most in little room, in the order they were given", () => {
    const all = [row("a", 3), row("b", 0), row("c", 2), row("d", 1)];
    expect(keptRows(all, 2).map((r) => r.id)).toEqual(["b", "d"]);
    expect(keptRows(all, 9)).toBe(all);
    expect(keptRows([row("a"), row("b"), row("c")], 2).map((r) => r.id)).toEqual(["a", "b"]);
  });
  it("has a header a column, lit where the column is now, and a label on the arm a row", () => {
    const html = inFrame(
      <ReadoutGrid
        rows={rows}
        data={{
          name: "Forecast",
          columns: [
            { id: "a", label: "Today", now: true },
            { id: "b", label: "Sat" },
          ],
          rows: [
            { id: "t", label: "Temp", cells: [{ figure: "74°", minor: "51°" }, { text: "—", state: "idle" }] },
            { id: "u", label: "UV", cells: [{ pill: "9", pillState: "serious" }, { pill: "2", pillState: "normal" }] },
          ],
        }}
      />,
    );
    expect(count(html, "lw-rgrid-h")).toBe(2);
    expect(html).toMatch(/plate shade-0 t-normal lit lw-rgrid-h/);
    expect(count(html, "lc-a ")).toBeGreaterThanOrEqual(3);
    expect(html).toMatch(/lc-pill t-serious/);
    expect(html).toMatch(/lw-rgrid-cell[^"]* t-idle/);
  });
});

describe("a reading panel", () => {
  const lines = ["Now", "Wind", "Damp", "Tonight", "Dawn"].map((label, i) => ({ id: String(i), label, text: `Line ${i}` }));
  const boxes = [
    { id: "a", label: "Feels", value: "72°" },
    { id: "b", label: "UV", pill: "4", pillState: "concern" as const },
  ];
  const figureRows = (html: string) => html.match(/lw-reading-n[^>]*grid-row:([^;"]+)/)?.[1].trim();
  it("gives the reading two rows before a box has one, and runs the first line over it where there are three", () => {
    // Five lines, two boxes: the first line across, the reading on the two rows under it, the boxes on the last two
    expect(figureRows(inFrame(<ReadingPanel rows={rows} data={{ figure: { value: "74°" }, lines, boxes }} />))).toBe("2 / 4");
    // Four lines: two rows are left over the boxes, so the reading stands beside the first line as well
    expect(figureRows(inFrame(<ReadingPanel rows={rows} data={{ figure: { value: "74°" }, lines: lines.slice(0, 4), boxes }} />))).toBe("1 / 3");
    // Three lines: one box only, so that the reading keeps two rows
    const three = inFrame(<ReadingPanel rows={rows} data={{ figure: { value: "74°" }, lines: lines.slice(0, 3), boxes }} />);
    expect(figureRows(three)).toBe("1 / 3");
    expect(count(three, "lw-reading-box")).toBe(1);
  });
  it("has two rows for a reading with one line, where the frame has them", () => {
    const html = inFrame(<ReadingPanel rows={rows} data={{ figure: { value: "—", state: "idle" }, lines: lines.slice(0, 1) }} />);
    expect(figureRows(html)).toBe("1 / 3");
    expect(html).toMatch(/lw-reading-n t-idle/);
  });
});

describe("a picture board", () => {
  it("has seven places, or thirteen on a display with room, the large one first", () => {
    for (const [layout, places] of [["compact", 7], ["large", 13]] as const) {
      const lattice = boardLattice(layout);
      expect(lattice.slots).toHaveLength(places);
      expect(lattice.slots[0].size).toBe("featured");
      // No two places share a cell of the lattice
      const cells = lattice.slots.flatMap((s) => Array.from({ length: s.w * s.h }, (_, i) => `${s.col + (i % s.w)},${s.row + Math.floor(i / s.w)}`));
      expect(new Set(cells).size).toBe(cells.length);
      expect([...lattice.turns].sort((a, b) => a - b)).toEqual(Array.from({ length: places - 1 }, (_, i) => i + 1));
    }
  });
  it("numbers its cards by their places, leaves a place empty, and says so when it has none", () => {
    const card = (name: string) => ({ name, picture: { src: "data:image/png;base64,none" } });
    const html = inFrame(<PictureBoard row={rows.span(0, 4)} data={{ cards: [card("One"), null, card("Three")] }} />);
    expect(count(html, "lw-card ")).toBe(2);
    // Each is a card: a strip and its picture as one piece with rounded top corners
    expect(count(html, "lc-card lw-card ")).toBe(2);
    expect(html).toMatch(/plate num[^>]*>3</);
    expect(inFrame(<PictureBoard row={rows.span(0, 4)} data={{ cards: [null], empty: "Nothing yet" }} />)).toContain("Nothing yet");
  });
});

describe("a picture under its strip", () => {
  it("is one piece that holds the two, neither with a row of its own", () => {
    const html = inFrame(
      <PictureCard row={rows.span(0, 4)} about="mission">
        <Strip>
          <StripName>Harbour</StripName>
        </Strip>
        <MovingPicture src="data:image/png;base64,none" />
      </PictureCard>,
    );
    expect(html).toMatch(/class="lc-b lc-card s-mission" style="grid-row:[^"]*"><div class="lc-b lc-strip">/);
    expect(html).toMatch(/<\/div><div class="lc-b lc-pic">/);
  });
});

describe("numbered marks", () => {
  it("show the places with room round them where no view is given", () => {
    const view = viewRound([
      [16.2, -34.6],
      [16.3, -34.5],
    ])!;
    expect(view.south).toBeLessThan(16.2);
    expect(view.north).toBeGreaterThan(16.3);
    expect(view.west).toBeLessThan(-34.6);
    expect(view.east).toBeGreaterThan(-34.5);
    // One place still has ground round it
    const one = viewRound([[10, 20]])!;
    expect(one.north - one.south).toBeGreaterThan(0);
    expect(viewRound([])).toBeUndefined();
  });
  it("put the first place's mark in front, and a touched one before it", () => {
    expect(markInFront(0, false)).toBeGreaterThan(markInFront(3, false));
    expect(markInFront(5, true)).toBeGreaterThan(markInFront(0, false));
  });
  it("say so with no places", () => {
    expect(inFrame(<NumberedMarks row={rows.span(0, 4)} data={{ places: [], empty: "No places near by" }} />)).toContain("No places near by");
  });
  it("draw a mark as markup whose words are text, never markup", () => {
    vi.stubGlobal("window", { innerHeight: 1000 });
    const mark = drawMark(3, "talk", false, false, { name: "<b>Quay</b> & Steps", note: "4 min", wide: 120, side: "e", small: 1 });
    expect(mark.size).toBeCloseTo(34);
    expect(mark.html).toContain("&lt;b&gt;Quay&lt;/b&gt; &amp; Steps");
    expect(mark.html).toContain('class="lw-pin disc s-talk"');
    // A touched mark is the colour of a touch, whatever it is about, and has a second ring
    const lit = drawMark(1, "mission", false, true, null).html;
    expect(lit).toContain("s-talk lit");
    expect(lit).toContain('<i class="o"></i>');
    vi.unstubAllGlobals();
  });
});
