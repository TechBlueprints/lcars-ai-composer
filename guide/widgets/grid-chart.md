# Grid chart

A chart on a lettered and numbered grid. Columns have letters across the
top, rows have numbers down the side, and everything on the chart is
placed by its cell, such as `C4`. Areas are tinted by filling whole cells,
places are named where they lie, a route runs from place to place, and a
legend says what the tints mean. It knows no particular subject: a
campground, a car park, the floor of a trailer, a stretch of coast.

Part: `src/widgets/GridChart.tsx` (`GridChart`).
Data: `grid-chart.schema.json`. Demos: `demo/widgets/GridChart.demo.tsx`, drawn at
`/?screen=widgets&widget=GridChart`.

## Does it need a model?

**Procedural.** Things are placed by their cell, which arithmetic gives
from any map or list of positions, and their states come from the data.
*Our judgement:* a place that is known only from a description in words
has to be laid out by a model or a person first, once.

## What the designer drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/25th-century-lcars (`CNC_Map-4K.png`).

Seen on one picture, read at full size, so the proportions below are
read, not measured.

| Where | What |
|---|---|
| The lead designer's own chart for the grey look (AJ), 2500 by 1406 as served | A grid of square cells over the whole picture, with a code over each column and a two-digit number beside each row, in small grey capitals outside the grid. Thin pale lines between cells. |
| Same picture | Areas made of whole cells, each tinted in its own colour, deeper in the middle of the area and lighter at its edge. Each area's name in large condensed capitals inside it. |
| Same picture | Places named in small capitals where they lie, in two sizes: the important ones larger and brighter. |
| Same picture | Short coded tags, pill-shaped, in the warm colour, joined by a thin line with one rounded bend. A swatch legend in one bottom corner and a scale bar in the other. |

What is taken: the lettered and numbered grid of square cells; areas as
whole tinted cells, deeper at the core; names where things lie, in two
ranks; a thin route; tags; a legend and a scale under the plot.

What is not taken: the picture itself, any of its names, its field of
stars, its emblem and the console beside it. Nothing is traced.

No designer picture shows a chart with nothing on it, or one too crowded
to read; what the part does then is ours.

## How it is drawn here

