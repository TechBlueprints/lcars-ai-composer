/**
 * Holds a value to a JSON Schema: the part of the standard the widgets'
 * schemas use (guide/widgets/*.schema.json).
 */

type Schema = Record<string, any>;

/** What a frame's bottom bar says of the whole frame (spec.ts, Foot), as the
 *  widgets' data is said: with its limits. */
export const FOOT_SCHEMA: Schema = {
  type: "object",
  required: ["text"],
  additionalProperties: false,
  properties: {
    text: { type: "string", minLength: 1, maxLength: 28 },
    run: {
      type: "object",
      required: ["now", "of"],
      additionalProperties: false,
      // `of` is more than nothing: said as the least a whole can be, which
      // is the limit checkSchema() below holds a number to
      properties: { now: { type: "number", minimum: 0 }, of: { type: "number", minimum: 0.001 }, unit: { type: "string", maxLength: 5 } },
    },
  },
};

export function checkSchema(schema: Schema, value: unknown, at = "data", root: Schema = schema): string[] {
  if (schema.$ref) return checkSchema(follow(schema.$ref, root), value, at, root);
  const out: string[] = [];
  const type = Array.isArray(value) ? "array" : value === null ? "null" : Number.isInteger(value) ? "integer" : typeof value;
  const types: string[] = [].concat(schema.type ?? []);
  if (types.length && !types.includes(type) && !(type === "integer" && types.includes("number"))) return [`${at}: is ${type}, not ${types.join(" or ")}`];
  if (schema.enum && !schema.enum.includes(value)) out.push(`${at}: "${value}" is not one of ${schema.enum.join(", ")}`);
  if (schema.const !== undefined && schema.const !== value) out.push(`${at}: is not ${schema.const}`);
  if (typeof value === "string") {
    if (schema.maxLength != null && [...value].length > schema.maxLength) out.push(`${at}: longer than ${schema.maxLength}`);
    if (schema.minLength != null && [...value].length < schema.minLength) out.push(`${at}: shorter than ${schema.minLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) out.push(`${at}: does not match ${schema.pattern}`);
  }
  if (typeof value === "number") {
    if (schema.minimum != null && value < schema.minimum) out.push(`${at}: below ${schema.minimum}`);
    if (schema.maximum != null && value > schema.maximum) out.push(`${at}: above ${schema.maximum}`);
  }
  if (Array.isArray(value)) {
    if (schema.maxItems != null && value.length > schema.maxItems) out.push(`${at}: more than ${schema.maxItems} items`);
    if (schema.minItems != null && value.length < schema.minItems) out.push(`${at}: fewer than ${schema.minItems} items`);
    if (Array.isArray(schema.prefixItems)) schema.prefixItems.forEach((s: Schema, i: number) => i < value.length && out.push(...checkSchema(s, value[i], `${at}[${i}]`, root)));
    else if (schema.items) value.forEach((v, i) => out.push(...checkSchema(schema.items, v, `${at}[${i}]`, root)));
  } else if (type === "object") {
    for (const key of schema.required ?? []) if (!(key in (value as object))) out.push(`${at}: must have "${key}" and has none`);
    for (const [key, v] of Object.entries(value as object)) {
      // An id the program gave an entry it made from a list (bind.ts)
      if (v === undefined || (key === "id" && String(v).startsWith("each-") && !schema.properties?.id)) continue;
      // A text that may be left out and is written empty is left out: the
      // widgets draw nothing for it, and a model writes "" for "no unit"
      if (v === "" && !(schema.required ?? []).includes(key)) continue;
      const sub = schema.properties?.[key];
      if (sub) out.push(...checkSchema(sub, v, `${at}.${key}`, root));
      else if (schema.additionalProperties === false) out.push(`${at}: "${key}" is not in the schema`);
      else if (typeof schema.additionalProperties === "object") out.push(...checkSchema(schema.additionalProperties, v, `${at}.${key}`, root));
    }
  }
  for (const s of schema.allOf ?? []) out.push(...checkSchema(s, value, at, root));
  const forms = schema.anyOf ?? schema.oneOf;
  if (forms && !forms.some((s: Schema) => !checkSchema(s, value, at, root).length)) out.push(`${at}: fits none of its forms`);
  return out;
}

/** The most letters a text may have here, where the schema says. */
function most(schema: Schema | undefined, root: Schema): number | null {
  if (!schema) return null;
  if (schema.$ref) return most(follow(schema.$ref, root), root);
  if (schema.maxLength != null) return schema.maxLength;
  const forms: Schema[] = schema.anyOf ?? schema.oneOf ?? [];
  const found = forms.map((f) => most(f, root)).filter((n): n is number => n !== null);
  return found.length ? Math.max(...found) : null;
}
/** The form of several that a value of this kind is held to. */
function formFor(schema: Schema | undefined, value: unknown, root: Schema): Schema | undefined {
  if (!schema) return undefined;
  if (schema.$ref) return formFor(follow(schema.$ref, root), value, root);
  const forms: Schema[] | undefined = schema.anyOf ?? schema.oneOf;
  if (!forms) return schema;
  const kind = Array.isArray(value) ? "array" : typeof value;
  const fits = (f: Schema) => { const g = f.$ref ? follow(f.$ref, root) : f; return [].concat(g.type ?? []).includes(kind as never) || (kind === "object" && !!g.properties) || (kind === "array" && !!(g.items ?? g.prefixItems)); };
  const form = forms.find(fits);
  return form ? formFor(form, value, root) : undefined;
}

/**
 * A copy of a widget's data as a model wrote it, in which a text that points
 * at the data is told how many letters its place has: "{.name}" in a cell of
 * 24 becomes "{.name|24}". A longer name is then not held against the
 * answer (bind.ts, resolve with `form`), and it is drawn whole: its widget
 * draws it smaller or on more lines, and the drawn screen is checked.
 * The model cannot shorten what it only points at, so sending such an answer
 * back made it write the name out by hand or take another widget. Its own
 * words are left as they are: too many of those still go back. So does a
 * text put together from several pointers ("{.due} · {.signs}"): the model
 * can leave a part out.
 * A pointer that says its decimals is a figure and is left alone.
 */
export function capTo(schema: Schema | undefined, data: unknown, pointer: () => RegExp, root: Schema | undefined = schema): unknown {
  if (!schema || !root) return data;
  if (typeof data === "string") {
    const limit = most(schema, root);
    if (limit === null || !data.includes("{")) return data;
    const found = [...data.matchAll(pointer())];
    if (found.length !== 1 || found[0][2] !== undefined || found[0][3] !== undefined) return data;
    const room = limit - [...data.replace(pointer(), "")].length;
    // A place of a few letters is no place for a long name: that still goes back
    if (room < 12) return data;
    return data.replace(pointer(), (all: string, path: string, places?: string, cap?: string) => (places === undefined && cap === undefined ? `{${path}|${room}}` : all));
  }
  if (Array.isArray(data)) {
    const at = formFor(schema, data, root);
    return data.map((v, i) => {
      const item = at && Array.isArray(at.prefixItems) && i < at.prefixItems.length ? at.prefixItems[i] : at?.items;
      // One entry for every entry of a list: what it shows is held to the items' schema
      if (v && typeof v === "object" && !Array.isArray(v) && typeof (v as { each?: unknown }).each === "string" && "show" in v) return { ...v, show: capTo(item, (v as { show: unknown }).show, pointer, root) };
      return capTo(item, v, pointer, root);
    });
  }
  if (data && typeof data === "object") {
    // A rule that gives a state or a figure, not a text
    if (typeof (data as { feed?: unknown }).feed === "string") return data;
    const at = formFor(schema, data, root);
    return Object.fromEntries(Object.entries(data).map(([key, v]) => [key, capTo(at?.properties?.[key] ?? (typeof at?.additionalProperties === "object" ? at.additionalProperties : undefined), v, pointer, root)]));
  }
  return data;
}

const follow = (ref: string, root: Schema): Schema => ref.replace(/^#\//, "").split("/").reduce((at: any, key) => at?.[key], root) ?? {};
