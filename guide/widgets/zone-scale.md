# Zone scale

Upright scales side by side, each with one reading and the ranges that
are good, worth watching and bad marked beside it. A column stands up to
the reading under a white cap, a bracket runs beside it for each range in
that range's colour, and ticks and figures give the scale. The reading's
own state is read off the ranges and never given, so the colours cannot
disagree with the figure. It knows no particular subject: a fridge, a
tyre, a battery, a room's damp.

The kit's own gauge marks one range. Use that for a store that fills and
empties; use this where a reading can be wrong on both sides.

Part: `src/widgets/ZoneScale.tsx` (`ZoneScale`).
Data: `zone-scale.schema.json`. Demos: `demo/widgets/ZoneScale.demo.tsx`, drawn at
`/?screen=widgets&widget=ZoneScale`.

## Does it need a model?

**Procedural.** A reading stands on a scale whose ranges and their words
are set once, and its state is read off the ranges.

## What was filmed

One source: a scale at the left of a screen in the eighth episode of the
third season, counted in the
browser on a capture 1920 pixels wide. No copy of it was kept. S is the
height from the figure 00 to the figure 100: 294 pixels, over a third of
the picture's height.

| What | Counted |
|---|---|
| The ranges | Five, one over another, 2 to 4 pixels apart: red from 78 to 97, salmon from 67 to 77, blue-green from 37 to 65, salmon from 20 to 36, grey from 0 to 19. |
| A range's shape | A bracket: an upright 5 pixels wide with a thin foot 9 pixels long at each end, the feet pointing at the column. The grey one is a plain bar, wider, with no feet. |
| The column | 12 pixels wide (0.041 S), 6 pixels left of the brackets. It starts under the figure 00 and stands up to the reading. |
| Its colour | One blue-green in three strengths: brightest for 0.12 S under the reading, half as light to 0.28 S, a fifth as light under that. |
| The cap | A white ellipse 45 by 13 pixels (0.15 by 0.044 S) with its middle at 64, over the column and the brackets. |
| The scale | Two grey rails, 5 pixels each, right of the brackets. Ticks on the second one every 2 units, 6 pixels long, and 13 at every ten, with a figure. |
| Over and under it | A figure in a header block above, a larger figure at the foot with a small square lamp at the left. |

What is taken: the brackets and the order of their colours, the plain
grey bar, the column and its three strengths, the cap, the two rails, the
ticks, a figure and a lamp at the foot.

What is ours: that the reading takes the state of the range it stands in;
the word beside each range; several scales side by side, each with its
own name, unit and ends.

## The recipe

To draw one, with S the height from the least to the greatest and
u = S / 294:

1. Draw two upright rails in mid greys, 4 u wide, 9 u apart from edge to
   edge of the same side.
2. On the outer side of the second rail draw a tick 6 u long at every
   small step and 13 u long at every figure. Set the figures after them,
   a digit-high gap apart, no closer than one and a half times their own
   height. Pick the figures' step from 1, 2 or 5 times a power of ten.
3. On the inner side of the first rail draw each range from its lower to
   its upper end as a bracket 9 u wide, its feet pointing away from the
   rail, in the range's state colour. Leave 3 pixels between two ranges.
   Draw a range that means "off" as a plain grey bar 11 u wide.
4. 2 u further in, draw the column, 12 u wide, from just under the least
   up to the reading. All well: full strength for 0.12 S under the
   reading, about 70 % mixed with the ground to 0.28 S, about 50 % under
   that. In a state: that state's colour from end to end.
5. Set a white ellipse 45 u by 13 u over the column with its middle at
   the reading. It may lie over the brackets and never over the ticks.
6. Put the name on a block over the scale, and the reading under it in
   the largest lettering there, with a small lamp at the other end. Name,
   lamp and reading take the state of the range the reading stands in.
7. Where there is room, write each range's word at the middle of its
   range, after the figures, in a grey; the reading's own range in its
   state colour.

**Checked against:** the filmed ranges and level given to the part and
read back off our own picture (365 pixels from 00 to 100). Red 78.4 to
96.4 (filmed 78 to 97), salmon 67.4 to 76.4 and 20.3 to 35.6 (67 to 77,
20 to 36), blue from 37.3 (37), cap at 63.8 (64), column 0.041 S wide
(0.041).

**What still differs:**

- The cap has a thin ring of the ground round it, so that white never
  touches a colour. Filmed, it lies straight on them.
- Under about 29 vh of height ours stops getting narrower, so that it can
  be read from across a room. A short scale is stouter than the filmed one.
- The figure in the header block above is a name here.

