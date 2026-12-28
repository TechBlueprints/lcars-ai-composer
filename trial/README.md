# The trial

Can a language model make a whole screen from one sentence? This folder holds
a test of it that anyone with the kit and a model of their own can run: 94
one-sentence requests over made-up data, each with what an answer must have,
and the scoring. The kit reaches no model. You hand it one.

| File | Requests | What they are |
|---|---|---|
| `requests.json` | 26 | The trial itself, on 15 subjects. The guide a model reads was written with these in view. |
| `requests-held-out.json` | 10 | Kept out of the first rounds. |
| `requests-fresh.json` | 12 | Written after the kept-out ones had been studied. |
| `requests-last.json` | 10 | Written when all was settled. |
| `requests-alike.json` | 10 | Entries easily taken for one another: two trains minutes apart, Tank 1 beside Tank 10. |
| `requests-target.json` | 12 | A thing is well or not by its own second figure: a plan met and a plan missed. |
| `requests-new.json` | 10 | Written after one model's misses had been sorted by cause. |
| `requests-long.json` | 4 | One campsite whose data is too long to send whole. |
| `marks.json` | | What is well in each request, for the count of false warning colours. |
| `react.json` | | What is changed under a screen that is already up. |
| `scoring.md` | | How an answer is scored, rule by rule. |

Every name, place and figure in them is invented. The guide's pages were
changed after reading the misses on every set but the newest ones of their
day, so no set is untouched any more: write requests of your own, and fix
what a right answer shows before you ask a model.

## Run it

You need the kit built, Chrome on the machine, and a way to your model.

```
npm install
npm run build && npm run demo:build
npm run trial -- --model=tools/trial/stand-in.mjs
```

That last line runs the 26 against a stand-in with no model in it: a program
that answers with plain tables of all the data. It shows that everything
works, and what a screen scores that is true and answers nothing: form, data,
clean and true 26 of 26, on the point 0.

A way to a model is a file that exports `ask`:

```js
// my-model.mjs
export async function ask({ kind, system, user, turns, schema }) {
  // kind: "pick" (a small step that chooses the widgets), "screen" (the
  // screen itself) or "look" (a second look at it as drawn).
  // Send `system`, then `user`, then `turns` (what was said after it) to
  // your model. `schema` is the answer's JSON Schema, for a server that can
  // hold a model to one. Give back the model's words.
  const reply = await fetch(/* your model's address and what it wants */);
  return (await reply.json()).text;
}
```

```
npm run trial -- --model=./my-model.mjs --out=answers --shots=pictures
npm run trial -- --model=./my-model.mjs --set=held-out --runs=3 --look
```

| | |
|---|---|
| `--set=` | Which requests: none for the 26, or `held-out`, `fresh`, `last`, `alike`, `target`, `new`, `long`. |
| `--runs=3` | How often each is asked. A model does not answer the same way twice. |
| `--look` | The model also looks once at its screen as drawn, in words, and may send it again. |
| `--no-pick` | No small first step that chooses the widgets; the model is sent all of them. |
| `--plan` | That first step also notes what to show, what is in trouble and what to leave out. |
| `--only=a,b` | Those requests alone. |
| `--out=dir` | Every answer is kept there, one file each, with its score. |
| `--shots=dir` | A picture of every screen. Look at them: the score cannot. |
| `--parallel=3` | How many are asked at once. |
| `--in=dir` | Draws and scores the kept answers again, asking no model: for after a change to the kit. |

What it prints: how many answers are right and how many pass each line; which
requests were never right; whose the misses are and of what kind; the marks
beside the score; what moving lists would do to the answers; then each answer
that is not right with what it failed by.

```
npm run trial:react -- --in=answers
```

draws each kept answer, then changes its data under it with no model asked
again, and draws it on four other displays. It says how many hold.

```
npm run trial:bench
```

draws 300 screens of made-up data with no model and says what broke. It is
the measure of the page by itself: what a model's answer can hope for at
best. On 2026-12-25, 286 of 300 had nothing wrong, with all 41
widgets in them; the others are a widget given the most its schema allows in
little room.

## One screen of your own

```
npm run compose -- --model=./my-model.mjs --say="How is the fish tank doing?" --feeds=data.json --out=tank
```

takes one sentence and a file of data all the way: the model chooses the
widgets and composes the screen, the program checks it and draws it, the
model looks at it once, and the screen is kept as `tank/screen.jpg` with its
description in `tank/answer.json`. `--request=aquarium` takes the sentence
and the data of one of the trial's requests.

## From your own program

The same is in the library, with no browser and no files:

```ts
import { runTrial, trialRequests, trialSummary, type Ask, type Draw } from "lcars-ai-composer";
import guide from "lcars-ai-composer/guide/composer/guide.json";
import set from "lcars-ai-composer/trial/requests-held-out.json";

const ask: Ask = async ({ system, user, turns, schema }) => { /* your model */ };
const draw: Draw = async (brief, feeds, theme) => { /* draw it, and read it with checkDrawn */ };
const answers = await runTrial({ guide, requests: trialRequests(set), ask, draw, runs: 3 });
console.log(trialSummary(answers).join("\n"));
```

`draw` is yours because a drawing needs a browser: arrange the brief over its
data (`arrange(follow(brief, feeds), sizeOf(1920, 1080))`), draw the screen
(`ComposedScreen`), and give back the screen with what `checkDrawn` read.
`tools/trial/shared.mjs` does it in a Chrome without a window.

One answer alone: `scoreAnswer({ request, text, schemas, drawn })`.

## What a result means

- Compare a round with a round of the same evening, and ask each request
  more than once. `scoring.md` says why.
- The score is strict where a program can be sure and silent where it cannot:
  it does not see false words, or whether another widget would have been
  better. Look at the pictures.
- A model is offered every widget that has its room measured, 41 of them.
  With the first step that chooses (`pick`, the default) it is then sent a
  few; with `--no-pick` all, which is a long prompt.
