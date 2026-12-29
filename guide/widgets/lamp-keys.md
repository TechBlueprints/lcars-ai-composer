# Lamp keys

A row of small square keys set into a frame's bar, each with a lamp of its
own hanging under it: filled while the thing is on, an outline while it is
off. The key keeps its colour either way. It knows no particular subject:
the layers of a map, pumps and fans, who may be called.

Part: `src/widgets/LampKeys.tsx` (`LampKeys`). Data:
`lamp-keys.schema.json`. Demos: `demo/widgets/LampKeys.demo.tsx`, six.

## Does it need a model?

**Procedural.** Each key is one thing that is on or off in the data. The
names have five letters or fewer, and are given once, when the screen is
made.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the security and communications consoles).

On the purple look's security console, a row of eighteen; again on an arc in the
foot of the communications console's key fan. *Seen* on two
sheets by one designer.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Key | 0.75 of the bar high, square | 65 px on a sheet 3840 px wide; the rest of this table takes the key as 1 |
| Key to key | 1.32 (gap 0.32) |  |
| Lamp | 1 wide, 0.72 high | A half round, flat side up |
| Under the key | 0.3 |  |
| Outline of a lamp that is off | 0.06 |  |

- **State.** The lamp alone says it. The key's colour never changes.
- **Tints.** Keys come in groups, a family a group, mirrored about the middle of the row.
- **Motion.** None shown.

## How it is drawn here

- The keys stand in the bar and the lamps hang in the row under it, so it takes two rows.
- A key that can be pressed is the theme's key colour, whatever it is about. *Ours:* the designers group keys by family; a theme here says once what a thing to press looks like.
- A lamp in trouble takes its state's colour (*ours*: no lamp in trouble is shown on the sheets).

### What it does with any data

| Data | What is drawn |
|---|---|
| More keys than fit | As many as fit less one, then a dim cell that counts the rest (`+7`). |
| A long name | Its key is as wide as the name needs to be read (1.2 high), all keys alike, so five wide letters show fewer keys than two. Never cut; the schema stops at five characters. Before 2026-12-28 a key was as wide as the row is high whatever it said, and a name of five letters was drawn under the least size. |
| A long `title` or `note` | Smaller, then on two lines. The bar keeps for each the width it needs to be read on two lines, 8 hundredths of the height at the least, so a narrow frame shows fewer keys. |
| A key that cannot be used now (`idle`) | A dim key and a dim lamp; it takes no press. |
| No keys | One dim cell that says so (`empty`, or NONE). |
| No `title` or `note` | The bar's ends are plain. |

## Colour roles

No colour of its own.

- A **key** is a block to press (`lc-key s-talk`).
- A **lamp** is the key's colour, filled or an outline; in a state, the state's (`--state`).
- The **bar** at each end is the frame's own segment (`lc-seg`).

## Room

Two rows, three at most. Measured by drawing it (`npm run room:sweep`),
in hundredths of the screen's height: a key is 1.4 times as wide as a row
is high, 5 at the least without a title. A title or a note takes 10 and
1.85 for each letter. Eighteen keys with a title of twelve letters need
124 in rows 3.6 high and 184 in rows 6.5 high, which no frame has: there
it shows fewer keys and counts the rest, and the title stays whole.

## For the model

Use it for four to eighteen things that are each only on or off, where the
name fits in five letters. For longer names, or a reading beside each, use
switch rows; for one choice out of several, use a capsule list.

- `keys[].label`: one short word or a letter and a number: `RAIN`, `P1`.
- `keys[].on`: always given.
- `keys[].state`: only when that thing is not fine, or `idle` when it cannot
  be used now. Do not give `active` for on: `on` says that.
- `title`: what the keys are, one word: `LAYERS`.

Example:

```json
{
  "title": "Layers",
  "keys": [
    { "id": "road", "label": "Road", "on": true },
    { "id": "rain", "label": "Rain", "on": false },
    { "id": "wind", "label": "Wind", "on": true, "state": "warning" }
  ]
}
```
