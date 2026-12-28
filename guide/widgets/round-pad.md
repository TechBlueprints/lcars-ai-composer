# Round pad

A round control of four direction keys around a centre key on a disc,
inside a broken ring, for moving something a step at a time: a map, a
camera, a selection. It knows no particular subject.

Part: `src/widgets/RoundPad.tsx` (`RoundPad`).
Data: `round-pad.schema.json`. Demos: `demo/widgets/RoundPad.demo.tsx`, drawn at
`/?screen=widgets&widget=RoundPad`.

## Does it need a model?

**Procedural.** What the keys move is settled when the screen is made,
and which of them can do nothing now follows from where the thing
stands.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 1).

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Credit still of a communications screen, grey look (ST) | A pad of four arrow keys round a centre dot on a disc, ring arcs round it, small count dots | Whole 4.4 × 3.9 M; inner disc 2.6 M across; arrow key 0.66 × 0.55 M; centre dot 0.64 M; ring arcs 0.2 to 0.3 M thick; count dots 0.1 M |
| The same screen in the classic colours | The same pad | The same |
| The classic look's own consoles, as redrawn by the same designer | A simpler disc with four keys | Disc 2.5 to 2.9 M (provisional) |

What stays the same: four keys at the four sides and one in the middle;
the keys stand on a disc and the disc inside ring pieces that do not
close; the whole is about four blocks high. What varies: how many ring
pieces and how thick; whether count dots go with it.

## How it is drawn here

- The pad is as wide as it is high, and as high as the rows it is given
  (four by default, three at the least).
- Of that height: the disc is 0.74, the ring's middle 0.9 and its band
  0.055; an arrow key is 0.22 by 0.18, the centre key 0.2 across.
- *Ours:* the keys are a third larger than the designers', and each
  takes a touch well past its edge (the button is about 0.38 by 0.29 of
  the height), because these are touched with a finger. The ring is four
  equal arcs, broken where each key points.
- A key named in `off` is dark and takes no touch.
- `centre` puts up to three characters on the centre key.
- `position` draws a row of dots at the side, the one it stands at lit,
  with the count under it (`3 / 8`). Up to twelve.
- `label` says what the pad moves, at the side, on as many lines as it
  needs.
- The label is never cut (the owner, 2026-12-26: "yes. It either needs
  to shrink text, wrap lines, or put a different bar around it.
  shrinking text could be reducing words, abbreviation, or a smaller
  font.") Where its lines are higher than the room over the dots, or a
  word is wider than the room beside the pad, it is drawn smaller. In a
  frame too narrow for both, the pad is smaller too: at most 74
  hundredths of the width beside a label. What stands on the centre key
  is drawn smaller to fit it.
- A touch reports `up`, `right`, `down`, `left` or `centre`.

## Colour roles

Each key is a key block (a label block that takes a touch), and a block
that is off when it is in `off`. The ring is the frame's colour
(`--frame`). The disc is the well colour (`--track`). The dot it
stands at is the colour the theme gives a block in use, the other dots
the colour of a block that is off. The lines at the side are small print
(`--note`). Nothing of its own.

## Room

Least 3 rows, wanted 4, most 6. Where it is touched, 4 rows or more.
Least width: its height, plus 14 vh for the lines at its side.

## For the model

Use a round pad where a person moves something in four directions or
steps through a short series by touch: pan a map, turn a camera, step
through stops or pages. Only on a screen that is touched. For choosing
one of a few named things use capsules.

- `label`: what it moves, two or three words.
- `centre`: what the middle key does, three characters at most: `Fit`,
  `Go`, `Now`. Leave it out for a plain key.
- `off`: the keys that can do nothing now (at an edge, at the last step).
- `position`: only when it steps through a counted series.
- `state`: leave out; `idle` with every key in `off` when the thing it
  moves is locked.

Example:

```json
{ "label": "Rear camera", "centre": "Go", "off": ["up", "left"], "position": { "at": 1, "of": 6 } }
```
