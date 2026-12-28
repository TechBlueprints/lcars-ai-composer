# Step slider

A bar a finger sets in steps: tick marks at each step, filled from its
start up to a round knob, with a label block that names it and a value
block that says where it stands. For a brightness, a volume, a fan
speed, a temperature wanted. It knows no particular subject.

Part: `src/widgets/StepSlider.tsx` (`StepSlider`).
Data: `step-slider.schema.json`. Demos: `demo/widgets/StepSlider.demo.tsx`, drawn at
`/?screen=widgets&widget=StepSlider`.

## Does it need a model?

**Procedural.** The steps and the name are set when the screen is made,
and where it stands is the setting itself.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/25th-century-lcars (`CNC_Map-4K.png`).

| Where | What | Measured |
|---|---|---|
| Consoles of the grey look, filmed (the credits reel) | A horizontal bar with tick marks, a fill from the left and a round knob at the fill's end | Nothing: filmed, small |
| The sidebar of a chart screen of the grey look, flat (AJ) | A bank of upright faders on thin tracks | Tracks 0.11 of a block wide at a pitch of 0.4: a different part (the level bank) |

What stays the same: a thin rail, a knob much taller than the rail, the
part before the knob lit and the part after dark, ticks at even steps.
No flat picture of the horizontal one, so its proportions are ours.

## How it is drawn here

- One row of a frame's body: the label block, the bar, the value block.
  Given more rows than one it keeps the first and stays one row high:
  over several rows its blocks were slabs and its rail higher than its
  knob (mended 2026-12-26).
- *Ours:* the rail is a third of the row high; the knob is round,
  four fifths of the row; a tick stands under the rail at each step.
- The knob's middle runs from half a knob in at one end to half a knob in
  at the other, so it never leaves the rail. The rail is filled from its
  start to the knob.
- With `onChange` it is a control: a touch or a drag anywhere on the row's
  bar sets the nearest step (the whole row's height takes the touch, not
  the knob alone), and the arrow keys, Home and End move it. Without, it
  only shows.
- `disabled`: every piece dark, and no touch.
- A label and a value are never cut (the owner, 2026-12-26: "yes. It
  either needs to shrink text, wrap lines, or put a different bar around
  it. shrinking text could be reducing words, abbreviation, or a smaller
  font.") A long label has at most three tenths of the width: it is
  drawn smaller, down to 0.6 of its size, then on two lines in its
  block. A value has at most 0.36 of the width and does the same. Where
  neither holds the words they stand on one line, as small as they must
  be (down to a tenth of the usual size), and whole. No label, no value:
  the bar alone.
- `at` outside the steps is held at the nearest end.
- The label's, the bar's and the value's least widths hang off the row's
  height. In a row much higher than usual each is held to three tenths of
  the row's width (the violet look's wider value block to 32 %), so that
  together they are never wider than the row. Before 2026-12-26 a high
  row in a narrow column pushed the value's figure out of its block.

## Colour roles

The rail is a block that is off. The fill is a value block in the
slider's state. The knob is a block in use, and a key (a label block
that takes a touch) when it can be set. On a slider that only shows and
is in a state (concern, caution, serious, alert, waiting) the knob is in
that state too, as the fill it stands in is: the two touch and are one
piece. Before this the knob was always "in use"; a theme that hands a
block's colour down to what is in it (Ziggy) drew it in the state's
colour all the same, which its check reported. The label is a label block, the
value a value block in the slider's state. Ticks are a mid grey
(`--tick`). Nothing of its own.

## Room

One row. Least width 40 vh with a label and a value, 20 vh bare.

## For the model

Use a step slider where a person sets one thing along a short scale by
touch: a light's brightness, a fan's speed, a wanted temperature. Only
on a screen that is touched, unless it is there to show a setting. For
on or off use switch rows; for one of a few named things use capsules;
to show a level that nobody sets use a bar gauge or a big figure.

- `steps`: how many places it can stand at: 11 for tenths, 4 for off,
  low, mid, high. Thirteen at most.
- `at`: where it stands, counted from 0.
- `label`: what it sets, one word if it can be: `Cabin`, `Fan`.
- `value`: where it stands as a person reads it: `70 %`, `Low`, `68 F`.
  Six characters at most.
- `disabled`: it cannot be set now.
- `state`: leave out; `warning` when its setting wants attention.

Example:

```json
{ "label": "Cabin", "steps": 11, "at": 7, "value": "70 %" }
```
