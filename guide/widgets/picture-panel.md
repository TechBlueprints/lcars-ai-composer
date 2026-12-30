# Picture panel

One picture, as large as its place allows, with a thin outline round it
and one line of words under it. For whatever is to be looked at and not
read off: a scan, a camera's view, a chart somebody drew, a photo of a
place. It knows no particular subject.

The record sheet has a small window for a picture beside a record's
lines. This is for a frame that is about the picture.

Part: `src/widgets/PicturePanel.tsx` (`PicturePanel`).
Data: `picture-panel.schema.json`. Demos: `demo/widgets/PicturePanel.demo.tsx`, drawn at
`/?screen=widgets&widget=PicturePanel`.

## Does it need a model?

**Procedural.** It shows the picture it is given, with where and when it
was taken under it. A caption that says what can be seen in the picture,
or the choice of one picture out of many, takes a model.

## What was filmed

Two classic screens, on frames kept outside the repository:

| What | Measured |
|---|---|
| A wall display's scan | The picture has 0.9 of the body's width and all its height down to the caption. The caption's capitals are 0.09 of the picture's height, set against its right edge. |
| A call on a large wall screen | The picture fills the ground between two frames. The caption under it is as wide as the picture and 0.05 of its height, in the state's orange red. |

What is taken: the size, the caption under the picture and against its
right edge, that a caption can take a state.

What is ours: the note at the left; what is cropped and what is not.

*Owner*, 2026-12-25, of a picture on a console: "the border doesn't have
padding on the inside, it surrounds the photo". So the outline is the
kit's own for a picture and hugs it: where the picture does not fill the
place, the panel is the picture's shape and not the place's.

## The recipe

1. Take the place less 3.4 vh at its foot for the words.
2. Fill it with the picture, cropped evenly, as long as no more than a
   fifth of one side is lost. Past that take the largest panel of the
   picture's own shape, less that fifth.
3. Draw a line of 0.3 vh round the picture itself, in the colour of a
   drawing's grid.
4. Set the caption under it, 2.7 vh high, against its right edge, and the
   note small against its left. Under a panel much narrower than its place
   they stand in the middle.

**Checked against:** the wall display's scan, described and drawn again:
the picture's share of the frame and the caption's place are the same.
**What still differs:** the two pictures have no outline of their own; the
line is the owner's decision for every picture here.

## Colour roles

The outline is `--pic-line`, else `--grid`, as on every picture of the
kit. The caption is `--text`, or its state. The note is `--note`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| A picture of another shape than its place | Up to a fifth cropped, then the panel narrows. With `whole`, never cropped. |
| A picture that cannot be had | The outline round the whole place, "No picture" in it, and the words. |
| A caption too long for its line | The note goes first; then the caption is drawn smaller, then on two small lines. Never cut. |
| A long note and no caption | The whole line is the note's. Before 2026-12-28 it had two fifths of it, and stood there on three lines 1.12 vh high. |
| No words | The picture has their room too. |

## Lit from a map

A picture with an `id` can be the picture of a mark on a map (place map,
range net, bearing plot, track plot, globe plot; place-map.md has the
owner's sentence). When that mark is touched the
picture is lit for a second and a half: inside its outline stands an edge
0.8 units wide, drawn as the look draws a pressed key, and the picture is a
quarter brighter; the edge goes at once and the brightness over the next
half second. Its caption and outline keep their own colours.

## Room

Least 4 rows and 34 vh wide, wanted 8 and 70. It takes all it is given.

## For the model

Use a picture panel only for a picture the data really has: give its
address as it stands there. Never make an address up. For a map with
places on it use a map widget, for an object with named parts a callout
plan, for a record with a small picture beside its lines a record sheet.

- `picture`: `src` as the data has it; `alt`, what it shows.
- `caption`: what it is or what is happening, up to eight words.
- `state`: only where what it shows is in a state.
- `note`: when, whose or which one, in a few words.
- `whole`: true for a chart or a drawing.
- `id`: only where a map on the same screen has this very thing as a mark,
  which then gives this `id` as its `picture`. A short name of your own.

Example:

```json
{
  "picture": { "src": "/api/camera/gate.jpg", "alt": "The gate, seen from the barn" },
  "caption": "Gate left open",
  "state": "warning",
  "note": "7:40 this morning"
}
```

## Where seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Seen on two filmed screens of the classic look, one straight and one at an
angle, so the second's sizes are rough.
