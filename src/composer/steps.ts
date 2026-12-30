/**
 * The steps from a sentence to a screen, each a function:
 *
 *   firstAnswer   the model composes the screen; what the program cannot use
 *                 goes back to it. With `pick`, a small step before it
 *                 chooses the widgets (and, of long data, the parts), and
 *                 the model is then sent those alone. With `plan`, that step
 *                 also notes what to show, what is in trouble and what to
 *                 leave out, and the model goes by its notes.
 *   secondLook    the screen is drawn, and the model looks at it once.
 *
 * The kit reaches no model itself. `ask` is yours: it is given what to send
 * and answers with the model's words.
 *
 *   const ask: Ask = async ({ system, user, turns, schema }) => { ...call your model... return text; };
 *   const { brief, wrong } = await firstAnswer({ guide, request: { ask: "Is the pool fit to swim in?", feeds }, ask });
 */

import { byHand, capped, problemsWith, readAnswer, sendBack, type WidgetSchemas } from "./answer";
import { pin } from "./bind";
import { drawnInWords } from "./drawn";
import type { CheckResult } from "./check";
import { answerSchema, lookQuestion, lookSchema, picked, pickSchema, pickSystem, pickUser, systemPrompt, userPrompt, type Guide, type Notes, type Request } from "./prompt";
import type { Brief, Screen } from "./spec";

/** One turn of a talk with a model. */
export interface Turn {
  role: "assistant" | "user";
  content: string;
}
/** What to send a model. `kind`: which step asks. `system` goes first and is
 *  the same for every request of its kind, so a server may keep it. `user`
 *  is the data and the sentence, `turns` what was said after it. `schema`:
 *  the answer's JSON Schema, for a server that can hold a model to one. */
export interface Asked {
  kind: "pick" | "screen" | "look";
  system: string;
  user: string;
  turns: Turn[];
  schema: Record<string, unknown>;
}
/** Your way to a model: it answers with the model's words. */
export type Ask = (asked: Asked) => Promise<string>;

const schemasOf = (guide: Guide): WidgetSchemas => Object.fromEntries(guide.widgets.map((w) => [w.name, w.schema]));
const named = <T extends { frames: { id?: string }[] }>(brief: T): T => {
  brief.frames.forEach((frame, n) => (frame.id ??= `f${n}`));
  return brief;
};

export interface First {
  /** The brief to arrange and draw: each entry it means kept by what names
   *  it. Null where the model's last words held no JSON object. */
  brief: Brief | null;
  /** What the program still cannot use in it; empty when it can be drawn. */
  wrong: string[];
  /** The model's last words, and how often it was asked. */
  text: string;
  calls: number;
  /** What went back to it, if anything did. */
  sentBack: string[];
  /** What the first step chose. */
  only?: string[];
  parts?: string[];
  notes?: Notes;
}

/** A request answered. `fixes`: how often an answer the program cannot use
 *  goes back (2). `shorten`: a text from the data that is longer than its
 *  place is drawn as its first whole words that fit (bind.ts, shortened;
 *  whole for a thing in trouble), and the answer does not go back for its
 *  length (true). */
export async function firstAnswer({ guide, request, ask, pick = true, plan = false, fixes = 2, shorten = true }: { guide: Guide; request: Request; ask: Ask; pick?: boolean; plan?: boolean; fixes?: number; shorten?: boolean }): Promise<First> {
  const schemas = schemasOf(guide);
  const read = (text: string) => (shorten ? capped(readAnswer(text), schemas) : readAnswer(text));
  let calls = 0;
  let chose: ReturnType<typeof picked> | null = null;
  if (pick || plan) {
    const said = await ask({ kind: "pick", system: pickSystem(guide, request.feeds, plan), user: pickUser(request), turns: [], schema: pickSchema(guide, request.feeds, plan) });
    calls++;
    chose = picked(guide, readAnswer(said), request.feeds);
  }
  const only = chose?.only;
  const system = systemPrompt(guide, { only });
  const schema = answerSchema(guide, { only });
  const user = userPrompt(request, chose?.parts, chose?.notes);
  const turns: Turn[] = [];
  const sentBack: string[] = [];
  let text = await ask({ kind: "screen", system, user, turns, schema });
  calls++;
  for (let n = 0; n < fixes; n++) {
    const wrong = problemsWith(read(text), { schemas, feeds: request.feeds });
    if (!wrong.length) break;
    sentBack.push(...wrong);
    turns.push({ role: "assistant", content: text }, { role: "user", content: sendBack(wrong) });
    text = await ask({ kind: "screen", system, user, turns: [...turns], schema });
    calls++;
  }
  const last = read(text) as Brief | null;
  const wrong = problemsWith(last, { schemas, feeds: request.feeds });
  // An entry of a list is kept by what names it, whatever the model said to tell it from the others
  const brief = last && typeof last === "object" && Array.isArray(last.frames) ? named(pin(last, request.feeds)) : null;
  return { brief, wrong, text, calls, sentBack, ...(chose ? { only: chose.only, parts: chose.parts, notes: chose.notes } : {}) };
}

