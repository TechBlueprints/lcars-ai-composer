# Slot rows

Things against the same run of slots, one thing to a row. A row is its
name, a narrow cell in its state's colour, a strip of small squares, one
for each slot, and a figure. A square is lit where the thing is there and
dark where it is missing, so a row shows how much of it there is and
where the gaps are. The figure is counted from the squares and never
given. It knows no particular subject: the free nights of a campground's
pitches, the hours a link was up, the days a chore was done, the cells of
a battery that answer.

Part: `src/widgets/SlotRows.tsx` (`SlotRows`).
Data: `slot-rows.schema.json`. Demos: `demo/widgets/SlotRows.demo.tsx`, drawn at
`/?screen=widgets&widget=SlotRows`.

## Does it need a model?

**Procedural.** Whether a thing is there in a slot is in the data, and
the figure is counted from the squares.

## What was filmed

One source: the right side of a screen in the eighth episode of the third
season, in four captures of it going from bad to good, counted in the browser at 1920 pixels
wide. No copy was kept. H is the height of a row's cell: 40 pixels.

| What | Counted |
|---|---|
| The rows | Nine, one every 1.39 H. |
| A row | A cell with a code, 2.2 H wide; 0.35 H of ground; a narrow cell, 0.48 H; 0.5 H of ground; the strip. |
| The strip | 6.5 H long and 0.75 H high: 31 squares along and 4 down, 124 in all. One every 0.21 H along and 0.18 H down. A square fills about 0.6 of its place each way. |
| A bad row | Red. 11 to 18 % of the squares are lit, scattered with no order. |
| A row on its way | Blue, 44 to 93 % lit, the gaps scattered all along it. Most are paler than a whole row, at their left above all. In two rows of one capture a pair of whole columns is white, at the same place in both: a bright line passing. |
| A whole row | Every square lit. Two that had just filled are pale; the others are one deeper, calmer blue, and so are those two in the next capture. |
| How the screen changes | Row by row, in no order of place: of nine, none has turned blue in the first capture, three in the second, eight in the third, all in the fourth. |
| What does not change | The code cells and the narrow cells keep their greys throughout. Only the squares change. |

What is taken: the row and its shares, the squares counted down a column
and then along, the three looks of a strip, the bright line on a row that
is changing, the calmer colour of a row that is whole, and that the name
keeps its grey.

What is ours: the narrow cell takes the row's state, so that a row with
nothing in it still says what is wrong; the missing slots are drawn, very
dark, so that a gap can be placed; the figure; the words over the strips;
slots that have not come yet.

## The recipe

To draw one, with H the height of a row's block:

1. For each thing a row, its rows one frame row apart. Draw its name on a
   label block 2 to 3 H wide.
2. Leave 0.35 H. Draw a cell 0.48 H wide in the row's state colour; plain
   grey when nothing is wrong. Leave 0.5 H.
3. Decide the slots: a column for each step of the longer unit (a day),
   its lines the parts of it (four quarters). The same for every row.
4. Give each slot a place 0.21 H by 0.18 H, or up to twice as wide where
   there is room, in whole pixels, and draw a square 0.6 of it each way.
   With one line, let the square stand the strip's full height, 0.75 H.
5. Colour the squares that are there in the row's state colour. If none
   is missing and nothing is wrong, take that colour down by about a
   quarter: a whole row is calm. On a row that is changing now, let a
   pair of columns turn white and pass along it, a column at a time.
6. Colour the missing ones a very dark grey, at least three times as dark
   as the lit ones and only just off the ground.
7. Draw a slot that has not come yet as a dot.
8. Count the lit squares and set the figure at the row's end in the
   state's colour: a share, or a number.

**Checked against:** the filmed arrangement given to the part (nine rows
of 31 by 4 in the same three looks) and measured on our own picture, with
H at 41 pixels. Narrow cell 0.49 H (filmed 0.48), ground before the strip
0.54 H (0.5), a line every 0.17 H (0.18), a square 0.60 of its place
(0.6), a column every 0.24 H (0.21: ours uses the room it has).

**What still differs:**

- Rows are 1.26 H apart, the frame's own step, and not 1.39.
- The filmed blue of a whole row and the blue of one on its way are two
  blues; ours are one blue in two strengths.
- In film the missing squares cannot be seen.
- The paler left end of a filmed row on its way is not drawn.

