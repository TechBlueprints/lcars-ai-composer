# Key tree

What feeds what: a block at the top, lines down to what it feeds, and a
gate on each branch that can be switched. A line is bright where it is
live and dim where it is cut off. It knows no particular subject: a fuse
board, a network, who is told when something happens.

Part: `src/widgets/KeyTree.tsx` (`KeyTree`). Data:
`key-tree.schema.json`. Demos: `demo/widgets/KeyTree.demo.tsx`, seven.

## Does it need a model?

**Procedural.** What feeds what is a fact written down once, and which
switch is on comes from the data. The names have to be short, and are
shortened once, when the screen is made.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the engineering console, sheet 1).

On the engineering console's first sheet: a row of large red blocks in the middle
that feed rows of smaller ones above and below. *Seen* on one sheet.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Small block | 1, square | 76 px on a sheet 3840 px wide |
| Between blocks | 0.13 |  |
| Source block | 1.8 high | in the middle row; some as wide as several small ones |
| Gate | an outlined box 1 by 0.93 on the line | the line goes through it: bright on the live way, dim on the other |
| Line | 0.03 | stops short of the block |

- **State.** Pairs of keys, one filled and one an outline, with the name between them.
- **Tints.** Sources are red, what they feed is gold. *Not taken over:* red here is trouble and nothing else.
- **Motion.** None shown.

## How it is drawn here

- A gate is drawn only on a branch that can be switched. Closed, the line runs through; open, a blade stands off it. So a cut is told by shape as well as by brightness (*ours*: the sheet has two lines in one box).
- A thing that is off is an outline. A thing whose own switch is on but whose feed is cut keeps its fill and its line is dim: it will run again when the feed does.
- `above` puts what a source feeds on both sides of it, as on the sheet.
- A block in a state has its line in that colour as far as the branch it hangs on.

### What it does with any data

| Data | What is drawn |
|---|---|
| More ends than fit | A dim end that counts the rest (`+4`), at each place where some are left out. An end fits where its block is wide enough for its name to be read (1.2 high) on the lines the block's height holds, so long names leave fewer ends than short ones in the same width. Before 2026-12-28 as many ends stayed as blocks 6.2 wide would hold, and a name of sixteen letters was drawn 0.6 high. |
| A room too low for its rows | The lines between the rows grow shorter first, down to 2.4 high, and the blocks keep the height their words need. Before 2026-12-28 blocks and lines shrank alike, and names came out 1.17 high. |
| Four roots | Side by side. More are left out. |
| More than three levels under a root | The first three are drawn. |
| A root alone | One block in the middle. |
| A long name or value | Smaller, then on more lines, then as small as the block needs. The value keeps a line of its own under the name. Never cut. |
| No roots | One dim block that says so. |

## Colour roles

No colour of its own.

- A **block** takes what it is about; one that can be switched is the theme's key colour; in a state, the state's. One that is switched off is an outline; a key's word is then `--open-words`. A block nobody can press that is off and cut off as well has its outline and words in `--state-words`, the colour of words about what is off: every theme draws such a block dark, and dark words cut out of it could not be read.
- **Lines** are `--edge` live and `--grid` cut off, **gates** `--leader` and `--guide`; in a state `--state`.

## Room

Measured by drawing it (`npm run room:sweep`), in hundredths of the
screen's height. Each level needs 6.4 of height: each level over a root
(three at most), the root, and each level under it; a root with a figure
2.5 more. Four levels stand in five rows. Each end, a thing with nothing under it, needs 7.2 of
width, or 0.8 for each letter of the longest name where that is more:
eighteen ends with names of eight letters fill 130. In less width it
leaves ends out and says how many, until each name that stays can be
read. Four roots with eight under each, three deep, fit no screen: there
it draws what can be read and counts the rest.

## For the model

Use it when it matters what hangs on what: which switch cut the pump. For
amounts that flow, use the flow diagram; for things that are only on or
off, use switch rows.

- `roots`: one to four sources.
- `feeds`: under each, up to three levels; two read best. `above`: the same, drawn over the
  root; use it only when a root feeds two kinds of thing.
- `on`: give it only on a branch that has a switch.
- `state`: `idle` on a root that is off: nothing under it is live.
- Names under 9 letters.

Example:

```json
{
  "roots": [
    { "id": "battery", "label": "Battery", "value": "13.2 V", "feeds": [
      { "id": "front", "label": "Front", "on": true, "feeds": [
        { "id": "pump", "label": "Pump", "on": true },
        { "id": "lamps", "label": "Lamps", "on": true }
      ] },
      { "id": "rear", "label": "Rear", "on": false, "feeds": [
        { "id": "heat", "label": "Heat", "on": false }
      ] }
    ] }
  ]
}
```
