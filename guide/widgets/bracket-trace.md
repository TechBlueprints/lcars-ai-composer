# Bracket trace

One reading drawn as a trace in a window between two brackets. A bracket
is two heavy caps with a strip of scale segments between them; numerals
stand outside the left one; the trace runs between; a block under the
window names it. One to four stand in a row, each with its own state. It
knows no particular subject: wind over an hour, a battery's voltage over
a day, the load on a hitch.

Part: `src/widgets/BracketTrace.tsx` (`BracketTraces`).
Data: `bracket-trace.schema.json`. Demos: `demo/widgets/BracketTrace.demo.tsx`, drawn at
`/?screen=widgets&widget=BracketTrace`.

## Does it need a model?

**Procedural.** It draws readings in the order they were taken, on a
scale set once. The state follows from the newest value and the limits,
and the peak or dip to ring is found by arithmetic.

## What the designers drew, and what the film shows

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 3).

Four pictures, two decades apart. B is a bracket's height.

| Where | What | Measured |
|---|---|---|
| Credit still of a communications screen, classic colours (ST) | A gridded window with a pair of brackets facing each other round the thing looked at | Window 519 × 203 px (2.56 to 1). Grid 6 columns by 8 rows, a cell 3.4 to 1. Brackets centred, 0.60 of the window high, 0.55 of its width apart. Cap 0.14 B wide by 0.155 B high; the bar between the caps 0.074 B wide and dimmer; a hairline arm 0.37 B long. Small outlined squares where grid lines end. |
| The same still | A trace on a grid with numerals | Grid 505 × 112 px (4.5 to 1), 10 columns by 8 rows, a cell 3.6 to 1. A numeral at every line: signed down the left, filled out with noughts along the foot, each beside a small square. The trace is upright bars at 2.7 px pitch, mirrored about a bright centre line. Two rings, 0.40 of the grid's height across, stand round two places. |
| The 2002 film, remaster capture 0421 | A line drawing between two brackets, a scale on each | B to B 2.0 to 1. Stroke 0.073 B. Cap 0.137 B wide by 0.15 B high, arm 0.058 B thick. Between the caps the stroke is two columns of three segments, the inner column shorter by 0.05 B at each end, gaps 0.01 B. Numerals 0.027 B high outside each bracket: nine on the left filled out with noughts, six on the right. A small triangle inside each bracket points out at a level, 0.037 by 0.067 B. |
| The film, capture 0896 | Three windows in a row, each a burst between brackets, the third red | B to B 1.36 to 1. Stroke 0.071 B, cap 0.134 B. A figure in small print at each window's top right. Under each window a bar 0.094 of its height. Each pair of brackets is another colour; only the third trace is red. |
| The film, capture 0884 (in perspective) | A long trace of bars with the brackets round its middle | Stroke 0.067 B, cap 0.12 by 0.16 B. The trace runs on past both brackets. Bars 0.45 of their pitch. The bars change colour by height: one colour above a level, one below. |

**What stays the same.** Two brackets face each other. A bracket's stroke
is 0.07 of its height (0.067 to 0.074 in all four) and its cap 0.135 wide
(0.12 to 0.14) by 0.15 high (0.15 to 0.16). The trace is centred on a
line. Numerals are small, outside the bracket, filled out with noughts.
A grid cell is about 3.5 to 1.

**What varies.** The window's shape (1.36 to 2.56 to 1). Whether the
brackets stand at the trace's ends or round a part of it. What the trace
is (bars, a scatter, a line drawing). The colour of the brackets.
Whether there is a grid.

## How it is drawn here

- **Bracket.** Stroke 0.07 of the window's height, cap 0.135 by 0.15,
  arm 0.058, as measured. Two columns of segments between the caps.
  *Our choice:* the cap is never lower than the figure beside it needs
  (2.6 vh), so in a low window it is a larger share than the designers'.
  *Our choice:* in a window more than 1.43 times as high as it is wide
  between the numerals and its far edge, these sizes go by that width
  and not by the height. The designers' windows are all wider than high;
  by the height alone, a window twice as high as wide gave more than half
  its width to the two brackets, and one ten times as high had brackets
  wider than itself.
- **Scale.** The left bracket's outer column is the scale. With no
  limits it is three plain segments, as filmed. With limits each range
  of the scale is a segment, in its state's colour at all times.
  *Our choice:* the film's segments say nothing.
- **Numerals.** Outside the left bracket, at even levels, whole numbers
  filled out with noughts. 1.6 vh, the screen's small print: the
  designers' are a fortieth of the window and could not be read here. A
  window shows as many of the steps asked for as it has rows.
- **Trace.** `burst`: bars 0.6 of their pitch, mirrored about a centre
  line. `bars`: bars from the foot. `line`: one line.
