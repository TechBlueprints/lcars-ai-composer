/**
 * The trial, run: each request goes to a model, the answer is drawn, and the
 * drawing is scored. The kit reaches no model and opens no browser: `ask` is
 * your way to a model (composer/steps.ts), `draw` your way to a drawn screen
 * (tools/trial/run.mjs has one, in a Chrome without a window).
 *
 *   const answers = await runTrial({ guide, requests: requestsOf(file), ask, draw });
 *   console.log(summaryOf(answers).join("\n"));
 */

import type { WidgetSchemas } from "../composer/answer";
import type { Guide } from "../composer/prompt";
import type { Brief } from "../composer/spec";
import { firstAnswer, secondLook, type Ask, type Drawn } from "../composer/steps";
import { marksOf, type Known, type Marks } from "./marks";
import { movesOf } from "./moves";
import { LINES, canBeDrawn, isRight, scoreAnswer, type DrawnScreen, type Score, type TrialRequest } from "./score";

/** The themes a request is drawn in, by its place in its list, so that all
 *  six are used. */
export const TRIAL_THEMES = ["slate", "ziggy", "amber", "ice", "violet"];
export const themeFor = (place: number) => TRIAL_THEMES[((place % TRIAL_THEMES.length) + TRIAL_THEMES.length) % TRIAL_THEMES.length];

/** Your way to a drawn screen: the brief is arranged for a display of 1920
 *  by 1080 over its data, drawn in the theme, and read with checkDrawn. */
export type Draw = (brief: Brief, feeds: Record<string, unknown>, theme: string) => Promise<DrawnScreen>;

/** One answer to one request, as kept. */
export interface Answered {
  id: string;
  run: number;
  /** The model's words, and the brief the program made of them. */
  text: string;
  brief: Brief | null;
  /** The first answer's words, where the second look replaced it. */
  first?: string;
  took: "first" | "second";
  /** How often the model was asked, and how long it all took. */
  calls: number;
  seconds: number;
  theme: string;
  score: Score;
  marks?: Marks;
}

const schemasOf = (guide: Guide): WidgetSchemas => Object.fromEntries(guide.widgets.map((w) => [w.name, w.schema]));
const faultsOf = (d: DrawnScreen) => [...d.check.found.map((f) => `${f.widget ?? "-"} ${f.rule}: ${f.what}`), ...(d.errors ?? [])];

/**
 * Every request asked `runs` times, drawn and scored. `look`: the model also
 * looks once at its screen as drawn and may send it again. `pick`, `plan`,
 * `fixes`, `shorten`: as firstAnswer has them. `known`: marks.json's requests,
 * for the marks beside the score. `parallel`: how many are asked at once.
 * `each` is told of every answer as it is scored.
 */
export async function runTrial({ guide, requests, ask, draw, runs = 1, look = false, pick = true, plan = false, fixes = 2, shorten = true, known = {}, parallel = 1, each }: { guide: Guide; requests: TrialRequest[]; ask: Ask; draw: Draw; runs?: number; look?: boolean; pick?: boolean; plan?: boolean; fixes?: number; shorten?: boolean; known?: Record<string, Known>; parallel?: number; each?: (answered: Answered) => void }): Promise<Answered[]> {
  const schemas = schemasOf(guide);
  const jobs = requests.flatMap((request, place) => Array.from({ length: runs }, (_, n) => ({ request, place, run: n + 1 })));
  const out: Answered[] = new Array(jobs.length);
  let next = 0;
  const work = async () => {
    while (next < jobs.length) {
      const at = next++;
      const { request, place, run } = jobs[at];
      const theme = themeFor(place);
      const started = Date.now();
      const first = await firstAnswer({ guide, request, ask, pick, plan, fixes, shorten });
      let { brief, text, calls } = first;
      let took: Answered["took"] = "first";
      if (look && brief) {
        const seen = async (b: Brief): Promise<Drawn> => {
          const d = await draw(b, request.feeds, theme);
          return { screen: d.screen, words: d.check.words, faults: faultsOf(d) };
        };
        const second = await secondLook({ guide, request, first, ask, draw: seen, shorten });
        calls += second.calls;
        if (second.took === "second") {
          brief = second.brief;
          took = "second";
          text = JSON.stringify(second.brief);
        }
      }
      const seconds = (Date.now() - started) / 1000;
      const drawn = brief && canBeDrawn(brief, schemas) ? await draw(brief, request.feeds, theme) : null;
      const score = scoreAnswer({ request, text, answer: brief ?? undefined, schemas, drawn });
      const answered: Answered = { id: request.id, run, text, brief, ...(took === "second" ? { first: first.text } : {}), took, calls, seconds, theme, score, ...(brief ? { marks: marksOf(brief, request.feeds, request.state, known[request.id]) } : {}) };
      out[at] = answered;
      each?.(answered);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(parallel, jobs.length)) }, work));
  return out;
}

