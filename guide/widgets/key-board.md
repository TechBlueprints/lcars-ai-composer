# Key board

Keys to type with, and a window that shows what has been typed. Two
layouts: a flat pad, or two curved wings with the window between them. It
knows no particular subject: a gate code, a temperature, a place to look
for.

Part: `src/widgets/KeyBoard.tsx` (`KeyBoard`). Data:
`key-board.schema.json`. Demos: `demo/widgets/KeyBoard.demo.tsx`, seven.

## Does it need a model?

**Procedural.** The keys are fixed, and the window shows what has been
typed.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the security console and both helm sheets).

The wings are on the security console. The pad is on both helm sheets (pictures
12 and 13), with its window of dashes. *Seen* on three sheets by one
designer.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Pad: key | 0.88 as high as wide | six across |
| Pad: between keys | about 0.2 of a key |  |
| Pad: window | one row, a dash for each open place | an orange key beside it takes the entry |
| Wings: rows | three curved rows a side: figures, letters, letters |  |
| Wings: key | an outline, not filled; its letter turned with the curve | outline 1.9 to 1 on black |
| Wings: foot and end | wide wedges |  |

- **Tints.** The pad's keys step through one family row by row; the wings are the frame's indigo.
- **State.** None shown for a wrong entry.
- **Motion.** None shown.

## How it is drawn here

- Pad keys are filled with the theme's key colour. The wings' keys are outlines, as drawn, in a grey a letter can be read in.
- The wings have four rows, one more than the sheet's, laid out as a typewriter's: left half and right half, because people know where those letters are. *Ours:* the sheets' letters follow no order that could be read.
- SPACE, ERASE and ENTER are the wide wedges; on a wedge too small for its word the word turns to follow the curve.
- The window takes a state: red when what was typed is wrong, the waiting outline while something waits for it (*ours*).

### What it does with any data

| Data | What is drawn |
|---|---|
| `places` given | A dash for each open place; no key adds more than that. |
| `hide` | A dot for each character. |
| A label or a value longer than the window | The label has at most half the window, on two lines if it must, and less while the value would be under 0.6 of its size. Then the value goes on two lines, then smaller. Never cut. |
| `extra` | Up to four keys more, such as a point or a dash. |
| Too low a room for all rows | More keys to a row, each narrower. |
| Wings in a room higher than it is wide | The wings are no larger than leaves the window between them the width its label and its places need. Before 2026-12-28 they grew with the height and left the window 18 wide whatever it had to say. |

## Colour roles

No colour of its own.

- A **pad key** is a block to press.
- A **wing's key** is an outline in the colour of a key, with its word in `--open-words`.
- The **window** is a text box; what is typed is a reading (`--reading`).

## Room

Pad: figures 3 to 5 rows, letters 5 to 8, at least 40 vh wide. Wings: 6 to
8 rows and at least 84 vh wide.

## For the model

Use it only where the person must type on the screen itself. For a choice
out of a few things use keys with their names.

- `layout`: `pad` unless the frame is wide and letters are wanted.
- `keys`: `figures` for a code or a temperature, `both` for a name.
- `places`: give it for a code of known length.
- `enter`: the word for what happens: `FIND`, `SET`, `OPEN`.
- `value` is what has been typed so far; the screen that owns the board
  adds each key to it (`typed()` in the part does so).
- `hide` for a code. Never put a real code in the data.

Example:

```json
{
  "layout": "pad",
  "keys": "figures",
  "label": "Set to",
  "value": "6",
  "places": 2,
  "enter": "Set"
}
```
