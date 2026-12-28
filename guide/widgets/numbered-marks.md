# Numbered marks

Places on a map, each marked by a ring with a number in it and its name
beside it. The number is the place's own among the things beside the map
(a board of pictures, a list), so the eye goes from the one to the other.
Places too near each other to stand apart share one ring, with a line out
from it to each one's number and name. It knows no particular subject.

A place map marks places with a sign and a state on a net of cells. This
is for places that are numbered because something beside the map shows
each of them.

Part: `src/widgets/NumberedMarks.tsx` (`NumberedMarks`), on the kit's own
ground. Where each mark stands and how it is drawn is
`src/widgets/markLayout.ts` (`standMarks`, `drawMark`, `drawPile`), which a
page with a live map of its own uses with its own markers: it gives a
ground that says where a position is, and puts each drawing on the map.
The kit names no map and loads no map library.
Data: `numbered-marks.schema.json`. Demos: `demo/widgets/NumberedMarks.demo.tsx`, drawn at
`/?screen=widgets&widget=NumberedMarks`.

## Does it need a model?

**Procedural.** A program that holds the places and their order marks
them, and the widget itself finds room for the words. Nothing here is a
judgement: the order is the one the things beside the map already have.

## Where it comes from

A single mark was compared with a fleet chart of the grey look (PIC
S03E09), filmed; `place-map.md` has what was measured on it. What is
taken: a ring with the thing's sign in it, a thin rule out from the ring,
the name over the rule's far end and a smaller line under it, both ending
where the rule ends. What is ours: the number in the ring, and the second
ring round the first place.

One ring for several places, with a line out to each one's number and
name, is ours. It has no film or show reference. *Owner*, 2026-12-27, of
marks that hid each other: "In one spot it needs to be one circle with
lines out from it to the number and description".

*Compared against the public work named here. Nothing is traced or copied from it.*

## How it is drawn here

1. A mark is a ring 3.4 units across with the place's number in it. The
   first place has a second ring round it.
2. Its words stand to the right at the end of a thin rule: the name over
   the rule, a smaller line under it. Where only the left has room they
   stand to the left. Words that would land on another mark, on other
   words or outside the map are left out; the number stays.
3. Places whose rings would touch share one ring with nothing in it. From
   it a line slants out to each place's number and name, the names in a
   block to one side, above or below, where they cover the least and stay
   near their ring. A long name goes on to a second line.
4. The names on one map are one size, the one at which the map loses
   least. A spot with no room for its names at that size has them in a
   narrower block, then smaller, and only then shows its numbers alone.
5. Where the reader is, is a dot (`home`). A ring that falls on the dot
   stands round it, so that no number covers it.
6. Under a frame that lies over the map, nothing stands under a bar, the
   arm or the frame's inner curves.
7. On a screen that is touched, a touch on a mark or beside it lights the
   picture that shows the place (`picture`), and the mark with it; at a
   shared ring a touch on one number or name lights that one.

## Colour roles

The ring and the rule are the colour of what the place is about
(`--about`, else `--edge`). The number and the words are `--text` over the
panel's own colour. The dot is `--bright` ringed in `--reading`. A touched
mark is the colour of a touch (`talk`), and a theme whose lit pieces shine
gives it a glow (`--mark-glow`).

## What it does at the limits

| Data | What is drawn |
|---|---|
| Words with no room | Left out; the number in the ring still says which it is. |
| Many places at one spot | One ring; the names narrower, then smaller, then numbers alone. |
| A place outside the view | Not drawn. With none in view the map says "Nothing in view". |
| No places | `empty`, else "No places". |
| More than twenty places | A program may give up to forty; a model twenty. |

## Room

Least 3 rows and a third of a row for each place, and 50 vh wide; wanted 6
rows and the same for each place. It takes all it is given.

## For the model

Use numbered marks beside a picture board or a list of the same places,
in the same order, so that a number on the map is a number beside it. For
places with states, areas or links use a place map.

- `places`: in the order of the things beside the map. `at` is latitude
  and longitude as the data has them. `line`: how far or when, in two or
  three words.
- `picture`: the `id` of the card or picture panel that shows the place.
- `view`: leave it out; the map then shows the places with room round
  them. Give it only for positions that are not latitude and longitude.
- `home`: where the reader is, where the data says.

Example:

```json
{
  "name": "Round the lake",
  "places": [
    { "id": "m1", "name": "Heron Point", "line": "3 min", "at": [16.262, -34.579], "picture": "p1" },
    { "id": "m2", "name": "The Narrows", "line": "5 min", "at": [16.234, -34.522], "picture": "p2" }
  ],
  "home": [16.244, -34.55]
}
```

## Where seen, and how sure

The single mark on one filmed chart, five captures, three of them sharp
and head on. The shared ring nowhere: it is ours.
