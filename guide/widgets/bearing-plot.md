# Bearing plot

What is round us, by which way it lies and how far. One set of data,
three looks. *Round*: seen from above, distance rings inside a ticked
rim. *Tilted*: the same plane seen from the side, with what is above it
standing on thin lines over its place, for things in the air and for
bodies on their orbits. *Ahead*: only what lies in front, on level lines
that close up with distance. It knows no subject: a camp and what is near
it, aircraft overhead, the planets, the road ahead.

Part: `src/widgets/BearingPlot.tsx` (`BearingPlot`), on
the shared field and names (`ground.tsx`, `names.tsx`).
Data: `bearing-plot.schema.json`. Demos: `demo/widgets/BearingPlot.demo.tsx`, drawn at
`/?screen=widgets&widget=BearingPlot`.

## Does it need a model?

**Procedural.** Names, bearings and distances are in the data, or are
worked out from two positions by arithmetic. Zones and states follow
limits set once.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the helm console, sheet 1).

| Where | What |
|---|---|
| A flat radar in a navigation panel for the purple look (DR), 3840 by 1954, measured | Nine level lines labelled with distances that grow fivefold, their gaps closing with distance. Nine nested arcs above, one for each distance, shrinking the same way. A heavy arc outside them with its ends turned out and ticks beyond it: read again, a scale of tilt or turn with a pointer, 45 to -45, and no part of the radar. Here it is drawn as the radar's rim. A thing as a triangle point down, its name above and three figures beside, on a thin line down to its distance with a small hook at the foot. The own vehicle at the bottom. |
| The same panel's round dials | A scale over the top of a circle, a tick every 1.5 degrees, a long one every 15 with its figure. |
| A star chart (VOY S04E08-E09), filmed, 700 by 540 | A net of spokes and rings round an open middle, lying over a picture. Two sectors drawn in a finer net with a band along the rim; others as outlined wedges of different lengths; small plates outside the rim at the quarters. |
| A plot round a vehicle (VOY S05E20), filmed | A ring with ticks, thick on parts of it; a second ring tipped inside it; named points round the middle; a course right through, one colour behind and another ahead; two wedges, one behind and one in front, and the rim thick where a wedge meets it. |
| An orbit diagram (NEM ch. 6), filmed, 1920 by 815 | Rings tipped to an ellipse, with the bodies drawn large above and joined to their rings by thin lines, a red line from the middle out, small labels on the rings. |
| A system of tipped rings (GEN ch. 9), filmed | Bodies on their rings, seen from the side. |

What is taken: the net with its ticked rim, wedges and the band where one
meets the rim, the course in two weights, the tipped plane and its drop
lines, bodies on rings, and the radar's closing levels and hoops. What is
not taken: any name, figure or vehicle on them, the picture under the star
chart, and the second set of arcs the radar has at its foot.

## How it is drawn here

- **Round.** Spokes every 15 degrees that start at the first ring, so the
  middle stays open for us; a tick every 5 degrees outside the rim, a
  longer one every 30.
- **Tilted.** The same plane as an ellipse a third as high as wide.
  *Measured* on the orbit diagram: 0.32 to 0.35, though it is filmed at an
  angle. A thing with a height stands on a thin line with a hook at its
  foot. Only how the heights compare is drawn: the tallest takes a third
  of the room, so the figure belongs in `lines`.
- **Ahead.** *Measured* on the radar: the gaps between levels are 47, 38,
  30, 24, 19, 17, 16 and 15 px, each about 0.8 of the one before and then
  nearly even. Here 0.8 each time, and even from the sixth on. The hoops
  shrink by 0.8 as the radar's do. Left and right is bearing, from 90
  degrees left to 90 right.
- **A zone** with a state is a tint with an edge, and the rim is thick
  where it meets it. A zone without a state is where we are looking: a
  finer net, as in the star chart's two sectors.
- **A course** is thick ahead and thin behind, as in the track plot.
- **Farther than the rim:** the thing stands on the rim as an open point.
- **Us** in the middle: an arrowhead in a diamond, as in the track plot.
  A body (`centre.size`) stands there instead when the plot is about one.

