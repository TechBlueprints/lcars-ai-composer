# Tilt dial

How a thing leans, two ways at once: a curved scale over a dial for side to
side, a straight one beside it for front to back, a pointer on each, and
both figures in the middle. It knows no particular subject: a trailer on
its pitch, a dish, a ladder, a shelf.

Part: `src/widgets/TiltDial.tsx` (`TiltDial`). Data:
`tilt-dial.schema.json`. Demos: `demo/widgets/TiltDial.demo.tsx`, five.

## Does it need a model?

**Procedural.** It draws two measured angles, and its state follows from
what counts as level, which is set once.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the helm console, sheet 1).

On the helm's first sheet: a
globe with a curved scale over it and a straight one at its side, for a
vessel's attitude. *Seen* on one sheet. The first pass took it for a
drawing of one subject; the two scales are not.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Curved scale | from 1.17 to 1.32, 45 degrees each side | shares of the dial's radius; a figure every 15 degrees |
| Its pointer | an outlined triangle, 1.05 to 1.15 |  |
| Straight scale | from 1.13 to 1.36, 0.78 up and down |  |
| Its pointer | a filled triangle |  |

- **Tints.** Scales in the frame's periwinkle, pointers brighter.
- **State.** None shown.
- **Motion.** None shown; the pointers plainly move.

## How it is drawn here

- The globe is left out: it is the vessel's own. In its place a bar turns with the lean, held at the rim so the figures stay clear.
- `within` is drawn on both scales as a heavier piece: inside it the thing counts as level.
- A lean past it is a warning unless the data says otherwise, and the words say which way: RIGHT LOW.

### What it does with any data

| Data | What is drawn |
|---|---|
| A lean past the scale's end | The pointer stops at the end; the figure is the true one. |
| One way has no reading (`idle`) | Its figure is dim and its pointer too. |
| No `within` | No level piece, no level word, no state unless given. |
| No `ends` | The figures alone. |
| A small room | The scales keep readable figures and the dial gives way. |

## Colour roles

No colour of its own.

- **Scales** `--tick`, their figures and long ticks `--edge`, the dial `--guide`.
- **Figures** `--reading`; in a state `--state`, with the pointer and the bar.

## Room

Least 4 rows and 40 vh wide; best 6 or 7 rows.

## For the model

Use it for a lean or an angle in two directions. For one direction a bar
gauge does.

- `side.value`: above zero is the right side low. `length.value`: above
  zero is the front high.
- `within`: what counts as level, in the same unit: 0.5 for a fridge.
- `ends`: two words, the one below zero first: `["Left low", "Right low"]`.
- `range`: the end of the scale; twice the largest lean you expect.
- Leave `state` out: it follows from `within`.

Example:

```json
{
  "side": { "value": 2.4, "range": 5, "within": 0.5, "ends": ["Left low", "Right low"] },
  "length": { "value": 0.3, "range": 5, "within": 0.5, "ends": ["Nose low", "Nose high"] }
}
```
