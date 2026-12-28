import { mkdtempSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";
import {
  apart,
  flatColours,
  judgeMeasured,
  lightest,
  parseHex,
  sample,
  tableProblems,
  toHex,
} from "../tools/colours/lib.mjs";
import { openFrame, readTables } from "../tools/colours/frames.mjs";
import { citeLacks, citeProblems, formatCite, publishedProblems } from "../tools/colours/cite.mjs";

/** An image of one colour, with rectangles of other colours painted on it. */
function picture(width, height, fill, patches = []) {
  const data = new Uint8Array(width * height * 4);
  const paint = (x0, y0, x1, y1, colour) => {
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) data.set([...colour, 255], (y * width + x) * 4);
    }
  };
  paint(0, 0, width, height, fill);
  for (const [x0, y0, x1, y1, colour] of patches) paint(x0, y0, x1, y1, colour);
  return { width, height, data };
}

const GREY = parseHex("#575d73");
const RED = parseHex("#e9452a");

describe("reading a colour off a frame", () => {
  it("reads a flat spot exactly", () => {
    const image = picture(40, 40, [0, 0, 0], [[10, 10, 30, 30, GREY]]);
    expect(sample(image, 20, 20)).toEqual({ colour: GREY, spread: 0 });
    expect(toHex(sample(image, 20, 20).colour)).toBe("#575d73");
  });

  it("reports the spread when the spot crosses an edge", () => {
    const image = picture(40, 40, [0, 0, 0], [[10, 10, 30, 30, GREY]]);
    expect(sample(image, 10, 20).spread).toBe(0x73);
  });

  it("takes the median, so one stray pixel does not move the value", () => {
    const image = picture(40, 40, GREY, [[20, 20, 21, 21, [255, 255, 255]]]);
    expect(sample(image, 20, 20).colour).toEqual(GREY);
  });

  it("refuses a point whose window leaves the frame", () => {
    expect(() => sample(picture(10, 10, GREY), 0, 5)).toThrow(/outside/);
  });

  it("finds the lightest colour that enough pixels hold", () => {
    const image = picture(40, 40, GREY, [
      [0, 0, 10, 10, [255, 255, 255]],
      [20, 20, 21, 21, [255, 255, 254]],
    ]);
    expect(lightest(image, { minPixels: 50 })).toEqual({ colour: [255, 255, 255], pixels: 100 });
    expect(lightest(image, { rows: 5, minPixels: 51 }).colour).toEqual(GREY);
  });

  it("lists flat colours by area, each with a point inside it", () => {
    const image = picture(120, 80, [0, 0, 0], [
      [5, 5, 35, 35, GREY],
      [40, 10, 55, 25, RED],
    ]);
    const found = flatColours(image);
    expect(found.map((entry) => toHex(entry.colour))).toEqual(["#000000", "#575d73", "#e9452a"]);
    const [x, y] = found[2].at;
    expect(sample(image, x, y)).toEqual({ colour: RED, spread: 0 });
  });
});

describe("holding a table's value to the frame", () => {
  const image = picture(40, 40, [0, 0, 0], [[10, 10, 30, 30, GREY]]);
  const entry = { name: "--grey", value: "#575d73", source: "frame", frame: "f", at: [20, 20] };

  it("passes a value the frame holds", () => {
    expect(judgeMeasured(entry, image, 0)).toMatchObject({ ok: true, measured: "#575d73", off: 0 });
  });

  it("fails a value that is one level off on a lossless frame, and passes it on a JPEG", () => {
    const near = { ...entry, value: "#585d73" };
    expect(judgeMeasured(near, image, 0).ok).toBe(false);
    expect(judgeMeasured(near, image, 1)).toMatchObject({ ok: true, off: 1 });
    expect(judgeMeasured({ ...entry, value: "#595d73" }, image, 1).ok).toBe(false);
  });

  it("fails a point that is not a flat spot, whatever the value", () => {
    const result = judgeMeasured({ ...entry, at: [10, 20] }, image, 1);
    expect(result.ok).toBe(false);
    expect(result.problem).toMatch(/not flat/);
  });

  it("measures white as the lightest colour", () => {
    const lit = picture(40, 40, GREY, [[0, 0, 10, 10, [255, 255, 255]]]);
    const white = { name: "--white", value: "#ffffff", source: "frame", frame: "f", method: "lightest", minPixels: 50 };
    expect(judgeMeasured(white, lit, 0).ok).toBe(true);
    expect(judgeMeasured({ ...white, value: "#f3f4f7" }, lit, 1).ok).toBe(false);
  });
});

describe("a theme's table", () => {
  const good = () => ({
    theme: "demo",
    frames: { f: { what: "A frame built for this test", file: "f.png", size: [40, 40], sha256: "0".repeat(64) } },
    colours: [
      { name: "--grey", value: "#575d73", role: "a grey", source: "frame", frame: "f", at: [20, 20] },
      { name: "--ink", value: "#000000", role: "text on a light block", source: "chosen", why: "Black reads best on every light block." },
    ],
  });

  it("accepts a well-formed table", () => {
    expect(tableProblems(good())).toEqual([]);
  });

  it("wants a source for every colour, and the point for a measured one", () => {
    const table = good();
    table.colours.push({ name: "--mystery", value: "#123456", role: "unknown" });
    delete table.colours[0].at;
    table.colours[1].why = "nice";
    const problems = tableProblems(table).join("\n");
    expect(problems).toMatch(/--mystery: the source is one of/);
    expect(problems).toMatch(/--grey: a measured colour needs the point/);
    expect(problems).toMatch(/--ink: a chosen colour says why/);
  });

  it("refuses a link, a path, and a frame that is not listed", () => {
    const table = good();
    table.frames.f.what = "See https://example.com/frame for this one";
    table.frames.f.file = "somewhere/f.png";
    table.colours[0].frame = "g";
    const problems = tableProblems(table).join("\n");
    expect(problems).toMatch(/no links/);
    expect(problems).toMatch(/bare file name/);
    expect(problems).toMatch(/its frame is not in the table/);
  });

  it("holds every table in the repository", () => {
    const tables = readTables();
    expect(tables.length).toBeGreaterThan(0);
    for (const { file, table } of tables) expect(tableProblems(table), file).toEqual([]);
  });

  it("keeps a designer's values to roles the table has", () => {
    const table = good();
    table.designer = { who: "A designer", what: "A printed palette", values: [{ value: "#575d74", nearest: ["--gone"] }] };
    expect(tableProblems(table)).toEqual(["designer #575d74: --gone is not in the table"]);
    expect(apart(parseHex("#575d74"), GREY)).toBe(1);
  });
});

