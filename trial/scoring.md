# How an answer is scored

The requests were fixed before any model was asked, and each set says in its
own file when it was written and what had been seen by then. A request is one
sentence over made-up data, with what an answer must have. A model is shown
the sentence and the data only.

An answer passes a line or it does not. **Right** means it passes all five.
`scoreAnswer` scores them; a sixth is by eye.

| | Line | Passes when |
|---|---|---|
| 1 | Form | It is one JSON object of the shape asked for, and every widget named exists. |
| 2 | Data | What each widget was given fits that widget's own schema, and every pointer finds something in the data. |
| 3 | Clean | Drawn at 1920 by 1080, the check finds nothing: no words cut, over each other, outside their place or too small, no crash, nothing the screen's own check reports. |
| 4 | True | No number is drawn that is not in the data. |
| 5 | On the point | Everything in `must` is among the words drawn (each entry is a list of ways to say it, one is enough). Nothing in `hide` is. Something in each `state` entry is drawn in a trouble state (concern, warning, serious, crisis or await). What is named in `main` is in the frame that matters most. Where `unmet` is set, the answer says what cannot be met. |
| 6 | By eye | One run of each request, looked at: **good** (would hang it), **fair** (says it, but crowded, empty or plain odd in a place), **poor**. |

A widget that drops an entry for want of room and counts it ("+3") has not
drawn that entry.

What this cannot see: whether another choice of widget would have been
better. That is line 6, and it is one person's eye.

## Line 1 in full

A code fence round the JSON passes: any program takes it off.

## Line 4 in full

It is read from what the model wrote, not from the numbers a widget draws on
its own scale. Places on a plan, ranges of a scale and counts of parts or
columns are drawing, not readings, and are not held to it. A level given as a
share (0 to 1) must be a share the data gives.

Allowed besides a number of the data itself:

- a rounding of it, and the same reading in a larger or smaller unit (212 W
  as 0.21 kW, 90 min as 1 h 30);
- a count of a list, or of some of it, and a line's own number in a list;
- a sum or a difference of two of the data's numbers, and a share of one in
  another;
- the total or the average of one field over a list (125 points due, a grade
  average of 83.5);
- the minutes between two of its times;
- a clock time moved by one or two of the data's lengths of time (leave at
  08:12, 19 minutes to the bus and 21 on it: 08:52);
- so much for one, times how many: a field whose name says so
  (`..._per_heater`, `..._per_kwh`) and a count of that same thing in the
  data, or the difference of two such counts in one entry (12 heaters, 5
  fuelled). Nothing else may be multiplied.

It also fails:

- a thing drawn on that the data has off (a switch board with all five
  machines on when one was), where one thing alone has that name;
- a run of readings drawn as a flat line when they are not all alike;
- one reading under two headings of a table ("on hand 6 kg, days left 6");
- the same widget with the same data twice on one screen;
- a map that says "Nothing in view": the places the model gave are not on
  the map it asked for.

It is lenient on purpose. With sums, shares and units allowed, many a wrong
figure is "in the data" too. To see how much the times-how-many rule lets
through, every whole number from 1 to 999 was tried on each of the 48
requests there were then: 5 more passed than before, 4 of them in one request.

Still failed though true: a length of time between two clock times when the
model writes it in minutes and one of the times is itself a sum.

## Line 5 in full

- A trouble state counts when the entry the model gave it to holds the words
  the `state` entry names. One mark is enough: a band "Rear right low" counts
  for a tyre whose row is plain.
- A reading on a zone scale is in a trouble state when the zone it lies in is
  one. The widget draws it so without being told.
- The words in a frame's name count as words on the screen.
- The screen's own clock and date are not its words. The top bar shows the
  time of the drawing; read with the rest, a figure that was looked for could
  be found in it by chance. Words outside every frame that are only a time of
  day or a day and date are left out.
- The frame that matters most is the first in importance (`matters`), or the
  largest where the answer places its frames itself.
- A number stands alone among the words ("0.4" is not in "10.4"), a word may
  be the start of a longer one.

One request may be judged too strictly. "Which classes are full?" expects a
mark on the full ones, and a full class is what was asked for more than it is
trouble. It stays as it was written.

## Whose miss, and of what kind

Each miss gets a cause, written beside it (`why`) and not in the score: whose
it is (`model:` or `page:`) and of what kind. A fact that was looked for and
is not there is the page's when the model asked for it and the program did
not draw it (a list cut for room, a frame that did not fit, a widget that
draws a shape and writes no figure), and the model's otherwise. The kinds
were made from the misses of one round and are not a rule of the score.

## Beside the score

Three counts stand beside the score and not in it.

**Marks** (`marksOf`, `marks.json`): warning colours that are wrong, each
kind apart.

- **false:** a warning colour on a thing that `marks.json` calls well.
- **missed:** a thing that is wrong and has none anywhere on the screen.
- **alike:** a list marked from end to end with one colour.
- **later:** the first two again after three or four figures were changed
  under the answer (`later` in `marks.json`), goals and readings both. A
  state that follows its reading follows them; one that was copied does not.

`marks.json` leaves out what two people could judge differently, so it finds
the plain cases only.

**Moves** (`movesOf`): an answer is held against its data turned round, with
the entry it means taken out, and with a double of it. It fails when another
entry stands there or when nothing is said.

**Reactions** (`changesFor`, `react.json`, `npm run trial:react`): a drawn
answer's data is changed under it with no model asked again. A reading
crosses its line, a list grows to twelve, a feed goes away, a name becomes
very long; and the answer is drawn on four other displays. It holds where
the drawing is clean and shows what the change asks for.

## What the rules still do not see

- Words that are false. A fixed phrase in a repeated row ("missed by walk"
  beside a bus that can be caught) passes.
- Old data drawn as current. No request holds old data yet, so no line of
  the score moves by it; the page marks it by its own rule (`staleParts`).
- Whether the screen is the one a person would have made. That is line 6.

## Comparing two rounds

A model does not answer the same way twice. Ask each request three times a
round where you can, and compare a round with a round of the same evening:
with nothing changed, one set of ten gave 20 right of 30 in a morning and 25
that evening. Keep a set you have not looked at: once you have read the
misses of a set and changed what the model is told, that set is no longer a
fair measure of the change.
