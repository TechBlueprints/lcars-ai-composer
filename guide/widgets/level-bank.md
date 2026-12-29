# Level bank

A bank of thin upright sliders side by side in one frame, one for each
of many readings of one kind: each a stem with a foot, a cap that stands
at the reading's level, and a small lamp in the cap that takes the
reading's state. One slider can be the chosen one. It knows no
particular subject: the cells of a battery, the hours of a forecast, the
sites of a campground.

Part: `src/widgets/LevelBank.tsx` (`LevelBank`).
Data: `level-bank.schema.json`. Demos: `demo/widgets/LevelBank.demo.tsx`, drawn at
`/?screen=widgets&widget=LevelBank`.

## Does it need a model?

**Procedural.** There is one slider for each reading in a list, in the
list's own order, and states follow limits set once.

## What the designer drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/25th-century-lcars (`CNC_Map-4K.png`).

One source: the console beside the lead designer's star chart (AJ; 2500 by 1406). All sizes are in
S, the height of the black well (70 pixels).

| What | Measured |
|---|---|
| The frame | A pale piece round the well: bars 0.13 S thick above and below, 0.115 S at the free end, its outer corners rounded by about 0.13 S. At the other end it runs into the console's spine. |
| The well | Black, 1 S high and 3.4 S long, corners rounded by 0.07 S. |
| How many | 21 sliders, one every 0.152 S, the first 0.085 S in from the well's end. |
| A slider | A dark slate stem 0.2 of the pitch wide. At its top a cap 0.66 of the pitch wide and 0.25 S high, its top a half round, 0.04 S under the well's top. At its bottom a foot 0.47 of the pitch wide and 0.17 S high, 0.07 S above the well's bottom. |
| The lamp | A red dot 0.43 of the cap across, in the round of the cap. Every slider has one. |
| The chosen one | One slider of the 21, the nineteenth, is drawn in a lighter grey-blue, stem, cap and foot. Its lamp is the same red. |
| Levels | Every cap stands at the top. Nothing on the picture shows a cap anywhere else. |
| Lettering | None on or under the bank. |
| Colours | Frame pale `#98a0b5`, slider `#232c3f`, chosen slider about `#485877`, lamp `#e51400`, well black. |

What is taken: the frame and well, the slider's three pieces and their
proportions, the pitch, the lamp in the cap, the lighter chosen slider.

What is ours: the cap moves. It rests on the foot at the least reading
and stands at the measured place at the greatest, so 0.47 S of travel.
The lamp takes the reading's state colour and is not always red. The
bottom bar can carry a label under each slider.

## The recipe

To draw one, with S the well's height and P the pitch (0.152 S):

1. Draw a pale frame: 0.13 S above and below a well 1 S high, 0.115 S
   at each end, rounded at its free end. Make the well black, as long as
   the sliders need: their number times P, plus 0.085 S at each end.
2. For each reading, in the readings' own order, one slider every P.
3. Draw its stem 0.2 P wide, from 0.1 S under the top to 0.07 S above
   the bottom, in the darkest grey.
4. Draw its foot 0.47 P wide and 0.17 S high at the bottom of the stem.
5. Draw its cap 0.66 P wide and 0.25 S high with a half-round top. Its
   top stands 0.04 S under the well's top for the greatest reading and
   0.51 S under it for the least, in proportion between.
6. Put a lamp 0.43 of the cap across in the round of the cap, in the
   colour of the reading's state.
7. Draw the chosen slider, all three pieces, in a lighter grey.
8. Where sliders have names, thicken the bottom bar to 0.2 S and set a
   one-to-three-character label under each slider, dark on the bar.

**Checked against:** his arrangement drawn with the part (21 sliders,
all at the top, the nineteenth chosen, no labels) set beside his. Ours
at a well of 162 pixels: a slider every 24.75 pixels, 0.153 S, where his
is 0.152 S; frame bars, cap, foot and lamp in the same shares by
construction.

**What still differs:**

- His lamps are red on every slider. Ours at rest are the theme's
  reading colour, because this theme keeps orange-red for trouble.
- His sliders are one dark slate, 1.4 to 1 against the well. Ours are a
  grey two steps lighter with a darker stem, so that a cap's place can
  be read.
- His frame joins a spine at one end. Ours ends square there.

**Where it fails:** the recipe rests on one picture, in which every cap
is at the top. That a cap's height is a level is our reading; nothing
was held back to test it on, and no filmed frame shows the bank moving.

## How it is drawn here

- A grid item of a frame's body, three rows high or more. Every size
  follows the height it is given; in a room higher than it is wide, the
  width: S is 1.1 of it at the most.
- The frame is a value block; it is only as long as its sliders need.
- With more sliders than fit at the measured pitch, the pitch shrinks
  to fit the room and every piece shrinks with it.

## Colour roles

The frame: `lc-blk value`. The well: `--ground`. Stem `--vacant`, cap and
foot `--grid`, the chosen slider `--leader`. A lamp: `--state` of its
reading's state. Labels: the frame's own lettering colour.

## What it does at the limits

| Data | What is drawn |
|---|---|
| Four sliders (the fewest) | They keep their size; the frame is short. |
| 32 sliders (the most) in a narrow frame | The pitch shrinks to fit; nothing is cut. More than 32: the rest are left out. |
| Sliders too close together, or a bar too low, for letters 1.25 vh high | All labels are given up; the bottom bar goes back to 0.13 S. |
| A label | Its box is a little higher than its letters, 1.3 of them, so nothing of a figure is cut at the foot. |
| A label longer than three characters | Its first three. |
| `value` null | Stem and foot with no cap and no lamp. |
| A value outside `min` to `max` | Drawn at the nearer end. |
| `max` not greater than `min` | Every cap at the foot. |
| Labels on some sliders only | Drawn where given; the others stay bare. |

## Room

Three rows of a frame at least. Its length is its own: about 0.19 of its
height for each slider, plus half its height.

## For the model

Use a level bank when there are many readings of one kind in a fixed
order (six to thirty-two) and the reader should see at a glance which
stand out: the cells of a battery, the chance of rain hour by hour, the
load on each circuit. It shows no figures: put the figure for the chosen
slider, or the least and greatest, in a row beside it. For five readings
or fewer, use rows with levels. Never mix kinds or units in one bank.

- `levels`: one per reading, in the readings' own order. `value` is the
  reading itself; give `null` where there is none.
- `min` and `max`: the range a slider covers. Choose them so that the
  readings spread: for cell voltages near 3.3, a range of 3.0 to 3.5,
  not 0 to 100.
- `state` on a level only when that reading is in a state: `crisis` for
  one in trouble, `warning` for one to watch.
- `label`: a number or a code of at most three characters. Label every
  slider, or every second or third in a long run of hours.
- `chosen`: the index of the one reading a readout beside the bank is
  showing, counted from 0.

Example:

```json
{
  "min": 3.0,
  "max": 3.5,
  "chosen": 2,
  "levels": [
    { "value": 3.31, "label": "01" },
    { "value": 3.32, "label": "02" },
    { "value": 3.19, "label": "03", "state": "crisis" },
    { "value": 3.31, "label": "04" },
    { "value": 3.42, "label": "05", "state": "warning" },
    { "value": null, "label": "06" }
  ]
}
```

## Where seen, and how sure

Seen once, on the look's lead designer's own star chart. Not found on a
filmed screen. Sure of the measurements; that it shows levels is our
reading of it.
