# Callout plan

One object in plan or side view, or both, stencilled from plain shapes,
with points on it named. Each point has a dot on the object and a thin
line to a label at the widget's edge, and may carry a reading. A part of
the object can be tinted by its state, and so can a point. It knows no
particular subject: a trailer, a van, a boat, a room, a machine. The
shapes, the parts and the points are all data.

It has no modes: the room decides. In a frame among others it names what
fits. Given a whole screen it draws the object across it and names 44
things on one view, or about 60 on two, each with a reading and a state.

Part: `src/widgets/CalloutPlan.tsx` (`CalloutPlan`).
Data: `callout-plan.schema.json`. Demos: `demo/widgets/CalloutPlan.demo.tsx`, drawn at
`/?screen=widgets&widget=CalloutPlan`.

## Does it need a model?

**Inference required.** Once for each object: somebody has to draw it in
plain shapes so that it is recognised, and say where on it each point
is, and no feed holds that. From then on a program fills in the readings
and states with no model. *Our judgement:* a person can make the drawing
as well, and where one is already kept a program is enough.

## What the designers drew, and what the film shows

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/OG1kaK (image 1).

The wall display was measured on two copies of the designer's flat
art, 3694 and 1920 pixels wide, which agree. The screen is the part of
the picture above the title strip; lengths are shares of its width or
its height.

| Where | What | Read from it |
|---|---|---|
| Wall display, flat art (DR) | A long vehicle in side view, with four lists of names: eleven at the left edge above it, eleven at the right edge above, eleven at the right below, one at the left below | The lists stand at the screen's two edges. The left lists' words end at one upright, 0.082 of the width in; the right lists' begin at one, 0.912. The object lies between them, never under them: from 0.094 to 0.903, so 0.81 of the width, and 0.30 of the height. The upper lists start on one row and the lower lists end on one row, left and right alike. They stand close to the object: three of the eleven names reach past its highest point. |
| The same picture | The names | Capitals 0.0078 of the height, a row every 0.0132. |
| The same picture | The line from a name to its point | One thin line, 0.001 of the height: level from the name, one round turn, upright to a small dot on the object. In a list above the object the top name's line runs farthest and each name below turns sooner; in a list below it is the other way. So no two lines cross. Lines are one colour, names another. |
| The same picture | How the object is drawn | One heavy pale line round the whole outline, 0.004 of the height, four times the weight of the lines. Inside: thin line work, the walls in the outline's colour and the equipment in the lines' colour. The object is filled with the ground and lies over the frame's arms. |
| The same picture, lower right | A second, small object with its own title and five names | The same routing with the two colours changed over: pale lines, names in the other colour. |
| Corridor panel, flat art (the same designer) | The same vehicle smaller, and a plan seen from above with a list at each side | The same routing on a plan as on a side view: two views of one object on one screen. A level band across the side view is tinted to say which level the plan shows. |
| The 2002 film, remaster capture 1368 | A vehicle's side view inside large corner pieces, with thin line work | A filmed frame, small and soft: it shows that the look has the pattern, and nothing can be measured on it. |

**What stays the same.** The route: level, one round turn, upright, a
dot. The lists at the edges, close above and below the object, level
with each other across it. No line crossing another. One heavy line
round the outline and thin lines inside. The object between the lists,
never under them.

**What varies.** The object. How many views of it. How many names (1 to
11 in a list). Which colour the lines are and which the names. Whether a
part is tinted.

## How it is stencilled

The object is never a picture. It is built from three kinds of plain
shape, placed in a box of its own units (`size`):

- a **box**, with its corners rounded or not;
- a **circle**;
- a **closed outline** through a few points, for a slanted or tapered
  piece.

`body` is the shapes that make the outline. They overlap, and they are
drawn as one: each is drawn with a line of twice the weight, then all
are filled with the ground, which covers every line that falls inside
another shape. What is left is one line round all of them. A shell and
two circles that hang below it become a body with two wheel arches. A
box whose corners are rounded by nearly half its height is a rounded
shell.

`parts` are the shapes inside: thin line work for doors, windows,
tanks, rooms. A part with a state is tinted with that state's colour
and its line is that colour.

A part may be drawn `strong`, in the brighter of two line colours, to tell
one kind of thing from another: what opens from what is fitted. A part may
carry a `note`, a notice about it in a box at the edge, joined to it by a
line.

## Stretches in brackets

`spans` name up to four stretches of a view, each by a bracket along its
top or its foot with the name in a box set into the line: a room, a bay, a
zone. Brackets that overlap stand in rows of their own. A bracket stands
between the object and the lists, so lines to points pass it; its side is
the one fewer lines pass (unless `side` says), and its name slides along
to where the fewest go behind it. Each row of brackets takes 3 vh of
height from the object. Where they would take over 0.3 of the widget's
height they are left out: the object and its points come first.

