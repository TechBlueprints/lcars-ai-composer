# Flat scale

A reading along a wide scale that lies on its side, for a place much
wider than it is high. A bar runs from the left post to the reading, where
a pointer stands on it. The ranges that are good, worth watching and bad
lie under the bar, ticks and figures under those. Pointers from below mark
other places on the same scale: a limit, where it was, a stop on the way.
It knows no particular subject: a pressure, a road, a day, a tank.

It takes the same scales as the zone scale, which stands upright. Where
the place is wide and low use this one; where it is high, the zone scale.

Part: `src/widgets/FlatScale.tsx` (`FlatScale`).
Data: `flat-scale.schema.json`. Demos: `demo/widgets/FlatScale.demo.tsx`, drawn at
`/?screen=widgets&widget=FlatScale`.

## Does it need a model?

**Procedural.** A reading is placed on a scale whose ends and ranges are
set once, and the marks are other figures from the data.

## What was filmed

Two monitors of the 2002 film, on frames that are kept outside the
repository. H is the height of the first one's end posts, 86 pixels on the
enlarged crop.

| What | Measured |
|---|---|
| The first, a protection reading at 70 % | 5.2 H long between two end posts, each 0.2 H thick |
| Its bar | 0.24 H high, in the upper half, in the state's red, from the left post to the reading |
| The pointer | A cap 0.3 H wide on a stem, at the bar's end, pale yellow, standing as high as the posts |
| The ranges | A band 0.27 H high under the bar: red to 43 %, grey to 70 %, tan to the end |
| Its steps | Ticks above the bar and a pale dot under the band at every tenth |
| The figure | 0.8 H high, right of the scale; a title over it |
| The second, two scales over a graph | Two thin lines the whole width of the frame, each with short ticks under it and one white triangle pointing down at a place |

What is taken: end posts, bar, capped pointer, band of ranges, ticks at
even steps, the figure at the right as high as the scale, the name over
it, a triangle for a place on the scale.

What is ours: the figures under the ticks (his dots say nothing); the
triangles come from below, so that they are not taken for the reading;
their names; that the reading takes the state of the range it stands in,
as on the zone scale.

## The recipe

To draw one, with H the height of the posts:

1. Write the name over the scale and the reading at its right, 0.95 H high.
2. Stand a post at each end. Between them draw a hairline at 0.35 H and
   along it a bar 0.3 H high from the left post to the reading, in the
   reading's state.
3. Stand a white cap 1.5 vh wide on a stem at the bar's end, from the
   posts' top to the bar's foot.
4. Under the bar, with ground between, draw the ranges as a band 0.2 H
   high, each in its state's colour, the good one grey, 2 pixels of ground
   between two of them.
5. Hang ticks under the band, a longer one with a figure at each round step.
6. For each other place set a small triangle under the band pointing up,
   its name in the figures' line. A figure that would touch a name goes.

**Checked against:** the first monitor's scale drawn from the same reading
and ranges. The same: posts, bar, cap on a stem, band in three ranges, the
figure's place and height.

**What still differs:** ours is longer for its height (as wide as its
place); steps are figures, not dots; the good range is grey, as on every
scale here, where the film's is tan.

## Colour roles

The bar is `lc-blk value` with the reading's state. Ranges take `--state`,
a good or an off one `--guide`. Posts `--tick`, long ticks and figures
`--leader`, the pointer `--bright`, other places `--edge` or their state.

## What it does at the limits

| Data | What is drawn |
|---|---|
| No reading (`null`) | The scale with no bar and no pointer, `--` at the right. |
| A reading past an end | The bar to that end; the figure says what it is. It takes the end range's state. |
| Ranges out of order, over each other, past an end | Put in order and cut to the scale, as the zone scale does. |
| No ranges | One grey band; the reading is at rest. |
| A figure that would touch a place's name, or two names | The name asked first is drawn, the rest are not; every triangle and tick stays. |
| A long name or reading | The name smaller, then on two small lines; the reading on one line, as small as it must be. Never cut. |
| Less than 6.6 vh a scale | The figures and names under the scales go. |
| Less than 4.4 vh a scale | The first scales, and a line that says how many more, in the worst of their states. |

## Room

Two rows for each scale, at least 45 vh wide; it wants 80.

## For the model

Use a flat scale for one to four readings that have a least and a most,
where the place is wide and low, or where other places on the same scale
matter as much as the reading: miles driven, with the stops; a pressure,
with its regulator. For a share of a whole cut into parts use a split
band. For several readings side by side in a high place use a zone scale.

- `scales`: `name`, `value`, `unit`, `min` and `max` as they are measured.
- `zones`: only where a place on the scale is good or bad. Together they
  cover the scale.
- `marks`: up to four other places, `at` in the scale's unit, the most
  important first, a word or two each.

Example:

```json
{
  "scales": [
    {
      "name": "Miles to the pass",
      "value": 212,
      "max": 410,
      "marks": [
        { "at": 188, "label": "Fuel" },
        { "at": 305, "label": "Lunch" },
        { "at": 402, "label": "Camp", "state": "active" }
      ]
    }
  ]
}
```

## Where seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Seen on two monitors of one film. Sure of the first one's proportions,
which rest on one blurred crop, to about a twentieth of H. On the second
only the parts were read, not their sizes.
