# Watch list

A list of things being watched, one to a row: the thing's name in a half
pill, its status in a few words beside it, and a half-round lamp that is
filled while the thing is in play and an outline while it is not. Rows of
one kind stand together, and a short block of the frame's colour stands
between kinds. It knows no particular subject: the systems of a trailer,
the doors of a house, the links to the outside, the stops of a journey.

Part: `src/widgets/WatchList.tsx` (`WatchList`).
Data: `watch-list.schema.json`. Demos: `demo/widgets/WatchList.demo.tsx`, eight of them.

## Does it need a model?

**Procedural.** There is one row for each thing in a list, under its
kind, with its status and whether it is in play from the data.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the security and engineering consoles); DR, https://www.artstation.com/artwork/OG1kaK (image 2).

On the purple look's security and engineering consoles,
four sheets, each with one list of fifteen to eighteen rows down the
frame's wide arm. The corridor panel of the same look has
the same pill and lamp with no status between them. *Seen* on five
sheets; nothing is traced from them, and the rows here are our own.

What the lamp means is read from the words beside it: on every row with a
filled lamp the status counts something ("1 ...", "2 ...", "3 ..."), and
on every row with an outline it says there is none. So a filled lamp says
"this one has something going on". *Seen* on 18 rows of one sheet.

## Technique: how the designers draw it

Measured on the security console's second sheet, with the pill's height
as 1 (it is 62 px on a sheet 3840 px wide):

| Piece | Size | Note |
|---|---|---|
| Name pill | 4.0 long, 1 high | Round at the outer end, cut flat at the inner. Words in black capitals, set to the flat end. |
| Row to row | 1.39 | So the gap is 0.39. |
| Status | starts 0.48 after the pill | Capitals as high as the pill's, in the frame's lighter line colour, on black. |
| Lamp | 0.82 wide, 1 high | Flat toward the words, round at the far end: the pill's other half. All lamps in one line. |
| Lamp, off | outline 0.065 thick | In a deep tint of its kind's colour. |
| Lamp, on | filled | In a middle tint of its kind's colour. The pill does not change. |
| Between kinds | 0.61 high | The frame's own colour shows between one kind's bay and the next. |

- **Kinds.** A kind is two to five rows. Each kind has one colour family,
  and its rows step through that family's tints one tint a row, turning at
  the family's end: on one sheet dark, mid, light, palest, light. No two
  neighbours are the same tint and none skips a tint.
- **Order.** Kinds are in a fixed order of the designer's; inside a kind
  the order is by sense, not by letter.
- **Words.** A name is one to three words (the longest is 20 letters, and
  it fills its pill). A status is two words at most.
- **How full.** Fifteen to eighteen rows in one column, in five or six
  kinds. No sheet splits a list into two columns.
- **State.** No row on any sheet is in a warning or a crisis; the only
  state shown is the lamp. *What a row in a state looks like here is this
  kit's own rule, below.*
- **Motion.** None is shown: the sheets are stills.

## How it is drawn here

- A row is one block of the frame high and one row of the frame apart
  (1.25, where the designers have 1.39), so the list keeps the rhythm of
  whatever stands beside it. *Ours.*
- The name's pill is four blocks long, as measured; never shorter than
  15 vh, so the longest name the data allows fits at its smallest; never
  over 46 % of the list's width.
- The status column is as wide as its longest status, and the lamps stand
  in one line just after it, as the designers' do.
- The block between kinds runs across the list and, with its gap, takes
  half a row.
- **A row in a state** (*this kit's rule, not seen*): its pill and
  its lamp take the state's colour and its status takes the state's line
  colour, as every other row in the kit does. A row that is off
  (`idle`) is drawn dim. A row waiting on a person (`await`) is hollow.

### What it does with any data

| Data | What is drawn |
|---|---|
| More rows than the room | The list splits into columns, up to `columns` of them; a kind may run on into the next column, and no column starts with a break. |
| More than fits in `columns` columns | The last row becomes a dim pill that counts the rest (`+25`). |
| A long name or status | Drawn smaller, down to 0.6 of its size, then on two lines in its row, and smaller yet where those do not hold it. In a very narrow list the pill's round end is less round. Never cut (the owner, 2026-12-26: "yes. It either needs to shrink text, wrap lines, or put a different bar around it. shrinking text could be reducing words, abbreviation, or a smaller font.") |
| A kind with no rows | Left out, with its break. |
| No rows at all | One dim pill that says so (`empty`, or NONE). |
| No status on any row | The lamps stand just after the pills: a capsule cut in two, as on the corridor panel. |
| A frame with short rows | The words are 0.6 of the row high, where that is under the usual 2.3 vh. |

## Colour roles

It asks the theme for nothing of its own.

- The **name** is a label block (`lc-blk label`), with `s-<about>` where
  its kind says what it is about and a state class in a state. A theme that
  steps its label blocks through tints steps them
  from the first row of each kind.
- The **lamp** is a value block (`lc-blk value`): `t-active` when on and
  all is well, otherwise the row's state. Off, the same block has its
  middle cut out in the ground colour, so it is an outline in whatever the
  theme makes the block.
- The **status** is the grey of small print (`--note`); in a state, the
  state's colour (`--state`); off, a dimmer grey.
- The **break** is the frame's colour (`--frame`).

## Room

Least 1 row; wanted one row a thing plus half a row a break; most 12 rows
a column. Least width 34 vh a column.

## For the model

Use a watch list when there are several things of a few kinds and each is
either in play or not, with a few words about it: systems, doors, links,
sensors, bookings. Do not use it for readings that need a gauge, for one
thing alone, or for a list where nothing is on or off (use lines).

- `groups`: one for each kind, at most 6, most important first. Two to
  five rows a kind reads best.
- `groups[].about`: what the kind is about, so a colour theme can give it
  its colour: `generate` (made here), `load` (used or stored), `link`
  (from outside), `mission` (the plan), `talk` (people). Leave it out and
  the kind takes its frame's colour.
- `items[].name`: one or two words, 18 characters at most, best under 12.
- `items[].status`: what it is doing now, 28 characters at most: a figure
  with its unit, or two or three words. No sentence.
- `items[].on`: true while the thing is running, open, connected or has
  something to report. Leave it out otherwise.
- `items[].state`: only when the thing is not fine: `concern`, `warning`,
  `serious`, `crisis`; `await` when it waits on a person; `idle` when it is
  switched off or missing.
- `columns`: how many columns the list may split into if it is longer
  than its room (1 to 3). Allow 2 or 3 only where the frame is wide.
- `empty`: two words for an empty list, such as `NO SENSORS`.

Example:

```json
{
  "groups": [
    {
      "about": "generate",
      "items": [
        { "id": "solar", "name": "Solar", "status": "410 W", "on": true },
        { "id": "alt", "name": "Alternator", "status": "Not towing" }
      ]
    },
    {
      "about": "link",
      "items": [
        { "id": "shore", "name": "Shore power", "status": "30 A", "on": true },
        { "id": "wifi", "name": "Camp Wi-Fi", "status": "Weak", "state": "warning", "on": true },
        { "id": "cell", "name": "Cellular", "status": "No signal", "state": "idle" }
      ]
    }
  ]
}
```

## Where it falls short

A kind of more than twelve rows cannot be given
(the schema stops it). In a list under 34 vh wide a name of 18 wide
letters is small, whole, and stands beside larger ones: give it more room.