/** A brief as drawn: the screen as arranged, every run of words on it, and
 *  what is wrong with the drawing (checkDrawn's `words` and `found`). */
export interface Drawn {
  screen: Screen;
  words: CheckResult["words"];
  faults: string[];
}
export interface Looked {
  /** The brief to show: the second where the model sent one the program can
   *  use and it is drawn with no more faults than the first; else the first. */
  brief: Brief;
  took: "first" | "second";
  /** Why the first stays. */
  why: string;
  /** What the model found on its screen. */
  missing: string[];
  unmarked: string[];
  extra: string[];
  /** The screen in words, as the model was shown it. */
  shown: string;
  calls: number;
}

/** The model looks once at its screen as drawn, and may send it again.
 *  `first`: what firstAnswer gave. `draw(brief)`: yours; it arranges and
 *  draws the brief and reads the drawing. */
export async function secondLook({ guide, request, first, ask, draw, fixes = 1, shorten = true }: { guide: Guide; request: Request; first: Pick<First, "brief" | "text" | "only" | "parts" | "notes">; ask: Ask; draw: (brief: Brief) => Promise<Drawn>; fixes?: number; shorten?: boolean }): Promise<Looked> {
  const schemas = schemasOf(guide);
  const { feeds } = request;
  if (!first.brief) throw new Error("the first answer cannot be drawn");
  const fit = (x: unknown) => (shorten && x ? capped(x, schemas) : x) as Brief | null | undefined;
  const wrongWith = (a: unknown) => [...problemsWith(a, { schemas, feeds, live: false }), ...byHand(a, feeds)];
  const one = await draw(first.brief);
  const shown = drawnInWords(one.screen, one.words, first.brief.frames);
  const system = systemPrompt(guide, { only: first.only });
  const schema = lookSchema(guide, first.only);
  const user = userPrompt(request, first.parts, first.notes);
  const turns: Turn[] = [
    { role: "assistant", content: first.text },
    { role: "user", content: lookQuestion(guide, shown, request.ask) },
  ];
  const was = wrongWith(first.brief);
  let said = await ask({ kind: "look", system, user, turns: [...turns], schema });
  let calls = 1;
  const got = readAnswer(said) as { missing?: string[]; unmarked?: string[]; extra?: string[]; screen?: unknown } | null;
  let second = fit(got?.screen);
  for (let n = 0; second && n < fixes; n++) {
    const wrong = wrongWith(second);
    if (!wrong.length) break;
    turns.push({ role: "assistant", content: said }, { role: "user", content: `The program cannot use this answer:\n${wrong.slice(0, 40).map((w) => `- ${w}`).join("\n")}\n\nSend the whole object again (missing, unmarked, extra, screen) with that put right, and nothing else changed.` });
    said = await ask({ kind: "look", system, user, turns: [...turns], schema });
    calls++;
    second = fit((readAnswer(said) as { screen?: unknown } | null)?.screen) ?? second;
  }
  const lists = { missing: [...(got?.missing ?? [])], unmarked: [...(got?.unmarked ?? [])], extra: [...(got?.extra ?? [])] };
  const stays = (why: string): Looked => ({ brief: first.brief!, took: "first", why, ...lists, shown, calls });
  if (!got) return stays("no JSON");
  if (!second || !Array.isArray(second.frames)) return stays("nothing to change");
  const again = named(pin(second, feeds));
  const now = wrongWith(again);
  if (now.length && now.length >= was.length) return stays(now.slice(0, 3).join("; "));
  const two = await draw(again);
  if (two.faults.length > one.faults.length) return stays(two.faults.slice(0, 3).join("; "));
  return { brief: again, took: "second", why: "", ...lists, shown, calls };
}
