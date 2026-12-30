# Range net

Things that reach. Points on a field, each with how far it reaches drawn
round it, joined by lines into a net, and a route that is drawn heavy
where it is within reach of one of them. What is off keeps its place as
an empty ring, so the hole it leaves can be seen. It knows no subject:
radio nodes across a campground, masts along a drive, chargers, water taps
and how far the hose runs, a storm and where it will be in an hour.

Part: `src/widgets/RangeNet.tsx` (`RangeNet`), on the
shared field (`ground.tsx`, `names.tsx`).
Data: `range-net.schema.json`. Demos: `demo/widgets/RangeNet.demo.tsx`, drawn at
`/?screen=widgets&widget=RangeNet`.

## Does it need a model?

**Procedural.** The points, how far each reaches and what joins them
come from the data, and which part of a route is within reach is worked
out from those.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

| Where | What |
|---|---|
| A tactical chart of the classic look ("The Wounded", season 4), filmed head on, 1438 by 1080, measured | A wide grid with a number at the upper right of every crossing, small and dark. A thing as a dot with its name large beside it and up to four short lines under it. Three rings round it, graded: strongest in the middle. A second thing's rings in red over the first's in blue, and the two add up where they meet. Small dots with small names, and smaller ones with none. |
| A net of relay stations (VOY S04E14 and S04E15), filmed, 700 by 540 | Hubs joined by lines, short lines from each hub to its own small points. Each hub's reach is one ring, dark inside and bright at the rim. One reach is lit in another colour. A straight course comes in from outside and changes colour at the rim it touches, with a small mark there. |

What is taken: the graded bands, the rim, how two reaches add up, the
code at each crossing, the net, and the course that changes where it
comes within reach. What is not taken: any name, number or place on those
charts, the strip of coloured blocks along the foot of the second (what
it says could not be read), and the burst drawn round a thing that is hit.

## How it is drawn here

- **Two or three distances** are graded bands. *Measured:* the chart's
  three rings stand at 0.46, 0.72 and 1 of the largest, and their tints
  are 1, 0.70 and 0.29 of the middle one. Here the distances are the
  data's; the tints are 30, 21 and 9 % of the thing's colour.
- **One distance** is a rim: dark inside, brightest at the edge.
- **Two reaches over each other** add up, as light does.
- **What is off** (`idle`) has an open point and a broken ring where its
  reach would be.
- **A beam** is a lighter slice, for a thing that points one way. *My
  choice;* the chart has a lighter slice towards the thing aimed at.
- **The code at a crossing** is the level line's label followed by the
  upright's, at the crossing's upper right. It is left out when the lines
  stand too close for it.
- **The route** is thin outside every reach and three times as thick
  inside one, with an open dot where it goes in or comes out. The widget
  works that out from the positions; nobody gives it.
- **Names** as in the track plot: beside the mark where it is clear.

## Colour roles

No colour of its own. A reach, its rings and its point take the state of
the thing; a thing in no state has a pale point and a reach in the
ordinary state. Lines `--guide`, codes `--tick`, links `--leader` or a
state, the route its state (`active` when none is given).

## What it does at the limits

| Data | What is drawn |
|---|---|
| 40 points, 60 links, 12 lines each way | All of it; more are left out. A name with no clear place is left out and its point stays. |
| A name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names left out | The map says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, which then says how many more it stands for ("+2"). Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. |
| Four or more distances | The first three. |
| A point off the view | Not drawn, but its reach and its links are, as far as the edge. |
| A link to a point that is not there, or to itself | Left out. |
| A scale longer than the field | Left out. |
| Nothing in it | `empty`, in the middle. |
| Nothing given lies in the view | "Nothing in view", so wrong positions are seen at once. |
| No picture under it | The view stands in the middle and more ground shows on either side, so a reach is not cut off early. Over a picture the field has the picture's shape. |

## A mark with its picture

The owner, 2026-12-26: "ones where we have poi / map items, it would be
good if the map items when clicked flashed the picture they were
highlighitng". A node says which picture panel on the same screen shows it
(`nodes[].picture`, that panel's `id`). On a screen that is touched, and only
while that picture is on it, the mark has a ring in the colour of a touch
round it, 5.2 units across (0.4 inches on a 15 inch touchscreen), and
names keep clear of the ring. A touch lights the ring as a pressed key is
lit, and the picture for a second and a half (picture-panel.md). Of two
such marks closer together than a ring is wide, the first has the ring. On
a display nobody touches, and with no such picture on the screen, nothing
is drawn differently.

## Room

Least 6 rows of a frame; wanted 8 to 10. A unit across is as long as a
unit down, so a view about as wide as its room uses it best. Wanted
width: 85 vh. Many points with long names want more, up to a whole screen:
forty names of 28 letters in 9 rows left fifteen or more unnamed in 85 vh
and five to eleven in 155. Up to about thirty points with short names are
all named in 85.

## For the model

Use a range net when *how far* matters: coverage, distance left on a
charge, how near a storm will be. For things that only have a place, use a
grid chart; for things that move, a track plot.

- `view`: the four edges in degrees with positions as `[latitude,
  longitude]`, or plain values that mean the same length both ways
  (metres, kilometres).
- `nodes[].reach`: in kilometres when the view is in degrees, else in the
  view's own unit. One distance for "in or out". Two or three when they
  mean different things (now, in an hour, in two), and say which in
  `lines`.
- `nodes[].state`: leave it out for what is well. `idle` for off, `warning`
  for low, `crisis` for a threat, `active` for us.
- `nodes[].rank`: `major` for hubs, and for the two or three things the
  picture is about.
- `links[].broken`: the link should be there and is not.
- `route`: at most one, `active` unless it is in trouble.
- `scale`: a round length with its unit.
- `nodes[].picture`: only where the same screen has a picture panel of that
  very thing; give that panel's `id`. Never for a picture that is not on
  the screen.

Example:

```json
{
  "view": { "x": [0, 900], "y": [0, 560] },
  "nodes": [
    { "id": "gate", "name": "Gate", "at": [150, 380], "reach": [190], "rank": "major" },
    { "id": "hall", "name": "Hall", "at": [420, 270], "reach": [210], "rank": "major" },
    { "id": "ridge", "name": "Ridge", "at": [700, 170], "reach": [180], "rank": "major", "state": "idle" },
    { "id": "n1", "name": "01", "at": [70, 300] }
  ],
  "links": [
    { "from": "gate", "to": "hall" },
    { "from": "hall", "to": "ridge", "state": "crisis", "broken": true },
    { "from": "gate", "to": "n1" }
  ],
  "scale": { "length": 200, "label": "200 m" }
}
```
