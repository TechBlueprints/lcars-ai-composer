# Two-band frame

A frame whose arm is two bands that turn each corner together: the
frame's colour outside, and the same colour darker inside, a hairline
apart. The outer band is cut into blocks, one for each part of what the
frame holds, and the inner band breaks where they break. It knows no
subject: it holds rows or another widget, as any frame does.

Part: `src/widgets/BandFrame.tsx` (`BandFrame`), which is
the kit's `Frame` with `bands` set (`src/chrome.tsx`).
Data: `band-frame.schema.json`. Demos: `demo/widgets/BandFrame.demo.tsx`, drawn at
`/?screen=widgets&widget=BandFrame`.

## Does it need a model?

**Procedural.** It is filled as any frame is. Whether to use one is for
a person to ask for, and nothing in the data decides it.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Two examples, both in the grey look of the 25th century
(`rules/frames.md`, rule 11, has the measures). One is filmed: a
console shot close and at an angle, with a lighter band outside a darker
one round its main panel. The other is a flat drawing of unknown source
that the owner sent on 2026-12-26: two bands of 47 and 45 px, 2 px
apart, each with its own thin bar at the top and the foot, broken twice
across both bands at the same heights.

Taken: two bands of one colour at two strengths, one corner, one bar
each, breaks across both together. Not taken: the block that stands on
the top bar of the drawing; its hairline breaks (ours are a block's gap,
as everywhere in the kit).

## How it is drawn here

- **Sizing.** The wider band is at least 1.8 times the narrower. That is
  the owner's rule: "The ratio should never be less than 1.8:1 unless
  specified by a person", of "Two bands, one frame". The proportion is
  not data. A frame drawn nearer than 1.8 names the person who said so
  (`ratio` with `ratioBy`); nothing that arranges screens sets it.
- The outer band is the wide one and holds the blocks and their words.
  Its bar is the bar and holds the title and the note.
- The inner band's bar is a thinner strip, 0.6 of the bar, under the top
  bar and over the bottom one.
- The arm is 21.3vh for both bands: 13.5 and 7.5 with 0.3 between. Each
  band is two to four times its own bar, which allows 15.1vh to 27.7vh.
- **Breakdown.** The blocks are the arm stack's (`arm-stack.md`). Each
  block's stretch of the inner band is the block again without its
  words, half way down to the ground, so the two bands break together
  and a block in a state takes its stretch with it.

## Colour roles

Corners, bars and blocks: what the frame is about, as in any frame. The
inner band is that same colour half way down to the ground, never a
colour of its own.

## What it does at the limits

- Title up to 32 letters, note up to 18: smaller where the bar is short,
  then on two lines. Always shown, never cut (until 2026-12-26 a title
  too long for its bar was left out).
- More blocks than rows: the last one counts the rest, as in the arm stack.
- One block fills the arm.
- Not built: such a frame open at one end.

## Room

At least 62 vh wide and 42 high. The arm takes 21 vh of the width, twice
a plain frame's: use it where the frame has that to spare.

## For the model

It is a look and says nothing: use it where a person asks for it, in the
grey look (`rules/frames.md`, rule 11; proposed, waiting for the owner's
yes). It is not offered to a model that describes a whole screen
(`src/composer/names.ts`). Do not use it to mark a state; a state is a
colour.

- `title`: what the frame holds, in two or three words.
- `blocks`: 2 to 4 blocks, each with a `label` of one short word and
  `rows`. The rows should add up to the rows of the pane.
- `state` only where a part has something to say.

One example:

```json
{
  "title": "Tanks",
  "note": "Read 14:20",
  "blocks": [
    { "id": "fresh", "label": "Fresh", "rows": 4 },
    { "id": "grey", "label": "Grey", "rows": 4 },
    { "id": "black", "label": "Black", "rows": 3 }
  ]
}
```
