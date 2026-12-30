# Place map

A flat map with places on it: a world, a country, or a stretch of ground
or water with no land drawn at all. It lies on a net of six-sided cells.
Each place is a ring, a ruled lead, its name on the rule and a second
line under it. Land shows as filled cells, and an area of any kind as
cells tinted in its state's colour. One place may be the chosen one, and
rings go out from a place where something is happening. It knows no
subject: where a family is and what time it is there, buoys in a bay, an
outlook over a country, flights, stores, the stops of a journey.

Part: `src/widgets/PlaceMap.tsx` (`PlaceMap`), on the
shared field (`ground.tsx`), with the Earth's land in `earth.ts`.
Data: `place-map.schema.json`. Demos: `demo/widgets/PlaceMap.demo.tsx`, drawn at
`/?screen=widgets&widget=PlaceMap`.

## Does it need a model?

**Procedural.** Names, positions and readings come from the data, and
the map works out which names have room and counts the rest. Names over
about 25 letters are better shortened once, or more of them stay off the
map.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

A fleet chart of the grey look (PIC S03E09), filmed. Five
captures of 1,920 by 800 were read: 733 and 736, the whole chart on a
wall, a little from the side; 740, 741 and 742, a part of it head on and
sharp. Measured on 740 to 742, in units of one ring (62 px across):

| What | Measured |
|---|---|
| The net | Six-sided cells with flat tops, 2.9 rings from flat to flat, every edge a pair of thin lines about 9 px apart, very dark. On the wall about eight cells from top to foot. |
| A place | A ring 62 px across, its line 4 to 5 px, with a small sign in it. The rings are salmon red, the signs and the words pale blue-green. |
| Its name | Letters 0.4 of a ring high (25 px). A rule 3 px high runs level from the ring, first bare for 0.8 of a ring, then under the name to its last letter. A second line of the same letters hangs from the rule. Both lines end where the rule ends. |
| The one that matters | Ring, sign, rule and words all in salmon; the ring 1.34 times as large, the letters 1.24 times. |
| The one being read | A dial round it, 4.2 rings across: thin circles, one quarter heavy and broken, four short ticks on the diagonals. |
| The one where it happens | A filled red disc 4.2 rings across under the ring, and thin red circles going out from it to 10 rings across, each fainter than the last. |
| What belongs together | Three things joined by one line, the middle one with a flat loop round it. |
| The edges | A title at the lower left in large white capitals over a short row of ticks; tabs with numbers along the top; a column of code cells at the left. |

No flat map of land was found in that episode. The land
here is this kit's own: cells of the same net, filled.

What is not taken: any name, number or sign on the chart, its frame, the
loop, and the tabs and code cells at its edges, which are a frame's
business and said nothing that could be read.

## How it is drawn here

- **The net** comes in two sizes. The data decides, not the caller.
  - *Wide*, with no land and no area: about seven cells from top to foot,
    to judge a distance by. Cells stand apart by a hair, so each edge is a
    pair of lines, as on the chart.
  - *Fine*, with land or an area, because now the cells carry it: 0.7 vh
    from flat to flat, but never under 12 dots of the display. So a 4K
    screen gets 0.7 vh and a 1080 one 1.1 vh. In a very large room they
    grow, so that there are never more than about 18,000.
  - Cells of 2.1 vh were too coarse. Drawn at one, two and three
    times as many across. Three times is the best at 4K. At 1080 its cells
    are 8 dots high and look like a mesh, so there it is twice.
  - A fine net has one line between two cells of water, not a pair: at
    this size the pair closes up, and the water is then as light as land
    at night. Filled cells of water lose the coast altogether.
  - Fine cells stand on whole dots of the display. Off them each is blurred
    in its own way, and the net shows bands.
- **Land** is the cells of which a third or more (35 %) is land. By a
  cell's middle alone the world lost Britain, Italy and the land between the
  Americas at 1080, by chance, for each is narrower than a cell.
- **`earth`** is the Earth's own land, from Natural Earth, which is in the
  public domain (how: `tools/earth.mjs`). There are two of
  it. The coarse one, 8,600 points, comes with the widgets. The near one,
  44,000 points in a file of 113 KB, is fetched when a cell is less than 0.6
  degrees wide: a continent or nearer. Until it is here, or if it never
  comes, the map draws the coarse one.
- **A lake** is drawn when it is two cells large or more. Smaller ones came
  out as single dark cells, here one and there none, like faults in the net.
- **The night side**, with `sun`: land where the sun is down is dimmer,
  44 % where it is 80 % by day.
- **An area** tints whole cells: 50 % of its state on land, 22 % over
  water, so the coast still shows through it. This is the colour grid
  over areas; the grid chart does the same with lettered squares.
- **A place** is a ring with a dot. A minor one is the dot alone. Rings
  shrink where two places stand close, down to 1.5 vh across.
