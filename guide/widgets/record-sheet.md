# Record sheet

One record on a sheet of its own, set out as the classic look sets out
every record: a sidebar of unequal blocks in two parts, each part hooked
into a rail by a swept corner, the two rails side by side with a few
cells cut into them; above the rails the record's title and its head
lines, below them the record's fields, a picture window with its caption,
and the record's name in large words. The record's state shows in the
frame itself. It knows no particular subject: a campsite, a tank, a
booking, a person, an appliance.

Part: `src/widgets/RecordSheet.tsx` (`RecordSheet`).
Data: `record-sheet.schema.json`. Demos: `demo/widgets/RecordSheet.demo.tsx`, seven.

## Does it need a model?

**Inference recommended.** Each time the record is of a new kind, or its
trouble is: which eight facts to give and in what order, and the one
line that says what to do, are choices. *Our judgement:* a record that
always has the same few fields, with a line written beforehand for each
trouble, needs no model.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 3).

On filmed frames of the 1987 series only: nine saved frames of six
screens in four episodes. The frame is the same on every one, down
to the order of its pieces; what is inside it changes: a person's record
with a portrait, an analysis with a drawing, an alert with a graph, an
alert with a diagram, a medical monitor with strip charts. *Seen* on six
screens; proportions measured on the three filmed nearly straight on.

No designer's own page shows it. The one still of the
classic look by its designer (ST) has the sidebar and the
swept corner, with a single rail. So the proportions below are a filmed
set's, and its colours are the camera's.

Nothing is traced. The codes, titles and words of the filmed screens are
not used anywhere here; the demos' are our own.

## Technique: how it is drawn on the filmed screens

U is the sidebar's width. Measured on three screens (one at 125 px a U
on a frame 1438 px wide, two at 109 px); where two figures are given
they are the least and the most.

| Piece | Size in U | Note |
|---|---|---|
| Whole frame | 7.9 wide, 7.2 high | With the cells along the foot. |
| Sidebar | 1 wide, 6.4 to 6.6 high | Six blocks, 0.04 apart. |
| Block 1 | 0.84 to 0.86 high | Above the upper corner. Its code at its foot. |
| Upper corner | 1.08 to 1.13 high | A block whose foot sweeps right into the upper rail. Its code at its top. |
| A rail | 0.14 to 0.155 thick | Two of them, 0.10 to 0.11 apart. |
| Lower corner | 0.83 to 1.3 high | A block whose top sweeps right into the lower rail. Its code at its foot. |
| Block 4 | 1.18 to 1.37 high | Code at its foot. |
| The lit block | 0.37 to 0.78 high | The smallest, and the one colour on the sidebar that is on no other piece. |
| Block 6 | 0.94 to 1.73 high | Code at its top. The lower three share what the first three leave. |
| A rail's first run | 0.40 of the rail | One piece with its corner. |
| Then | a cell 0.03 of the rail, a run 0.13, a run 0.37, an end 0.05 | The same cuts in both rails. In the lower rail the 0.13 run is a strip 0.4 as thick. |
| Title | capitals 0.5 high | Top right, its right edge on the rails' right end. |
| Head lines | capitals 0.15 high | Under the title: on the filmed screens, a table of numerals. |
| Cells along the foot | 1.1 wide, 0.5 high, 0.1 apart | Three or four, a short word at the foot of each, then a row of numerals and a round end. |

- **Order.** Top to bottom: block, upper corner, the two rails, lower
  corner, block, lit block, block. It does not change.
- **Where words sit.** A block's code is small, dark on the block, set to
  the right, and at the edge of the block nearest the rails: the two
  blocks above the rails' level carry theirs at the foot, the corners
  beside the rails at the far edge, the last block at its top.
- **Text.** All capitals, a tall condensed face. Title, captions and the
  name are set to the right; fields to the left as a label, a colon and a
  value. The record's own name is the largest words in the body.
- **The picture window.** Upright, 2 U by 2.7 U, at the right of the
  body with a thin outline, and over it a short caption set to the right
  (what the picture is, and its number).
- **How full.** A person's record carries three head lines, eight fields,
  a picture and a name, and nothing more is ever added: a longer record
  is another sheet.
- **A state.** On the two alert screens pieces of the frame
  itself turn red while the rest keep their colours: block 1, the lower
  corner with its run of rail, one cell of the upper rail, and on one of
  the two the last block. The title and the caption of what is wrong are
  red lettering; codes on a red block stay dark. On the medical monitor
  four sidebar blocks are red. On an analysis that found a fault
  the frame stays at rest and only the fault's caption and the line
  to it are red.
- **Motion.** None seen in the frames saved; the blink of an alert cannot
  be read from stills.

## How it is drawn here

- The sheet fills the box it is given and draws its own frame, so it
  stands in a pane on its own and not in a frame's rows. U follows the
  box: an eighth of its height, or less where the box is narrow.
- Block 1, the upper corner, the rails and the lit block keep their
  filmed sizes. The lower corner, block 4 and block 6 share the rest in
  the filmed proportions 0.86 : 1.34 : 1.7.
- Each corner is one piece with its run of rail, cut from one box, so
  the two are always one colour.
- **A state** is drawn as filmed: block 1, the lower corner, block 6 and
  the 0.13 run of the upper rail take the record's state, and so do the
  title and the note. Every other piece stays at rest. A field can carry
  a state of its own, which colours its value only.
