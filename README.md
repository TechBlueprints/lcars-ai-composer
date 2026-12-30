# LCARS AI Composer

Screens in the style of LCARS, the computer displays of *Star Trek*, that an
AI directs and a program assembles.

**Status: early.** The parts, the widgets, five colour themes with their rules,
the check of a drawn screen, the composer and the guide a language model
reads are here, with a demo of a fixed screen, a reactive one and seven screens
drawn from a description, and a test to hold a model of your own to. Names
may still change.

![A fixed screen in the slate theme](docs/screens/fixed-slate.png)

![A reactive screen in the ziggy theme](docs/screens/reactive-ziggy.png)

## The idea

A language model is good at deciding what matters and poor at geometry. So
the work is split in three:

1. **The AI writes a brief.** What to show, in frames that are each about
   one thing; how much each matters; which widget shows it. It never
   positions anything, and never names a colour.
2. **The composer arranges.** It turns the brief and the data into columns,
   frames and rows from measured sizes, so a screen is laid out the same way
   every time.
3. **A check reads the drawn screen.** It reports text that does not fit,
   colours that touch, and a colour used for the wrong meaning.

All three are here. The kit reaches no model itself: it makes what to send
one, and takes what the model answers.

## Three ways to lay out a screen

The kit is meant to serve all three, and any mix of them on one screen:

| Way | Who decides | What moves | Here today |
|---|---|---|---|
| **Fixed** | You, by hand | Nothing. Columns, frames and rows are as written | Yes |
| **Reactive** | You place the frames; the data sizes them | Rows. Each frame says how many rows it needs at least, wants, and can use, and frames in a column trade rows as the data changes | Yes |
| **Dynamic** | The composer, from a brief and the data | Everything. Which frames are on the screen, where, and how large | Yes |

A screen can mix them frame by frame. One frame can be fixed in its place and
size, the frames beside it can trade rows, and the rest of the screen can be
left to the composer, which arranges only what it was given.