A bracket's name is never drawn smaller than 1.2 of the screen's
hundredths (0.75 of its size), the least that is read across a room. A
name too long for the box in its bracket's line at that size takes the
bracket's whole length instead, with its letters closed up: the box then
stands for the stretch. Longer still, it stands on two lines at that
size in a higher box (2.9 vh, clear of the next row of brackets); and a
name too long even so, or one long word, has a box as wide as its words,
wider than its stretch and kept inside the widget. It is never cut: the
owner, 2026-12-26, of a name that does not fit, "It either needs to
shrink text, wrap lines, or put a different bar around it." Until then it
was cut at its far end. Before
this a long name on a short stretch was drawn down to 0.96.

## Two views

`second` is another drawing of the same object, with its own shapes,
parts and points: a plan from above under a side view. The two are
drawn one under the other to one scale, each in the middle, so two
drawings of the same width in units line up. Each may have a `name`,
written small in the band between them. Each view has its own four lists,
in its own share of the two edges.

## How a point is named

1. Its label goes to the left or right edge by which half of its drawing
   the point is in, and is stacked above or below by the drawing's upper
   or lower half (or as `list` says).
2. An edge holds one label for every 2.3 vh of its height, or every 2.9
   where a label must stand on two lines (see below). When there
   are more points than rows, those in trouble are named first, the
   worst first; then those with no word; then the rest in the order they
   were given. What is left over is a dot with no label.
3. The stacks stand as close to the object as their rows allow. The
   upper ones start on one row and the lower ones end on one row, left
   and right alike.
4. Rows are given from the top down by how high the points are. Then any
   two lines that cross change rows, until none do. Each change makes
   the lines shorter taken together, so it always comes to an end.
5. The line: level from the label's end, a turn of 0.9 vh, upright to
   the dot. A point in a state has its dot, line, name and reading in
   that state's colour, and is drawn over the rest.
6. Two uprights that would lie on each other are set 1 vh apart, each
   dot moved as little as it can be.
7. Where the edge has height to spare, a stack moves inward by up to one
   row, to where the fewest of its lines run along an edge of the object
   and are lost in it.
8. A `reading` is written at the label's end nearest the object,
   brighter than the name. The readings of one edge share one width, so
   the names beside them end, or begin, at one upright.
9. A point with `box` has its label in a thin box: a reading that belongs
   to a part, among names that only say what is where. A part's `note` is
   such a point at the part's middle, first in the order.
10. A view's name is in the middle, and moves aside where the end of a
   line would come within 3 vh of it: a word at the end of a line reads
   as that line's label.

The object is drawn as large as the room between the two label columns
allows, and clear of them, so a line always has room to turn.

## What it does with any data

- No points: the object alone, as large as the room allows.
- No shapes in either view: it says so (`empty`).
- More points than the edges hold: the later ones are dots without
  labels, but never one in trouble while one that is well is named.
- A label wider than its column is drawn smaller, on one line, and never
  cut (the rule is quoted under the brackets, above). A
  column is at most 0.28 of the width; where its longest label would be
  drawn under 0.75 of its size there, it is wider, up to 0.4, by what the
  object can spare: a seventh of its own size, and nothing where it has
  brackets, whose names need its length.
- A label that could not be read that way (under 1.25 vh) stands on two
  lines, in rows 2.9 vh high, if every point that had a label keeps it.
  Else the column is as wide as the label needs, up to 0.4 of the width,
  whatever that costs the object; and last both. Before 2026-12-28 labels
  were never set on two lines, and one of 45 letters was drawn 1.04 high.
- A point outside the drawing's box is drawn at its edge.
- More than 16 body shapes, 40 parts or 44 points in a view: the rest
  are left out.
- A drawing of any proportions is fitted whole; a tall one leaves the
  sides empty.
- The window changes size: every place is worked out again.

## Colour roles

No colour of its own.

- The outline is the lightest of the theme's greys (`--edge`); line
  work a middle one (`--tick`); the object is filled with the ground
  (`--ground`).
- Lines to labels and their dots are small print's grey (`--note`);
  names are text (`--text`) and readings the brightest words
  (`--bright`). As in the designer's drawing, lines and names are two
  colours.
- A view's name is small print's grey on the ground.
- A part or a point in a state takes `--state`; a tinted part is a third
  of that colour over the ground.

## Room

| Room | One view names | Two views name |
|---|---|---|
| A whole screen (14 rows) | 44, the most a view may have | 32 and 30 |
| 7 rows | 30 | 14 and 12 |
| 5 rows | 22 | 10 and 10 |
| 3 rows | the object alone reads best | |

