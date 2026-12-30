# Ring plot

Readings round a circle, each a stack of small cells standing out from a
ring, with a second set growing inward. Names stand in boxes joined to
their place. It knows no particular subject: a day by the quarter hour,
where the wind came from, stops on a loop.

Part: `src/widgets/RingPlot.tsx` (`RingPlot`). Data:
`ring-plot.schema.json`. Demos: `demo/widgets/RingPlot.demo.tsx`, six.

## Does it need a model?

**Procedural.** It draws readings that go round, in their order, with
the limit and the scale's words set once.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the communications console).

Twice on the communications console, beside its key fans. *Seen* on one sheet.
The first pass wrote it off as a trace; its cells, ring and boxes can be
filled with anything that goes round.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Ring | 0.60 | shares of the plot's radius |
| Cell | 0.05 deep, a hair's gap | up to 8 out and 4 or 5 in |
| Inner end | 0.36 |  |
| Middle circle | 0.27 |  |
| Names | an outlined box at the end of a spoke | at two to four places |

- **Tints.** Two families, one out and one in, and their colours run along the ring.
- **State.** None shown.
- **Motion.** Not shown; it is plainly a signal as it comes in.

## How it is drawn here

- Stacks are whole cells: a value is rounded to an eighth, and one above zero has one cell at least.
- The two sets are two tints of one family; the colours do not run (*ours*: here a colour says a kind or a state).
- Cells past `limit` take a state's colour, and only those cells.
- Names stand in a column at each side, moved as little as they can be. Where they are crowded their lines turn at one height each, so that none crosses another.
- A pointer inside the middle circle says now, or from where.

### What it does with any data

| Data | What is drawn |
|---|---|
| 8 to 96 values | One stack each, evenly spaced, the first at the top. |
| A missing value (`null`) | No stack; the ring shows. |
| `inner` shorter than `values` | The rest have none. |
| Twelve names at one side | A column of twelve, in order. |
| A small room | The reading's label in the middle goes first. The words round the rim are drawn smaller, so that no two touch. |
| A long name, value or label | Smaller, then a name on two lines in its box, and the label in the middle on as many as the circle has height for, then as small as it must be. Never cut. |
| Words on the scale at the left or right of the rim | The ring is drawn smaller until they are whole inside the widget. Before 2026-12-28 a word there could run over the edge. |
| No values | The ring alone, and it says so. |

## Colour roles

No colour of its own.

- **Out** is the colour the theme gives a block that holds a reading; **in** the one it gives a second set of data (`lc-blk series t-normal`).
- **Ring, spokes** `--guide`; **names** `--text` in a box of `--tick`; in a state `--state`.

## Room

Measured by drawing it (`npm run room:sweep`), in hundredths of the
screen's height. With a figure in the middle it needs 20 of height, with a
scale 25, with names 28. It needs 26 of width with the figure and 33 with
a scale. A figure of more than four characters has to be read inside the
ring, so each character past four adds 2.2 both ways, and about 0.9 more
with a pointer. Names stand at both sides: with them it needs 26 and 3.3 for each
letter of the longest, 52 for names of eight letters. In less the names
take the circle's room and the figure in it is too small to read.

## For the model

Use it only for readings that go round: hours, compass bearings, a loop.
For a reading over time that does not come round again, use a trace.

- `values`: each 0 to 1, a share of the most you want to show. 24 or 96
  for a day, 16 for the wind.
- `inner`: the other side of the same thing: made against used.
- `limit`: where too much begins.
- `scale`: four or eight short words: `N E S W`, or hours.
- `marks`: up to six things worth a name; `at` is 0 to 1 from the top.
- `centre`: the one figure for the whole.

Example:

```json
{
  "values": [0.1, 0.1, 0.2, 0.6, 0.9, 0.4, 0.2, 0.1],
  "scale": ["N", "E", "S", "W"],
  "limit": { "over": 0.8, "state": "warning" },
  "marks": [{ "id": "gust", "at": 0.5, "label": "Strongest", "state": "warning" }],
  "pointer": 0.5,
  "centre": { "value": "14", "label": "mph S" }
}
```
