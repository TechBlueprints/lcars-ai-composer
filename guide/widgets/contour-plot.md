# Contour plot

One value over a piece of ground. A line runs through all places where the
value is the same, tints between the lines say what the value means there,
and the piece stands in a frame whose teeth are a ruler. Beside it, a short
table of what was read. A survey still under way is drawn as far as it has
come. It knows no subject: smoke over a county, the height of a building
site, heat round a trailer, the strength of a signal.

Part: `src/widgets/ContourPlot.tsx` (`ContourPlot`), on
the shared field and names (`ground.tsx`, `names.tsx`).
Data: `contour-plot.schema.json`. Demos: `demo/widgets/ContourPlot.demo.tsx`, drawn at
`/?screen=widgets&widget=ContourPlot`.

## Does it need a model?

**Procedural.** The lines run through measured values, and what a level
means is set once for the thing measured. The rows of the readout, such
as the worst place and here, are found by arithmetic.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

| Where | What |
|---|---|
| A ground scan (VOY S06E07), three filmed frames, 700 by 540 | A picture of the ground. First one square of it, brighter than the rest and thinly outlined. Then a heavy frame in it with teeth along its top and foot and one block in the middle of each side, two level lines across, small square marks in three colours with names. A tinted band goes over it from left to right; behind it the contour lines are bright, ahead of it thin and dark. To the right a table of figures in corner brackets, with a number at its top. |
| The same scene's end | The same, the band nearly at the right edge: about 25 contour lines, in pairs, closed rings round two places. |

*Measured* on the last frame, which is filmed at a slight angle: ten teeth
along the top, each 0.03 of the frame's width broad and 0.06 deep; the band
0.11 of the width; the level lines at 0.23 and 0.72 of the height; the
bracket's arms 0.17 of the table's width.

## How it is drawn here

- **The lines are worked out, not drawn by hand.** The data is a grid of
  values, or readings taken here and there. A grid is first made finer by a
  smooth curve through its values. Readings are spread over the ground:
  each place takes after the readings nearest to it. Then each level's line
  is followed square by square.
- **Known and unknown.** Where a value is missing the tint stops and no
  line is drawn: the edge of what we know is not a level.
- **A tint from its line up**, one laid over the other. A level with a
  state takes that state's colour; one without takes a grey, so that colour
  only stands where the value means something.
- **Each line says its value once**, on its longest run, where the run is
  most level and nothing else stands.
- **The frame's teeth are a ruler**: one tooth is a stated distance, said
  in the lower right corner. *Ours:* teeth on all four sides, so that
  height can be read as well; the scan has them at the top and foot only.
- **The front of a survey** is a band 0.1 of the width, and nothing is
  drawn ahead of it. *Ours:* the scan shows the coming lines dark; we
  do not have them yet.
- **A piece of a larger ground**: the ground round it stands back.
- **The table** stands in corner brackets at the foot of its column. A
  value too long for its line goes under its label, and one too long
  for that line as well stands on two lines or three, where it can be
  read; so does a label. Nothing is cut. Before 2026-12-28 such a value
  stayed on one line, down to 0.77 vh.

## Colour roles

No colour of its own. Lines and tints take their level's state, else
`--edge` and `--leader`; the frame its own state, else `--tick`; the front
`--reading`; marks `--edge`, a major one `--text`, or their state;
values in the table `--reading` or their state.

## What it does at the limits

| Data | What is drawn |
|---|---|
| A grid of 40 by 40, 8 levels, 12 marks | All of it. |
| A grid and readings | The grid; the readings stand on it as dots. |
| Fewer than two readings and no grid | The empty frame with `empty`. |
| More than 24 readings | The dots without their values. |
| Names, values and line names on one spot | A major mark's name stays, then the level's value, then the line's name. What gives way is left out. |
| A name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names left out | The map says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, which then says how many more it stands for ("+2"). Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. |
| A readout longer than the height | The first rows, and how many more there are. |
| A piece of ground off the view | "Nothing in view", and no labels. |
| Teeth closer than 1.2 vh | No teeth. |
| No view | No teeth: there is no distance to give. |
| A level nothing reaches | No line, and no value. |

## Room

Least 6 rows; 8 to 10 look right. With a readout it wants to be about twice
as wide as high.

## For the model

Use a contour plot for one value that changes gradually over ground and
where its limits lie. For a few values at a few places use a track plot or
grid chart with states; for a value over time a signal strip.

- `values` from a weather or height service, first row north, first value
  west. `readings` from sensors. Never invent either: without them show
  `empty`.
- `levels`: three to six. Give a `state` only where the value has a meaning
  (the air is bad from here up); leave it out below that.
- `view` in degrees for ground on a map, in metres for a yard.
- `ruler.at`: a round distance about a tenth of the width.
- `readout`: three or four rows: the worst, here, and the next place.
- `piece` only over a picture, to pick out the part that was measured.

Example:

```json
{
  "view": { "x": [0, 12], "y": [0, 8] },
  "readings": [
    { "at": [1.2, 1.4], "value": 21 },
    { "at": [3.4, 2.2], "value": 24, "name": "Awning" },
    { "at": [9.6, 2], "value": 33, "name": "Fridge vent" },
    { "at": [4.6, 5.6], "value": 22, "name": "Table" }
  ],
  "unit": "°C",
  "levels": [{ "at": 22 }, { "at": 24 }, { "at": 28, "state": "warning" }],
  "ruler": { "at": 1, "label": "1 m" }
}
```
