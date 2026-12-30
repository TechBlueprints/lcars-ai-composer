import { readFileSync, readdirSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as kit from "../src";
import { WidgetsScreen } from "../demo/WidgetsScreen";
import { WIDGETS } from "../demo/widgets/all";
import { STATES } from "../src";
import { LEVELS, pageName, readFraming, readWidgets, renderIndex, renderInference, renderSchemas } from "../tools/widgets.mjs";

// ---- As much of JSON Schema as the widgets' schemas use ----

interface Schema {
  $ref?: string;
  type?: string | string[];
  enum?: unknown[];
  const?: unknown;
  properties?: Record<string, Schema>;
  additionalProperties?: boolean | Schema;
  items?: Schema;
  prefixItems?: Schema[];
  required?: string[];
  allOf?: Schema[];
  anyOf?: Schema[];
  pattern?: string;
  [limit: string]: unknown;
}

/** What is wrong with a value, by a schema. */
function faults(root: Schema, schema: Schema, value: unknown, at = "data"): string[] {
  if (schema.$ref) {
    const target = schema.$ref.replace(/^#\//, "").split("/").reduce<unknown>((from, key) => (from as Record<string, unknown>)[key], root);
    return faults(root, target as Schema, value, at);
  }
  const type = Array.isArray(value) ? "array" : value === null ? "null" : Number.isInteger(value) ? "integer" : typeof value;
  const types = [schema.type ?? []].flat();
  if (types.length > 0 && !types.includes(type) && !(type === "integer" && types.includes("number"))) return [`${at} is ${type}, not ${types.join(" or ")}`];
  const out: string[] = [];
  const limit = (size: number, least: string, most: string) => {
    if (size < ((schema[least] as number | undefined) ?? -Infinity)) out.push(`${at}: ${size} is under ${least} ${schema[least]}`);
    if (size > ((schema[most] as number | undefined) ?? Infinity)) out.push(`${at}: ${size} is over ${most} ${schema[most]}`);
  };
  if (schema.enum && !schema.enum.includes(value)) out.push(`${at}: ${JSON.stringify(value)} is not one of ${schema.enum.join(", ")}`);
  if (schema.const !== undefined && schema.const !== value) out.push(`${at} is not ${schema.const}`);
  if (typeof value === "string") {
    limit([...value].length, "minLength", "maxLength");
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) out.push(`${at} does not match ${schema.pattern}`);
  }
  if (typeof value === "number") limit(value, "minimum", "maximum");
  if (Array.isArray(value)) {
    limit(value.length, "minItems", "maxItems");
    value.forEach((item, i) => {
      const one = schema.prefixItems?.[i] ?? schema.items;
      if (one) out.push(...faults(root, one, item, `${at}[${i}]`));
    });
  } else if (type === "object") {
    const own = value as Record<string, unknown>;
    for (const key of schema.required ?? []) if (own[key] === undefined) out.push(`${at} has no "${key}"`);
    for (const [key, item] of Object.entries(own)) {
      if (item === undefined) continue;
      const one = schema.properties?.[key] ?? (typeof schema.additionalProperties === "object" ? schema.additionalProperties : undefined);
      if (one) out.push(...faults(root, one, item, `${at}.${key}`));
      else if (schema.additionalProperties === false) out.push(`${at}: "${key}" is not in the schema`);
    }
  }
  for (const one of schema.allOf ?? []) out.push(...faults(root, one, value, at));
  if (schema.anyOf && !schema.anyOf.some((one) => faults(root, one, value, at).length === 0)) out.push(`${at} fits none of its forms`);
  return out;
}

const pages = readWidgets();

/** Every list of states a schema gives, wherever it is in it. */
function stateLists(schema: unknown): string[][] {
  if (typeof schema !== "object" || schema === null) return [];
  const one = (schema as Schema).enum;
  const own = one?.includes("idle") && one.includes("normal") ? [one as string[]] : [];
  return [...own, ...Object.values(schema).flatMap(stateLists)];
}

describe("the widgets", () => {
  it("each have a part, a stylesheet of its own, demos, a page and a schema, and no page is left over", () => {
    const files = readdirSync("src/widgets");
    for (const { widget, demos } of WIDGETS) {
      // The part is named as its file is, or for several of them at once (BracketTraces)
      expect(Object.keys(kit).filter((name) => name === widget || name === `${widget}s`), widget).toHaveLength(1);
      expect(files).toContain(`${widget}.tsx`);
      // The two-band frame is the kit's own frame, drawn by the kit's own rules
      if (widget !== "BandFrame") expect(files).toContain(`${widget}.css`);
      expect(demos.length).toBeGreaterThan(0);
    }
    expect(pages.map((page) => page.name)).toEqual(WIDGETS.map(({ widget }) => pageName(widget)).sort());
  });

  it("are listed as their pages have them", () => {
    expect(readFileSync("guide/widgets/README.md", "utf8")).toBe(renderIndex(pages));
    expect(readFileSync("guide/widgets/schemas.json", "utf8")).toBe(renderSchemas(pages));
    for (const page of pages) expect(page.use, page.name).not.toBe("");
  });

  it("each say whether they need a model, at one of the three levels, in the first part of their page", () => {
    for (const page of pages) {
      expect(Object.keys(LEVELS), `${page.name}: its level`).toContain(page.level);
      expect(page.why, `${page.name}: why`).toMatch(/^[A-Z].{30,}\.$/);
      const parts = readFileSync(`guide/widgets/${page.name}.md`, "utf8").match(/^## .*$/gm)!;
      expect(parts.filter((part) => part === "## Does it need a model?"), page.name).toHaveLength(1);
      expect(parts[0], page.name).toBe("## Does it need a model?");
    }
  });

  it("stand in a framing that says the same of itself", () => {
    const framing = readFraming();
    expect(framing.map((piece) => piece.name)).toEqual(["frame", "facing-and-closing", "bottom-bar", "fixed-layout", "reactive-layout", "dynamic-layout", "brief-from-a-sentence", "live-values"]);
    for (const piece of framing) {
      expect(Object.keys(LEVELS), `${piece.name}: its level`).toContain(piece.level);
      expect(piece.why, `${piece.name}: why`).toMatch(/^[A-Z].{30,}\.$/);
    }
    expect(readFileSync("guide/inference.json", "utf8")).toBe(renderInference(pages, framing));
  });

  it("speak of states in the kit's own words", () => {
    for (const page of pages) for (const list of stateLists(page.schema)) expect(list.filter((state) => !(STATES as readonly string[]).includes(state)), page.name).toEqual([]);
  });

  for (const { widget, demos } of WIDGETS) {
    it(`${widget}: its demos keep to its schema, and are drawn`, () => {
      const schema = pages.find((page) => page.name === pageName(widget))!.schema as Schema;
      expect(demos.some((demo) => demo.data !== undefined)).toBe(true);
      for (const demo of demos) if (demo.data !== undefined) expect(faults(schema, schema, demo.data), demo.name).toEqual([]);
      for (const theme of readdirSync("themes").filter((file) => file.endsWith(".rules.json")).map((file) => file.replace(".rules.json", ""))) {
        const html = renderToStaticMarkup(<WidgetsScreen theme={theme} widget={widget} />);
        expect(html.match(/class="demo-stage"/g)).toHaveLength(demos.length);
        expect(html).not.toMatch(/undefined|NaN|\[object/);
      }
    });
  }
});

describe("a flow diagram fed more than a code", () => {
  it("draws a node's name and a tap's code whole, each in a longer box", () => {
    const html = renderToStaticMarkup(
      <kit.FlowDiagram
        data={{
          stages: [{ parts: [{ id: "a", kind: "node", name: "Shutoff valve" }, { id: "b", kind: "node", name: "V2" }] }, { parts: [{ id: "c", kind: "block", name: "Taps" }] }],
          taps: [{ code: "F1" }, { code: "Drain" }, { code: "Low point drain" }, { code: "F4" }],
        }}
      />,
    );
    // The long name stands whole in a block; the code keeps its six-sided shape
    expect(html).toMatch(/lw-flow-shape block[^>]*>(<[^>]+>)*Shutoff valve/);
    expect(html).toMatch(/lw-flow-shape node[^>]*>(<[^>]+>)*V2/);
    expect(html).not.toMatch(/>Shut<|>Low <|>Drai</);
    // Two stages hold five places, one of them for the count: F1 takes one, Drain two, and the count says the two that are left
    expect(html).toContain("--places:2");
    expect(html).toContain("Drain");
    expect(html).not.toContain("Low point drain");
    expect(html).toContain("+2");
  });
});
