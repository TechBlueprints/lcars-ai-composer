# Globe plot

A round world with a net of lines on it, turned so that any place one asks
for is in the middle. Places by latitude and longitude, tracks over the
ground or high above it, a patch of ground or a reach round a place, the
side the sun lights, and up to three things read out on cards beside it.
It knows no world: a planet, the Moon, a globe of one's own.

Use it when the way round the world matters: a flight across an ocean, a
station overhead, a storm far off, where it is night. For a town or a
county use the track plot or the grid chart, on a flat piece of ground.

Part: `src/widgets/GlobePlot.tsx` (`GlobePlot`, `sunOver`).
Data: `globe-plot.schema.json`. Demos: `demo/widgets/GlobePlot.demo.tsx`, drawn at
`/?screen=widgets&widget=GlobePlot`.

## Does it need a model?

**Procedural.** Places and tracks are latitudes and longitudes from the
data, and the side the sun lights is worked out from the clock. Which things
have a card is settled once, or by a rule.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the helm console).

Two pictures, one flat and one filmed.

**A navigation panel** (DR, for the
purple look), measured at 3840 pixels wide:

| Part | Read from it |
|---|---|
| The ball | One sees through it. An inner edge at 442 px from the middle, an outer net at 578: 1.31 times as far. |
| The net itself | A mesh of triangles, very faint. The ball inside is a dark fill with a warm rim, and dots that thin out toward its middle. |
| Round the panel | Straight rulers along the top and the foot, -800 to 800 with a tick every 100 and the longest at zero, and one upright at each side. |
| The list beside it | A small arrowhead stands at the row of a thing that is followed: the list is the map's legend. |
| Two bright rings | One level, one upright, each a little larger than the inner edge (1.15 and 1.11 times), each tipped so that it shows as a narrow ellipse: 9 and 4.5 times as long as wide. The level one carries a ruler and degrees, every 15. |
| What is on it | Named dots with their names in corner brackets; triangles and diamonds for craft, each with a short track behind it. |
| What is read out | A thin line in the thing's own colour goes straight up from its name, takes one round turn and runs level off the ball to its card. |
| The cards | Three alike in a column, 200 by 112 px, one every 129, round corners of about 22 px, a thin line round them. The one in use is in its thing's colour, the thing's name first; those not in use stay as empty outlines. |

**A globe on a wall screen**, filmed (VOY S06E07, 700 by 540 px):

| Part | Read from it |
|---|---|
| The ground | Covers the ball: one sees the near side only. Its edge is about 206 px from the middle. |
| The net | Stands off the ground, at 215 px: 1.04 times as far. Past the ground's edge one sees its far side too, so the edge is a band of crossing lines. |
| The lines | Uprights every 15 degrees, level lines about every 13, all of one width, about 1.2 px. |
| The night | From the lower right, soft, over about a quarter of the radius. |

## How it is drawn here

- **The net** stands 4.5 percent off the ground, with uprights and level
  lines every 15 degrees, or every 30 on a small globe. The equator is
  heavier. *Ours:* the panel's two bright rings are left out; they
  cross the middle, where the places are, and say no more than the equator.
- **Solid or not.** With land, or with a sun, the world is
  solid and only the near side shows. With neither one sees through it, and
  what is behind is drawn thin.
- **The night** is laid on twice: from sunset, and again from where the sun
  is 12 degrees under the horizon. So the strip between is dusk. *My
  choice:* two flat steps in place of the film's soft edge.
- **A track** takes the shortest way round the world between two of its
  places. With a thing on it, it is thick ahead and thin behind, as on the
  track plot. High above the ground it passes in front of the world's edge
  and disappears behind it.
- **The cards** are put in the order that keeps their lines apart and off
  the places. A thing on the far side is an open mark at the edge nearest
  to it, and its card says so.
- **The degrees**, when asked for, stand where the net's lines meet the
  edge: latitudes at the left, longitudes at the lower right.

## Colour roles

