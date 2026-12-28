import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  ArmBlock,
  BarGauge,
  Frame,
  GaugeBand,
  KeyBlock,
  KeySeg,
  Lamp,
  LcarsScreen,
  LcarsStack,
  Notes,
  RailClock,
  RailTitle,
  Readout,
  Row,
  Seg,
  StripLabel,
  StripName,
  StripNumber,
  frameRows,
} from "../src";

const rows = frameRows([3, 2]);
const draw = (node: ReactNode) => renderToStaticMarkup(node);
const inFrame = (node: ReactNode) =>
  draw(
    <Frame arm="left" about="mission" rows={rows} armWidth="12vh" top={<Seg grow />} bottom={<Seg grow />}>
      {node}
    </Frame>,
  );
const classesOf = (html: string, word: string) =>
  [...html.matchAll(/class="([^"]*)"/g)].map((match) => match[1].split(" ")).find((classes) => classes.includes(word));

describe("a frame", () => {
  it("has its rows between its corners, in clusters", () => {
    expect(rows.template).toBe("var(--bar) var(--lead) repeat(3, var(--m)) var(--brk) repeat(2, var(--m)) var(--tail) var(--foot)");
    expect([0, 1, 2, 3, 4].map(rows.at)).toEqual([3, 4, 5, 7, 8]);
    expect(rows.span(1, 3)).toBe("4 / 8");
    expect(rows.tail).toBe(9);
  });

  it("leaves out a cluster with no rows", () => {
    expect(frameRows([3, 0, 2])).toMatchObject({ n: 5, k: 1 });
  });

  it("says its side, its shade and what it is about", () => {
    expect(classesOf(inFrame(null), "lc-frame")).toEqual(["lc-frame", "arm-left", "frame-a", "s-mission"]);
  });
});

