# Big figure

One number drawn large, with its unit in a small block at its side, a
line saying what it counts, and a short row of segment blocks that fill
as the number rises. For the one reading a frame is about: a level, a
count, a distance, a time left. It knows no particular subject.

Part: `src/widgets/BigFigure.tsx` (`BigFigure`).
Data: `big-figure.schema.json`. Demos: `demo/widgets/BigFigure.demo.tsx`, drawn at
`/?screen=widgets&widget=BigFigure`.

## Does it need a model?

**Procedural.** It is one reading with its unit, and its level and state
follow a range and limits set once. Only a figure nobody has written a
rule for, such as when to leave, has to be worked out by a model first.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 1).

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Credit still of a communications screen, grey look (ST) | Three numerals in a row, each followed by segment blocks, closed by a bracket bar | Numeral 1.05 M high; segment 0.45 × 1 M at a pitch of 0.69 M (gap 0.22 M); up to four segments; numerals 1.45 M apart; closing bar 1.2 M wide |
| A slab set in a floor, filmed, the first season's light blue | A three-digit numeral with a small code block at its top right under a short bar | By eye: numeral about 2.3 times the code block's height; the block level with the numeral's top |
| Credits reel, one filmed frame (grey look) | Groups of numerals beside a column of segments | Not measured |

What stays the same: the numeral's capitals are as tall as the segment
blocks beside it; the segments are upright blocks, each less than half as
wide as it is tall, with a gap of half their width; lit segments come
first, unlit ones are the off colour; the unit or code is a small block
attached to the numeral's top, never under it. What varies: one numeral
or several in a row; two to four segments; whether a line of small print
names it.

## How it is drawn here

- Height: the rows it is given (two by default). The figure's capitals are
  as tall as that. A segment is 0.45 of the height wide, gaps 0.2.
- The unit block is 0.43 of the height, at the top beside the figure. The
  line that says what it counts is small print under it, on as many
  lines as it needs. One row high, the unit and the line stand side by
  side; a unit with no line beside it has that side to itself (before
  2026-12-27 a four-letter unit alone was squeezed to letters too small
  to read).
- When room is short the segments give way first (down to thin bars),
  then the figure is drawn smaller, as small as it must be, never cut.
  With segments beside it it takes at most 46% of the width.
  The figure keeps that share, so in a very narrow frame the unit and the
  line are what gets small.
- Nothing is cut (the owner, 2026-12-26: "yes. It either needs to shrink
  text, wrap lines, or put a different bar around it. shrinking text
  could be reducing words, abbreviation, or a smaller font.") The line
  takes the lines it needs in the height the unit leaves, and smaller
  letters only where those are higher than that. The unit stays on one
  line and is drawn smaller to fit its block. They are fitted together,
  since both stand in a box as wide as they make it.
- `level` sets how many segments are lit: `round(level × segments)`. No
  `level`, no segments.
- An empty `value` draws two dashes.
- *Ours:* 2 to 8 segments where the designers show up to four, so a
  level can be read to an eighth.

## Colour roles

The figure is the numeral colour (`--figure`); in a warning, a
crisis or waiting on a person it takes the state's colour (`--state`).
Lit segments are value blocks in the reading's state; unlit ones are
idle blocks. The unit is a label block in that state. The line is small
print (`--note`). Nothing of its own.

## Room

Least 1 row, wanted 2, most 4. Least width 26 vh with segments, 16 vh
without.

## For the model

Use a big figure for the one number a frame exists to show, when it can
be read from across the room: battery percent, miles to go, minutes
until departure, a tank's level. One or two in a frame, not a column of
them (use ordinary rows for that).

- `value`: the number as read, at most five characters: `86`, `227`,
  `13.2`, `4:10`. No unit in it.
- `unit`: `%`, `MI`, `V`, `MIN`. Four characters at most.
- `label`: what it counts, two or three words.
- `level`: 0 to 1 when the number is a share of something; leave it out
  for a count or a distance.
- `segments`: 4 unless the level needs finer steps.
- `state`: `warning` when it wants attention, `crisis` in a crisis, `idle`
  when the thing is off. Leave it out when all is well.

Example:

```json
{ "value": "86", "unit": "%", "label": "House bank", "level": 0.86 }
```
