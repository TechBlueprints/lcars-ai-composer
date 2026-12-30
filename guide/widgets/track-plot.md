# Track plot

Where things are heading. A field with lines at the values it is read by,
tracks that bend across it with a marker on each, fixed marks, patches of
ground, and a cross of two hairlines on the point being read. A track can
be drawn faint: where the thing was going before, beside where it goes
now. It knows no subject: a storm and the road, a drive and its stops, a
walk round a campground, a level over a day.

Part: `src/widgets/TrackPlot.tsx` (`TrackPlot`); the field,
the positions and the names are shared by all the map widgets
(`ground.tsx`, `names.tsx`).
Data: `track-plot.schema.json`. Demos: `demo/widgets/TrackPlot.demo.tsx`, drawn at
`/?screen=widgets&widget=TrackPlot`.

## Does it need a model?

**Procedural.** The tracks, marks and patches are positions from the
data, and where two tracks meet is worked out from them. A forecast
track comes from whoever made the forecast, never from a model asked to
guess.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the helm console, sheet 2).

| Where | What |
|---|---|
| A course chart for the purple look (DR), flat, 3840 by 3336, measured | Level lines and uprights that stop short of every crossing; each level line's value in a dark pill at its left end and a small block hanging under its right end; two tracks in two colours that bend across the field, ours with its marker in a diamond and theirs with a plain triangle; a thin cross right across the field, a ring where it meets, and the point's values boxed at its four ends. |
| The stellar cartography room (GEN ch. 9), filmed, 1920 by 800 | A track over a star chart, thick ahead of the marker and thin and fading behind it. When a star is gone, two arcs with a short stem each stand round the empty place and the track has a new bend. The same view is shown before and after: only the track moves. |
| A regions chart (NEM), filmed | A region as one flat tint, its name across it in large spaced capitals, and its watched edge drawn as a ruler with ticks. |
| A galaxy chart (VOY S04E08-E09), filmed, 700 by 540 | Free patches, tinted, with paler outlines, and a route through them. |

What is taken: the lines and how they break, the tracks and their
markers, the cross, the arcs, the patches and the ruled edge. What is not
taken: any place, name, number, path or outline on those charts.

## How it is drawn here

Sizes are shares of P, the gap between two level lines, as measured on
the course chart (P there is 180 px).

- **The lines** are hairlines that stop 0.11 P short of each crossing on
  every side, so a crossing is an open space. The uprights stand out 0.32
  P past the first and last level line. A block 0.25 by 0.11 P hangs
  under each level line's right end.
- **A level line's value** stands in a dark pill outside the field, level
  with its line; an upright's stands under the field.
- **A track** bends smoothly through its points. With a marker it is
  three times as thick ahead of the marker as behind it: what is still to
  come weighs more than what has been. A faint track is thin and broken.
- **A marker** is an arrowhead that points the way the track runs there.
  Our own is set in a diamond.
- **What is gone** is two arcs with a stem each round the empty place.
- **The cross** runs right across the field. Its ring is 0.51 P across
  and the middle 0.28 P of it stays open, so the thing on the point can
  be seen. Its two values stand in boxes at both ends of each line.
- **A patch** is a tint of a grey or of its state with a paler edge. Its
  name is set wide in capitals where the patch is widest near its middle.
  A `ruled` edge has ticks pointing in, every fifth one longer. *My
  choice:* the ticks' distance, 1.2 vh.
- **Names** are placed by measuring (`names.tsx`): to the right of the
  mark if that is clear of everything already there, then to the left,
  then above or below. *Ours:* the order. On the charts names stand
  to the right.

## Colour roles

No colour of its own. Lines `--guide`, their end blocks `--tick`,
uprights' values `--leader`, level values `--reading` on `--track`. A
track, its marker and its name take their state, the cross the state it is
given (a crisis when none is), a patch a grey or its state over the panel.

## What it does at the limits

| Data | What is drawn |
|---|---|
| Six tracks, sixteen marks, twelve lines each way, eight patches | All of it. More are left out. |
| Labels closer together than they are long | Every second or third label. The lines all stay. |
| A level's label too long for its pill | On two lines in a higher pill, and where the levels are closer together than such pills, every second one goes without its label. With more than eight labels the pills are all wider instead, up to a third, and it stays on one line. Before 2026-12-28 the pill cut it at both ends. |
| Two names in the same place | The one that matters more stays beside its mark, the other moves; with no clear place it is left out and its dot stays. What is in trouble is named first, then the markers, ours before the others. A name in trouble, or a marker's, that finds none of the twelve usual places tries eight more against its mark (over or under it and slid to one side, or beside it a line higher or lower) before it is left out; this is `names.tsx`, so on every map widget. |
| A name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names left out | The map says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, which then says how many more it stands for ("+2"); a patch's own name in trouble can be that name. Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. |
| A name on a label of the plot's own | A patch's name, or a line's value, gives way to a marker's name or one in trouble; a patch in trouble does not. The cross's values never do. |
| A mark, or a marker, off the view | Not drawn. A track is cut at the edge. |
| A patch too small for its name | The name stands beside it, as a mark's does. |
| A patch whose name would lie on a boxed value of the point being read | The name stands beside the box, close by the patch's middle, placed as a mark's name is. The box never makes way. |
| Two patches that lie on each other, each with room for its name | They have one middle. The first, or the one in trouble, has its name there, set wide; the other's stands over or under it, in the smaller letters of a mark's name. Before 2026-12-28 both were set in the middle and one was left out. |
| A patch in trouble wholly inside a graver one, with room for one name only | The graver one's name stays and says "+1" for the other, drawn a little smaller where its patch is no wider than the longer words. The count then says the other is unnamed, not that it is in trouble. Where the words would be too small to read (under 1.2 vh), or would lie on another name, the name says nothing more and the count says "1 in trouble". |
| Nothing given lies in the view | "Nothing in view", so wrong positions are seen at once. |
| A track of one point, a patch of two | Left out. |
| Nothing at all | The lines, with `empty` in the middle. |
| Bounds in degrees, or a picture under it | The field takes the shape of the ground and stands in the middle of its room. |

