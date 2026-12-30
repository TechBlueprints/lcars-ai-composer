# Picture board

Numbered picture cards on a lattice: one large, the others beside and
under it. Each card is a thin strip (its number, its name, a figure, who
the picture is by) joined to its picture. For several things to be looked
at together: places near by, rooms, the pictures of a day. It knows no
particular subject.

A picture panel is one picture with a line of words under it. This is
many, each small enough to stand beside the others, and numbered so that a
map beside the board can mark them (numbered marks).

Part: `src/widgets/PictureBoard.tsx` (`PictureBoard`; `boardLattice` gives a
program the places of a layout).
Data: `picture-board.schema.json`. Demos: `demo/widgets/PictureBoard.demo.tsx`, drawn at
`/?screen=widgets&widget=PictureBoard`.

## Does it need a model?

**Procedural.** A program that holds the pictures fills the places in
order and changes them in the lattice's own order. Which picture is worth
the large place, and a name short enough to read on a small card, is
better chosen by a model.

## Where it comes from

The lattice and the card are ours. They have no film or show reference: no
drawing of the designers' was measured or compared for them. A card's
strip over its picture, and the thin outline that hugs the picture, are
the kit's own for every picture (`rules/frames.md`, where the owner's
decision is).

## How it is drawn here

1. `compact` is a lattice of six columns and four rows with seven places;
   `large`, for a display with room, eight by five with thirteen. The
   first place is the large one and has about half the board.
2. A card is a strip 4 units high and its picture under it, joined, with
   the picture's outline round the picture. The card's two top corners are
   rounded as the inside of a frame's corner is (`rules/frames.md`).
3. On the strip, left to right: the card's number in a square block, its
   name in the block that has the room, a figure as a value block on a
   card with room for it, who the picture is by as a label, and on the
   large card what kind of thing it is.
4. A picture fills its place; one of another shape drifts slowly across.
5. The number is lit for a moment after the card came on to the board
   (`since`), and while a mark on a map that names the card is touched;
   the picture then has a lit edge as well.

## Colour roles

All the kit's pieces: the number and the name are the colour of what the
card is about (`--about`), the figure is a value block, who it is by a
label at rest. The lit edge is `--about`, else `--bright`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| A name too long for its block | Drawn smaller, then on two lines, then the lines closed up. |
| Still not whole | The lesser blocks beside it are left out, one at a time: the kind of thing, the figure, and last who the picture is by. Then the strip is as high as the name's lines are, and the picture gives up that height. Never cut. Before 2026-12-28 the strip kept its height, and a name of 40 letters on a small card lost its last lines. |
| A place with no card (`null`) | Left empty. |
| More cards than places | The first ones. |
| A picture that cannot be had | The card's strip over an empty outline. |
| No card at all | `empty`, else "No pictures". |

## Room

It wants a whole frame: least 8 rows and 150 vh wide, wanted 12 rows and
160 vh.

## For the model

Use a picture board for seven or thirteen pictures the data really has,
each of a thing with a name. Give each address as it stands in the data;
never make one up. For one picture use a picture panel.

- `cards`: in the order they are to be numbered, the one most worth
  looking at first. `null` for a place to leave empty.
- `name`: up to four words. `value`: a figure that helps choose between
  them (how far, when). `credit`: who the picture is by, where the data
  says; a picture that must show its credit needs a short name beside it.
- `layout`: `large` only on a television or a display as wide.
- `id`: only where a map on the same screen marks the same things; the
  map's place then gives it as its `picture`.

Example:

```json
{
  "layout": "compact",
  "cards": [
    { "id": "p1", "name": "Heron Point", "picture": { "src": "/api/photo/heron.jpg" }, "value": "3 min", "kind": "Lookout", "credit": "Photo · R. Vale" },
    { "id": "p2", "name": "The Narrows", "picture": { "src": "/api/photo/narrows.jpg" }, "value": "5 min" }
  ]
}
```

## Where seen, and how sure

Nowhere: the board is the kit's own, and is not offered as a likeness of
any screen. It was looked at on a 15.5 inch touchscreen and on a
television, beside a map with numbered marks.
