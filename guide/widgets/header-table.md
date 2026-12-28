# Header table

A small table under a row of header blocks. Each header is a block with
its words at the lower left, and the headers step through the tints of one
colour family. Under each stands its column of figures, set on the ground
with no rules between them. A row can carry a state. It knows no
particular subject: the batteries of a bank, the tanks, a route's stops.

Part: `src/widgets/HeaderTable.tsx` (`HeaderTable`).
Data: `header-table.schema.json`. Demos: `demo/widgets/HeaderTable.demo.tsx`, nine.

## Does it need a model?

**Procedural.** The rows and figures come straight from the data under
headers set once.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the security console); DR, https://www.artstation.com/artwork/OG1kaK (image 1).

On the purple look's security console and wall display:
two tables on each security sheet (one in teal, one in orchid), and two
rows of six key cells with figures under each on the wall display.
*Seen* in six places and three colour families; nothing is traced, and
the tables here are our own.

A second kind of small table stands on the same sheets: a title in an
outlined box over three columns of figures, with no header blocks. On the
security console four of them stand side by side: each 254 px
wide on a sheet 3840 px wide, 36 px apart (0.14 of a group), the box's
line 2 px, its words centred and gold, four lines of figures 26 px apart.
Give `groups` for it.

## Technique: how the designers draw it

Measured on the security console's second sheet, with a header's height
as 1 (76 px on a sheet 3840 px wide):

| Piece | Size | Note |
|---|---|---|
| Header cell | 0.95 wide, 1 high | Nearly square. Corners round by about 0.08. |
| Between headers | 0.13 | Black. |
| Header words | capitals 0.22 high | Black, at the foot of the cell, a little in from the left. |
| First line of figures | 0.3 under the header | |
| Line to line | 0.43 | |
| Figures | capitals 0.22 high | The same size as the header's words. |

- **Tints.** The headers of one table are one colour family and step one
  tint a cell. The teal table reads mid, deep, deep, mid; the orchid one
  light, mid, deep, deepest. On the deepest cell the black words can
  hardly be read.
- **Figures.** In the family's palest tint, on black, with no lines, boxes
  or stripes. A column of numbers is set to the right under its header;
  a column of words is set to the left.
- **How full.** Three to six columns, four to six lines. Columns are as
  wide as their headers, so a figure is five or six characters at most.
- **State.** None shown in a table.
- **Motion.** None shown.

## How it is drawn here

- The headers take a row and a half of the frame, and each row after
  holds two lines of figures: a line is 0.4 of a header (theirs 0.43).
  In one row of the frame the headers are drawn alone, one row high.
- The table is as wide as its room and the columns share it, the first
  half as wide again as the others because it names the row. *Ours:*
  the designers' cells are nearly square and their names are short codes;
  ours carry names from data.
- The first column is set left and the others right, unless a column asks
  for left (a column of words).
- **Titles in boxes** (`groups`): in place of the header blocks, a thin box
  one row high over each set of columns, its words in the middle, and the
  columns' own words small under it. *Ours:* the small words; the sheet's
  columns have none. The title is text and not gold, because gold here is
  what is pressed.
- **A row in a state** (*this kit's rule, not seen*): its figures
  take the state's line colour. A row that is off is dim.

### What it does with any data

| Data | What is drawn |
|---|---|
| More rows than lines | As many as fit less one, then a dim line that counts the rest (`+8 MORE`). |
| No rows | The headers, and one dim line that says so (`empty`, or NONE). |
| A long header or figure | That column's words are drawn smaller, down to 0.6, a whole column at a time so its figures stay one size. Where one column would go under that, the columns share the width by what is in them instead of evenly. What is still too long stands on two or more lines in its row, and is smaller yet where those are higher than the row. Never cut (the owner, 2026-12-26: "yes. It either needs to shrink text, wrap lines, or put a different bar around it. shrinking text could be reducing words, abbreviation, or a smaller font.") |
| A row with too few cells | The missing cells are blank. Cells past the last column are not drawn. |
| More than eight columns | The schema refuses it; the part draws the first eight. |
| One row of the frame | The headers alone. |
| `groups` that span more columns than there are | The box ends at the last column. Its title is drawn smaller to fit, or on two lines. Columns past the last box have no title. |

## Colour roles

- A **header** is a plate (`lc-blk plate`), with `s-<about>` where
  the table says what it is about; a theme that steps blocks through
  tints steps the headers. A plate stays solid in a theme that draws a
  label down.
- A **title's box** is a thin line (`--tick`) with text (`--text`).
- A **figure** is a reading (`--reading`); in a state, the state's colour
  (`--state-words`); off, those of what is off.

## Room

Least 1 row (headers alone); wanted 1.5 rows plus half a row a line; most
1.5 rows plus a row a line. Least width 9 vh a column.

Given more rows than it wants, its lines spread, up to a whole row each,
and their lettering grows by up to half (on screens made by a
model, a short table in a tall frame stood as small print over black).

## For the model

Use a header table for a few things that each have the same few figures:
batteries, tanks, stops, tyres. Do not use it for one thing with many
readings (use lines or gauges), or for more than eight columns.

- `columns`: the first names the row; then one for each figure. Two to
  six is best. `label` is one or two words, 14 characters at most.
- `columns[].align`: give `left` only for a column of words.
- `groups`: only where the columns fall into sets, such as the same three
  figures for two vehicles. Each has a `label` and a `span`, the number of
  columns it stands over; the spans add up to the columns.
- `rows[].cells`: one string a column, in the columns' order. A figure
  carries its unit (`13.31 V`, `86 %`) unless the header gives it. Keep a
  cell under 10 characters where the table has more than four columns.
- `rows[].state`: only when the row is not fine.
- `about`: what the table is about, as for any widget.
- Ask for 1.5 rows plus half a row for every line you want shown.

Example:

```json
{
  "about": "load",
  "columns": [
    { "id": "name", "label": "Battery" },
    { "id": "volts", "label": "Volts" },
    { "id": "temp", "label": "Temp" },
    { "id": "charge", "label": "Charge" }
  ],
  "rows": [
    { "id": "1", "cells": ["Front left", "13.31", "21", "86 %"] },
    { "id": "2", "cells": ["Front right", "13.30", "21", "86 %"] },
    { "id": "3", "cells": ["Rear", "13.12", "33", "71 %"], "state": "warning" }
  ]
}
```

## Where it falls short

A column of long words beside columns of short
figures gets the same width as they do (after the first), so it shrinks
while they have room to spare.