**Where it fails:** it rests on one screen. That the white columns move is
our reading of two rows in one capture; which way and how fast was not
seen (ours: from the start, 70 ms a column). Nothing was held back to test
the recipe on.

## How it is drawn here

- A grid item of a frame's body, as many rows as it is given in `rows`;
  the words over the strips take the first, unless that would leave one
  row for several things.
- A slot is a whole number of pixels wide, worked out from the room, so
  that all squares are alike. The strip is only as long as its slots;
  where that leaves more than about 6 vh free, the figures move up to it.
- A strip is one picture with a few outlines in it, not hundreds of
  pieces.

## Colour roles

The name: `lc-blk label`, dimmed when off. The narrow cell: `lc-blk
value` with the state. Squares: `--state` of the state; at 72 % on the
ground when whole; `--bright` where the line passes; missing `--vacant`
at 65 %; to come `--grid`. The figure: `lc-line` with the state.

## What it does at the limits

| Data | What is drawn |
|---|---|
| More rows than the room | As many as fit less one, then a line that counts the rest (`+7 more`) in the colour of the worst state among them. |
| One row of room for several things | The first of them, and in the place of its figure how many more there are. |
| No rows | A dim line with `empty`, or "None". |
| 62 columns by 4 in a narrow frame | Narrower squares, in whole pixels. At one pixel a slot no gap is left between them, and a run is a bar. |
| A frame's body narrower than 30 vh | No figure: the squares alone. |
| Few columns | The slots get up to twice as wide; then the strip stays short. |
| Runs that overlap, are the wrong way round or pass the end | Taken together, turned round, cut at the end. |
| `filled` empty | All missing; the figure is 0. |
| `filled` null | All missing, name dim, the figure is `--`. |
| A share that would round to 100 with a slot missing, or to 0 with one there | 99, 1. |
| `until` less than all slots | The ones after are dots and do not count, even where a run covers them. |
| Words over the strips that would meet, or pass the end | The later one is left out. |
| Reduced motion asked for | No line passes; the narrow cell still says the row is in use. |
| A long name | Smaller, then on lines, then as small as it must be. Never cut. A long figure stays on one line and is drawn smaller. |

## Room

One row a thing, and one for the words over the strips. Least width 42 vh
for 31 columns, 52 vh for 62.

## For the model

Use slot rows for a few like things measured against the same run of
times or places, where both how much and where the gaps are matter. For
one thing on its own use a signal strip; for a set of things with only a
state each, a data matrix; where only the share matters, a level.

- `columns` and `lines`: the slots, the same for every row. A month of
  nights is 31 by 1. A day in quarter hours is 24 by 4: the column is the
  hour. Never use lines for something that is not a part of the column.
- `rows`: the most important first.
- `filled`: runs of slots that are there, `[first, last]`, both counted
  from 0 and both included. With lines, count down each column and then
  on: 06:30 in a day of 24 by 4 is slot 26. Write `[]` for none and
  `null` for not known. Do not work out the figure: it is counted.
- `state`: leave it out for a row with nothing wrong, even one with gaps.
  `warning` or `crisis` where what is missing matters. `active` only while
  the row is changing: it moves, and the eye goes to it.
- `until`: how many slots have been so far, when the run goes on into the
  future and an empty slot there is not a gap. For bookings, where the
  future is the point, leave it out.
- `figure`: `share` for how much, `count` where the number itself is what
  the reader wants ("12 nights").
- `marks`: a word at every fifth to seventh column at the most.

Example:

```json
{
  "columns": 31,
  "figure": "count",
  "marks": [
    { "at": 4, "label": "Fri 5" },
    { "at": 11, "label": "Fri 12" },
    { "at": 18, "label": "Fri 19" },
    { "at": 25, "label": "Fri 26" }
  ],
  "rows": [
    { "name": "Pitch 04", "filled": [[0, 3], [7, 10], [14, 17], [21, 24], [28, 30]] },
    { "name": "Pitch 07", "filled": [[2, 2], [15, 15]], "state": "warning" },
    { "name": "Pitch 11", "filled": [[0, 30]] },
    { "name": "Pitch 12", "filled": [], "state": "crisis" }
  ]
}
```

## Where seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Seen on one screen, in four captures of it changing. Sure of the shapes,
the shares and the counts; a filmed frame is graded, so its colours give
a kind and not a value.
