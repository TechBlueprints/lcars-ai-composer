# Level plan

The levels of one building or vehicle, and the chosen one seen from above.
At the left a tab for each level, from the top one down, and beside it a
band that says how far the level reaches and where on it something is
wrong. At the right the plan of the chosen level with every room named and
tinted by its state. It knows no subject: a house, a trailer with its roof
and what hangs under its floor, a washhouse with one floor.

It is not the callout plan. That one draws a single object, inside and
out, and points at things on it. This one is for rooms on floors.

Use it when which room and which level matter: where in a building or a
vehicle of more than one level something is wrong.

Part: `src/widgets/LevelPlan.tsx` (`LevelPlan`).
Data: `level-plan.schema.json`. Demos: `demo/widgets/LevelPlan.demo.tsx`, drawn at
`/?screen=widgets&widget=LevelPlan`.

## Does it need a model?

**Procedural.** The rooms come from a plan somebody measured, which
nobody may invent, and the data gives the readings and states. The level
to show follows a rule: one with trouble on it, else the one we are on.
*Our judgement:* only the few words of a level's `note` would be better
from a model, and they may be left out.

## What the designers drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/OG1kaK (image 2).

One flat picture, measured at 3840 pixels wide: a corridor panel that says
where one is (DR, for the purple look).

| Part | Read from it |
|---|---|
| The level tabs | Eight, stacked on the frame's arm: 87 by 32 px, one every 38, flat at the side of the band and half round at the other. A black line 6 px wide keeps them off the arm. |
| The bands | Behind the vehicle's side view, one for each level, as high as its tab and in line with it. |
| The choosers | Three capsules, 87 by 28 px, one every 37, and beside each a half-round cap 24 px wide, 8 px off: filled for the chosen one, an outline for the others. |
| The plan | One level: a heavy pale line round the whole, 7 px; walls 5 to 6; partitions 2 to 3; furniture in a thin dark line. |
| The names | In a column at each side, on one upright. A thin line runs level from the name to a dot in an outer room, a room every 60 px. For the inner rooms the names stand below the plan, one every 30 px: the line runs level, takes one round turn and goes up to its room. The room nearest the names has the shortest line and the topmost name, so no two lines cross. |
| Ways in | A small outlined triangle outside the wall that points in, with its name under it. |
| The title | The level's name in the frame's bar, and in the plan's upper right corner which part of it is shown. |

## How it is drawn here

- **One heavy line round the level**, thin walls inside. The rooms are the
  only outline there is: each is drawn with a heavy line, then every inside
  is covered.
- **All levels lie on one grid**, so choosing another does not move the
  building, and a stair lies over the stair below it.
- **A name stands in its room** when it fits there, on one line or two,
  clear of whatever else is in the room. *Ours:* the panel has all its
  names at the sides; on a wall across a room a name in place is read
  faster.
- **A room too small for its name** gets the panel's line. Level when no
  other room lies between, else up or down out of the plan and round one
  turn. Where the names at the sides would take too much width, their
  readings move under them, and then they are drawn smaller.
- **A tab wears the gravest state on its level**, whichever level is shown:
  water in the cellar is not hidden by looking at the bedrooms. The cap
  beside it says which level is chosen.
- **The band** replaces the panel's side view, which would have to be drawn
  for each building: how far the level reaches from left to right, and
  where on it a room has a state. *Ours.*
- **Us:** the arrowhead in a diamond on the plan, and a small diamond at
  the end of our level's band.

## Colour roles

No colour of its own. Outline `--leader`, walls `--tick`, lines to names
`--leader` with a dot in `--edge`. A room with a state is a tint of its
state; its reading takes the state, else `--reading`. A tab is a label
block, and a touch control when the screen can be touched. In looks where
all touch controls have one colour the tab shows only a crisis; the band
shows every state.

## What it does at the limits

| Data | What is drawn |
|---|---|
| 8 levels, 24 rooms on one | All of it. |
| One level | No tabs: the plan alone. |
| A long level name | Smaller, on its tab on two lines or, where the tab is high, three. Where it could not be read that way (many levels in little height) all the tabs are wider, from 15 vh up to 23. Never cut. |
| More names at the side than there is height for | Rooms with a state keep theirs. The head says how many are left out: "7 rooms unnamed". |
| A point's name with no clear place as it is | It loses the lines under it. Then it stands on two lines, then in smaller letters: 1.7 vh for a major one, then 1.3 vh, the least that can be read, on one line or on two. Only then is it left out and counted. One in trouble is not drawn smaller: it may lie on marks, or is combined with another. Before 2026-12-28 a name was left out while it was still large and on one line. |
| Names of points left out | The map says how many: "7 unnamed", and "2 in trouble" when some of them are. What is in trouble (a crisis, serious, a warning, a concern, in that order) is named before everything else. One in trouble with no place for its name is combined with the nearest name in trouble, a room's own included, which then says how many more it stands for ("+2"). Up to three in trouble that are left with no name at all, not even another's "+1", are named by the count in place of their number ("In trouble: Pump, Filter"), where it then lies on no words. |
| A name and a note too long for one line of the head | The name smaller, to 0.7. Then the note, and how many rooms are unnamed, go on a line under it. Then all of them smaller (until 2026-12-26 the note was left out), the small print no smaller than can be read. |
| Steps too small for the word | The steps without it. |
| `chosen` names no level | The first one. |
| No levels, or none with a room | `empty`. |
| Rooms that overlap | The later one covers the earlier: do not do this. |

## Room

As many rows as there are levels, and at least 5. The plan wants 60 vh of
width or more; with the tabs about 100. Twenty-four rooms and twelve
points with names of twenty letters can leave a name or two out in 9 rows
and 120 vh; in 12 rows they were all there.

## For the model

- The rooms' places come from a plan that someone measured. Never invent
  or move a wall. Fill in `value`, `state`, `note`, `points`, `here` and
  `chosen`, and leave the rest as given.
- Choose the level where something is wrong; with nothing wrong, the one we
  are on.
- `state`: `active` for a room in use, `warning` for one that wants
  attention, `crisis` for one that wants it now. No state for the rest: most
  rooms have none.
- `value`: one reading, the one that explains the state if there is one.
- `note`: the level in a few words. Leave it out when there is nothing to
  say.
- For a vehicle the levels are its roof, its inside and its underside, and
  the rooms are what is there: panels, tanks, axles.

Example:

```json
{
  "levels": [
    {
      "id": "up", "name": "Upstairs", "note": "A window is open",
      "rooms": [
        { "id": "bed", "name": "Bedroom", "box": [0, 0, 5, 4], "value": "19 °C" },
        { "id": "bath", "name": "Bathroom", "box": [5, 0, 3, 4], "value": "Window open", "state": "warning" }
      ]
    },
    {
      "id": "down", "name": "Downstairs",
      "rooms": [
        { "id": "living", "name": "Living room", "box": [0, 0, 5, 4], "value": "21 °C", "state": "active" },
        { "id": "stairs", "name": "Stairs", "box": [5, 2, 3, 2], "stairs": true },
        { "id": "hall", "name": "Hall", "box": [5, 0, 3, 2] }
      ],
      "ways": [{ "at": [8, 1], "heading": 270 }]
    }
  ],
  "chosen": "up",
  "here": { "level": "down", "at": [2, 2] },
  "unit": "m"
}
```
