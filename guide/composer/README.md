# The guide a model is given

A person says in one sentence what they want to see. A language model is
given that sentence, the data there is and the pages in this folder, and
answers with one JSON object: a description of the screen. A program checks
it, arranges it and draws it (`src/composer/`).

The pages are written to the model, not to you. This page is the only one
for people, and no model is sent it.

A screen that a person lays out and keeps (a *set screen*, `setOut`) is a
third form of description. No model writes one or is told of it: it is on
[the kit's own page](../../README.md#a-screen-you-lay-out-yourself), with
the parts of your own that any description may name (`ownWidget`).

## Does it need a model?

The three levels and the test that tells them apart are on [the widgets'
list](../widgets/README.md#does-a-widget-need-a-model). Frames and their
bars have theirs on [their own
page](../../rules/frames.md#does-it-need-a-model).

- *Dynamic layout* (`arrange`, `ComposedScreen`, `checkDrawn`).
  **Inference recommended.** A program places the frames, draws them and
  checks the drawing with no model. But the check finds faults and not
  poor screens: of 300 made-up ones it passed 290, and about half of
  those had left a frame out. A model that reads the drawn screen
  (`secondLook`) finds what is missing or not marked. How well a screen
  is filled it could only judge from a picture, which the kit does not
  send.
- *Brief from a sentence* (`firstAnswer`). **Inference required.** What
  a person means, which readings answer it and which matter most are
  judgements: the trial's stand-in, a program that puts up true tables
  of everything, answers none of its 26 requests. A brief that a person
  wrote, or that was kept, needs no model to be drawn.
- *Live values* (`follow`). **Procedural.** Once a brief is written, its
  values, states and lists follow the data by their pointers, and no
  model is asked again.

## The pages

| Page | What it tells the model | Sent |
|---|---|---|
| `00-job.md` | The job, what makes a good screen, and the words for what a frame is about | Always, first |
| `10-brief.md` | The answer as a brief: frames, how much each matters, widgets. No sizes and no places | For a brief |
| `10-screen.md` | The answer as a screen the model places itself: columns, frames, bands of rows | For a screen, with the room each widget needs |
| the widgets | What each widget's own page says under "For the model", and its data in one line | Always; after a first step, only the chosen ones |
| `30-judgement.md` | What to work out before answering, and which widget suits which shape of thing | Always |
| `35-examples.md` | Two whole answers over one small set of data | Always |
| `40-live.md` | How a value points at the data instead of copying it | For an answer that points at its data |
| `pick.md` | The first step's own job: choose the widgets | Only to the first step |
| `look.md` | The question when the model is shown its screen as drawn | Only to the second look |

A page joins by its name: one that starts with `3` is sent to every model,
one that starts with `4` only where values point at the data.

`guide.json` holds all of them and every widget's part in one file for a
program. `npm run composer:guide` writes it, and a test fails when it is
stale. Do not edit it.

## The steps

1. **Choose** (optional). A small first step is told what each widget is for
   and names the few the screen needs. The model is then sent those alone:
   about 22,000 characters for six widgets, where the whole guide is 68,000.
   Of data too long to send whole it also names the parts.
2. **Compose.** The model writes the description.
3. **Check.** `problemsWith` holds it to each widget's schema and to the
   data. What a program cannot use goes back to the model, in words, and it
   sends the whole object again.
4. **Keep.** `pin` rewrites each entry of a list the answer means by what
   names it, so the screen still means that entry when the list moves.
5. **Arrange and draw.** `arrange`, `ComposedScreen`, then `checkDrawn`.
6. **Look again** (optional). The model is shown its screen in words, as a
   person in front of it would read it, and asked what is missing, what is
   wrong and not marked, and what should not be there. It may send the
   screen again. The second is taken only when the program can use it and it
   is drawn with no more faults than the first.

```ts
import { firstAnswer, secondLook, type Ask, type Guide } from "lcars-ai-composer";
import gathered from "lcars-ai-composer/guide/composer/guide.json";

const guide = gathered as Guide;
// The kit reaches no model itself: this is your call to one
const ask: Ask = async ({ system, user, turns, schema }) => callYourModel(system, [{ role: "user", content: user }, ...turns], schema);

const request = { ask: "Is the pool fit to swim in?", feeds };
const first = await firstAnswer({ guide, request, ask });
if (first.brief && !first.wrong.length) {
  const looked = await secondLook({ guide, request, first, ask, draw });
  show(looked.brief);
}
```

`draw` is yours too: it arranges and draws a brief, and gives back the
screen as arranged with `checkDrawn`'s words and findings.
`demo/ComposedScreen.tsx` has a page that a script can drive that way.

Without the steps, the same texts are had one by one: `systemPrompt(guide)`,
`userPrompt(request)`, and `answerSchema(guide)` for a server that can hold a
model to a schema.

## Changing it

- **A new widget** is offered to a model once it has a page with a "For the
  model" part, a schema, and its room in `src/composer/room.json`
  (`npm run room:sweep -- --widgets=name` measures it, `npm run room:verify`
  holds it to the drawing). The arm stack and the facing arms are parts of
  a frame and are not offered.
- **A rule for the model** goes on the page it belongs to, in the words of
  the page: short, with the reason, and an example where one helps. Then
  run `npm run composer:guide`.
- **Whether a change helped** is measured, not judged: `trial/` holds
  requests with what a right answer shows, and `npm run trial` asks a model
  of yours and scores it ([the trial's page](../../trial/README.md)). Measure
  on a set whose misses you have not read, and against a round of the same
  evening.
- **The examples are invented**, and so is every name in them. Keep it so.
- The schema a server holds a model to is narrower than what the program
  reads: one form for each thing is less to explain. The program's own check
  is the one that decides.

## What is not here

The pages were worked out by asking models for many screens over invented
data and scoring the answers. The requests and the scripts that put them to
a model are here, in `trial/` and `tools/trial/`. The answers and scores of
those runs are not, so nothing here says how well a given model does with
this guide until you run the trial on it.