**Where it fails:** the recipe rests on one scale on one screen, with its
reading in the good range. What the column does in another range was not
filmed: that it takes the range's colour, and all of it, is ours. Nothing
was held back to test it on.

## How it is drawn here

- A grid item of a frame's body, five rows high or more: a row for the
  names, a row for the readings, the scales between them. In less it is
  names and readings alone.
- Each scale is as wide as its share of the frame, up to 28 vh.
- The figures are worked out from the height, so they are never too close
  to read. A `step` that is too close is replaced. A scale too low for
  two figures has its greatest alone.

## Colour roles

The name: `lc-blk gauge-head` with the state. The reading: a boxed figure
(`lc-scale-readout`), whose words and square both say the state: the
figure is what is read from across a room. A range: `--state` of its own state; one that is off
`--guide`. The column: `--state` of the reading. The cap: `--bright`.
Rails and ticks: `--guide` to `--leader`. Figures `--note`; the name of a range the
reading is not in `--tick`, of the one it is in the state's words.

## What it does at the limits

| Data | What is drawn |
|---|---|
| One scale | 28 vh wide at the most; the rest of the frame stays empty. |
| Six scales (the most) | They share the width. More than six: the rest are left out. |
| Less than 9 vh of width for each | The first of them, and how many are left out (`+2 more`) in the colour of the worst state among those. |
| Less than 20 vh of height | No scale: each name over its reading, both in the reading's state. Less than 7 vh: beside it. |
| A long name or reading | The name smaller, then on lines; the reading on one line, as small as it must be. Never cut. |
| No room for the ranges' words | All of them are left out. Where two would lie over each other, the reading's own is kept, then the longer range's. |
| `value` null | The scale and its ranges with no column and no cap; the reading is `--`; name and lamp off. |
| A reading past an end | The cap stands at that end and takes that end's range. The figure under it is the true one. |
| Ranges out of order | Put in order. |
| Ranges that overlap | The one that starts lower keeps its length; the next starts where it ends. |
| A range past an end | Cut at the end. |
| A gap between ranges | Nothing beside the scale there. A reading in it counts as good. |
| `max` not greater than `min` | A scale one unit long. |
| A reading of 100 or more | One digit after the point; of 1000 or more, none. |
| A range written from its upper end to its lower | The same range. It used to be left out without a word, and a reading outside the good range then looked well. |

## Room

Five rows of a frame at least, six or more to read it well. 9 vh of width
for each scale at least; 22 vh to have the ranges' words. In less than
that it still says every reading and its state, but not how far the
limit is.

## For the model

Use a zone scale for a reading that has a good range with limits on it,
above all where it can be wrong on both sides: the temperature of a
fridge, tyre pressure, battery volts, humidity. Use the kit's gauge for a
store that only fills and empties, and a row with a figure where nobody
needs to see how far the limit is.

- `scales`: one to six readings, the one that matters most first. Give
  each its own `unit`, `min` and `max`.
- `min` and `max`: the ends. Choose them so that the good range is
  between a quarter and a half of the scale, and at round numbers: 20 to
  60 for a fridge in °F, not 0 to 212.
- `zones`: every range between the ends, with no gap and no overlap.
  `normal` for good, `warning` for worth watching, `crisis` for bad. Use
  `idle` for the part where the thing is simply off. Give each a `label`
  of a word or two that says what it means for the owner: "Freezing", not
  "Low".
- Do not say what state the reading is in. The scale works it out.
- `value`: the reading; `null` when there is none.

Example:

```json
{
  "scales": [
    {
      "name": "Fridge",
      "value": 38,
      "unit": "°",
      "min": 20,
      "max": 60,
      "zones": [
        { "from": 45, "to": 60, "state": "crisis", "label": "Too warm" },
        { "from": 41, "to": 45, "state": "warning", "label": "Warm" },
        { "from": 34, "to": 41, "state": "normal", "label": "Safe" },
        { "from": 20, "to": 34, "state": "crisis", "label": "Freezing" }
      ]
    },
    {
      "name": "Humidity",
      "value": 71,
      "unit": "%",
      "zones": [
        { "from": 80, "to": 100, "state": "crisis", "label": "Wet" },
        { "from": 65, "to": 80, "state": "warning", "label": "Damp" },
        { "from": 30, "to": 65, "state": "normal", "label": "Good" },
        { "from": 0, "to": 30, "state": "warning", "label": "Dry" }
      ]
    }
  ]
}
```

## Where seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Seen once, on one filmed screen. Sure of the shapes, the ranges' order
and the shares; a filmed frame is graded, so its colours give a kind and
not a value.
