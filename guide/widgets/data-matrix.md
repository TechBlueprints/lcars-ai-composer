# Data matrix

A dense grid of small cells, each one thing of a set with a short code
and a state. It shows many things of one kind at a glance: which are in
use, which want attention, which are off. It knows no particular subject:
the cells of a battery, the days of a month, the breakers of a panel.

Part: `src/widgets/DataMatrix.tsx` (`DataMatrix`).
Data: `data-matrix.schema.json`. Demos: `demo/widgets/DataMatrix.demo.tsx`, drawn at
`/?screen=widgets&widget=DataMatrix`.

## Does it need a model?

**Procedural.** There is one cell for each thing in a list, in the
list's own order, and its state follows a rule set once.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 1).

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Credit still of a communications screen, grey look (ST) | Two matrices of small cells with three-digit codes, twelve and fourteen wide, two to four lines deep | Cell 0.75 × 0.33 M; pitch 0.95 across and 0.43 to 0.5 M down |
| The same screen in the classic colours | The same matrices | The same |
| Credits reel, one filmed frame (grey look) | A matrix beside gauges | Not measured |

What stays the same: every cell is the same size, a little more than
twice as wide as high; the gap is about a quarter of a cell; codes are
small print, right-aligned; most cells are one plain colour and a few
stand out lit, warning or dark. What varies: the number across (12, 14),
the lines (2 to 4), and whether a cell has a code at all.

## How it is drawn here

- Two lines of cells stand in one row of the frame (`lines: 2`, the
  designers' density), with codes in small print; or one line to a row
  (`lines: 1`) with codes at block size, readable across a room.
- The cells share the width in `columns` equal columns, so a cell's
  proportion follows the frame's width.
- Cells fill line by line. More cells than the room holds: the last cell
  counts the rest (`+15`). No cells: one dark cell across the width that
  says so.
- A code is never cut (the owner, 2026-12-26: "yes. It either needs to
  shrink text, wrap lines, or put a different bar around it. shrinking
  text could be reducing words, abbreviation, or a smaller font.") Where
  one is too long for its cell, all the codes are drawn smaller
  together, on one line, as small as the longest needs, so the matrix
  keeps one size. Sixteen codes of four wide letters across a frame 72
  vh wide are down to about a third. Keep codes to four characters, or
  three in a matrix more than twelve wide, and they stay readable.

## Colour roles

A cell is a value block (`lc-blk value`) in its state: plain, in use
(`active`), warning, crisis, waiting, off (`idle`). Nothing of its own.

## Room

Least 1 row; wanted `cells ÷ columns ÷ lines` rows; most 6. Least width
2.5 vh a column with codes, 1.5 vh without.

## For the model

Use a data matrix when there are a dozen to a hundred things of one kind
and what matters is which few differ from the rest. Do not use it for
fewer than eight things (use rows), or when each needs a name.

- `columns`: how many across. Pick a number that suits the set: 7 for
  days, 12 or 16 for cells, the count of a physical row for breakers.
- `lines`: 2 for texture and overview; 1 when the codes must be read.
- `cells[].code`: a number or short code, or leave it out.
- `cells[].state`: leave out for the ordinary ones. `active` for the ones
  in use now, `warning` or `crisis` for the ones that want attention,
  `idle` for the ones that are off or missing.
- Keep the order the things have in the world: left to right, top to
  bottom.

Example:

```json
{
  "columns": 7,
  "lines": 1,
  "cells": [
    { "code": "01", "state": "idle" }, { "code": "02" }, { "code": "03", "state": "active" },
    { "code": "04" }, { "code": "05", "state": "warning" }, { "code": "06" }, { "code": "07" }
  ]
}
```