- **Ranges.** Where the trace is inside a limit's range it is that
  state's colour: a bar's tip above a high limit, a whole bar under a
  low one, the part of a line beyond either. The film colours bars by
  height; here the colour is the state.
- **Span.** The brackets stand at the trace's ends, or round the part
  `span` names, and then the trace runs on past them.
- **Rings** 0.40 of the plot's height, never wider than half the trace
  is long, round up to three places.
- **Pointer.** A small triangle beside the left bracket at one level.
- **Grid.** A hairline at each numeral, and upright hairlines 0.44 of
  the plot's height apart.
- **Figure** in small print at the top right, beside the caps. Where
  the brackets stand round a small part of the trace there is no room
  between their caps: the figure then stands in the same band outside
  them, at the window's top right, or left of them where they stand at
  the trace's right end. It stands wherever of the three it has the most
  room, and outside the brackets it has the band as far as the window's
  edge (on the left, as far as the numerals' room). Before 2026-12-26 it
  stopped at the trace's end, and in a window much taller than wide, where
  the caps are large, a ten-letter figure was cut at 0.6 of its size.
- **Name** in a block under the window, one row high.

## What it does with any data

- More than 96 values are gathered into 96: the largest of each group
  for a burst or bars, the mean for a line.
- One value: a burst or a bar draws one bar; a line draws a level line.
- No values: the window says so (`empty`), shows no grid, and is drawn
  as off whatever state it was given.
- No traces: one window that says so.
- More than four traces: the first four are drawn.
- A value beyond the scale is drawn at the scale's end.
- No name or figure is cut (the owner, 2026-12-26: "yes. It either needs
  to shrink text, wrap lines, or put a different bar around it.
  shrinking text could be reducing words, abbreviation, or a smaller
  font.") A name too long for its block is drawn smaller, down to 0.6 of
  its size, then on two or three lines in the block's row. The words of
  an empty window do the same. A figure stays on one line and is drawn
  as small as it must be: on two it would lie on the scale's numerals.
  Where neither holds the words they stand on one line, as small as they
  must be (down to a tenth of the usual size), and whole.
- A window narrower than 15 vh loses its numerals and its figure. A
  window lower than 11 vh keeps only the numerals at the scale's ends.
- A limit below a level means nothing on a burst and is left out.

## Colour roles

No colour of its own.

- The caps are the frame's colour (`--frame`).
- Segments, hairlines and numerals take the theme's greys (`--grid` to
  `--edge`); the pointer `--bright`.
- The trace takes `--state`: of the window's state when it has no limits,
  of a plain reading and of each range when it has.
- The name is the block that names a gauge (`lc-blk lc-gauge-head`) in
  the window's state, so each theme draws it as it draws that block.
- The figure is text (`--text`), or the state's colour.

## Room

Rows: least 3 (two for the window, one for the name), wanted 5, most 8.
Width: least 16 vh a window, wanted 28 to 45 vh. One window wider than
about 2.5 times its height reads best with a `span`.

## For the model

Use it for a reading whose shape over time matters: how gusty, how
steady, when it peaked. For a single level use a gauge; for a list of
figures use rows.

- `traces`: one to four. Put readings of one kind side by side.
- `name`: what is measured, 2 to 4 words. No figure in it.
- `figure`: the reading now with its unit, 10 characters at most.
- `kind`: `burst` for something that shakes or gusts and has only a
  size; `bars` for amounts in equal slices of time (watts by the hour);
  `line` for a level that drifts (volts, a temperature).
- `values`: oldest first, evenly spaced. 20 to 96 read best.
- `scale`: `min` and `max` round numbers that hold every value; `steps`
  so that each numeral is a round number (0 to 40 in 2 steps: 00, 20,
  40).
- `limits`: only real limits of the thing measured. `side: "below"` for
  a level that is bad when low.
- `state`: the state now. Set it from the newest value and the limits;
  leave it out when all is well. `await` when a person is asked to
  decide; `idle` when the thing is off.
- `span`: only for one long trace, to bracket the part the name is
  about (the last gust, the hour of the peak).
- `rings`: up to three values worth a look: the peak, the dip.
- `pointer`: the newest value, or a target.

Example:

```json
{
  "traces": [
    {
      "id": "volts",
      "name": "Battery, today",
      "figure": "12.1 V",
      "kind": "line",
      "state": "warning",
      "values": [13.2, 13.0, 12.8, 12.7, 13.3, 13.8, 13.4, 12.9, 12.5, 12.3, 12.1],
      "scale": { "min": 11, "max": 14, "steps": 3 },
      "limits": [
        { "level": 12.2, "state": "warning", "side": "below" },
        { "level": 11.6, "state": "crisis", "side": "below" }
      ],
      "pointer": 12.1
    }
  ]
}
```
