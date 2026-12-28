# Ring dial

A reading on a ring: an arc of segments that fill clockwise as the value
rises, the figure in the middle with its unit in the ring's opening, and
short marks inside the ring for limits. It knows no particular subject:
a tank, a charge, a load, a temperature.

Part: `src/widgets/RingDial.tsx` (`RingDial`).
Data: `ring-dial.schema.json`. Demos: `demo/widgets/RingDial.demo.tsx`, drawn at
`/?screen=widgets&widget=RingDial`.

## Does it need a model?

**Procedural.** It is one reading as a share of its range, and the marks
and the state follow limits set once.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/25th-century-lcars (the console pictures).

| Where | What | Measured |
|---|---|---|
| Console art of the grey look (AJ), three pictures | A ring of segments on a lower console, small and at a slant | Nothing: too small and angled to count |
| A filmed wall of the first season | Teal strips with a ring dial among them | Nothing: filmed, small |
| A science station animation of the second season | A ring dial on the lower console | Nothing: too dark and angled |

What stays the same, as far as can be seen: the ring is made of separate
segments, not one band; part of the ring is lit and the rest dark; a
figure or a mark stands inside it. No picture gives a proportion, so
every one here is ours.

## How it is drawn here

- *Ours:* the ring runs three quarters of the way round, from the
  lower left over the top to the lower right, and is open at the foot,
  where the unit stands. Its band is a tenth of the dial's width. A gap is
  a quarter of a segment, as in the data matrix.
- The dial is as wide as it is high, and as high as the rows it is given
  (three by default).
- `level` sets how many segments are lit: `round(level × segments)`,
  from the lower left, clockwise.
- The figure stands in the middle, three tenths of the dial high; a long
  one is drawn smaller, as small as the ring needs, never cut. No `value`, no
  figure.
- A mark is a short stroke just inside the ring at its place, in the
  colour of its state (a warning unless said). With a `label` it is also
  named in the list at the dial's side. Up to three. A name wider than
  the side takes more lines, and is never cut; until 2026-12-26 it was
  clipped at the side's edge.
- The line that says what is read stands at the side, on as many lines as
  it needs. Where those lines are higher than the dial its letters are
  drawn smaller, down to 0.65 of their size (1.3 of the screen's
  hundredths); after that the limits' names get smaller with it. In a
  narrow place the dial gives way, to 0.68 of the width, so that the
  words keep a quarter of it. The line is never cut and never ends in an ellipsis: the owner,
  2026-12-26, of a name that does not fit, "It either needs to shrink
  text, wrap lines, or put a different bar around it." Until then it was
  cut after two lines.

## Colour roles

A lit segment is the colour the theme gives a value block in the
reading's state; an unlit one the colour it gives a block that is off
(the part reads both from two unseen blocks, so it follows every theme).
The figure is the numeral colour (`--figure`), or the state's colour
in a warning, a crisis or waiting. Marks are their state's colour
(`--state`). The unit and the lines at the side are small print
(`--note`). Nothing of its own.

## Room

Least 2 rows, wanted 3 or 4, most 6. Least width: the dial's height, plus
14 vh for the lines at its side. From five rows, in a place less than 1.6
times as wide as it is high, the lines stand under the dial and the dial
takes the width: 20 vh is then enough.

## For the model

Use a ring dial for one reading that has a known least and most, where
how near it is to a limit matters: a tank, a charge, a current against a
breaker, a temperature against a ceiling. For a number with no range use
a big figure. One or two dials in a frame.

- `level`: 0 to 1, the reading as a share of its range.
- `value`: the reading as read, at most five characters, no unit.
- `unit`: `%`, `A`, `PSI`. Four characters at most.
- `label`: what is read, two or three words.
- `segments`: 20 unless the range has natural steps (12 for hours, 10 for
  tenths) or needs finer reading (up to 36).
- `marks`: the limits that matter, each `at` 0 to 1 with a short `label`.
  `state` is `warning` unless given; use `crisis` for a hard limit.
- `state`: `warning` past a soft limit, `crisis` past a hard one, `idle`
  when there is no reading.

Example:

```json
{
  "level": 0.84,
  "value": "25.2",
  "unit": "A",
  "label": "Shore power draw",
  "segments": 30,
  "state": "warning",
  "marks": [
    { "at": 0.8, "label": "Shed loads" },
    { "at": 1, "label": "Breaker, 30 A", "state": "crisis" }
  ]
}
```
