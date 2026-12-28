# Result list

A large status word with a short list under it: each row a small code
cell and a plate with one round end, and a dot punched near that end
that fills when the row is done. For what a search, a scan or a plan has
found. It knows no particular subject: stops on a route, networks in
range, checks before leaving.

Part: `src/widgets/ResultList.tsx` (`ResultList`).
Data: `result-list.schema.json`. Demos: `demo/widgets/ResultList.demo.tsx`, drawn at
`/?screen=widgets&widget=ResultList`.

## Does it need a model?

**Procedural.** The results come from the search itself, and the large
word over them is their count or a rule's word, such as "No match". *Our
judgement:* a verdict that weighs several things against each other
takes a model.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/fui-design (the showreel); CK, https://www.chriskieffer.com/work/picard-s1 (the filmed frames).

| Where | What | Measured |
|---|---|---|
| A handheld slab, filmed, in the first season's light blue (the studio's showreel, AJ's page; the same slab in one of CK's frames) | A status word, four result rows under it, a small table of keys beside | By eye, in perspective: the status word about 1.6 result rows high; the code cell as wide as a row is high; the punched dot a third of the row's height, one row's height in from the round end; four rows |

What stays the same: the word is far larger than anything in the rows and
stands directly over them; every row is the same two pieces, a square
cell and a long plate; only the plate's far end is round; the dot is the
only mark on the plate besides its words. What varies: nothing seen, it
is one screen.

## How it is drawn here

- It takes the frame's rows it is given. The status word takes the first
  two when there is room for every result as well, with capitals 1.6 rows
  high; otherwise one row, with capitals four fifths of the row.
- Each result takes one row: a code cell as wide as the row is high, then
  the plate. On the plate: the name at the left, a figure (`note`) before
  the dot, the dot a third of the row high with its middle one row's
  height from the round end.
- `done` fills the dot (the plate is whole). `selected` lights the plate.
- More results than rows: the last row is a dark plate that counts the
  rest. No results: one dark plate that says so.
- Nothing is cut (the owner, 2026-12-26: "yes. It either needs to shrink
  text, wrap lines, or put a different bar around it. shrinking text
  could be reducing words, abbreviation, or a smaller font.") A long
  name is drawn smaller, down to 0.6 of its size, then on two lines of
  its plate; a long status word down to half, then on two lines in its
  own rows. A figure has at most four tenths of the plate and does as
  the name does; a code stays on one line and is drawn smaller. Where
  neither holds the words they stand on one line, as small as they must
  be (down to a tenth of the usual size), and whole.
- With `onPress` the plates are keys: a touch reports the row's `id`.
- *Ours:* the figure before the dot, which the filmed slab does not
  have; and the dot filling for "done", which is a guess at what theirs
  means.

## Colour roles

The status word is the numeral colour (`--figure`), or the state's
colour in a warning, a crisis or waiting. A code cell is a label block in
the row's state. A plate is a value block in the row's state, a block in
use when chosen, and a key (a label block that takes a touch) when it can
be pressed. The dot shows the ground (`--ground`). Nothing of its own.

## Room

Least 2 rows (the word and one result), wanted `results + 2`, most 10.
Least width 30 vh; 40 vh when rows carry a figure.

## For the model

Use a result list when something was looked for and a handful of things
came back, and the count or the verdict is the headline: "3 stops",
"No match", "Check", "All clear". For a plain list with no verdict use
ordinary rows; for many small things use a data matrix.

- `status`: the verdict or the count, one or two words, under ten
  characters when it can be.
- `items`: the results in the order found, best first. Up to twelve;
  more than the frame's rows are counted, not shown.
- `items[].code`: a number or letter that orders them, three characters
  at most.
- `items[].label`: the thing's name, under twenty characters.
- `items[].note`: one figure that tells them apart: a distance, a time,
  a strength. Eight characters at most.
- `items[].done`: it has been dealt with. `items[].selected`: the one
  chosen now (one at most).
- `state` on the whole or on a row: `warning` or `crisis` when it wants
  attention, `idle` when there is nothing.

Example:

```json
{
  "status": "3 stops",
  "items": [
    { "id": "a", "code": "01", "label": "Pine Hollow", "note": "42 mi", "done": true },
    { "id": "b", "code": "02", "label": "Lakeside Loop C", "note": "118 mi", "selected": true },
    { "id": "c", "code": "03", "label": "Dry Creek Flats", "note": "196 mi" }
  ]
}
```