None of the three needs a model to draw. For the dynamic one a model is
recommended, to look over what was drawn, and one is required to write a brief
from a sentence ([why](guide/composer/README.md#does-it-need-a-model)).

## See it

```
npm install
npm run demo
```

| Address | What it shows |
|---|---|
| `/?screen=fixed` | Three frames in fixed places, with gauges, a plan and two keys |
| `/?screen=reactive` | A weather report every 25 seconds. In a gale the weather takes rows from the plan |
| `/?screen=message` | A message over the whole display. The bottom bar counts down how long it stays |
| `/?screen=pieces` | Every kind of piece in every state it can be in |
| `/?screen=widgets` | Every widget, on data that shows what it can hold. `&widget=Capsule` for one of them |
| `/?screen=composed` | Seven screens drawn from a description, each with the sentence it answers. `&saved=pool-fit` for one of them |

Add `&theme=ziggy`, `&theme=amber`, `&theme=ice` or `&theme=violet`
for another theme, and `&at=14:30` to hold the clock. All of its data is invented (`demo/station.ts`).

## Use it

The kit is React parts and plain CSS. It is not on npm; install it from this
repository, with a typeface:

```
npm install github:TechBlueprints/lcars-ai-composer @fontsource-variable/antonio
```

```tsx
import { ArmBlock, Caption, Frame, LcarsScreen, Panel, Seg, StatusLine, frameRows } from "lcars-ai-composer";
import "lcars-ai-composer/lcars.css";
import "lcars-ai-composer/themes/slate.css";
import "@fontsource-variable/antonio";

const rows = frameRows([2]);

export function Tanks() {
  return (
    <LcarsScreen theme="slate">
      <Frame
        arm="right"
        about="load"
        rows={rows}
        top={
          <Seg grow>
            <Caption>Water</Caption>
          </Seg>
        }
        bottom={<Seg grow />}
      >
        <ArmBlock row={rows.at(0)} kind="label">Rain</ArmBlock>
        <ArmBlock row={rows.at(1)} kind="label" state="warning">Well</ArmBlock>
        <Panel row={rows.span(0, 1)} lines>
          <StatusLine>61 percent</StatusLine>
          <StatusLine state="warning">27 percent</StatusLine>
        </Panel>
      </Frame>
    </LcarsScreen>
  );
}
```

A frame is an arm of blocks between two bars, and everything in it sits on
the arm's rows. The arm is wide and the bars are thin: an arm is at least
twice as wide as its top bar is high (`ARM_LEAST`), also where nothing is
written on it (`SOLID_ARM`), and never more than four times (`ARM_MOST`).
The arms of one screen are all one width: a frame that is not given one has
`SIDE_ARM`, 11 vh.
A screen drawn smaller (`scale`) draws bar and arm smaller together. `allocateRows` shares a column's rows between frames, and
`LcarsStack` draws the column. `demo/ReactiveScreen.tsx` shows both.

Which side a frame's arm is on is not free. Two frames side by side that
hold different things stand back to back, their arms together in the
middle; one frame alone has its arm at the left edge; a pair of brackets
that face each other holds one thing (`FacingArms`). A header over its body
is one arm broken once: `open="top"` on the upper frame and `open="foot"` on
the lower. A block that names a whole part of a frame is the arm itself
(`ArmBlock` with `slab`), a key that is the chosen one stays lit (`KeyBlock`
with `on`), and a picture under a strip has the strip as its top edge, the
two as one piece whose top corners are rounded as the inside of a frame's
corner is (`PictureCard` round a `Strip` and a `MovingPicture`, and
`StripLabel` for what is said beside its name). Strips
that are told apart by number begin with it (`StripNumber`), a name whose
thing can be happening now lights (`StripName` with `lit`), and a segment
of a bar that is pressed is a `KeySeg`, lit while what it opens is open.
[rules/frames.md](rules/frames.md) has the rules and what each was counted
on.

### In a React project

- **A page carries what it imports.** Every part is built to a file of its
  own, and nothing but a stylesheet runs when a file is loaded, so a bundler
  leaves out the parts a page does not name: a page with one widget carries
  a few kilobytes of the kit, not all of it. `lcars.css` is one file for all
  parts (22 kB gzipped); a theme is a file of its own.
- **A widget is drawn in a frame, from data.** It takes the `row` it stands
  on and its `data`, and its size and colours are the frame's, the theme's
  and the state's. It does not take a `className`, a `style` or a `ref`, and
  it is not made to stand outside a `Frame` in an `LcarsScreen`.
- **The parts are drawn in the browser.** They measure their words once they
  are drawn, so that none is cut. In a framework with server components
  (Next.js), import them in a file that begins with `"use client"`. What
  only reads and reckons (`readAnswer`, `problemsWith`, `arrange`,
  `firstAnswer`, `colourFor`) runs anywhere. A page rendered on a server is
  whole, with its words at their usual size until its script has run.
- **React 19, and 18.** The kit is built and tested with React 19; its tests
  pass on React 18.3 as well. Its own source is typed against React 19, so
  work on the kit itself needs 19. ES modules only.

### Widgets

A widget is a whole part for one kind of thing, drawn from data: a list that
is watched, a table, a big figure, a set of keys. [The list](guide/widgets/README.md)
says what each is and when to use it. Each has a page and a JSON Schema for its
data, written so that a language model can choose one and fill it. Each page
also says [whether a model is needed](guide/widgets/README.md#does-a-widget-need-a-model):
most widgets are driven by a program alone.

```tsx
<BigFigure row={rows.span(0, 1)} data={{ value: "61", unit: "%", label: "Rain water", level: 0.61 }} />
```

Eight of them are maps and plots of places: a grid chart, a track plot, a
range net, a contour plot, a bearing plot, a level plan, a globe and a place
map. They draw lines, tints and names; under them is the panel, a picture of
the ground, or a live map.

The kit has no map of its own and names none. `LiveGround` lays four of them
over a live map that you name: you hand it the map library (Leaflet, BSD
2-Clause, which your page installs for itself), the address the map's pictures
come from, and the credit their maker asks for.
[The track plot's page](guide/widgets/track-plot.md) shows how. Read the terms
of the map you name: many ask for a key or forbid some uses.

Four came from a travel display's own screens, and three of those are our
own design with no film or show reference (their pages say so): a readout
grid, a reading panel and a board of numbered pictures. The fourth,
numbered marks, puts each picture's number on a map; a page with a live map
of its own uses the same marks through `standMarks`.

The Earth's land that the globe and the place map draw was made from Natural
Earth, which is in the public domain (`tools/earth.mjs` says how).

Two of them can change the whole screen in the slate theme: a `Notice` in
crisis turns every colour but red to grey, and a `ConditionBand` in crisis
turns the screen red and black. Both are in a stylesheet of their own, loaded
after the theme by a screen that wants them:

```ts
import "lcars-ai-composer/themes/slate.alerts.css";
```

`themes/slate.rules.json` says when each is right to use (L7 and L8).

### Five themes

| Theme | The look | A screen loads, after `lcars.css` |
|---|---|---|
| `slate` | Greys and two blues on black, with orange-red for trouble | `themes/slate.css`, and `themes/slate.alerts.css` for its two alerts |
| `ziggy` | Lit colours on a dark blue void; a colour says what a piece is about | `themes/ziggy.css`, then `themes/ziggy.own.css` |
| `amber` | Flat tans and golds with periwinkle and pale blue on black; a control is a pale yellow pill | `themes/amber.css`, then `themes/amber.own.css`, and `themes/amber.alerts.css` for its red alert |
| `ice` | Blues on a blue-black ground, one light blue for every frame; a control has round ends; a crisis beats | `themes/ice.css`, then `themes/ice.own.css`, and `themes/ice.alerts.css` for its red screen |
| `violet` | An indigo frame on black; inside it a family of tints says what a piece is about (violet, blue, orchid, teal); a control is a gold pill; what is in use has a cap | `themes/violet.css`, then `themes/violet.own.css` |

A theme's stylesheet (`themes/<theme>.css`) is written from its rules and sets
colours only. Where a look needs more than colours (round keys, a bar that
changes colour past its corner, a block that beats, a cap on what is in use,
a picture's outline in its frame's colour,
lighter colours at night) the theme has a
second stylesheet written by hand, `themes/<theme>.own.css`, loaded after the
first. Everything in it is on record in the theme's rules, under "What this
theme draws of its own". The amber theme draws two colours lighter when the
page says it is dimmed for the night: put the class `night` on the screen or
on anything around it.

### No part names a colour

A part says two things, and the theme's rules pick the colour:

- **`state`**: `normal`, `active`, `concern`, `warning`, `serious`, `crisis`,
  `await` (it waits on a person) or `idle`. Other words, such as `caution`
  and `alert`, are read as one of these; `src/state-words.json` lists them.
- **`about`**: `generate`, `load`, `mission`, `link`, `talk`, `tell` or
  `wait`. Every frame says it, for everything in it. `SUBJECTS` in
  `src/colourRules.ts` says what each means. The ziggy and violet themes
  colour by it; the others do not.

The rules are one file for each theme, `themes/<theme>.rules.json`. The
theme's stylesheet is written from it, and so is a page to read: see
[slate](rules/colour-slate.md), [ziggy](rules/colour-ziggy.md),
[amber](rules/colour-amber.md), [ice](rules/colour-ice.md) and
[violet](rules/colour-violet.md).

### A screen from a description

A description is one JSON object. In its short form, a **brief**, it says what
the screen is to show and nothing about where: frames, each about one thing,
how much each matters (1 to 3), and the widgets in each with their data.

```json
{
  "title": "Pool",
  "frames": [
    {
      "id": "water", "title": "Water now", "about": "load", "matters": 1,
      "widgets": [
        { "widget": "big-figure", "label": "Water", "data": { "value": "{pool.temp_c:1} C", "label": "{pool.name}" } }
      ]
    }
  ]
}
```

```tsx
import { ComposedScreen, arrange, capped, follow, pin, problemsWith, readAnswer, sizeOf } from "lcars-ai-composer";
import catalogue from "lcars-ai-composer/guide/widgets/schemas.json";

const answer = capped(readAnswer(text), catalogue.widgets);
const wrong = problemsWith(answer, { schemas: catalogue.widgets, feeds });
// wrong.length: send it back to the model once, with sendBack(wrong)
const brief = pin(answer, feeds);

const size = sizeOf(window.innerWidth, window.innerHeight);
const { screen, larger } = arrange(follow(brief, feeds), size);
<ComposedScreen screen={screen} theme="slate" scale={larger} size={{ w: size.w / larger, h: size.h / larger }} />;
```

- **A value may point at the data** instead of holding a copy: `"{pool.temp_c:1} C"`
  in words, `{"feed": "pool.temp_c"}` for the field itself, a state by where
  a reading stands (`{"feed": p, "above": {"30": "warning"}}`), one entry for
  each in a list (`{"each": "pumps", "show": {...}}`). `follow` fills them in
  from the data as it is now, so the screen moves with its data and no model
  is asked again. An entry of a list is meant by what is in it
  (`boats[to=Skarholm, leaves=14:50].pier`); when it is gone, its place reads
  "--" and its frame says which one it was. `src/composer/bind.ts` lists every
  form.
- **`problemsWith`** holds the answer to each widget's schema and the data:
  a widget that does not exist, data its widget does not take, a pointer that
  finds nothing, a thing drawn on that the data has off. Its lines are written
  for the model.
- **`arrange`** places the frames from each widget's measured room
  (`src/composer/room.json`): the same brief on the same screen is arranged
  the same way every time. What matters most gets the most room and comes
  first. A screen with room to spare is drawn larger, and one where not
  everything fits is drawn smaller in steps (`larger`, which is then less
  than 1), down to the letters a 16:9 screen of its area has; after that it
  leaves out what matters least and says so on the screen.
- **`checkDrawn`** reads the drawn screen: words cut or over each other, a
  widget out of its cell or empty, a frame whose name did not fit, and
  everything the audit below finds.
- A description may also be a **screen**: columns with widths, frames in
  them, and rows of the frame given to each widget. `ComposedScreen` draws it
  as it says. `src/composer/spec.ts` has every form. It turns the first of
  several columns so that the frames stand back to back, and in the `amber`
  and `ice` themes it draws two frames that are a whole column as a header
  over its body (`paired` says so for a theme of your own). A description
  written by hand may give a frame `keys` for its arm, `facing` for a pair
  of brackets round one thing, and `over` to name the frame it heads; a
  model is not told of these.

A frame of either kind of description may say `holds`: hand `arrange` the
screen that is up as its third argument, and that frame keeps its column and
its place in it while others come and go round it. It is for a frame that
should not start again (a video), or that a hand is on.

#### A screen you lay out yourself

A **set screen** is one a person laid out and keeps: which columns there are,
what stands in each, how wide it is. It has no rows, for those follow what the
frames hold now, and `setOut` works them out whenever that changes. No model
has a part in it.

```ts
import { ComposedScreen, follow, setOut, sizeOf, type SetScreen } from "lcars-ai-composer";

const weir: SetScreen = {
  title: "{here.name}",
  clock: "tide",                                  // whose top bar has the clock
  columns: [
    { width: 3, frames: [view] },                 // shares of the width
    { width: 2, row: { least: 3.8, most: 6 }, frames: [tide, rota] },
  ],
};
const size = sizeOf(innerWidth, innerHeight);
const screen = setOut(follow(weir, feeds), size);
<ComposedScreen screen={screen} theme="slate" size={size} />
```

A frame is written as in a brief, and may also have a height of its own
(`high`, a share of the display's), a number of `rows` that never changes, the
`breaks` it keeps room for so that its edge meets a neighbour's, or one of the
theme's `shade`s. A column may be so many `units` wide on every
display, and no more than `atMost` of it. `setOut(set, size, { alone: id })`
gives one frame its whole column for a while and leaves the other columns as
they stood. `setProblems` says what is wrong with such a file.

#### Parts of your own in a description

`ownWidget` gives a part the kit has not a name, and a description may then
name it beside the kit's: a thing in a frame (`draw`), or a whole `frame`,
whose arm has labels or keys of its own.

```tsx
import { Frame, frameRows, ownWidget, type OwnFrameProps } from "lcars-ai-composer";

function Rota({ data, rows, arm, shade, about, railLead, railEnd }: OwnFrameProps) {
  return <Frame arm={arm} shade={shade} about={about} rows={frameRows([rows])} top={<>{railLead}...{railEnd}</>}>...</Frame>;
}
ownWidget("rota", { frame: Rota, room: { rows: { least: 4, want: 6, most: 12 }, width: { least: 40, want: 57 } } });
```

The composer gives a frame its place, its rows, the side its arm is on, and
the screen's title and clock where they stand in its bar. `room` is in the
terms of `room.json`; measure it, as the kit's are. A part whose rows follow
what it holds now works them out itself (`rows`). `src/composer/own.ts` lists
the rest. A model is not told of your parts: give it their pages yourself.

Every widget that stands in a frame's body has its room measured, and a
model is offered all 41. `npm run room:sweep -- --widgets=name` draws a
widget alone on made-up data, in cells of many sizes, and prints the least
width at which nothing is wrong with it at each number of rows; the entry
in `room.json` is written by hand from that. `npm run room:verify` then
draws every widget at the least room and at the room it wants that the
entry gives it, in all five themes, and fails where one does not hold. Both
need `npm run build` and `npm run demo:build` first, and Chrome on the
machine (`CHROME=/path/to/chrome` where it is not found). On 2026-12-27,
953 of 984 drawings held. The 31 are all a widget's own: nearly all of them
the most a schema allows, such as forty places on a map with ten in
trouble, or a tree of two thousand ends.

Three widgets are parts of a frame and not things in one: the arm stack is a
frame's arm, the facing arms are a frame with an arm on both sides, and the
two-band frame is one whose arm is two bands. They have no room to measure,
a model is not offered them, and an answer that puts one in a frame goes
back with what it is (`FRAME_PARTS`). The composer draws the first two by
itself: every frame's arm is made of its widgets' labels, and `facing` on a
frame asks for the pair. The two-band frame is a look a person asks for
([rule 11](rules/frames.md)). A fourth, the running text, shows words as
they are written, so a description made ahead has nothing to put in it: a
page puts it up and feeds it (`FED_PARTS`).

A frame may have a `foot`: what its bottom bar says of the whole frame, in 28
letters at most, and with `run` an amount of a known whole, drawn as a row of
blocks (`{"text": "9 min left", "run": {"now": 9, "of": 15, "unit": "min"}}`).
The answer itself never goes there: the bar's words are small.

A frame there was no room for is always said, in the bottom bar of the last
frame with nothing of its own to say: "No room: Weir, Pump house". Where the
bar is too short for that, it says it on two lines and smaller, then "No room:
Weir and 3 more", then "4 left out". Beside a reading the bar's row of blocks
makes way for it.

On a screen a person touches, a part too dense to read across a room can be
opened alone. `ComposedScreen` puts a key `View` beside such a part when it is
given `onOpen`, and a key `Close` when it is given `onClose`; the page
arranges the part by itself as a brief of one frame, as
`demo/ComposedScreen.tsx` does. Inside `<Touched.Provider value>` a map's
marks that have a picture beside them can be touched as well, and light it.

`npm run trial:bench` draws 300 made-up screens and says what broke. It needs
no model. On 2026-12-28, eight sets (`--seed=` 1, 7, 14, 23, 31, 42, 53 and
77) gave 2400 clean screens of 2400. A screen that leaves a frame out and
does not say so counts as broken. `--feet` gives one frame in three a reading
for its bottom bar, and `--touch` opens each part too dense to read.
`--long` makes one name in three up to twice as long as its place allows, as
a program's own feed may, and counts how each was drawn. On 2026-12-28 22
sets (7, 14, 42, 203, 311, 504, 808, 812, 1001 to 1008 and 2001 to 2006) gave
6597 clean screens of 6600 that way. The other three are names over their
limit in the smallest place their widget has (a picture card, a keyboard's
label, a chart of six columns); the check saw each one.

### A screen from a sentence

`guide/composer/` holds the pages a language model is given before it writes
a description: its job, the form of the answer, what each widget is for, how
to judge, two whole answers, and how a value points at the data.
[Its own page](guide/composer/README.md) says which page is sent when.

```ts
import { firstAnswer, type Ask, type Guide } from "lcars-ai-composer";
import gathered from "lcars-ai-composer/guide/composer/guide.json";

const ask: Ask = async ({ system, user, turns, schema }) => callYourModel(system, user, turns, schema);
const { brief, wrong } = await firstAnswer({ guide: gathered as Guide, request: { ask: "Is the pool fit to swim in?", feeds }, ask });
```

`firstAnswer` has a small first step choose the widgets, sends the model
those alone, checks the answer and sends back once or twice what the program
cannot use. `secondLook` then shows the model its own screen as drawn, in
words, and lets it send the screen again. Both only make what to send and
read what comes back: the call to a model is yours.

### Does your model do it well?

`trial/` holds a test of that: 94 one-sentence requests over made-up data,
each with what an answer must have, and the scoring. An answer is right when
it has the form asked for, its data fits, it is drawn with nothing wrong,
every number on it is in the data, and it shows what the request must have.
The kit reaches no model; you hand it yours as a file that exports `ask`:

```
npm run build && npm run demo:build
npm run trial -- --model=./my-model.mjs --out=answers --shots=pictures
```

`npm run trial -- --model=tools/trial/stand-in.mjs` runs it against a
stand-in with no model in it. [The trial's own page](trial/README.md) has the
sets, the options, what is counted beside the score, and the same from a
program of your own (`runTrial`, `scoreAnswer`).

### Check what was drawn

```ts
import { installAudit, readRules } from "lcars-ai-composer";
import slate from "lcars-ai-composer/themes/slate.rules.json";

installAudit(readRules(slate));
```

Then `lcarsAudit()` in the browser's console lists what is wrong on the
screen: words that are cut off, pieces of different colours that touch, any
piece that is not the colour its rule gives it, a frame whose arm is too
narrow or too wide beside its bar, and a two-band frame with its bands too
much alike. An empty list means it found nothing.

`npm run demo:build && npm run screens:check` runs it on every screen of the
demo in all five themes, in a Chrome without a window: the fixed screen, the
reactive one, the pieces, each widget's sheet, and the seven described screens
at three sizes of display.

## What is here

| Folder | Contents |
|---|---|
| `src/` | The parts, the structure they are drawn with (`lcars.css`, which names no colour), and the check |
| `src/composer/` | A screen from a description: the check of an answer, the pointers into its data, the arranger, and the screen it draws |
| `src/trial/` | The trial's scoring and its runner, which takes a model and a drawing of yours |
| `themes/` | For each theme, its colour rules, the stylesheet written from them, and what the theme draws of its own by hand |
| `rules/` | Each theme's colour rules as a page, and [how frames face, close and divide](rules/frames.md) |
| `demo/` | A fixed screen, a reactive one, the pieces, the widgets, and seven screens drawn from a description, all on invented data |
| `tools/` | The repository's own checks, the scripts that measure colours and write the themes, the bench that measures each widget's room (`room.mjs`, with a headless browser in `screens/`), and the trial's commands (`trial/`) |
| `guide/widgets/` | Each widget's page and the schema of its data |
| `guide/inference.json` | For every widget and the framing, whether a program can drive it alone or a model is needed, for a program to read |
| `guide/composer/` | The pages a language model reads before it writes a description of a screen |
| `trial/` | A test for a model of your own: one-sentence requests over made-up data, and how an answer is scored |

## Where it comes from

This is a fan-made kit. It is inspired by the LCARS displays that Michael
Okuda and the Star Trek art departments designed, and it copies nothing from
them: no artwork, footage, logos, sounds or fonts. It also copies nothing
from any other LCARS project. Every file here was written for this project.
See [NOTICE](NOTICE) for the full statement, and
[CONTRIBUTING.md](CONTRIBUTING.md) for the rules that keep it true.

The credit belongs to the people who drew the original. Michael Okuda created
LCARS for *Star Trek: The Next Generation*. The grey look that the `slate`
theme follows is from *Star Trek: Picard*: Andrew Jarvis led its design, with
Chris Kieffer, Noah Schloss, Martin Garner, Seth Molson and Casey Feldt,
under the direction of Michael Okuda and the production designer Dave Blass,
and Sean Tourangeau drew the credits art its colours were measured on. The
purple look that `violet` follows was drawn at Wardenlight Studio, whose
published sheets name Dominique Rossier as their designer. None of them took
part in this kit or endorses it. [NOTICE](NOTICE) says who did
what.

## Fonts and sounds

The repository holds no font file and no sound file, and neither does what it
builds. The parts are drawn for a condensed typeface. Antonio, which is under
the SIL Open Font License, suits them, and you install it yourself. To use
another, set `--lcars-font`.

## Working on it

```
npm install
npm run check
```

`npm run check` runs the typecheck, React's rules for hooks (`npm run
lint`), the build, the tests, the colour check and the two checks described
in [CONTRIBUTING.md](CONTRIBUTING.md). A theme's
stylesheet and its page are never edited by hand: change its rules, then run
`npm run colours:css` and `npm run colours:rules`.

## Licence

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