- The numerals under the title are head lines here, as label and value:
  a row of numerals says nothing to a reader. *Ours.*
- The numeral row and round end along the foot are left out. *Ours:
  they carry nothing.*

### What it does with any data

| Data | What is drawn |
|---|---|
| Only a title | The frame, the title, and one dim line: NO RECORD. |
| More than 3 head lines, 8 fields, 6 codes or 4 foot words | The first 3, 8, 6 and 4. The schema refuses more. |
| A long title, name or note | Drawn smaller, down to half its size, then on two lines in the height of the one, and smaller yet where those do not hold it. The two lines stand a hair lower than the one, and their box does not clip them: until 2026-12-28 the title's did, and on a small sheet its second line lost its feet. Never cut (the owner, 2026-12-26: "yes. It either needs to shrink text, wrap lines, or put a different bar around it. shrinking text could be reducing words, abbreviation, or a smaller font.") |
| A long head line or field | Drawn smaller, down to half its size, then on two lines in its own row, and smaller yet where those do not hold it. Never cut. |
| A long field beside a picture | The fields' column is narrower by the window: in the narrowest sheet it holds 48 characters on one line at half size. So with a picture the schema holds a label to 16 characters and a value to 30. |
| A string longer than the schema allows | As a long one: on two lines, or smaller. Codes and foot words stay on one line. |
| Fewer than six codes | A block without one shows its number, 01 to 06. |
| No foot words | No cells; the sidebar runs to the foot. |
| No picture | The fields take the whole width. |
| A picture that is not upright | Cropped to the window from its middle. |
| A box wider than 1.2 of its height | The sheet keeps its height and grows wider; the rails and the body stretch. |
| A box narrower than 0.84 of its height | U shrinks with the width, so the sheet is drawn smaller and leaves room below. |

## Colour roles

- Every piece of the frame is a block (`lc-blk`): sidebar and foot
  pieces are plates, rail pieces are values, each with a shade (0 to 2)
  and a class of its own (`lw-rec-p0` to `p5`, `lw-rec-c1` to `c8`,
  `lw-rec-f0` to `f3`), so a theme can give each its colour; without that
  they take the theme's plate and value colours by shade. A plate is
  not the name of a row: it stays solid in a theme that draws a label
  down.
- The four state pieces carry the record's state class; the rest carry
  the state of rest.
- The **title** is `--heading`, or the state's colour. A field's **label**
  is `--reading` and its **value** `--text`, or the field's state. The
  **name** is `--text`; the **note** is the state's colour.
- The picture's outline is `--leader`.

## Room

Least 30 vh high and 0.84 of its height wide; wanted 60 vh by 70 vh or
more. Under 40 vh high the codes are too small to read on a wall.

## For the model

Use a record sheet when the whole pane is about one thing and what there
is to say about it is a handful of named facts: a booking, a place, a
tank, an appliance, a person. Do not use it for a list of things (use a
result list or a watch list), for one number that matters (use a big
figure), or where the pane must also hold something else: the sheet
takes the pane.

**Always give `title`.** It is the one part that is required, and a sheet
without it is refused, even when `name` is there: `title` says what kind
of record this is, `name` which one.

- `title` (required): what kind of record it is, with its number if it has one:
  "Campsite record 14", "Grey tank". 36 characters at most; under 24
  reads best.
- `head`: up to three lines that place the record: where, when, whose.
- `fields`: up to eight lines, the most important first. A label of one
  to three words ending in a colon, and a short value. With a picture a
  label is 16 characters at most and a value 30; without one, 20 and 60.
- `name`: the record's own name, as you would say it. It is the largest
  line in the body. Leave it out only if the title already is the name.
- `note`: one line about the state, only when the state is not normal:
  what to do, or what is being waited for.
- `state`: the record's state. `crisis` or `serious` only when someone
  must act; `warning` or `concern` when it should be looked at; `await`
  when it waits on a person; `idle` when the thing is off.
- `fields[].state`: only on the line or two that say what is wrong.
- `picture` and `pictureCaption`: a picture of the thing itself, upright
  if there is a choice. The caption is what it is and its number
  ("File", "5573").
- `codes`: six short codes if the record has real ones (a reference, a
  section number). Otherwise leave them out; do not invent any.
- `foot`: up to four one-word names of what the record belongs to (the
  park, the loop, the site). Leave it out if there is nothing true to
  put there.

Example:

```json
{
  "title": "Grey tank",
  "head": [
    { "label": "Holds:", "value": "140 litres" },
    { "label": "Last emptied:", "value": "Tuesday" }
  ],
  "fields": [
    { "label": "Level:", "value": "96 percent", "state": "crisis" },
    { "label": "Rate:", "value": "9 litres an hour" },
    { "label": "Full in:", "value": "40 minutes", "state": "crisis" },
    { "label": "Nearest dump:", "value": "At the gate, 300 m" }
  ],
  "name": "Grey tank, 96 percent",
  "note": "Empty it before the next shower",
  "state": "crisis",
  "about": "load"
}
```

## Where it falls short

A record with more than eight facts has to be cut
by whoever fills it, since the sheet shows no count of what was left
out; a field beside a picture has room for only 30 characters of value;
and the frame
shows one state for the whole record, so two different troubles on one
sheet can be told apart only by their fields' colours.