*Ours:* the ticks every 5 degrees, the open point on the rim, the
heights drawn to their own scale, and one widget for all three looks.

## Colour roles

No colour of its own. Net `--grid` and `--guide`, rim and ticks
`--leader`. A thing in no state is `--edge`, a major one `--text`.
Zones, the course, the middle and things with a state take their states.

## What it does at the limits

| Data | What is drawn |
|---|---|
| 24 things, 9 rings, 6 zones, 12 rim labels | All of it; more are left out. A name with no clear place is left out and its point stays; what is in trouble is named first, then the thing in the middle. |
| A name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names left out | The map says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, which then says how many more it stands for ("+2"); a zone's own name in trouble can be that name. Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. |
| Ring labels too close together | Every second or third. |
| Two zone names on one spot | The graver zone keeps it. The other goes farther out or nearer in, and is left out when neither is clear. |
| Two of the plot's own names on one spot | A zone's name stays before a rim name, a rim name before a ring's. |
| A ring's label under the thing in the middle | It is left out. |
| A zone's name under the words that say nothing is near | It stands higher, lower, farther out or nearer in; one in trouble has more places to try. Where those words stand on more than one line, it keeps off all of them and no more than them. |
| Something behind us, in the ahead look | Not drawn. |
| No rings | One ring, at the farthest thing. |
| A zone past the rim, or with nothing between its near and far | Cut at the rim, or left out. |
| Nothing near | The empty net with `empty` under us, on more than one line if it is long. |

## A mark with its picture

The owner, 2026-12-26: "ones where we have poi / map items, it would be
good if the map items when clicked flashed the picture they were
highlighitng". A contact says which picture panel on the same screen shows it
(`contacts[].picture`, that panel's `id`). On a screen that is touched, and only
while that picture is on it, the mark has a ring in the colour of a touch
round it, 5.2 units across (0.4 inches on a 15 inch touchscreen), and
names keep clear of the ring. A touch lights the ring as a pressed key is
lit, and the picture for a second and a half (picture-panel.md). Of two
such marks closer together than a ring is wide, the first has the ring. On
a display nobody touches, and with no such picture on the screen, nothing
is drawn differently.

## Room

Least 6 rows of a frame. Round wants a square of 8 to 10 rows; tilted and
ahead want about twice as much width as height. Things that stand close
round the middle crowd each other however wide the room is: of twenty-four
with names of 24 letters eight can be left unnamed in 9 rows. More height
helps, more width does not.

## For the model

Use a bearing plot when *which way* and *how far from us* matter more than
the ground between. With roads or areas on it, use a track plot or a grid
chart.

- `look`: `round` for what is around; `tilted` when heights matter, or for
  bodies that go round something; `ahead` for a road or a heading.
- `rings`: two to four round distances, all in one unit, the last as far
  as matters. The unit need only stand on the first label. For distances
  that grow fast give `even: true` (the ahead look does it by itself).
- `contacts[].bearing`: degrees clockwise from north, as a compass says.
- `top`: 0 with north up. Our heading in the ahead look.
- `contacts[].up`: in one unit for all of them; say the figure in `lines`.
- `heading`: only for what moves.
- `zones`: one to three. A state means danger or use; no state means the
  part being looked at, at most one.
- `rank: major` for the one or two that matter, `state: active` for the one
  this is about.
- `contacts[].picture`: only where the same screen has a picture panel of that
  very thing; give that panel's `id`. Never for a picture that is not on
  the screen.

Example:

```json
{
  "rings": [{ "at": 5, "label": "5 km" }, { "at": 10, "label": "10" }, { "at": 20, "label": "20" }],
  "rim": [{ "at": 0, "label": "N" }, { "at": 90, "label": "E" }, { "at": 180, "label": "S" }, { "at": 270, "label": "W" }],
  "zones": [{ "id": "smoke", "name": "Smoke", "from": 238, "to": 292, "near": 6, "state": "warning" }],
  "contacts": [
    { "id": "fuel", "name": "Fuel", "bearing": 48, "distance": 8 },
    { "id": "town", "name": "Town", "bearing": 112, "distance": 16, "rank": "major" }
  ],
  "course": { "bearing": 112 }
}
```