- **Cells are square**, as large as the room allows, and the chart stands
  in the middle of its panel. Letters are over the columns, A onwards;
  numbers beside the rows, 01 onwards. *Ours:* one letter a column (the
  designer's has two), so a chart is at most 26 columns.
- **An area** is its cells, tinted: a cell with the area on all four sides
  is the core and is tinted deeper (52 % of the area's colour over the
  panel), the rest lighter (30 %). An area with a state is tinted in that
  state's colour; an area without one takes one of three greys, so
  neighbours can differ. *Ours:* the two strengths; the designer's vary
  more freely.
- **An area's name** stands at the top of the area's box, in capitals 0.6
  of a cell high, 3 vh at most; on two lines where that lets it be a
  quarter larger; further down where the top is taken.
- **A place** is a small square where it lies, then its tag, then its
  name. Without a tag the name stands to the right of the square, or to
  its left, over it or under it, wherever it is clear (`names.tsx`, as on
  every map part). A major place is larger and paler. A place with a
  state takes that state's colour.
- **Who chooses first.** Everything with words is given its place in
  this order: title plates, the name of the block picked out, tags, the
  names that follow their tag, area names, then the other names. Among
  places and among areas, those in trouble come first, the gravest
  before all; then major places, then those in another state. Nothing is laid
  over what is there already, and what has no clear place is left out.
- **A tag** is a small value block with round ends, in the colour of the
  place's state.
- **A route** is a thin line through its stops in order. Names keep off
  it where there is another clear place. The route takes the colour of the row in
  use unless it is given a state.
- **The legend and the scale** stand under the plot: swatches to the left,
  a bar as long as a number of cells to the right.

## Colour roles

No colour of its own. Lines are the second grey, small print the fifth
and sixth. An area's tint is `--state` or a grey, mixed into `--panel-fill`.
A place's words are `--text` (major), the lightest grey (minor) or
`--state`. A tag is a block (`lc-blk value` with a state class), so every
theme colours it as it colours any value.

## What it does at the limits

| Data | What is drawn |
|---|---|
| 26 by 20 cells | Cells shrink to fit; letters and numbers shrink with them to 1.35 vh, and then only every second or third one is written. |
| More than 24 places (40 at most) | A minor place is a dot without its name, unless it is in trouble; a major place keeps its name where one is clear. |
| A name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names left out | The chart says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, which then says how many more it stands for ("+2"); an area's own name in trouble can be that name. An area in trouble with no room for its name is combined in the same way (before 2026-12-28 it was only counted). The count stands in a corner or at the middle of an edge, and between them where it would lie on words there (`names.tsx`, so on every map widget). Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. A chart that is smaller than its panel says it under itself, where it could not on itself. |
| A name too long for its room | Drawn smaller, but never under 1.35 vh, the least that can be read; past that it is left out. Give a narrow area a short name, or name it in the legend. |
| The name of a place in trouble, too long for a narrow chart on one line | It stands on two lines, or on as many as its words need, a little smaller where that saves a line. It is left out only where its longest word alone has no room. Before 2026-12-27 it was left out with the rest, and a chart two or three cells wide said "1 in trouble" with no name for it. |
| A name that would run over another, a mark, a tag or an area's name | It stands on another side of its mark. With no side clear it is left out, and the square and the tag stay in their colour. |
| A place in trouble with no clear side for its name | Its name may stand on marks, on the route and on the edge of a plate's bar or a tag's pill, never on their letters or on another name. Where it has to stand on an area's name, that name makes way and the area is counted among the unnamed, unless the area is in trouble as grave or graver: then the place's name finds another side or is combined as above. Before 2026-12-26 an area's name never made way, and a name in trouble was laid on it (the trial's fifth set, screen 145). |
| A place at the chart's upper or lower edge with a tag | The tag is moved in from the edge and stays beside its square, a little under or over the square's height, and its name follows the tag. Before 2026-12-26 the tag was left out there, and a place in trouble in the first row could be left with neither tag nor name (the trial's seventh set, screen 64). |
| Two places in one cell | Both squares are drawn, and the names that find a clear place. Move them apart with `dx` and `dy`. |
| A legend wider than the chart | It runs on past the chart, as far as the panel goes. An entry there is still no room for is left out whole. |
| A cell, a block or a stop that is off the grid | Left out. A place off the grid is not drawn. |
| More than 8 areas, 40 places, 12 stops, 5 legend entries | The rest are left out. |
| No areas and no places | The empty grid, with `empty` in its middle. |
| No legend and no scale | The plot takes their room. |

## Room

Least 4 rows of a frame and about 30 vh of width; wanted 8 to 10 rows.
Cells are square, so a chart of 12 by 8 wants a panel about 3 wide to 2
high.

## For the model

Use a grid chart for things that have a place: where the sites, the gate
and the bathhouse are; which part of a car park is full; where in the
trailer something is kept. Do not use it for a list, for readings over
time, or for a real map with roads.

- Choose `columns` and `rows` first, 8 to 14 across and 5 to 10 down for
  most subjects, with the same real length for every cell.
- `areas[].cells`: blocks such as `"B2:E4"`, from one corner to the
  opposite one. Several blocks make an L or a ring. Do not overlap areas.
- `areas[].name`: one to three words. Leave it out for a small area and
  put the name in the legend.
- `areas[].state`: only when the area is in a state: `warning` for a part
  to be careful of, `crisis` for one that is dangerous or full, `idle` for
  closed, `active` for the one in use. Leave it out otherwise and vary
  `shade` (0, 1, 2) between neighbours.
- `places[].at`: the cell. Use `dx` and `dy` (0 to 1) when two places
  share a cell or a name would run over its neighbour.
- `places[].rank`: `major` for the three or four that matter most.
- `places[].state`: `active` for where we are or the one chosen, `await`
  for something a person has to do there.
- `places[].tag`: a site number or one short word, six characters at
  most.
- `route.stops`: place ids or cells, in order. A line bends only at a
  stop, so add a cell as a stop where the way turns.
- `legend`: one entry for each tint that is used, with the same `state` or
  `shade` as the area.
- `scale`: how long a number of cells is, as `"100 m"`.

Example:

```json
{
  "columns": 12,
  "rows": 8,
  "areas": [
    { "id": "north", "name": "North loop", "cells": ["B1:E3"] },
    { "id": "lake", "name": "Lake", "cells": ["B6:D8", "E7:E8"], "shade": 1 },
    { "id": "low", "name": "Wet ground", "cells": ["I6:L8"], "state": "warning" }
  ],
  "places": [
    { "id": "gate", "name": "Gate", "at": "A5", "rank": "major" },
    { "id": "ours", "name": "Our site", "at": "H2", "rank": "major", "state": "active", "tag": "14" },
    { "id": "dump", "name": "Dump station", "at": "A7", "state": "await", "tag": "Book" }
  ],
  "route": { "stops": ["gate", "F5", "F2", "ours"] },
  "legend": [{ "label": "Loop" }, { "label": "Lake", "shade": 1 }, { "label": "Warning", "state": "warning" }],
  "scale": { "cells": 2, "label": "100 m" }
}
```

## Sizes measured on the same chart

Read in pixel rows of the same picture (2500 by 1406), in block heights of
the screen it stands on: a cell is 3.4 square, and the chart is 23 cells by 13. The part's
cells are square and their number is the caller's, so nothing here
changes; the figures say how coarse the designer's own grid is.

## Added for the map views

Added after
measuring the same chart cell by cell (the lead designer's lettered chart,
flat, 2500 by 1406) and looking at two filmed charts. Nothing that was
there before is taken away; a chart that uses none of these is drawn as
it was, with one exception, marked below.

- **Four strengths of tint, not two.** On the designer's chart an area is
  not one tint with a paler rim: it has about four strengths, set cell by
  cell, deepest at the middle and thinning out past the edge. Sampled on
  the green area and set against its deepest cell, the strengths are
  about 0.3, 0.45, 0.75 and 1. Here: `fringe` cells (0.24 of the
  deepest), the edge (0.44), the core (0.76) and the heart (1). The heart
  is new and is worked out, like the core: a cell with core on all four
  sides. *Ours, and the one change to a chart already drawn:* an
  area five or more cells across now has a deeper middle than before.
  `fringe` is given by hand, as the designer set hers by hand.
- **A picture underneath** (`ground`, or the `under` prop for a live
  map). The designer's chart lies over a star field, and a filmed chart
  of the blue look (a ground scan, NEM ch. 6) lies over a
  picture of the ground with single cells lit on it. Over a ground the
  tints become washes and the names get a dark edge. `ground.tsx` holds
  the layer and `onGround()`, the sum that turns a latitude and longitude
  into a place on the chart, so a mark lands where a live map under it
  has the place.
- **Single cells.** Needed nothing new: an area of one cell is one cell
  tinted. The demo over the ground has three.
- **Title plates** (`bands`). Two round-ended bars lie in the chart's top
  row, each over one half of the columns and naming it. Measured: a plate
  is 0.56 of a cell high, 0.19 of a cell below the top line, and stops
  0.17 of a cell short of the columns it covers at each end.
- **A block picked out** (`chosen`). A thin box with a tab pointing in at
  the middle of each side, drawn round the part of a chart that is about
  to be shown larger (the wall chart of the stellar cartography room,
  GEN ch. 9: filmed, so the pattern is taken and no size).
  *Ours:* the box stands a little outside the cells, the tabs are
  0.4 of a cell long.

Not added, and why: the chart's lettering of columns in pairs (AA to AW;
ours stops at 26 single letters), the red line that joins the chart to
its sidebar (a leader line, which the callout plan draws), and the star
field's own glow. A track that bends, a cross of hairlines on a point and
lines labelled with values belong to the track plot
(`track-plot.md`), which is drawn from a different chart.