describe("opening a frame", () => {
  const dir = mkdtempSync(join(tmpdir(), "frames-"));
  const png = new PNG({ width: 40, height: 40 });
  png.data.set(picture(40, 40, [0, 0, 0], [[10, 10, 30, 30, GREY]]).data);
  const bytes = PNG.sync.write(png);
  writeFileSync(join(dir, "f.png"), bytes);
  const frame = { what: "x", file: "f.png", size: [40, 40], sha256: createHash("sha256").update(bytes).digest("hex") };

  it("reads a PNG back exactly", () => {
    const { image, problem } = openFrame(frame, dir);
    expect(problem).toBeNull();
    expect(image.lossy).toBe(false);
    expect(sample(image, 20, 20)).toEqual({ colour: GREY, spread: 0 });
  });

  it("says a frame is missing, and refuses a different file under the same name", () => {
    expect(openFrame({ ...frame, file: "gone.png" }, dir)).toMatchObject({ image: null, missing: true });
    const other = openFrame({ ...frame, sha256: "0".repeat(64) }, dir);
    expect(other).toMatchObject({ image: null, missing: false });
    expect(other.problem).toMatch(/not the file that was measured/);
  });
});

describe("citing a filmed frame", () => {
  it("accepts a series by abbreviation, episode and time", () => {
    const cite = { work: "TNG", episode: "S05E05", time: "0:21:16" };
    expect(citeProblems(cite)).toEqual([]);
    expect(citeLacks(cite)).toEqual([]);
    expect(formatCite(cite)).toBe("TNG S05E05 0:21:16");
  });

  it("accepts a film by abbreviation, release, chapter and time", () => {
    const cite = { work: "NEM", release: "2023 remaster", chapter: 19, time: "1:23:45" };
    expect(citeProblems(cite)).toEqual([]);
    expect(formatCite(cite)).toBe("NEM (2023 remaster) ch. 19 1:23:45");
  });

  it("accepts both parts of a story in two parts", () => {
    expect(citeProblems({ work: "VOY", episode: "S04E08-E09" })).toEqual([]);
    expect(citeProblems({ work: "VOY", episode: "S05E26/S06E01" })).toEqual([]);
  });

  it("refuses a title spelled out, a loose episode and a loose time", () => {
    expect(citeProblems({ work: "The Next Generation" }).join("\n")).toMatch(/A title is not spelled out/);
    expect(citeProblems({ work: "TNG", episode: "5x05" }).join("\n")).toMatch(/SxxEyy/);
    expect(citeProblems({ work: "TNG", episode: "S05E05", time: "21:16" }).join("\n")).toMatch(/h:mm:ss/);
    expect(citeProblems({ work: "NEM", episode: "S01E01" }).join("\n")).toMatch(/only a series has an episode/);
  });

  it("says what a citation still lacks", () => {
    expect(citeLacks({ work: "TNG" })).toEqual(["episode", "time"]);
    expect(citeLacks({ work: "NEM", chapter: 3 })).toEqual(["release", "time"]);
  });

  it("refuses a table whose frame is cited wrongly", () => {
    const table = {
      theme: "demo",
      frames: { f: { what: "A frame built for this test", cite: { work: "Some Film" }, file: "f.png", size: [40, 40], sha256: "0".repeat(64) } },
      colours: [],
    };
    expect(tableProblems(table).join("\n")).toMatch(/frame f: .*not a work this table knows/);
  });
});

describe("citing a designer's published piece", () => {
  it("accepts initials, a page, and an image address or its place on the page", () => {
    expect(publishedProblems({ by: "ST", page: "https://example.com/artwork/abc", which: "image 1 of 3" })).toEqual([]);
    expect(publishedProblems({ by: "AJ", page: "https://example.com/page", image: "https://example.com/a.png" })).toEqual([]);
  });

  it("refuses a full name, a page that is not an address, and a piece that says no image", () => {
    expect(publishedProblems({ by: "A Designer", page: "https://example.com/p", which: "image 1" }).join("\n")).toMatch(/initials/);
    expect(publishedProblems({ by: "ST", page: "example.com/p", which: "image 1" }).join("\n")).toMatch(/public page/);
    expect(publishedProblems({ by: "ST", page: "https://example.com/p" }).join("\n")).toMatch(/which image/);
  });

  it("lets a table's frame hold a link there and nowhere else", () => {
    const frame = { what: "A frame built for this test", file: "f.png", size: [40, 40], sha256: "0".repeat(64) };
    const table = { theme: "demo", frames: { f: { ...frame, published: { by: "ST", page: "https://example.com/p", which: "image 1" } } }, colours: [] };
    expect(tableProblems(table)).toEqual([]);
    table.frames.f.from = "https://example.com/elsewhere";
    expect(tableProblems(table).join("\n")).toMatch(/no links outside "published"/);
  });
});
