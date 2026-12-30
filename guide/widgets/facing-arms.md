# Facing arms

A frame in two halves that face each other. Each half is an arm with a
short bar at its head and a longer one at its foot, and each bar ends in a
half-round cap well before it reaches the other. What is being shown
stands between them, in the open: a plan, a map, a globe, a picture. The
arms are cut into blocks, one for each part of the thing or each step of
the work, and a block takes its part's state. It knows no subject: it
holds another widget.

Part: `src/widgets/FacingArms.tsx` (`FacingArms`).
Data: `facing-arms.schema.json`. Demos: `demo/widgets/FacingArms.demo.tsx`, drawn at
`/?screen=widgets&widget=FacingArms`.

## Does it need a model?

**Procedural.** The blocks name the parts of what stands between the
arms and take their states from the same data. What stands there has a
level of its own, on its own page.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Two shots of one wall screen (VOY S05E26/S06E01), filmed at 1200 by 900,
seen nearly head on. The frame is the same in both; what it holds is not.
In one it holds a cutaway: rooms in rows between pale double lines, each
room's fittings as plain outlines, one shaft lit from top to bottom, and
one place picked out by four heavy corner brackets. In the other it holds
a single machine, with nothing else near it. Behind both, a net in
perspective runs on past the arms.

Measured on the first:

| Part | Read from it |
|---|---|
| The whole | 604 px wide, 393 high: 1.54 to 1 |
| An arm | 27 px wide: the whole is 14 arms high and 22 wide |
| Head bars | Reach in 0.18 of the width from each side |
| Foot bars | Reach in 0.39 of the width |
| A bar | 0.8 of an arm high |
| A cap | 11 px wide on a bar of 22: exactly half round, set off by a gap of 4 px, in another colour than its bar |
| The blocks | Six between the corners: 48, 60, 30, 75, 43 and 41 px high, 4 to 5 px apart. No two neighbours are alike in height, and the tallest is 2.5 times the lowest |
| The two arms | Cut at the same heights, in the same colours |
| What is shown | Stands one arm's width clear of the arms |

Taken: the two halves, how far the bars reach, the caps, the unequal
blocks, the arms cut alike. Not taken: the drawing between them, the
codes on the blocks, the net behind.

## How it is drawn here

Two of the kit's own frames, one opening to the right and one to the
left, laid over each other. So a theme colours it as it colours any
frame, and the child gets the same rows a `Frame` gives.

- The arms are the arm stack's blocks (`arm-stack.md`). More blocks than
  rows: the last one counts the rest.
- *Ours:* the arms are wider than on the wall screen (12 vh, about a
  tenth of the whole instead of a twentieth), because a block here carries
  a word to be read across a room. The title stands in the head bar on the
  left, and a note in the foot bar under it. The net behind is left out: it
  says nothing.

## Colour roles

Corners, bars and blocks: what the whole is about, as in any frame. A
block in a state takes that state's colour, and so stands out from its
neighbours. The caps are bar pieces with nothing in them; two themes give
those a colour of their own, as the wall screen does.

## What it does at the limits

- Title: up to 32 letters. Its bar grows to 0.7 of the width, less in a
  narrow place, where the other arm's bar and both caps keep their room.
  Then the words are drawn smaller, then on lines. Never cut.
- Note: up to 18 letters, in the same way.
- A bar with no room for its words at any size draws none of them: part
  of a word is never drawn. That happens only where the widget is given
  less than its least room.
- `right` left out: the right arm is cut as the left one, without words.
- One block fills its whole arm.
- Nothing between the arms: the frame stands empty. Say why in a line.

## Room

At least 62 vh wide and 42 high. It is made for a wide space, 1.5 to 1 or
wider: a main pane or a whole screen. In a tall narrow pane use a `Frame`.

In a described screen a frame that holds one thing asks for these arms with
`facing` (`src/composer/spec.ts`); its `keys` then stand in the right arm, which
the part takes as `right` in place of the data's blocks.

## For the model

Use it when one thing is the subject of the screen and should have the
open middle: the vehicle, the map of the day, a globe. Put in it one
widget that draws the thing (callout plan, level plan, track plot, globe
plot) and let the arms name the thing's parts.

- `title`: what is shown, in two or three words.
- `left`, `right`: 3 to 8 blocks a side, each with a `label` of one short
  word and `rows`. Give neighbours different heights: a part that matters
  more is taller. The rows of an arm should add up to the rows of the pane.
- `state` only where a part has something to say.
- Say in the arms what the drawing does not. A state may show in both.

One example:

```json
{
  "title": "Trailer, door side",
  "note": "Read 14:20",
  "left": [
    { "id": "power", "label": "Power", "rows": 3, "state": "active" },
    { "id": "gas", "label": "Gas", "rows": 2 },
    { "id": "water", "label": "Water", "rows": 4, "state": "warning" },
    { "id": "hitch", "label": "Hitch", "rows": 1 }
  ],
  "right": [
    { "id": "air", "label": "Air", "rows": 3 },
    { "id": "doors", "label": "Doors", "rows": 2 },
    { "id": "heat", "label": "Heat", "rows": 4, "state": "idle" },
    { "id": "tyres", "label": "Tyres", "rows": 1 }
  ]
}
```