describe("what a piece says of itself", () => {
  it("is about what its frame is about, unless it says otherwise", () => {
    const block = (about?: "load") => classesOf(inFrame(<ArmBlock row={3} kind="label" about={about}>Bank</ArmBlock>), "label");
    expect(block()).toContain("s-mission");
    expect(block("load")).toContain("s-load");
    expect(block("load")).not.toContain("s-mission");
  });

  it("is a state's own name, whatever word it was given", () => {
    const state = (word: string) => classesOf(draw(<ArmBlock row={3} kind="value" state={word as "normal"} />), "value")!.find((name) => name.startsWith("t-"));
    expect(["fine", "caution", "attention", "alert", "crisis", "off"].map(state)).toEqual([
      "t-normal", "t-warning", "t-concern", "t-crisis", "t-crisis", "t-idle",
    ]);
    expect(() => state("sparkling")).toThrow(/not a state/);
  });

  it("is a shade that goes round", () => {
    const shade = (n: number) => classesOf(draw(<ArmBlock row={3} kind="value" shade={n} />), "value")!.find((name) => name.startsWith("shade-"));
    expect([0, 5, 12, 25, -1].map(shade)).toEqual(["shade-0", "shade-5", "shade-0", "shade-1", "shade-11"]);
  });

  it("is lit only when something is happening, and by how much", () => {
    const lit = (how?: boolean | number) => draw(<ArmBlock row={3} kind="label" lit={how} />);
    expect(lit()).not.toMatch(/\blit\b/);
    expect(lit(0)).not.toMatch(/ lit"/);
    expect(lit(true)).toMatch(/ lit"/);
    expect(lit(0.4)).toMatch(/--lit:0\.40/);
    expect(lit(3)).toMatch(/--lit:1\.00/);
  });

  it("is never a colour", () => {
    const html = draw(
      <LcarsScreen theme="slate" columns={[3, "20vh"]} clock={() => new Date(2030, 0, 2, 9, 5)}>
        <Frame arm="left" about="load" rows={rows} armWidth="12vh" top={<RailTitle>Tide mill</RailTitle>} bottom={<RailClock />}>
          <GaugeBand row={rows.span(0, 2)} clusters={[{ name: "Water", gauges: [{ name: "Low", pct: 12, value: "12%", state: "serious", foot: "3 h", range: { from: 0, to: 10 } }] }]} />
          <BarGauge row={rows.at(3)} pct={140} mark={80} />
          <Row row={rows.at(4)}>
            <Notes parts={["One", "", "Two"]} />
            <Readout state="await">Needs a key</Readout>
          </Row>
        </Frame>
      </LcarsScreen>,
    );
    expect(html).not.toMatch(/#[0-9a-f]{3,6}\b|rgb|colou?r/i);
    expect(html).toContain('data-lcars-theme="slate"');
    expect(html).toContain("grid-template-columns:minmax(0, 3fr) 20vh");
    expect(html).toContain("Tide mill");
    // A level stays on its scale, and a note that is empty is not there
    expect(html).toContain("width:100%");
    expect(html.match(/<span class="lc-notes">(.*?)<\/span><\/span>/)![1]).toBe("<span>One</span><span>Two");
    // What a mark says when nobody says: a warning on a bar, a crisis on a scale
    expect([...html.matchAll(/lc-mark (t-\w+)/g)].map((match) => match[1]).sort()).toEqual(["t-crisis", "t-warning"]);
  });
});

describe("a lamp", () => {
  const lamp = (delivered?: Date | number | null) => classesOf(draw(<Lamp about="link" delivered={delivered} />), "lamp")!.find((name) => name.startsWith("t-"));

  it("is lit for a while after its source delivers", () => {
    expect(lamp(Date.now() - 5_000)).toBe("t-active");
    expect(lamp(new Date(Date.now() - 80_000))).toBe("t-active");
    expect(lamp(Date.now() - 100_000)).toBe("t-normal");
  });

  it("tells a source that has nothing from one nobody can date", () => {
    expect(lamp(null)).toBe("t-idle");
    expect(lamp()).toBe("t-normal");
  });
});

describe("a control", () => {
  it("is about a touch, whatever its frame is about", () => {
    const key = classesOf(inFrame(<KeyBlock row={3} onPress={() => {}}>Next</KeyBlock>), "lc-key")!;
    expect(key).toContain("s-talk");
    expect(key).toContain("t-normal");
    expect(key).not.toContain("label");
  });
});

describe("a column of frames", () => {
  it("gives each frame its height", () => {
    const html = draw(
      <LcarsStack heights={[40, 55.4]}>
        <p>One</p>
        <p>Two</p>
      </LcarsStack>,
    );
    expect(html).toContain("grid-template-rows:40vh 55.4vh");
    expect([...html.matchAll(/--frame-h:([\d.]+)vh/g)].map((match) => match[1])).toEqual(["40", "55.4"]);
  });
});

describe("a name on a strip", () => {
  it("is a header, about what its frame is about", () => {
    expect(classesOf(inFrame(<StripName key="x">Harbour</StripName>), "head")).toEqual(["lc-blk", "head", "grow", "s-mission"]);
  });
  it("that can light is a plate, lit while its thing is happening", () => {
    const name = (lit: boolean) => classesOf(inFrame(<StripName key="x" lit={lit}>Harbour</StripName>), "plate");
    expect(name(false)).toEqual(["lc-blk", "plate", "grow", "shade-0", "t-normal", "s-mission"]);
    expect(name(true)).toEqual(["lc-blk", "plate", "grow", "shade-0", "t-normal", "lit", "s-mission"]);
  });
  it("has its number in a plate before it", () => {
    expect(classesOf(inFrame(<StripNumber lit>4</StripNumber>), "num")).toEqual(["lc-blk", "plate", "num", "shade-0", "t-normal", "lit", "s-mission"]);
  });
});

describe("a key in a bar", () => {
  it("is about a touch, and in use while what it opens is open", () => {
    const key = (on: boolean) => classesOf(inFrame(<KeySeg on={on} onPress={() => {}}>View</KeySeg>), "lc-key");
    expect(key(false)).toEqual(["lc-seg", "lc-key", "s-talk", "t-normal"]);
    expect(key(true)).toEqual(["lc-seg", "lc-key", "s-talk", "t-active"]);
  });
});

describe("a header over its body", () => {
  const half = (open: "top" | "foot") =>
    draw(
      <Frame arm="left" about="mission" rows={rows} open={open} top={<Seg grow />} bottom={<Seg grow />}>
        {null}
      </Frame>,
    );
  it("has words where its open end's bar would be, and a bar at the other", () => {
    expect(half("top")).toMatch(/class="lc-ends top"/);
    expect(half("top")).toMatch(/class="lc-bar bottom"/);
    expect(half("foot")).toMatch(/class="lc-bar top"/);
    expect(half("foot")).toMatch(/class="lc-ends bottom"/);
  });
  it("is a frame closed at both ends when it says nothing", () => {
    const html = inFrame(null);
    expect(html).not.toMatch(/lc-ends|open-/);
  });
});

describe("the arm, named", () => {
  it("is a slab where a block names a whole part of the frame", () => {
    const html = inFrame(
      <ArmBlock row={rows.span(0, 2)} kind="label" slab>
        Part
      </ArmBlock>,
    );
    expect(classesOf(html, "label")).toContain("slab");
    expect(classesOf(inFrame(<ArmBlock row={rows.at(0)} kind="label">Row</ArmBlock>), "label")).not.toContain("slab");
  });
});

describe("a key that is the chosen one", () => {
  it("stays lit, pressed or not", () => {
    const key = (on: boolean) => classesOf(inFrame(<KeyBlock row={rows.at(0)} on={on} onPress={() => {}}>Key</KeyBlock>), "lc-key") ?? [];
    expect(key(true)).toContain("lit");
    expect(key(false)).not.toContain("lit");
  });
});

describe("a label on a strip", () => {
  it("is a label at rest, about what its frame is about", () => {
    const classes = classesOf(inFrame(<StripLabel>Kind</StripLabel>), "label") ?? [];
    expect(classes).toEqual(expect.arrayContaining(["lc-blk", "label", "t-normal", "s-mission"]));
    expect(classes).not.toContain("lit");
  });
});
