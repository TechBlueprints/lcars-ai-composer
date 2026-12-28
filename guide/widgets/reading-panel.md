# Reading panel

One reading drawn large in a panel, with the lines that go with it and one
or two small boxed figures beside it. For what one thing is like now: the
air outside, a kiln, a tank room. It knows no particular subject.

A big figure is a reading alone, as large as its frame. This is a reading
with the few lines that explain it, each named on the frame's arm.

Part: `src/widgets/ReadingPanel.tsx` (`ReadingPanel`).
Data: `reading-panel.schema.json`. Demos: `demo/widgets/ReadingPanel.demo.tsx`, drawn at
`/?screen=widgets&widget=ReadingPanel`.

## Does it need a model?

**Procedural.** A program sets the reading and the lines a feed gives it,
and they come out right every time. Which lines are worth a row, and a
line that says in words what the readings mean, is better chosen by a
model.

## Where it comes from

The design is ours. It has no film or show reference: no drawing of the
designers' was measured or compared for it. It was drawn for the weather
on a travel display and is made of the kit's own pieces, by the kit's own
rules: status lines, label blocks on the arm, pills and a figure in the
colour of a figure.

## How it is drawn here

1. Each line takes one row of the frame and is named by a label block on
   the arm.
2. The reading stands at the panel's right, 11 units high, and never takes
   more than half the panel's width: a longer one is drawn smaller.
3. The boxes stand under the reading on the last rows, each a short word
   and a figure, or a pill, in a thin outline. The reading keeps two rows:
   a box that would leave it fewer is not shown.
4. With three rows or more over the boxes the first line runs across the
   whole panel, over the reading. With fewer the reading stands beside the
   first line as well.
5. In a frame's side area (`side`, for a page's own program) it stands
   under a header block: the first line across, the reading with the boxes
   beside it, then the other lines.

## Colour roles

The reading is `--figure`, or `--state-words` in a state and `--off-words`
when idle. Lines are status lines in their state. A box has an outline of
`--panel-edge`; its word is `--note`, its figure `--text`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| A line too long for its row | Drawn smaller, then on two lines. Never cut. |
| A reading of five or six characters | Drawn smaller, so that the lines keep half the panel. |
| More lines than rows | The first ones. |
| Boxes and too few rows | The boxes that leave the reading two rows. |
| No reading | The lines have the whole width. |

## Room

Least 2 rows, wanted a row for each line. Least 46 vh wide.

## For the model

Use a reading panel for one thing's state now, where one reading matters
most and a few lines explain it: the air outside, a room, a machine. For
the reading alone use a big figure; for many readings of equal weight a
watch list.

- `figure`: the one reading, as it is read, with its sign.
- `lines`: two to five, the most telling first; `label` one word each.
- `boxes`: at most two figures that belong to the reading: what it feels
  like, what it is set to, an index on a scale as a `pill`.
- `state` only where the reading or the line is in one.

Example:

```json
{
  "figure": { "value": "74°" },
  "lines": [
    { "id": "sky", "label": "Now", "text": "Fair, a light wind off the water" },
    { "id": "wind", "label": "Wind", "text": "8 mph from the west" },
    { "id": "night", "label": "Tonight", "text": "Low 31°, frost by morning", "state": "concern" }
  ],
  "boxes": [{ "id": "feels", "label": "Feels", "value": "72°" }]
}
```

## Where seen, and how sure

Nowhere: it is the kit's own, and is not offered as a likeness of any
screen. It was looked at on a 15.5 inch touchscreen and on a television.