It wants a wide room: at least 100 vh with names on both sides. On a
whole screen the object is 0.72 of the screen's width in one view and
0.59 in two, where the height is what holds it. The designer's is 0.81:
his names are 0.0078 of the height and ours are the screen's small
print, 0.013, so our columns are wider.

With few names there is room for larger ones: the labels are drawn up to
1.6 of small print, as far as every name keeps its place and the object
loses no more than a twentieth of its size. (Until 2026-12-25 six names
on a whole screen were as small as forty-four.)

## For the model

Use it to show where things are on one object and which of them needs
attention. For readings with no place on an object, use rows.

- `size`: pick round units, such as 130 by 42 for a trailer's side. A
  long low drawing (3 or 4 to 1) leaves the most room. Give two views
  the same width.
- `body`: 2 to 9 shapes. Start with one rounded box for the shell, then
  add what sticks out: a tongue, roof units, a bumper, wheels as circles
  whose centres are just inside the shell's lower edge. Overlap them.
- `parts`: draw only what a point names or what makes the object
  recognisable (a door, windows). Keep each inside the body.
- `points`: `at` is inside the part it names. Put the points that
  matter most first. Never leave one out because it is well: what does
  not fit is a dot, and one that gets into trouble is named at once.
- `label`: the name alone, under 14 characters. `reading`: what it
  reads now, with its unit, under 8 characters: `18%`, `12.9 V`, `OPEN`.
- `state`: on a point and on its part together, when that thing is in a
  state. Leave both out when all is well. Every state the screen has
  may be used: a concern, a warning, serious, a crisis, running, off,
  no word.
- `box` on a point, `line` and `note` on a part, `spans` on a view: each
  only where it says something the plain drawing does not. A `note` is for
  trouble: `LEAK UNDER THE FLOOR`, with the part's `state`.
- `list`: only to move a label when one stack is crowded or its line
  would run far through the object.
- For a whole vehicle, give the side view the things on its skin and
  roof (doors, windows, vents, panels, tyres, inlets) and the plan the
  things inside its floor (tanks, rooms, appliances).

Example:

```json
{
  "name": "Side",
  "size": [130, 42],
  "body": [
    { "box": [20, 6, 102, 26], "round": 11 },
    { "poly": [[0, 28], [24, 24], [24, 31], [0, 30]] },
    { "circle": [68, 34, 6] },
    { "circle": [82, 34, 6] }
  ],
  "parts": [
    { "id": "door", "shape": { "box": [34, 12, 9, 19], "round": 1.5 } },
    { "id": "battery", "shape": { "box": [25, 24, 7, 6], "round": 1 } }
  ],
  "points": [
    { "id": "door", "label": "Door", "reading": "Locked", "at": [38.5, 20] },
    { "id": "battery", "label": "Battery", "reading": "78%", "at": [28.5, 27] }
  ],
  "second": {
    "name": "From above",
    "size": [130, 40],
    "body": [
      { "box": [20, 4, 102, 32], "round": 9 },
      { "poly": [[1, 20], [24, 9], [24, 31]] }
    ],
    "parts": [
      { "id": "fresh", "shape": { "box": [52, 15.5, 16, 8.5], "round": 1 }, "state": "warning" }
    ],
    "points": [
      { "id": "fresh", "label": "Fresh water", "reading": "18%", "at": [60, 20], "state": "warning" }
    ]
  }
}
```

## The same subject drawn another way

For whoever extends the parts. A
cutaway on a wall screen (VOY S05E26/S06E01, one frame, 1200 by 900,
nearly head on) shows a vehicle close up, with no names on it at all. What
it says, it says by how it is stencilled:

- **Rows and rooms.** Levels are pale double lines right across; an
  upright stands only where a room ends. A level is 38 to 56 px high (1.4
  to 2 times the width of the frame's arm), and no two next to each other
  are quite alike.
- **Fittings are signs, not pictures.** Each thing in a room is one
  outline of about 2 px with one or two lines in it: a tank is a long
  capsule, a cell block a grid of small capsules, a seat three strokes.
  The same thing is the same sign wherever it stands.
- **A group has one line colour and a faint fill of it**, so a system can
  be followed from room to room without a name.
- **One system lit** from top to bottom, in the one bright tint of the
  drawing, over everything else.
- **One place picked out** by an upright at each side with a heavy foot
  and head turned in: 97 by 59 px, the uprights 3 px, the ends 12 by 7.

The plan here does the outline, the parts and a part in a state. It has no
lit run through several parts and no picked place. The frame round that
cutaway is a widget of its own: `facing-arms.md`, whose first demo holds a
callout plan.
