# Switch rows

A column of things that are each on or off. A row is the thing's name and
mark, then a pair of keys: the one that holds is filled, the other is an
outline with its word in the same colour. A thin line leaves each row and
joins a rail down the side, which ends in one key that switches them all.
It knows no particular subject: circuits, valves, lights, vents, alarms.

Part: `src/widgets/SwitchRows.tsx` (`SwitchRows`).
Data: `switch-rows.schema.json`. Demos: `demo/widgets/SwitchRows.demo.tsx`, seven; the
keys in them can be pressed.

## Does it need a model?

**Procedural.** There is one row for each thing in a list, and which key
holds is in the data. What a press does is settled when the screen is
made.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the security console, sheet 2, and the engineering console); AJ, https://ion.studio/25th-century-lcars (`CNC_Map-4K.png`); DR, https://www.artstation.com/artwork/OG1kaK (image 2).

On the purple look's security console, second sheet: ten rows
beside a plan, each a numbered sensor with its pair of keys. The same
filled-or-outline pair is on the engineering console, where
keys that read "activate" are outlines and the one that reads
"activated" is filled, and on the helm console, where three
rows of a list are filled and nine are outlines. *Seen* on three sheets;
the rail and the key at its end on one. Nothing is traced, and the rows
here are our own.

## Technique: how the designers draw it

Measured on the security console's second sheet, with a key's height as
1 (77 px on a sheet 3840 px wide):

| Piece | Size | Note |
|---|---|---|
| Key | 0.95 wide, 1 high | Nearly square, corners round by about 0.06. Its word at the foot, in the middle. |
| The pair | 0.1 apart | ON first, then OFF. |
| Row to row | 1.04 | The keys of one column nearly meet. |
| Number | capitals 0.27 high | Left of the mark, set toward it. |
| Mark | 0.62 square | An outlined box, line 0.04, with one letter. |
| Ticks | 0.25 long, 0.03 thick | One between the mark and the keys, one after the keys. |
| Rail | 0.45 after the second key | Thin line, with an outlined bracket at each row; it ends at one key below the last row. |

- **Which holds.** The key that holds is filled in the key colour (gold
  here) with a black word. The other is an outline 0.04 thick in a duller
  tint of the same colour, and its word is that tint too. Nothing else
  marks the choice: no lamp, no tick.
- **Order.** Rows are in number order. The first three are off and the
  rest on: the picture shows a state, not a pattern.
- **Colour.** The number and the mark are in the colour of what the rows
  are about (red on that sheet, where they are fire sensors). The ticks
  and the rail are a thin blue line.
- **How full.** Ten rows in one column.
- **Motion.** None shown.

## How it is drawn here

- A row is one row of the frame, 1.25 apart where the designers have
  1.04, so a finger finds one key. *Ours.*
- A key is 1.15 of a block wide, or wider where its word needs it: the
  width follows the longer of the two words, so both keys match.
- The name is words where the designers have a number: it stands on the
  ground, set toward the keys, in the colour of a reading.
- The mark is optional, an outlined box of one to three characters.
- The outline key is the same key with its middle cut out. Its word
  stands on the ground, in the colour the theme gives the word of a key
  drawn as an outline (`--open-words`).
- With `all`, a tap from each row joins a rail at the column's end; the
  rail runs down to a key in the last row that switches every row off.
  With several columns, each has its rail and one line along the foot
  joins them to the key. The key is dim when nothing is on.
- **A row in a state** (*this kit's rule, not seen*): its name and
  mark take the state's colour; the keys do not change. A row that cannot
  be switched now (`idle`) has dim keys that do nothing.

### What it does with any data

| Data | What is drawn |
|---|---|
| More rows than the room | Columns, as few as hold them, up to `columns`. |
| More than fits in `columns` columns | The last row becomes a dim line that counts the rest (`+20 MORE`); those cannot be switched here. |
| A long name | That column's names are drawn smaller together, down to 0.6, then on two lines of their rows, and smaller yet where those do not hold them. In a narrow column the keys and the gaps give way too. Never cut (the owner, 2026-12-26: "yes. It either needs to shrink text, wrap lines, or put a different bar around it. shrinking text could be reducing words, abbreviation, or a smaller font.") |
| No rows | One dim line that says so (`empty`, or NONE); the key for all is dim. |
| `all` given but only one row of room | The rows win: no rail and no key. |
| `all` wider than its key (the key is as wide as a row's two keys) | Drawn smaller, down to 0.6 of its size, then on two lines. A key's own word and a code stay on one line, as small as they must be. |
| No handler for a press | The keys show the state and do nothing. |

## Colour roles

- Each **key** is a touch control: a key block (`lc-blk lc-key`,
  about "talk"). The one that holds takes the state "active"; a key that
  cannot be used, "idle".
- The **name** is a reading (`--reading`); in a state, the state's colour.
- The **mark**, the **ticks** and the **rail** are thin lines in the
  greys (`--aside`, `--tick`).

## Room

Least 1 row; wanted one row a thing, and one more for the key that
switches all; most 12 rows a column. Least width 30 vh a column.

## For the model

Use switch rows for things a person turns on and off from the screen,
where each is one or the other. Do not use them for a choice of more than
two (use a capsule group), for a level (use a gauge), or for things that
are only watched (use a watch list).

- `items[].name`: one to three words, 22 characters at most, best under
  14.
- `items[].code`: optional. One to three characters that tell rows of a
  kind apart at a glance: a number, a letter, a zone.
- `items[].on`: which key holds.
- `items[].state`: only when the thing is not fine; `idle` when it cannot
  be switched now.
- `words`: only where ON and OFF are the wrong words (`OPEN`, `SHUT`;
  `ARM`, `SAFE`). Five letters at most each, the on word first.
- `all`: give it where switching everything off at once is wanted (`ALL
  OFF`). It takes one row.
- `columns`: allow 2 or 3 only in a wide frame.
- Ask for one row a thing, plus one if `all` is given.

Example:

```json
{
  "about": "load",
  "all": "All off",
  "items": [
    { "id": "galley", "name": "Galley lights", "code": "L1", "on": true },
    { "id": "bed", "name": "Bedroom lights", "code": "L2", "on": false },
    { "id": "pump", "name": "Water pump", "code": "P", "on": true },
    { "id": "heat", "name": "Tank heaters", "code": "H", "on": false, "state": "idle" }
  ]
}
```

## Where it falls short

Rows counted past the last column cannot be
reached, so a list that long should be given more room or split by the
caller; and the widget does not ask before switching all off.

## Two more drawings of an on-or-off control

Measured on two other pictures, so that a later reader has them beside
the pair of keys above. Neither is built;
this part covers what they are for. One block's height is 1.

| Where | What | Measured |
|---|---|---|
| The sidebar of a chart screen of the grey look, flat (AJ) | A toggle as one long pill with a dot at one end: the dot's end says which way it is set | Pill 4.6 by 1; dot 0.6 across, set 0.19 in from the end; pills 1.39 apart |
| A corridor location panel, flat (DR) | A group of three small pills of which one is lit: a choice of one in three | Pill 0.6 high; pills 0.82 apart |
