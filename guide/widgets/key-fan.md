# Key fan

Blocks cut as pieces of rings round a dial, ring outside ring, with a
reading in the middle. The inner ring holds groups; what a group holds
stands outside it over the same angle. It knows no particular subject:
rooms and what is in them, a day's parts, what a menu offers.

Part: `src/widgets/KeyFan.tsx` (`KeyFan`). Data:
`key-fan.schema.json`. Demos: `demo/widgets/KeyFan.demo.tsx`, six.

## Does it need a model?

**Procedural.** The groups and what each holds are a list, and the
middle is a count or a reading. The names have to be short, and are
shortened once, when the screen is made.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the communications console).

On the communications console: two fans, two to three rings of pieces
with different spans round a dial, and a row of lamp keys on an arc in the
gap at the foot. A quarter fan with a line from each key to a block is on
the engineering console. *Seen* on two sheets.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Rings | 2 to 3 | inner ones narrower |
| A piece's span | from about 10 to 60 degrees | pieces of one ring differ |
| Between pieces | nearly nothing | the one place the look breaks its own gap |
| Dial | about 0.4 of the fan's radius | a thin ring and a reading |
| Foot | a gap of about 90 degrees | seven small keys with lamps on an arc |

- **Tints.** Every family of the look is used, a family a group.
- **State.** None shown.
- **Motion.** None shown.

## How it is drawn here

- The gap between pieces is the kit's block gap, the same width all along (*ours*: two colours may not touch here).
- A group's span is the sum of what it holds, or its `share`.
- The piece in use has a strip apart along its outer edge.
- Words stand level, on one line or two, on up to four where they could not be read otherwise; in a piece too narrow they run along the radius.
- The quarter fan is not a form of its own: its lines from key to block say what the outer ring says by standing next to the inner one.

### What it does with any data

| Data | What is drawn |
|---|---|
| More than 36 ends | The first that fit, then one dim piece that counts the rest. |
| No `foot` | The fan closes to a whole ring. |
| A piece in trouble | The state's colour, also where it can be pressed. |
| `share` left out | Every end the same width. |
| A name too long for its piece | On two lines or along the radius, whichever lets it be largest, then smaller until it fits. |
| A name that would be under the least size to read (1.25 vh) that way | Along the ring, reading from its lower end up, where it is larger. Before 2026-12-28 a name of nine letters in a narrow piece of the outer ring was drawn 1.13 high. |
| A name still under that size, or that could only be read on lines that are turned | On three lines or four, level. Where the piece is too narrow for that too, it gets a wider part of the circle, a step at a time, as far as the other pieces can spare it. Before 2026-12-28 every piece kept its width and such a name was drawn down to 0.89 high. |
| A word too wide for its key at the foot | Along the radius, where it would be under the least size across the key and is larger that way. Seven keys at the foot leave three letters no room across. Before 2026-12-28 it was always across. |
| A long value or label in the dial | Drawn smaller, the label on two lines first. Never cut. |
| No groups | The dial alone, and it says so. |

## Colour roles

No colour of its own.

- A **piece** takes what it is about; one that can be pressed is the theme's key colour.
- The **dial** is a line (`--guide`) with a reading (`--reading`).

## Room

It is round, and a little wider than it is high. Measured by drawing it
(`npm run room:sweep`), in hundredths of the screen's height: one ring of
six keys needs 32 of height, one of twelve 38. Four groups of four need
44, four of six 60, five of six 74, six of six 89. A third ring needs 82
to 89, whatever is in it. Keys at the foot take 6 more, and names of
fourteen letters about 17 more than names of eight. With less its smallest
names are under the least letters a person reads across a room.
`src/composer/room.json` adds these up for the data it is given.

## For the model

Use it where groups hold things and the person picks one. When the shares
matter, give `share`. It costs a square of the screen: for under six
things use a capsule list, for a plain list use keys.

- `groups`: three to eight, clockwise from the foot at the left.
- `items`: two levels at most. One word each, under 9 letters.
- `state`: `active` for the one in use, `idle` for one that cannot be used.
- `centre`: what the fan as a whole says: `3 ON`.
- `foot`: up to seven on or off keys that belong to all of it.

Example:

```json
{
  "centre": { "value": "3 on", "label": "Lights" },
  "groups": [
    { "id": "bed", "label": "Bedroom", "items": [
      { "id": "bed-lights", "label": "Lights" },
      { "id": "bed-fan", "label": "Fan", "state": "active" }
    ] },
    { "id": "galley", "label": "Galley", "items": [
      { "id": "hood", "label": "Hood" },
      { "id": "under", "label": "Under" }
    ] }
  ]
}
```
