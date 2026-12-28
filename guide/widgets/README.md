# Widgets

A widget is a whole part for one kind of thing: a list that is watched, a
gauge, a set of keys. It is drawn from data and knows no subject. Each has
a page, which says what it is, how it was measured, what it does with any
data and when to use it, and a schema for its data.

Not every design seen on a production's screens is good to use: many were
drawn to be glimpsed, and count or name nothing. A widget is here because
it tells a person something or lets them do something. Where a source
shows a piece that means nothing, the widget's page leaves it out or gives
it a meaning and says the meaning is ours (`CONTRIBUTING.md`, "A part
earns its place by use").

## Does a widget need a model?

Every page says so in the same place, under "Does it need a model?", at
one of three levels:

| Level | What it means | Widgets |
|---|---|---|
| **Procedural** | A program with the data in hand can fill it, and it comes out right every time. No model is needed. | 43 |
| **Inference recommended** | A program can fill it and it works, but it is clearly better when a model chooses, words or looks over what it shows. | 4 |
| **Inference required** | It says nothing sensible without a judgement that no program has: a model's, or a person's in its place. | 2 |

Two questions tell them apart, asked in this order.

1. *Can a program fill every part it needs, from the data and from facts
   written down once, so that it means something?* If not, inference is
   required.
2. *Whatever the data brings, a longer list, a longer name, somebody
   else's words, does it still show what a careful person would have
   picked and said?* If so, it is procedural. If not, inference is
   recommended.

A name, a scale, a limit or a measured plan is a fact: written down once,
it is part of the program. A drawing, a short wording or a choice of what
matters is a judgement, even when it is made once and kept, and a page
says whether it is made once or each time.

The layout of a whole screen shows the difference. The composer places
the frames and checks the drawing with no model, so a model is not
required. But the check finds faults and not a poor choice, so having a
model look at what was drawn is recommended. To make a screen from a
sentence somebody said, one is required.

A widget's level takes it as settled that this is the widget to show.
Choosing it is the brief's work, and the brief, the layout, the frames and
their bars have statements of their own: [frames](../../rules/frames.md#does-it-need-a-model),
[layout and brief](../composer/README.md#does-it-need-a-model).
"Our judgement" on a page marks a level that could be argued. For a
program, all of them are in `guide/inference.json`. The guide a model
reads leaves them out: a model that reads it is the inference already.

## The list

This list is written by `npm run widgets:index` from the pages.

| Widget | What it is | When to use it | Level |
|---|---|---|---|
| [Arm stack](arm-stack.md) | A frame's arm cut into blocks of unequal height. | Use an arm stack when a frame's body has sections of different lengths and each needs a name. | Procedural |
| [Two-band frame](band-frame.md) | A frame whose arm is two bands that turn each corner together. | It is a look and says nothing: use it where a person asks for it, in the grey look (`rules/frames.md`, rule 11; proposed, waiting for the owner's yes). | Procedural |
| [Bearing plot](bearing-plot.md) | What is round us, by which way it lies and how far. | Use a bearing plot when *which way* and *how far from us* matter more than the ground between. | Procedural |
| [Big figure](big-figure.md) | One number drawn large, with its unit in a small block at its side, a line saying what it counts, and a short row of segment blocks that fill as the number rises. | Use a big figure for the one number a frame exists to show, when it can be read from across the room. | Procedural |
| [Bracket trace](bracket-trace.md) | One reading drawn as a trace in a window between two brackets. | Use it for a reading whose shape over time matters. | Procedural |
| [Callout plan](callout-plan.md) | One object in plan or side view, or both, stencilled from plain shapes, with points on it named. | Use it to show where things are on one object and which of them needs attention. | Inference required |
| [Cap bar](cap-bar.md) | A title bar with round end caps, as one row of a frame's body. | Use a cap bar to head a part of a frame's body when the frame holds two or three things of the same kind, each with its own few rows. | Procedural |
| [Capsule](capsule.md) | A block with round ends, alone or as a list in columns. | Use a capsule group for a short list of things of one kind that are each on or off, or each at a level. | Procedural |
| [Condition band](condition-band.md) | A band across a frame that states one condition the whole screen is under, in a few words. | Use a condition band for one condition that holds over everything else on the screen right now. | Procedural |
| [Contour plot](contour-plot.md) | One value over a piece of ground. | Use a contour plot for one value that changes gradually over ground and where its limits lie. | Procedural |
| [Data matrix](data-matrix.md) | A dense grid of small cells, each one thing of a set with a short code and a state. | Use a data matrix when there are a dozen to a hundred things of one kind and what matters is which few differ from the rest. | Procedural |
| [Facing arms](facing-arms.md) | A frame in two halves that face each other. | Use it when one thing is the subject of the screen and should have the open middle. | Procedural |
| [Flat scale](flat-scale.md) | A reading along a wide scale that lies on its side, for a place much wider than it is high. | Use a flat scale for one to four readings that have a least and a most, where the place is wide and low, or where other places on the same scale matter as much as the reading. | Procedural |
| [Flow diagram](flow-diagram.md) | A system drawn as its parts and what runs between them, in the order things flow. | Use a flow diagram when the question is how one thing gets to another and where it is stuck. | Inference recommended |
| [Globe plot](globe-plot.md) | A round world with a net of lines on it, turned so that any place one asks for is in the middle. | Use it when the way round the world matters. | Procedural |
| [Grid chart](grid-chart.md) | A chart on a lettered and numbered grid. | Use a grid chart for things that have a place. | Procedural |
| [Header table](header-table.md) | A small table under a row of header blocks. | Use a header table for a few things that each have the same few figures. | Procedural |
| [Key board](key-board.md) | Keys to type with, and a window that shows what has been typed. | Use it only where the person must type on the screen itself. | Procedural |
| [Key fan](key-fan.md) | Blocks cut as pieces of rings round a dial, ring outside ring, with a reading in the middle. | Use it where groups hold things and the person picks one. | Procedural |
| [Key tree](key-tree.md) | What feeds what: a block at the top, lines down to what it feeds, and a gate on each branch that can be switched. | Use it when it matters what hangs on what. | Procedural |
| [Lamp keys](lamp-keys.md) | A row of small square keys set into a frame's bar, each with a lamp of its own hanging under it. | Use it for four to eighteen things that are each only on or off, where the name fits in five letters. | Procedural |
| [Level bank](level-bank.md) | A bank of thin upright sliders side by side in one frame, one for each of many readings of one kind. | Use a level bank when there are many readings of one kind in a fixed order (six to thirty-two) and the reader should see at a glance which stand out. | Procedural |
| [Level plan](level-plan.md) | The levels of one building or vehicle, and the chosen one seen from above. | Use it when which room and which level matter. | Procedural |
| [Notice](notice.md) | A message cut into whatever is behind it. | Use a notice for the one thing that matters more than what the frame shows now, for as long as it does. | Inference recommended |
| [Numbered lines](numbered-lines.md) | A list read in order: a large numeral, a short slanted tick, then a line of words, one to a row. | Use numbered lines when order matters: steps to do in turn, the stops of a day in order, a ranking. | Procedural |
| [Numbered marks](numbered-marks.md) | Places on a map, each marked by a ring with a number in it and its name beside it. | Use numbered marks beside a picture board or a list of the same places, in the same order, so that a number on the map is a number beside it. | Procedural |
| [Picture board](picture-board.md) | Numbered picture cards on a lattice: one large, the others beside and under it. | Use a picture board for seven or thirteen pictures the data really has, each of a thing with a name. | Procedural |
| [Picture panel](picture-panel.md) | One picture, as large as its place allows, with a thin outline round it and one line of words under it. | Use a picture panel only for a picture the data really has. | Procedural |
| [Place map](place-map.md) | A flat map with places on it: a world, a country, or a stretch of ground or water with no land drawn at all. | Use a place map for *where things are and how each one is*. | Procedural |
| [Progress run](progress-run.md) | One line a job: its name on a pill, a figure, a run of round lamps that fill from the left between two stop bars, and at the end what is left. | Use it for a thing that starts, moves one way and ends. | Procedural |
| [Range net](range-net.md) | Things that reach. | Use a range net when *how far* matters: coverage, distance left on a charge, how near a storm will be. | Procedural |
| [Reading panel](reading-panel.md) | One reading drawn large in a panel, with the lines that go with it and one or two small boxed figures beside it. | Use a reading panel for one thing's state now, where one reading matters most and a few lines explain it. | Procedural |
| [Readout grid](readout-grid.md) | A grid of readings: a header for each column, a label on the frame's arm for each row, and one reading in each cell. | Use a readout grid for the same few readings of several things, or of several days, side by side. | Procedural |
| [Record sheet](record-sheet.md) | One record on a sheet of its own, set out as the classic look sets out every record. | Use a record sheet when the whole pane is about one thing and what there is to say about it is a handful of named facts. | Inference recommended |
| [Result list](result-list.md) | A large status word with a short list under it. | Use a result list when something was looked for and a handful of things came back, and the count or the verdict is the headline. | Procedural |
| [Ring dial](ring-dial.md) | A reading on a ring: an arc of segments that fill clockwise as the value rises, the figure in the middle with its unit in the ring's opening, and short marks inside the ring for limits. | Use a ring dial for one reading that has a known least and most, where how near it is to a limit matters. | Procedural |
| [Ring plot](ring-plot.md) | Readings round a circle, each a stack of small cells standing out from a ring, with a second set growing inward. | Use it only for readings that go round: hours, compass bearings, a loop. | Procedural |
| [Ring roster](ring-roster.md) | A heavy ring, broken at four points, with a mark inside it for each thing in a group, and beside it a roster. | Use it for a small group of things when it helps to see them together as a group, or to see where each is round one centre. | Procedural |
| [Round pad](round-pad.md) | A round control of four direction keys around a centre key on a disc, inside a broken ring, for moving something a step at a time. | Use a round pad where a person moves something in four directions or steps through a short series by touch. | Procedural |
| [Running text](running-text.md) | Words shown while they are still being written, as in a chat. | It is not offered to a model that describes a whole screen. | Inference required |
| [Signal strip](signal-strip.md) | A wide, low graph on a hairline grid: one or two traces of a reading over time, under a thin caption bar that carries a tag, the reading's name, a few indicator squares and the latest figure. | Use a signal strip to show how one reading has moved over a stretch of time, when its shape matters more than any single value. | Procedural |
| [Slot rows](slot-rows.md) | Things against the same run of slots, one thing to a row. | Use slot rows for a few like things measured against the same run of times or places, where both how much and where the gaps are matter. | Procedural |
| [Split band](split-band.md) | A long band that stands for one whole thing, cut by hairlines into parts as long as their share of it. | Use a split band when one whole divides into parts in a fixed order and the reader should see how big each part is. | Inference recommended |
| [Step slider](step-slider.md) | A bar a finger sets in steps: tick marks at each step, filled from its start up to a round knob, with a label block that names it and a value block that says where it stands. | Use a step slider where a person sets one thing along a short scale by touch. | Procedural |
| [Switch rows](switch-rows.md) | A column of things that are each on or off. | Use switch rows for things a person turns on and off from the screen, where each is one or the other. | Procedural |
| [Tilt dial](tilt-dial.md) | How a thing leans, two ways at once: a curved scale over a dial for side to side, a straight one beside it for front to back, a pointer on each, and both figures in the middle. | Use it for a lean or an angle in two directions. | Procedural |
| [Track plot](track-plot.md) | Where things are heading. | Use a track plot when something moves and where it is going matters. | Procedural |
| [Watch list](watch-list.md) | A list of things being watched, one to a row. | Use a watch list when there are several things of a few kinds and each is either in play or not, with a few words about it. | Procedural |
| [Zone scale](zone-scale.md) | Upright scales side by side, each with one reading and the ranges that are good, worth watching and bad marked beside it. | Use a zone scale for a reading that has a good range with limits on it, above all where it can be wrong on both sides. | Procedural |
