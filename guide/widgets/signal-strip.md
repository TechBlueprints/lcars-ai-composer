# Signal strip

A wide, low graph on a hairline grid: one or two traces of a reading over
time, under a thin caption bar that carries a tag, the reading's name, a
few indicator squares and the latest figure. It knows no particular
subject: a voltage, a temperature, a signal, a tank.

Part: `src/widgets/SignalStrip.tsx` (`SignalStrip`).
Data: `signal-strip.schema.json`. Demos: `demo/widgets/SignalStrip.demo.tsx`, drawn at
`/?screen=widgets&widget=SignalStrip`.

## Does it need a model?

**Procedural.** It draws one reading over time as it was taken, on a
range set once, with the newest value beside it.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 1).

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Credit still of a communications screen, grey look (ST) | A wave on a grid, with a caption bar above | Graph 11.7 × 2.5 M; grid 10 across by 8 up, pitch 1.15 × 0.31 M, hairlines 1 px; caption bar 0.48 M high; tag 1.3 M wide; indicator squares 0.27 M at a pitch of 0.4 M |
| The same screen in the classic colours | The same | The same |

What stays the same: the graph is four to five times as wide as high;
the grid is hairlines, much quieter than the trace; grid cells are wide
and low (about 3.7 to 1); the caption bar is half a block high and holds
a small block at its start and small squares at its end. What varies:
nothing seen, there is one strip in two colourings.

## How it is drawn here

- It takes the rows it is given, two or more. The caption bar is half a
  row; the graph has the rest, on the panel colour.
- The grid is always ten by eight, hairlines.
- The first series is the reading: a trace 0.35 vh thick in its state's
  colour. A second series is what it is compared with: thinner, in a
  quiet grey, drawn behind.
- The scale runs from `min` to `max`; left out, from the readings' own
  least to most with a little air. Readings outside the scale are held
  at its edge.
- Up to 240 readings a series; more are dropped from the old end. Fewer
  than two: the grid alone, with words that say so.
- A long name is drawn smaller, then on two lines. If it is still too long
  the block at the start, the reading and the squares give way step by
  step and all of them get smaller together. Nothing is cut. Up to six
  indicator squares.

## Colour roles

The trace is the state's colour (`--state`); the second trace and the name
are quiet greys (`--note`); the grid is the darkest grey (`--grid`) on
the panel colour (`--panel-fill`); the tag is a label block; the squares
are value blocks, in use or idle; the latest figure is the data colour
(`--reading`). Nothing of its own.

## Room

Least 2 rows, wanted 3, most 5. Least width 30 vh.

## For the model

Use a signal strip to show how one reading has moved over a stretch of
time, when its shape matters more than any single value: a day of
battery voltage, a night of temperature, an hour of signal. For a single
value use a big figure or a row.

- `series[0].values`: the readings, oldest first, evenly spaced in time.
  24 to 120 is plenty.
- `series[1]`: only a second reading in the same unit, to compare.
- `min`, `max`: set them when the reading has a known range (0 and 100
  for a percentage), so that a flat day looks flat.
- `title`: what is graphed and over how long, under 30 characters.
- `tag`: a short code or word for the source.
- `now`: the latest value with its unit, as text.
- `lamps`: only for a few on or off facts about the source; else omit.
- `series[].state`: the reading's state now.

Example:

```json
{
  "tag": "DC 01",
  "title": "House bank, volts, last day",
  "now": "13.2 V",
  "min": 12,
  "max": 14,
  "series": [{ "id": "v", "values": [12.9, 13.1, 13.3, 13.2, 12.8, 12.6, 12.7, 13.0, 13.2] }]
}
```
