# Notice

A message cut into whatever is behind it. What it is, large; a rule under
it; who says so, where or until when, smaller and as wide; and a ring
beside the two with a sign for the kind of message. All of it is one
colour on a black ground, and what lies behind is cut off at the ground's
edge. A title alone, with no rule and no ring, is the same part with less
to say. It knows no particular subject: a flood warning over a map, a
camera that has gone, a question that waits for an answer.

Part: `src/widgets/Notice.tsx` (`Notice`).
Data: `notice.schema.json`. Demos: `demo/widgets/Notice.demo.tsx`, drawn at
`/?screen=widgets&widget=Notice`.

## Does it need a model?

**Inference recommended.** Each time a message comes from outside:
somebody has to pick the one thing that matters and say it in two or
three words, and a whole sentence used as the title is drawn at about
half the size. An event that was foreseen, or one the feed itself gives
a short name, needs no model.

## What was filmed

One source: the ninth episode of the third season, as an alert starts
The same notice in two
captures, one straight on and one at an angle, and a lost link in a
third. Counted in the browser at 1920 pixels wide; no copy was kept. T is
the height of the title's letters: 55 pixels.

| What | Counted |
|---|---|
| The title | One line of 20 characters, 8.9 T wide. |
| The second line | 36 characters, letters 0.56 T high, and as wide as the title to within 2 pixels. |
| Between them | 0.13 T, a rule 0.2 T high, 0.18 T. Both lines and the rule: 2.1 T. |
| The rule | A thin line along its bottom, 0.055 T, for 43 % of the width. Then as high as the rule, from a start cut on a slant, in five pieces: 58.6, 17.2, 13.2, 1.5 and 1.8 % of the rest, with narrow gaps. The same share in both captures, so it does not move. |
| The ring | 2 T across, as high as both lines, 0.35 to 0.4 T to their right, with a mark in it. |
| The ground | Black, cut out of the picture 0.6 T above the title and 0.45 T below the second line. What is behind is cut through wherever the edge falls. |
| The colour | One red for all of it. The rule looks brighter than the words, whose strokes are thin; whether that is a second red cannot be told. |
| The lost link | Two words alone in the middle of a dark screen, 6.75 T wide, the letters heavier. No rule, no ring. |

What is taken: the two lines at one width, the shares, the rule and its
pieces, the ring, the cut ground, one colour, and the title that stands
alone.

What is ours: the sign in the ring (the filmed mark is not used and not
described); the other states; lines that break in two in a narrow frame;
heavier letters, those of any line of words on these screens, so that
they can be read from across a room.

## The recipe

To draw one, with T the height of the title's letters:

1. Write what is the matter in two or three words, in capitals. Set them
   on one line, T high.
2. Write who says so, where, or until when, in about twice as many
   characters. Choose the height of its letters so that the line comes out
   as wide as the title: 0.56 T for 36 characters under 20, never under
   0.42 T or over 0.72 T. If a little is still missing, open
   the letters out by up to 0.16 of their height each.
3. Leave 0.13 T under the title, draw the rule 0.2 T high, leave 0.18 T.
4. The rule: a line 0.055 T high along its bottom, from the left to 43 %
   of the width. From there it is as high as the rule, with a start cut on
   a slant, in five pieces as counted above. Leave out a piece too slim to
   be seen, and the ones after it.
5. A ring 2 T across, 0.4 T to the right of the words and centred on
   them, its line 0.16 T. In it one sign T high: `!` for trouble, `?` when
   a person has to decide, `i` for the rest; or a count.
6. All of it in the state's colour, one colour.
7. Under it a black ground, 0.6 T beyond the words and the ring on every
   side but the bottom, 0.45 T there. Draw it over the part it interrupts
   and let it cut through whatever it meets.
8. With nothing more to say, set the title alone in the middle.

