# Ring roster

A heavy ring, broken at four points, with a mark inside it for each
thing in a group, and beside it a roster: a title line and one row for
each thing, its name and a short figure. The figure is also written
under the thing's mark, which is how a row and a mark are matched. The
marks can be placed by bearing and distance from the centre, with range
rings, or spread evenly when where they are means nothing. It knows no
particular subject: places round a camp, things on a network, satellites
overhead, people in a house.

Part: `src/widgets/RingRoster.tsx` (`RingRoster`).
Data: `ring-roster.schema.json`. Demos: `demo/widgets/RingRoster.demo.tsx`, drawn at
`/?screen=widgets&widget=RingRoster`.

## Does it need a model?

**Procedural.** There is one mark and one row for each thing in a list,
with one short figure from the data. Bearings and distances are in the
data or are worked out from positions.

## What the film shows

*Compared against the public work named here. Nothing is traced or copied from it.*

| Where | What | Read from it |
|---|---|---|
| The 2002 film, remaster capture 1401, measured in a browser | A group's title, seven rows of a name and a code, and to their right a pale ring with seven orange marks inside it, a small code under each | The ring is 0.03 of its own width heavy and open at the top, the foot and both sides, each gap 18 degrees with square ends. A mark is an eighth of the ring wide; marks keep a sixth of the ring apart and a tenth clear of it. The code under a mark is the code in its row. The roster stands left of the ring and is centred on it; names end at one upright and codes begin at the next; the title is a fifth larger than the rows, ends where the codes end, and is closed by a small disc. Rows are 1.7 letter heights apart. Ring and words are one pale colour; marks and their captions another, warm one. |
| The same film and transfer, chapter 6 (capture 0501, not in the colour table) | Bodies on thin rings round a centre, drawn in perspective | Thin rings at set distances from a centre, a body on each. A drawing of one thing, but the rings and the placing are the pattern. |
| The same film, captures 1973 and 2152 (the same screen twice) | A thing inside a thin whole ring, with six rows of readings at its right | The ring may be whole, and thin. The readings stand in a column beside it at an even pitch. |

**What stays the same.** One ring round the things; a roster beside it
at an even pitch, centred on the ring; a row and its mark tied by a
short code.

**What varies.** How many marks (1 to 7 seen). Whether the ring is
broken or whole. Whether a mark's place means anything. What the mark
looks like: the film's are an emblem or a picture, which this part does
not draw.

## How it is drawn

1. **Room.** The roster and the ring stand side by side in the middle
   of the room, the roster at the left. The ring is as large as the
   height allows. A room too narrow for a roster 14 vh wide has the
   ring alone.
2. **The ring** is 0.03 of its width heavy, in four arcs with a gap of
   18 degrees at the top, right, foot and left. `ring: "whole"` closes
   it. `gaps` writes a short word in each gap (N, E, S, W).
3. **A mark** is a small filled shape: a disc, a square, a diamond or a
   triangle, by its `kind`. Under it is its figure in small print.
   A caption that would lie on another mark or caption, or on a range
   ring's figure, is left out (the roster has it); a ring under 20 vh
   wide has no captions. Captions, range figures and the roster's figure
   column are measured as drawn, not counted by their letters: a "%" or
   an "M" is wider than a count allows for.
4. **Where a mark is.** With `range`: at its `bearing` (degrees
   clockwise from straight up) and its `distance` from the centre, the
   range's `max` being as far out as a mark goes; thin range rings are
   drawn at the distances in `rings`, each with its figure, and a small
   cross marks the centre. Without `range`: the marks are spread evenly
   from the middle outward in the order given, and their places mean
   nothing.
5. **The roster.** A title line, closed by a disc. Then a row for each
   mark: its name, ending at one upright, and its figure, beginning at
   the next. A mark with no figure is given its row's number, 01 to 12.

## What it does with any data

- No marks: the ring alone with the `empty` words inside it, no range
  rings; the title stays.
- More marks than the roster has rows for: the rows that fit less one,
  then a line that counts the rest. Every mark is still in the ring.
- More than 12 marks: the rest are left out.
- No name is cut (the owner, 2026-12-26: "yes. It either needs to shrink
  text, wrap lines, or put a different bar around it. shrinking text
  could be reducing words, abbreviation, or a smaller font.") One wider
  than its column is drawn smaller, down to 0.6 of its size, then on two
  lines. Where names need that and the height allows, the rows are
  higher, up to 3.4 vh for 2.5. The title does the same. Where neither
  holds the words they stand on one line, as small as they must be (down
  to a tenth of the usual size), and whole.
- With `range`, a mark with no bearing or distance is in the roster and
  not in the ring; a distance past `max` is drawn at the edge.
- Marks at nearly the same place lie on each other, and only the first
  keeps its caption.
- `ring: "whole"` with `gaps`: the gaps win.

## Colour roles

No colour of its own.

- The ring is the lightest of the theme's greys (`--edge`); range
  rings and the centre cross a dark one (`--guide`), their figures
  small print's grey (`--note`).
- The roster's words and the words in the gaps are text (`--text`).
- A mark and its caption at rest are the colour of a reading
  (`--state` of the normal state), so marks stand out from the ring and
  the words, as the film's do. A mark in a state has its shape, its
  caption and its row in that state's colour; one that is off is grey.

## Room

Rows: least 4. With captions under the marks: 6 or more. Width: least
40 vh for the ring with a roster; under that the ring is alone.

## For the model

Use it for a small group of things when it helps to see them together
as a group, or to see where each is round one centre. For more than 12
things, or things with several readings each, use rows or a table.

- `title`: the group's name, under 24 characters.
- `marks`: up to 12, the ones that matter first. `name` under 18
  characters.
- `figure`: the one short thing to know about each, under 6 characters:
  a distance (`3.2`), an address's end (`.101`), a code (`A4`). It is
  written twice, in the row and under the mark, so keep it short.
- `range` with `bearing` and `distance` on every mark, when place is
  real: what is round a camp, by compass bearing and miles. Then give
  `gaps` as N, E, S, W and `unit`. Pick `max` just past the farthest
  mark, and two or three `rings` at round figures.
- Leave `range` out when place means nothing (things on a network).
- `kind`: one shape for each kind of thing, at most three kinds.
- `state`: only on a thing that is in a state.

Example:

```json
{
  "title": "Near the trailer",
  "range": { "max": 5, "rings": [1, 3, 5], "unit": "mi" },
  "gaps": ["N", "E", "S", "W"],
  "marks": [
    { "id": "store", "name": "Camp store", "figure": "0.6", "bearing": 70, "distance": 0.6, "kind": "square" },
    { "id": "lake", "name": "Lake trailhead", "figure": "2.3", "bearing": 320, "distance": 2.3, "kind": "triangle" },
    { "id": "fuel", "name": "Fuel", "figure": "4.0", "bearing": 150, "distance": 4, "state": "warning" }
  ]
}
```