## A mark with its picture

The owner, 2026-12-26: "ones where we have poi / map items, it would be
good if the map items when clicked flashed the picture they were
highlighitng". A mark says which picture panel on the same screen shows it
(`marks[].picture`, that panel's `id`). On a screen that is touched, and only
while that picture is on it, the mark has a ring in the colour of a touch
round it, 5.2 units across (0.4 inches on a 15 inch touchscreen), and
names keep clear of the ring. A touch lights the ring as a pressed key is
lit, and the picture for a second and a half (picture-panel.md). Of two
such marks closer together than a ring is wide, the first has the ring. On
a display nobody touches, and with no such picture on the screen, nothing
is drawn differently.

## Room

Least 5 rows of a frame and about 45 vh of width; wanted 8 to 10 rows and
90 vh of width. Many marks with long names want more, up to a whole
screen: sixteen of them with names of 28 letters, six tracks and eight
patches still leave a few unnamed there.

## Over a live map

With a view in degrees it lies over a live map through `LiveGround`: a
mark stands where the map has the place. So do the grid chart, the range
net and the contour plot.

The kit has no map and names none. Whoever uses `LiveGround` hands it the
map library, the address the map's pictures come from, and the credit
their maker asks for:

```tsx
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const map = { library: L, tiles: "https://maps.example/{z}/{x}/{y}.png", credit: "Map: its makers" };

<LiveGround bounds={data.view} map={map}>
  {(view, under) => <TrackPlot row={row} data={{ ...data, view }} under={under} />}
</LiveGround>
```

- The library is Leaflet (BSD 2-Clause), which the page installs for itself.
  The kit asks for none: `MapLibrary` in `LiveGround.tsx` says what little of
  it is used, and anything that answers the same way will do.
- Read the terms of the map you name before you name it: many ask for a
  key, for a credit in set words, or forbid some uses.
- In a frame the map lies under the frame, across the plot's rows and on
  under the top bar, the bottom bar and the arm where the plot reaches
  them; the plot's own panel is not drawn, and what the plot draws stays
  in its field.
- The credit stands in the frame's bottom bar. With no frame, or a bar
  too short to hold it whole, it stays in the map's lower left corner, and
  names keep off it. Whoever places the plot does nothing for either.
- The map stands still and takes no touch.
- The map is drawn as it comes, under a veil of the panel's colour. A map
  in dark greys reads best under the lines.
- Without the network the widget stands on the bare panel, in the right
  places.
- The three demos of it are drawn only when the gallery's address names a map:
  `&tiles=` and `&credit=`.

## For the model

Use a track plot when something moves and where it is going matters: a
storm against our route, a drive with its stops, two things that will
meet. Do not use it for a reading over time with one value (a trace) or
for places that stand still (a grid chart).

- `view` first. For places on the ground give the four edges in degrees
  and every position as `[latitude, longitude]`, just as the feed has
  them. For anything else give the value at the left and right edge and
  at the top and bottom edge, and every position as `[x, y]` in those
  values. Never work out a share of the width yourself.
- `lines`: three to six each way, at round values, with short labels.
- `tracks[].points`: in order. `marker.at` is the number of the point it
  has reached, counted from 0.
- `tracks[].state`: `active` for ours, `warning` or `crisis` for what
  threatens it, `idle` with `faint` for a course that no longer holds.
- `marker.own`: on our own track only.
- `cross`: the one point the plot is about, such as where the tracks
  meet. Leave it out when there is none.
- `patches`: areas the tracks pass. `ruled` on the one boundary that
  matters now.
- `marks[].gone`: something that was there and is not, when that is why
  the track changed.
- To step through time, draw the same data with another `marker.at`; a
  step slider under the plot does it by hand (see the gallery).
- `marks[].picture`: only where the same screen has a picture panel of that
  very thing; give that panel's `id`. Never for a picture that is not on
  the screen.

Example:

```json
{
  "view": { "north": 46.2, "south": 43.4, "west": 10, "east": 16 },
  "lines": {
    "across": [{ "at": 46, "label": "46.0 N" }, { "at": 45, "label": "45.0 N" }, { "at": 44, "label": "44.0 N" }],
    "down": [{ "at": 11, "label": "11 E" }, { "at": 13, "label": "13 E" }, { "at": 15, "label": "15 E" }]
  },
  "tracks": [
    { "id": "storm", "points": [[46.05, 10.2], [45, 12.1], [44.35, 13], [43.7, 14.4]], "state": "warning",
      "marker": { "at": 1, "name": "Storm cell", "lines": ["45 km/h, south-east"] } },
    { "id": "us", "points": [[43.8, 10.6], [44.35, 13], [45.5, 15.3]], "state": "active",
      "marker": { "at": 0.4, "name": "Us", "own": true } }
  ],
  "marks": [{ "id": "camp", "name": "Tonight", "at": [45.5, 15.3], "rank": "major", "state": "active" }],
  "cross": { "at": [44.35, 13], "across": "44.35", "down": "17:40" }
}
```