**Checked against:** a notice of our own words with nearly the same count
of characters, 19 over 37, measured on our own picture with T at 47
pixels. Title 9.15 T wide (filmed 8.9), second line 9.2 T (8.9) and
0.55 T high (0.56); 0.13 T, 0.19 T and 0.17 T between them (0.13, 0.2,
0.18); the rule thick from 45 % of the width, half way up its slant (43),
its pieces 59.2, 17.6, 13.4, 1.3 and 2.1 % (58.6, 17.2, 13.2, 1.5, 1.8);
ring 2.02 T across (2.0) and 0.38 T away (0.35 to 0.4); ground 0.55 T
above and 0.40 T below, counted from the letters' edge (0.6, 0.45).

**What still differs:** our letters are heavier. The filmed ones glow a
little and ours do not.

**Where it fails:** it rests on one notice and one lost link; nothing was
held back to test the recipe on. A title of one short word has a second
line longer than itself, whatever is done; the two then share only their
left edge.

## How it is drawn here

- A grid item over the frame's rows it is given, put after the part it is
  cut into and in the same rows. It stands in their middle, as large as
  they let it be; the title's letters stop at 8 vh.
- One drawing whose unit is the title's letter height, so that every
  share above holds at every size. The width of a line is read from the
  typeface, not guessed from its characters.
- The black ground is a piece of its own. A theme that lets the words of
  a waiting state blink does not show what is behind while they are dim.
- It takes no touches: what it is cut into can still be used.
- It tells a screen reader its words, at once for an alert.
- In the slate theme a notice in state `crisis` changes the screen it is
  on, as it was filmed: every other colour goes to grey and a red line
  runs round the frames. The screen loads `themes/slate.alerts.css` for
  that. `serious` does not.

## Colour roles

All of it: `lc-line` with the state, so that it is the colour each theme
gives a line of words in that state. The ground: `--ground`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| No `detail` | The title alone: no rule and no ring. |
| A `detail` much shorter than the title | Letters of 0.72 T at the left edge, not as wide as the title. |
| A `detail` much longer than the title | Letters of 0.42 T, wider than the title; the rule is as wide as the longer line. |
| Too long for a narrow frame | Either line, or both, break in two as evenly as their words allow, where that makes the letters a quarter larger. |
| No `state`, which its data must give | Drawn as `warning`, never as `crisis`: nothing changes the whole screen by being left out. |
| `mark` empty | No ring. |
| `mark` of more than three characters | The first three. |
| An empty title | "--". |
| Letters too small for the rule's slim pieces | They are left out. |

## Room

One row 6.5 high for a title alone, 9 of height with a second line; three
rows or more to be read from across a room. Measured by drawing it
(`npm run room:sweep`), in hundredths of the screen's height: 20 wide and
0.8 for each letter of the title at the least. It wants to be about 13
times as wide as the title's letters are high: 40 in two rows. In less
width the letters are smaller, or the lines break.

## For the model

Use a notice for the one thing that matters more than what the frame
shows now, for as long as it does: a warning from outside, a part that has
gone, a question. One on a screen, never two. For a condition the whole
screen is under use a condition band; for a list of what is wrong use the
rows of a frame.

- `title`: what is the matter, two or three words, 28 characters at most.
  "Flash flood warning", not "Warning: flash floods are possible".
- `detail`: who says so, where, or until when, about twice as many
  characters as the title. Not a second message, and not advice.
- `state`: always give it. `crisis` for danger or something lost; in the
  slate theme it takes every colour but red off the screen, and more can still
  be read than under a condition band in `crisis`, which is kept for a
  real emergency. `warning` for what is worth acting on today, `await`
  for a question to a person, `normal` for news. Never raise it to be
  noticed: the size does that.
- `mark`: leave it out. Give one only for a count that matters ("2" for
  two doors).
- Do not cut one into a part that is needed to deal with it: it covers
  the middle.

Example:

```json
{
  "title": "Flash flood warning",
  "detail": "County weather office until Thu 18:00",
  "state": "crisis"
}
```

## Where seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Seen once, straight on and at an angle, and one lost link. Sure of the
shapes and shares, which two captures bear out. The filmed colour is a
kind and not a value.
