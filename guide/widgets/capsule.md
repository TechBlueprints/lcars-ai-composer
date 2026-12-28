# Capsule

A block with round ends, alone or as a list in columns. Pressed, it is a
key that does one thing and can stay chosen. Not pressed, it is a tag: a
short reading in the colour of its level.

Part: `src/widgets/Capsule.tsx` (`Capsule`, `CapsuleGroup`).
Data: `capsule.schema.json`. Demos: `demo/widgets/Capsule.demo.tsx`, drawn at
`/?screen=widgets&widget=Capsule`.

## Does it need a model?

**Procedural.** Each entry of a list is one capsule, and whether it is
chosen, off or in a state is in the data. What a press does is settled
when the screen is made.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: ST, https://www.artstation.com/artwork/bl060m (image 3); DR, https://www.artstation.com/artwork/OG1kaK (image 2).

Seen in flat art, in two looks, and on one more screen.

| Where | What | Measured (M = one block's height) |
|---|---|---|
| Credit still of a communications screen, classic colours (ST) | Capsule with a flat right end before each status line, carrying the line's code | 1.6 × 0.73 M, pitch down the column 1.16 M, 0.45 M from the arm |
| Same still | Capsules in a grid two wide and four deep, beside a column of numerals | 1.7 × 0.6 M, pitch 2.0 × 0.83 M |
| The same screen in the grey look | The same grid, half the size | 0.98 × 0.34 M, pitch 1.16 × 0.49 M |
| Corridor location panel, flat art (DR) | Short gold capsules as a three-way choice | 0.6 M high, pitch 0.82 M |

What stays the same: both ends are half circles, or one end is cut flat
where the capsule meets a line of text. The words are capitals, set to the
right. Capsules in a list share one width and one pitch. Height is 0.6 to
0.73 of a block, about 0.63 of the row's pitch.

What varies: the width (1 to 2 M as a tag, wider as a key), and whether a
grid is two wide or one.

No designer picture shows a capsule being pressed. One near-black capsule
in a column is read as off.

## How it is drawn here

- Height: 0.63 of the row's pitch (block plus gap), never under 2.7 vh
  and never over one block. *Ours:* the share of the pitch is the
  designers'; the floor is ours, so the words stay readable on a screen
  with more rows than theirs.
- Width: the column's. A group shares its width among 1 to 4 columns.
- Words: block text (0.5 M capitals), right-aligned. A label too long for
  its capsule is drawn smaller, then on two lines, then as small as it
  must be. It is never cut.
- A list too long for its room ends in a tag that counts the rest (`+6`).
  The chosen keys and those in a state have the places first; all stand in
  the order given.
  An empty list is one tag that says so.

## Colour roles

It asks the theme for nothing of its own. It is a block (`lc-blk`):

- a **key** is a label block that is a touch control (`lc-key`,
  about "talk"); chosen, it takes the state "active"; for 600 ms after a
  press it is lit;
- a **tag** is a value block (`value`): a reading. Its level is a state
  (`concern`, `warning`, `serious`, `crisis`), waiting on a person is
  `await`, off is `idle`.

So every theme that colours a label, a value and a key colours a capsule.

## Room

One row a line of capsules. Least 1 row; wanted as many rows as the list
has lines; most 6. Least width 8 vh a column at arm's length.

## For the model

Use a capsule group for a short list of things of one kind that are each
on or off, or each at a level: kinds of place to show, cameras, links,
the times of the day's bookings. Do not use it for a heading, for a
sentence, or for more than about a dozen things.

- `columns`: 1 beside a list of lines (one capsule a line); 2 for a
  compact grid; 3 or 4 only for labels of four letters or fewer.
- `ends`: `flat-right` when each capsule sits before a line of text;
  otherwise leave it out.
- `items[].label`: one or two words or a code, 16 characters at most,
  best under 10. No sentence, no punctuation at the end.
- `items[].selected`: for keys, which are chosen now.
- `items[].state`: for tags, the level of the reading. Leave it out when
  all is well.
- `items[].disabled`: a key that cannot be used now, or a tag that is off.
- `empty`: two words for an empty list, such as `NO CAMERAS`.

Example:

```json
{
  "columns": 2,
  "items": [
    { "id": "eat", "label": "Eat", "selected": true },
    { "id": "outdoor", "label": "Outdoor" },
    { "id": "kids", "label": "Kids", "selected": true },
    { "id": "photos", "label": "Our photos" }
  ]
}
```
