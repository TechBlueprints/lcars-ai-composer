/**
 * What a drawn cell was given to say: its widget's data, kept on the cell's
 * element for the check (check.ts). A text from the data that the screen
 * begins and does not finish is a cut, whoever cut it: a stylesheet's box
 * hides letters the check can measure, but a widget that keeps the first
 * two lines of a name and drops the third leaves nothing on the page to
 * measure. Only the data says there was more.
 */

const DATA = "__lcarsSaid";

/** A ref for a cell's element that keeps its widget's data on it. */
export const says = (data: unknown) => (el: HTMLElement | null) => {
  if (el) (el as unknown as Record<string, unknown>)[DATA] = data;
};

/** What names another part of the data, or is no words to draw. */
const NOT_WORDS = /^(id|src|alt|from|to|chosen|here|level|of|ref|key)$/;

/** The texts in a cell's data that are long enough to be cut: a few words. */
export function saidBy(cell: Element): string[] {
  const out = new Set<string>();
  const walk = (v: unknown, key: string) => {
    if (typeof v === "string") {
      const t = v.replace(/\s+/g, " ").trim().toLowerCase();
      if (!NOT_WORDS.test(key) && t.length >= 12 && t.includes(" ") && /\p{L}/u.test(t) && !/^(data:|https?:)/.test(t)) out.add(t);
    } else if (Array.isArray(v)) v.forEach((x) => walk(x, key));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk((cell as unknown as Record<string, unknown>)[DATA], "");
  return [...out];
}

/** Every text in a cell's data, long or short, as the check compares them. */
export function allSaidBy(cell: Element): Set<string> {
  const out = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string") out.add(v.replace(/\s+/g, " ").trim().toLowerCase());
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk((cell as unknown as Record<string, unknown>)[DATA]);
  return out;
}