No colour of its own. Water `--track`, land a tint of `--tick`, edges
`--leader`, the net `--edge` thinned or `--tick`, the night
`--panel-fill` laid over the ground. A patch, a track, a place, its line and
its card take one state; a card's values take `--reading`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| 24 places | All marks. A name with no clear place is left out, a minor one first. |
| A name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names left out | The map says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, which then says how many more it stands for ("+2"); an area's own name in trouble can be that name. A name grows to say this only where it stays clear of the cards at the side and of the other words on the map (`names.tsx`, so on every map widget; before 2026-12-28 it could lie on a card). Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. |
| 3 cards of 5 rows | As many rows as the height allows, the first ones first; at 72 vh of frame 3 each. Where long words take the height of a row that would have fitted, the card says how many it left out: "1 more". |
| A card's long name or value | The name smaller, then on as many lines as it needs to be read. The value gives way before its label, then takes two lines, then stands under its label with the whole width of the card. Where the height for that is missing the cards are wider, up to 1.6 times and 0.45 of the width. Never cut. Before 2026-12-28 both were drawn as small as two lines beside each other made them. |
| A card for something that is not there | The card without a line. |
| `view` left out | The middle of what is read out, or of what is on it, no nearer a pole than 60 degrees. |
| An outline larger than half the world | Read as the smaller side. |
| Nothing on it | The world, and `empty`, on more than one line if it is long. |

## A mark with its picture

The owner, 2026-12-26: "ones where we have poi / map items, it would be
good if the map items when clicked flashed the picture they were
highlighitng". A place says which picture panel on the same screen shows it
(`places[].picture`, that panel's `id`). On a screen that is touched, and only
while that picture is on it, the mark has a ring in the colour of a touch
round it, 5.2 units across (0.4 inches on a 15 inch touchscreen), and
names keep clear of the ring. A touch lights the ring as a pressed key is
lit, and the picture for a second and a half (picture-panel.md). Of two
such marks closer together than a ring is wide, the first has the ring. On
a display nobody touches, and with no such picture on the screen, nothing
is drawn differently.

## Room

Measured by drawing it (`npm run room:sweep`), in hundredths of the
screen's height. The globe takes the height it is given and is as wide as
that. Three places are named in 26 by 21; eight need 52 by 55, twenty-four
74 by 77: 28 of height and 3.6 more for each place, area and track. Cards
stand beside it and need 86 to 96 of width with it, whatever its height.

## For the model

- Latitude first, then longitude, in degrees; south and west are minus.
  From the feed, never from memory.
- `land` is `"earth"` for the Earth, and left out for any other world
  unless the feed brings its outlines. Never draw a coast.
- `sun` comes from the clock through `sunOver`, never a guess.
- At most three cards, for what the screen is about; one is often enough.
- `view`: leave it out, unless two things have to be seen together.
- `up` is a share of the world's radius: 0.066 for a station 418 km over
  the Earth. Aircraft are on the ground at this scale: leave it out.
- `reach` is in degrees: 1 degree is 111 km on the Earth.
- `places[].picture`: only where the same screen has a picture panel of that
  very thing; give that panel's `id`. Never for a picture that is not on
  the screen.

Example:

```json
{
  "name": "The Earth",
  "land": "earth",
  "sun": [-23.4, -45],
  "tracks": [
    { "id": "flight", "name": "Our flight", "points": [[40.6, -73.8], [51.5, -0.5]], "here": 0.6, "state": "active" }
  ],
  "places": [
    { "id": "from", "name": "New York", "at": [40.6, -73.8] },
    { "id": "to", "name": "London", "at": [51.5, -0.5], "rank": "major" }
  ],
  "cards": [
    { "of": "flight", "rows": [{ "label": "Lands", "value": "06:40" }, { "label": "To go", "value": "2,220 km" }] }
  ]
}
```

## The Earth's land

`"earth"` is `earth.ts`: 284 outlines of 8,600 points, made from Natural
Earth, which is in the public domain, by `tools/earth.mjs`.
No coast in it is more than 0.15 degrees out, about two dots on the largest
globe at 4K. Islands over 1,500 square kilometres are there and lakes over
5,000. The place map has a finer set of the same for a country; a globe never
shows little enough to need it. How both were checked is in that widget's
page. For another world hand over outlines as `[latitude, longitude]` from a
source whose terms allow it. A hole, such as an inland sea, is one more
outline inside the first.
