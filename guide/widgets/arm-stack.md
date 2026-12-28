# Arm stack

A frame's arm cut into blocks of unequal height. Each block stands beside
one section of the body and is as tall as that section: a tall block
beside a long section, a short one beside a single line. A block can set
a large figure beside itself, in the body, on its first row. It knows no
particular subject: the sections of any frame.

Part: `src/widgets/ArmStack.tsx` (`ArmStack`, `fitArmStack`).
Data: `arm-stack.schema.json`. Demos: `demo/widgets/ArmStack.demo.tsx`, drawn at
`/?screen=widgets&widget=ArmStack`.

## Does it need a model?

**Procedural.** The blocks are the sections the frame's body already
has, each as tall as its section, with names and states from the same
data.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 3); DR, https://www.artstation.com/artwork/OG1kaK (images 1 and 2).

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Credit still of a communications screen, classic colours (ST) | A sidebar of four blocks | Heights 1.9, 1.07, 3.7 and 3.75 M; gap 0.12 M; width 1.6 M |
| Same still | A two-digit figure in the row of the short block | Row 1.07 M; the block before it 1.9 M wide, the figure 1.6 M, the block after it 2.3 M |
| Wall display, flat art (DR) | Spine columns of unequal blocks | Columns 2.75 and 5.5 M wide, block gap 0.2 M |
| Corridor panel, flat art (DR) | A spine of three blocks | Heights 1, 16.4 and 1 M |

What stays the same: the blocks fill the arm from end to end with one
small gap between them; no two are the same height by rule, the heights
follow what is beside them; a block's words sit at its foot, to the
right. What varies: how many blocks (three to six), and the ratio of the
tallest to the shortest (3.5 to 1 on the classic screen, 16 to 1 on the
corridor panel).

The figure: its capitals are as tall as its row, it stands on the ground
between two blocks, and the block after it is wider than the one before.

## How it is drawn here

- A block spans whole rows of its frame: `rows` rows and the gaps between
  them. So heights are multiples of a row, not free. *Ours:* the
  designers' heights are free; ours follow the frame's rows so that a
  block always ends where a line of the body ends.
- A block of more than one row has its words at its foot (the existing
  tall block).
- The last block takes whatever rows are left, so the arm has no hole.
- Too many blocks for the rows: each gets one row, and the last one shown
  counts itself and the rest (`+4`).
- The figure is drawn in the body on the block's first row, capitals one
  row high, with a block after it 2.3 M wide, or wider when its note
  needs it. A long note is drawn smaller, down to 0.6 of its size, and
  past that on two lines.

A block's name is never cut (the owner, 2026-12-26: "yes. It either
needs to shrink text, wrap lines, or put a different bar around it.
shrinking text could be reducing words, abbreviation, or a smaller
font.") One too wide for its arm is drawn smaller: down to 0.75 of its
size in a block of two rows or more, 0.55 in a low one. Past that it
stands on two or more lines, as large as the block holds. Where neither
holds the words they stand on one line, as small as they must be (down
to a tenth of the usual size), and whole. One long word cannot stand on
two lines, so it is smaller. An arm that stands beside another is the
narrow one of the two as often as not (`rules/frames.md`, rule 7:
9.5vh beside 17.4vh), and nine letters were cut there in the amber look
(found 2026-12-25 on a frame with two arms in the bench's screens).

## Colour roles

The blocks are the frame's arm labels (`lc-a lc-blk label`), with the
section's state and what it is about. The figure takes the numeral colour
(`--figure`). The block after the figure is a label block. Nothing of
its own.

## Room

It takes the frame's arm and no rows of its own. A figure takes one row
of the body. Least 1 row; wanted the sum of its blocks' rows.

## For the model

Use an arm stack when a frame's body has sections of different lengths
and each needs a name: a block per section. Do not use it for a list of
equal rows (the frame's ordinary arm labels do that).

- `blocks[].rows`: count the rows of the body this section has. The sum
  should equal the frame's rows.
- `blocks[].label`: one word, or a two-digit code. 14 characters at most.
- `blocks[].state`: the section's state, where it is not fine.
- `blocks[].about`: only where the section is about something other than
  its frame.
- `blocks[].figure`: at most one block in a stack should carry one. Two
  to four characters, digits. Leave that block's first row of the body
  empty: the figure is drawn there.
- `blocks[].figureNote`: what the figure counts, one or two words.

Example:

```json
{
  "blocks": [
    { "id": "power", "label": "Power", "rows": 2 },
    { "id": "bank", "label": "03", "rows": 1, "figure": "86", "figureNote": "Percent" },
    { "id": "water", "label": "Water", "rows": 4 },
    { "id": "air", "label": "Air", "rows": 3 }
  ]
}
```
