import { describe, expect, it } from "vitest";
import { isTypeface, judgeFile, judgeLicence, judgeStylesheet, satisfies } from "../tools/lib/rules.mjs";

describe("files the repository may hold", () => {
  it("takes source, styles and documents", () => {
    for (const path of ["src/index.ts", "themes/slate.css", "guide/00-role.md", "LICENSE"]) {
      expect(judgeFile(path)).toBeNull();
    }
  });

  it("refuses a font wherever it is", () => {
    expect(judgeFile("themes/fonts/Condensed.woff2")).toMatch(/font/);
    expect(judgeFile("docs/screens/face.TTF")).toMatch(/font/);
  });

  it("refuses sound and video", () => {
    expect(judgeFile("demo/beep.mp3")).toMatch(/sound or video/);
    expect(judgeFile("docs/screens/tour.mp4")).toMatch(/sound or video/);
  });

  it("takes an image only among the kit's own screens", () => {
    expect(judgeFile("docs/screens/demo-slate.png")).toBeNull();
    expect(judgeFile("docs/reference.png")).toMatch(/image outside/);
    expect(judgeFile("src/emblem.svg")).toMatch(/image outside/);
  });

  it("does not read a dotfile's name as an extension", () => {
    expect(judgeFile(".gitignore")).toBeNull();
  });
});

describe("stylesheets the kit ships", () => {
  it("may name a typeface and hold none", () => {
    expect(judgeStylesheet('.a { font-family: "Antonio", sans-serif; }')).toBeNull();
    expect(judgeStylesheet('@font-face { font-family: "Antonio"; }')).toMatch(/typeface/);
  });

  it("fetch nothing", () => {
    expect(judgeStylesheet('@import "other.css";')).toMatch(/another stylesheet/);
    expect(judgeStylesheet(".a { background: url(data:image/png;base64,AAAA); }")).toMatch(/a file/);
  });

  it("may speak of either in a comment", () => {
    expect(judgeStylesheet("/* no @font-face, no url() here */ .a { color: inherit; }")).toBeNull();
  });
});

describe("licence expressions", () => {
  const permissive = (id) => id === "MIT" || id === "Apache-2.0";

  it("needs one side of OR and both sides of AND", () => {
    expect(satisfies("(MIT OR GPL-3.0-only)", permissive)).toBe(true);
    expect(satisfies("MIT AND GPL-3.0-only", permissive)).toBe(false);
    expect(satisfies("MIT AND Apache-2.0", permissive)).toBe(true);
  });

  it("follows brackets", () => {
    expect(satisfies("(MIT OR GPL-2.0) AND (Apache-2.0 OR LGPL-3.0)", permissive)).toBe(true);
    expect(satisfies("(MIT OR GPL-2.0) AND LGPL-3.0", permissive)).toBe(false);
  });

  it("reads a licence with an exception as that licence", () => {
    expect(satisfies("Apache-2.0 WITH LLVM-exception", permissive)).toBe(true);
    expect(satisfies("GPL-2.0 WITH Classpath-exception-2.0", permissive)).toBe(false);
  });

  it("refuses what it cannot read", () => {
    expect(satisfies("SEE LICENSE IN LICENSE.txt", permissive)).toBe(false);
    expect(satisfies("", permissive)).toBe(false);
  });
});

describe("licences of packages", () => {
  it("lets the kit run on permissive licences only", () => {
    expect(judgeLicence("MIT", { dev: false }).ok).toBe(true);
    expect(judgeLicence("BSD-3-Clause", { dev: false }).ok).toBe(true);
    expect(judgeLicence("MPL-2.0", { dev: false }).ok).toBe(false);
    expect(judgeLicence("OFL-1.1", { dev: false }).ok).toBe(false);
    expect(judgeLicence(undefined, { dev: false }).ok).toBe(false);
  });

  it("lets a typeface a user installs be under the Open Font License, and nothing else be", () => {
    expect(isTypeface("@fontsource-variable/antonio")).toBe(true);
    expect(isTypeface("antonio-tools")).toBe(false);
    expect(judgeLicence("OFL-1.1", { dev: false, typeface: true }).ok).toBe(true);
    expect(judgeLicence("GPL-3.0-with-font-exception", { dev: false, typeface: true }).ok).toBe(false);
  });

  it("lists a development tool under another licence without refusing it", () => {
    const judged = judgeLicence("CC-BY-4.0", { dev: true });
    expect(judged.ok).toBe(true);
    expect(judged.note).toMatch(/CC-BY-4.0/);
  });

  it("refuses a GNU licence even in a development tool", () => {
    for (const id of ["GPL-3.0-or-later", "LGPL-3.0-or-later", "AGPL-3.0-only", "GPL-2.0"]) {
      expect(judgeLicence(id, { dev: true }).ok).toBe(false);
    }
  });

  it("takes a dual licence by its permissive side", () => {
    expect(judgeLicence("(MIT OR GPL-3.0-or-later)", { dev: false })).toEqual({ ok: true, note: null });
  });
});