- **A name** goes right of its place if it can, then left, on a lead as
  short as will do. Where nothing is clear it loses its second line. Then
  it stands over or under its place, first with the second line and then
  without: the lead goes straight up or down from the ring to the rule,
  at the words' left end, at their right end or under their middle. *Ours:*
  the chart has its names level with their rings only. Before 2026-12-28 so
  had this map, and a major place between two events went unnamed on an
  otherwise empty one. Only then does it lose the name, and the ring
  stays. What is in trouble goes first, the
  gravest first, and its name may lie on other marks; then the chosen
  place, one where something happens, the areas, the major ones, ones in
  another state, and the rest. A place or an area in trouble with no
  spot for its name is combined with the nearest name in trouble, which
  then says how many more it stands for ("+2"), as on the other maps; its
  own mark stays in its colour. The map says how many names are missing,
  and how many of those are in trouble with no name to stand for them.
  Such a name takes the room to say "+1" before the names that matter
  less are placed; laid last, as before 2026-12-29, it found that room
  taken on a full map. Up to three still left with no name at all are
  named by the count in place of their number ("In trouble: Pump,
  Filter"), where it then lies on no words.
  Before 2026-12-28 it combined none, and a crowded map said "3 in
  trouble" with no name for them.
- **Rings going out** stand still. *Ours:* a screen is on all day.
- **A link** is a straight line on the map, not the shortest way round
  the world. For that, use the globe plot.

## Colour roles

No colour of its own. Net `--grid`, land `--guide`, rings and links
`--leader`, names `--edge`, major and chosen ones `--text`. A place, an
area or a link in a state takes the state's colour; its words take
`--state-words` where a look has one. Rings going out are `crisis` when the
place has no state.

## What it does at the limits

| Data | What is drawn |
|---|---|
| 40 places, 8 areas, 12 links | All of it; more are left out. Names give way as above, and are counted. |
| A place outside the view | Left out. If nothing is in view the map says "Nothing in view", so wrong positions are seen at once. |
| Two areas over each other | The later one on top. |
| An area smaller than a cell | One cell, the nearest. |
| An area longer than its name's room | Its name goes to the clear cell nearest the area's middle, else it is left out. |
| A link to a place that is not there | Left out. |
| A room wider than the world | The world once, in the middle. A smaller view shows more ground on either side. |
| An area with nothing of it in view | Not named. |
| A long name of the map | Smaller, then on two lines. Never cut. |
| Nothing in it | `empty`, in the middle, over the land. |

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
screen's height. It keeps the shape of what it shows. At 70 wide and 24
high it names every place in trouble among ten; forty places with ten in
trouble leave some without a name of their own in any room: those are
combined with the nearest name in trouble, and it says how many others
are unnamed. To
name every place it needs 34 of height and 2.2 more for each place and
each area, and 1.8 times that in width: three places were whole in 62 by
33, ten in 94 by 55, twenty in 110 by 66. A whole world wants twice its height in width. In a
small room most names lose their second line.

## For the model

Use a place map for *where things are and how each one is*. For how far
things reach, use a range net; for one thing that moves, a track plot; for
lettered squares someone calls out, a grid chart; for a way round the
world, a globe plot.

- `places[].at`: from the feed or an address lookup, never from memory. A
  map in degrees takes `[latitude, longitude]`, south and west minus.
- `land`: `"earth"` for a world, a continent or one country, down to a map
  about 800 km across. Leave it out for anything nearer: its coast can be
  5 km out. Never draw a coast.
- `view`: leave it out for the whole world. Else the four edges in
  degrees, a little wider than the places.
- `places[].line`: the one reading that matters, with its unit.
- `places[].state`: leave it out for what is well.
- `chosen`: the one the screen is about; at most one.
- `event`: only while it is happening, on one place, two at most.
- `areas`: from the feed. `crisis` for danger, `warning` for care, `normal`
  or no state for a kind that is no trouble.
- `sun`: from the clock through `sunOver`, never a guess.
- `places[].picture`: only where the same screen has a picture panel of that
  very thing; give that panel's `id`. Never for a picture that is not on
  the screen.

Example:

```json
{
  "name": "Where everyone is",
  "land": "earth",
  "chosen": "home",
  "places": [
    { "id": "home", "name": "Home", "line": "10:20 · 4 °C", "at": [39.7, -105], "state": "active" },
    { "id": "mia", "name": "Mia", "line": "18:20 · 9 °C", "at": [48.9, 2.3] },
    { "id": "jon", "name": "Jon", "line": "02:20 · 3 °C", "at": [35.7, 139.7] }
  ],
  "areas": [
    { "id": "storm", "name": "Storm", "at": [14, 134], "reach": 1500, "state": "warning" }
  ],
  "links": [{ "from": "home", "to": "mia", "state": "active" }]
}
```