/** What a round came to, in lines to print: how many are right and by which
 *  line the others fell, whose the misses are, the marks beside the score,
 *  and what moving lists would do. `feedsOf`: a request's data by its id,
 *  for the last of these. */
export function summaryOf(answers: Answered[], { quiet = false, feedsOf }: { quiet?: boolean; feedsOf?: (id: string) => Record<string, unknown> | undefined } = {}): string[] {
  const lines: string[] = [];
  const n = answers.length;
  if (!n) return ["no answers"];
  const right = answers.filter((a) => isRight(a.score));
  const mean = (f: (a: Answered) => number) => answers.reduce((sum, a) => sum + f(a), 0) / n;
  lines.push(`${n} answers, right ${right.length} (${Math.round((100 * right.length) / n)} %); ${LINES.map((l) => `${l} ${answers.filter((a) => !a.score[l].length).length}`).join(", ")}; ${mean((a) => a.seconds).toFixed(0)} s and ${mean((a) => a.calls).toFixed(1)} calls each`);
  const ids = [...new Set(answers.map((a) => a.id))];
  const never = ids.filter((id) => !answers.some((a) => a.id === id && isRight(a.score)));
  lines.push(`requests right every time: ${ids.filter((id) => answers.filter((a) => a.id === id).every((a) => isRight(a.score))).length} of ${ids.length}${never.length ? `; never: ${never.join(", ")}` : ""}`);
  const why: Record<string, number> = {};
  for (const a of answers) for (const w of new Set(a.score.why)) why[w] = (why[w] ?? 0) + 1;
  for (const [w, count] of Object.entries(why).sort((x, y) => y[1] - x[1])) lines.push(`  ${String(count).padStart(3)} ${w}`);
  const second = answers.filter((a) => a.took === "second").length;
  if (second) lines.push(`the second look replaced ${second}`);
  const marked = answers.filter((a) => a.marks);
  if (marked.length) {
    const wrong = marked.reduce((sum, a) => sum + a.marks!.missed.length, 0);
    lines.push(`marks: false ${marked.reduce((sum, a) => sum + a.marks!.onWell.length, 0)} on ${marked.filter((a) => a.marks!.onWell.length).length} screens, missed ${wrong}, lists marked from end to end on ${marked.filter((a) => a.marks!.alike.length).length}`);
  }
  if (feedsOf) {
    const moves = answers.flatMap((a) => { const feeds = feedsOf(a.id); return a.brief && feeds ? [movesOf(a.brief, feeds)] : []; }).filter((m) => m.pointers);
    lines.push(`${moves.length} answers mean an entry of a list (${moves.reduce((sum, m) => sum + m.pointers, 0)} pointers), ${moves.filter((m) => m.byNumber).length} of them by its number; another entry is shown, or nothing is said: in ${moves.filter((m) => m.turned).length} when the list turns round, in ${moves.filter((m) => m.out).length} when the entry goes, in ${moves.filter((m) => m.double).length} when it has a double`);
  }
  if (!quiet) for (const a of answers.filter((x) => !isRight(x.score))) lines.push(`  ${a.id} ${a.run}: ${LINES.filter((l) => a.score[l].length).map((l) => `${l.toUpperCase()} ${a.score[l].slice(0, 3).join("; ").slice(0, 260)}`).join(" | ")}`);
  return lines;
}
