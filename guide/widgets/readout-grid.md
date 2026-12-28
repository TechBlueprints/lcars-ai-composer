# Readout grid

A grid of readings: a header for each column, a label on the frame's arm
for each row, and one reading in each cell. For things of one kind read
the same way side by side: the days of a forecast, the boats of a fleet,
the kilns of a pottery. It knows no particular subject.

A header table sets rows of figures on the ground with no rules, for a
list of things. This is for a few columns that are compared cell by cell,
each cell in a thin outline of its own.

Part: `src/widgets/ReadoutGrid.tsx` (`ReadoutGrid`).
Data: `readout-grid.schema.json`. Demos: `demo/widgets/ReadoutGrid.demo.tsx`, drawn at
`/?screen=widgets&widget=ReadoutGrid`.

## Does it need a model?

**Procedural.** A program with the readings in hand fills every cell, and
which rows stay in little room is settled by each row's rank. What a row's
state is, and which rows matter most, is a judgement where no feed says it.

## Where it comes from

The design is ours. It has no film or show reference: no drawing of the
designers' was measured or compared for it. It was drawn for a forecast on
a travel display and is made of the kit's own pieces, by the kit's own
rules: header blocks, label blocks on the arm, pills and readings.

## How it is drawn here

1. The first row of the frame holds the headers, one over each column, all
   the same width. The grid's name stands on the arm beside them.
2. Each row of the grid takes one row of the frame. Its label is a label
   block on the arm.
3. A cell is a panel with a thin outline. In it, centred: a few words; or a
   picture character, a figure set bright and a lesser figure small after
   it; or a figure in a pill.
4. A row marked `small` is set in smaller print, for two times or a range.
5. The column that is now has a lit header (`now`).

## Colour roles

A cell is `--panel-fill` with an outline of `--panel-edge`. Words are
`--text`, a figure `--figure`, a lesser figure `--note`; each takes
`--state-words` in a state, and `--off-words` when idle. A pill is a value
block in its state. Headers and arm labels are the kit's pieces.

## What it does at the limits

| Data | What is drawn |
|---|---|
| More rows than the frame has | The rows of the lowest `rank` stay, in the order given. |
| A cell wider than its column | All the cells of that row are drawn smaller together, down to half. Never cut. |
| A label too long for the arm | Drawn smaller, then on two lines. |
| No rows | The headers alone. |
| More than eight columns | The first eight. |

## Room

Least 2 rows, wanted a row for the headers and one for each row of the
grid. A column wants 12 vh, and 16 where its cells hold words.

## For the model

Use a readout grid for the same few readings of several things, or of
several days, side by side: a forecast, a fleet, a row of machines. For a
list of many things with a few figures each use a header table; for one
thing's readings a watch list.

- `columns`: two to five read best. `now: true` on the one that is today
  or this hour.
- `rows`: one kind of reading each, the most telling first; `rank` only
  where another order should decide what stays.
- A cell is `text`, or `figure` (with `glyph` and `minor`), or `pill` with
  `pillState`. A long dash with `state: "idle"` for nothing to say.
- `state` on a cell only where that reading is in one.

Example:

```json
{
  "name": "Forecast",
  "columns": [
    { "id": "d0", "label": "Today", "now": true },
    { "id": "d1", "label": "Sat" }
  ],
  "rows": [
    { "id": "sky", "label": "Sky", "cells": [{ "text": "Fair" }, { "text": "Showers" }] },
    { "id": "temp", "label": "Temp", "cells": [{ "figure": "74°", "minor": "51°" }, { "figure": "66°", "minor": "48°" }] },
    { "id": "rain", "label": "Rain", "cells": [{ "text": "10 %" }, { "text": "70 %", "state": "concern" }] },
    { "id": "uv", "label": "UV", "cells": [{ "pill": "4", "pillState": "concern" }, { "pill": "2", "pillState": "normal" }] }
  ]
}
```

## Where seen, and how sure

Nowhere: it is the kit's own, and is not offered as a likeness of any
screen. It was looked at on a 15.5 inch touchscreen and on a television.
