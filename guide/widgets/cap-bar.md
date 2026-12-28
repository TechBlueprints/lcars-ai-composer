# Cap bar

A title bar with round end caps, as one row of a frame's body. It heads a
part of the body that has no swept corner of its own: a round cap, the
title set into the bar on the ground, a run of bar that can carry a small
tag, and a second cap. It knows no particular subject.

Part: `src/widgets/CapBar.tsx` (`CapBar`).
Data: `cap-bar.schema.json`. Demos: `demo/widgets/CapBar.demo.tsx`, drawn at
`/?screen=widgets&widget=CapBar`.

## Does it need a model?

**Procedural.** The title is a name set when the screen is made, and the
tag is a code or a word from the data.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/OG1kaK (images 1 and 2).

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Wall display, flat art (DR) | A capped bar across the top of each half of the display | Bar 1.57 M high; cap 1.1 M wide; gaps 0.34 M; 1.5 M between the two halves' bars |
| Corridor panel, flat art (DR) | The same, smaller | Bar 1.3 M high; cap 1.05 M wide |
| Credits reel, two filmed frames (grey look) | A capped bar over a list | Not measured |

What stays the same: the cap is a half circle on its outer side and flat
on its inner side, 0.7 to 0.8 of the bar's height wide; the title stands
on the ground, between pieces of bar, with its capitals as tall as the
bar; the gaps on each side of the title are equal. What varies: which end
the title is at, and whether one end turns down into a column instead of
ending in a cap.

The classic credit still does not have it: its rail ends square.

## How it is drawn here

- One row high (or two, `tall`). The cap is 0.75 of the bar's height wide.
  Gaps are 0.3 of a block.
- The title is the same piece as a frame's own title (`lc-rail-title`),
  so a theme draws both alike. Capitals as tall as the bar.
- A title is never cut (the owner, 2026-12-26: "yes. It either needs to
  shrink text, wrap lines, or put a different bar around it. shrinking
  text could be reducing words, abbreviation, or a smaller font.") One
  too wide for its room is drawn smaller, down to 0.45 of its size, and
  the tag, which is shown whole or not at all, gives it its room. Past
  that it stands on two lines in the bar's height. Where neither holds
  the words they stand on one line, as small as they must be (down to a
  tenth of the usual size), and whole. Under 16 characters it stays on
  one line in a frame 45 vh wide.
- *Ours:* it is a row inside a frame, not a bar across a whole
  screen, because a piece of bar takes its colour from the frame it is in.

## Colour roles

The caps and the run are pieces of the frame's bar (`lc-seg`, the frame's
colour). The title is a title (`lc-rail-title`, `--heading`).
The tag is a bar caption (`lc-cap`, `--dark-words`). Nothing of its own.

## Room

1 row (2 when tall). Least width 22 vh.

## For the model

Use a cap bar to head a part of a frame's body when the frame holds two
or three things of the same kind, each with its own few rows: tanks,
rooms, days. Give each part one. Do not use it as the frame's own title
(the frame's top bar has that), and not more than three in a frame.

- `title`: the part's name, one to three words.
- `tag`: a code or one word about the part, 10 characters at most. Leave
  it out when there is nothing to say.
- `titleAt`: `end` in a frame whose arm is on the right, so that the
  title stays near the arm; otherwise leave it out.
- `caps`: `both` by default. `end` or `start` when the other end meets
  the arm. `none` for a plain broken bar.

Example:

```json
{ "title": "Fresh water", "tag": "Tank 01" }
```
