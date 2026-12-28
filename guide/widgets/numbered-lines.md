# Numbered lines

A list read in order: a large numeral, a short slanted tick, then a line
of words, one to a row. For steps to follow, a day's plan, a ranking. It
knows no particular subject.

Part: `src/widgets/NumberedLines.tsx` (`NumberedLines`).
Data: `numbered-lines.schema.json`. Demos: `demo/widgets/NumberedLines.demo.tsx`, drawn at
`/?screen=widgets&widget=NumberedLines`.

## Does it need a model?

**Procedural.** It draws a list in its order, with what is done and what
is next from the data. *Our judgement:* where the steps are written down
nowhere, a model works them out first, and they are then a list like any
other.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

| Where | What | Measured |
|---|---|---|
| The credits reel of the grey look, filmed frames | Lines of text, each led by a large light numeral and a slanted tick | Nothing: filmed |

What stays the same: the numeral is larger and lighter than the words;
a slanted stroke parts them; the words are the screen's ordinary bold
line. No flat picture, so the proportions are ours.

## How it is drawn here

- One line to a row of the frame, over the rows it is given.
- *Ours:* the numeral's capitals are four fifths of the row, in the
  light weight; the tick is as tall, 0.45 vh wide, leaning 18 degrees;
  the words are the screen's status line.
- Numbers count from `start` (1 unless given); the numeral column is as
  wide as the longest number.
- `done`: the line is dark. `current`: the line and its tick are in the
  colour of a thing in use.
- `note`: a short figure at the line's end, in small print.
- More lines than rows: the last row says how many more, and the line
  being done now and any line in a state have the places first. No lines:
  one dark line that says so.
- `numbers: false`: the words stand alone, without numeral and tick. The
  screens show such lines more often than numbered ones: five rows of a
  report on the Communications screen, and on six of the older looks'
  screens one large line under or over a picture that says its reading.
- A long line is never cut (the owner, 2026-12-26: "yes. It either needs
  to shrink text, wrap lines, or put a different bar around it.
  shrinking text could be reducing words, abbreviation, or a smaller
  font.") It is drawn smaller, down to 0.6 of its size, then on two
  lines in its row. Where neither holds the words they stand on one
  line, as small as they must be (down to a tenth of the usual size),
  and whole. A note has at most a third of the row and is drawn smaller
  to fit it.

## Colour roles

The numeral is the numeral colour (`--figure`), or the line's state
colour in a warning or a crisis, or grey when done. The words are a
status line (`lc-line`) in the line's state. The tick is a mid grey
(`--tick`), or the state's colour on the current line. The note is
small print (`--note`). Nothing of its own.

## Room

One row a line; least 1 row, most 12. Least width 34 vh; a line of 26
characters wants 50 vh.

## For the model

Use numbered lines when order matters: steps to do in turn, the stops of
a day in order, a ranking. When order does not matter give `numbers`:
false; when each thing has a state lamp use a watch list; when a verdict
stands over the list use a result list.

- `lines[].text`: one line, an instruction or a name, under 26
  characters. Start with the verb for a step.
- `lines[].note`: a time or a distance that goes with it, six characters
  at most.
- `lines[].done`: finished. `lines[].current`: the one being done now
  (one at most).
- `lines[].state`: `warning` or `crisis` for a line that wants attention.
- `numbers`: `false` for lines that have no order: what a system reports,
  or the one reading that stands under a picture (`Distortion 47 mG`).
- `start`: the first number, when the list carries on from another frame.
- Put no more lines than the frame has rows unless the rest may be
  counted instead of shown.

Example:

```json
{
  "lines": [
    { "id": "a", "text": "Dump and flush tanks", "done": true },
    { "id": "b", "text": "Disconnect shore power", "done": true },
    { "id": "c", "text": "Raise stabilisers", "current": true },
    { "id": "d", "text": "Hitch and cross chains" }
  ]
}
```
