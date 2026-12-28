/**
 * What a drawn screen says, in words: read from the page as laid out
 * (check.ts gives every run of words and the cell it is in) and from the
 * screen as arranged, and from nothing else. A model that is shown this
 * sees its screen as a person in front of it would (prompt.ts, lookQuestion).
 */

import type { CheckResult } from "./check";
import type { BriefFrame, Screen, WidgetUse } from "./spec";

type Loose = Record<string, any>;

const QUIET = new Set(["normal", "active", "idle"]);
/** A zone scale takes its state from the zone its reading lies in; one past
 *  an end of the scale is in the end's zone. */
function scaleStates(uses: Loose[]): { state: string; text: string }[] {
  const out = [];
  for (const u of uses)
    for (const g of (u.data?.scales ?? []) as Loose[]) {
      const v = Math.min(g.max ?? 100, Math.max(g.min ?? 0, g.value));
      const by = typeof g.value === "number" ? ((g.zones ?? []) as Loose[]).filter((z) => v >= Math.min(z.from, z.to) && v <= Math.max(z.from, z.to)) : [];
      if (by.length && by.every((z) => z.state && !QUIET.has(z.state))) out.push({ state: by[0].state as string, text: `${g.name} ${g.value} ${g.unit ?? ""}`.trim() });
    }
  return out;
}

/** Every entry that was given a state, and the words it holds. */
export function statesOf(uses: Pick<WidgetUse, "data">[]): { state: string; text: string }[] {
  const out: { state: string; text: string }[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      const it = v as Loose;
      if (typeof it.state === "string")
        out.push({
          state: it.state,
          text: JSON.stringify(v, (k, x) => (k === "id" || k === "state" ? undefined : typeof x === "number" ? String(x) : x))
            .replace(/[{}[\]":,]+/g, " ")
            .trim(),
        });
      Object.values(it).forEach(walk);
    }
  };
  uses.forEach((u) => walk(u.data));
  return [...out, ...scaleStates(uses)];
}

const flat = (s: unknown) => String(s).toLowerCase().replace(/\s+/g, " ").trim();
/** Fields that say how a part is drawn, and hold nothing to read. */
const DRAWING = new Set(["id", "state", "about", "kind", "columns", "zones", "limits", "steps", "values", "scale", "grid"]);
/** The entries of a widget's lists, each with its state or none: of an
 *  entry's words, those that can be read in its cell. */
function entries(data: unknown, read: string) {
  const out: { state: string; text: string }[] = [];
  const leaves = (v: unknown): string[] => (v && typeof v === "object" ? Object.entries(v).flatMap(([k, x]) => (DRAWING.has(k) ? [] : leaves(x))) : typeof v === "string" || typeof v === "number" ? [String(v)] : []);
  const words = (v: unknown) =>
    leaves(v)
      .filter((x) => flat(x) && read.includes(flat(x)))
      .join(" ");
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") {
      const it = v as Loose;
      const lists = Object.entries(it).filter(([k, x]) => !DRAWING.has(k) && Array.isArray(x) && x.some((y) => y && typeof y === "object"));
      if (!lists.length || typeof it.state === "string") out.push({ state: typeof it.state === "string" ? it.state : "normal", text: words(v) });
      lists.forEach(([, x]) => walk(x));
    }
  };
  walk(data);
  return out.filter((e) => /[a-z]{2}/i.test(e.text));
}

/** The screen frame by frame: each part's words as they stand on it, and
 *  which of its entries are drawn as in trouble. `seen`: the words of the
 *  drawing (checkDrawn(...).words). `asked`: the frames that were asked
 *  for, of which some may not have fitted. */
export function drawnInWords(screen: Screen, seen: CheckResult["words"], asked: Pick<BriefFrame, "id" | "title" | "matters">[] = []): string {
  const out: string[] = [];
  let cell = 0;
  for (const f of screen.columns.flatMap((c) => c.frames)) {
    out.push(`Frame "${f.title}"${asked.find((a) => a.id === f.id)?.matters === 1 ? " (the main one)" : ""}:`);
    for (const w of f.bands.flatMap((b) => b.widgets)) {
      const n = cell++;
      const here = seen.filter((x) => x.cell === n).map((x) => x.text);
      out.push(`- ${w.widget}${w.label ? ` "${w.label}"` : ""}: ${here.join(" | ") || "no words"}`);
      const zones = scaleStates([w]);
      const all = entries(w.data, flat(here.join(" | ")));
      const loud = new Map([...all.filter((s) => !QUIET.has(s.state)), ...zones].map((s) => [s.text, s.state]));
      for (const [text, state] of loud) out.push(`  drawn as ${state}: ${text.slice(0, 110)}`);
      const plain = [...new Set(all.filter((s) => QUIET.has(s.state) && !zones.some((z) => z.text.startsWith(s.text.split(" ")[0]))).map((s) => s.text.slice(0, 60)))];
      if (plain.length) out.push(`  drawn as plain: ${plain.slice(0, 14).join("; ")}`);
    }
  }
  const there = new Set(screen.columns.flatMap((c) => c.frames.map((f) => f.id)));
  for (const a of asked) if (!there.has(a.id)) out.push(`Not on it, there was no room: frame "${a.title}".`);
  return out.join("\n");
}
