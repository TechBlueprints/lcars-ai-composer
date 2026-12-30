# Flow diagram

A system drawn as its parts and what runs between them, in the order
things flow. Each part is a plain shape that says its kind: a round-ended
tank holds something, a ribbed unit works on what passes, a block is
anything else, a six-sided node is a small device in the line. A part's
name is inside it and a reading or a state under it. Heavy lines with
round turns join one stage to the next, and small six-sided taps hang off
a thin bus line along the foot. A part, a line or a tap in a state takes
that state's colour. It knows no particular subject: water, power, gas,
heat, a booking's steps, data between machines.

Part: `src/widgets/FlowDiagram.tsx` (`FlowDiagram`).
Data: `flow-diagram.schema.json`. Demos: `demo/widgets/FlowDiagram.demo.tsx`, seven.

## Does it need a model?

**Inference recommended.** Once for each system: a real one has more
parts than five stages of three can hold, and which of them matter to
the person reading is a choice. *Our judgement:* a small system that the
program already has in order from its source needs no model, and the
readings and states never do.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

On filmed frames only:

- **A wall screen of the 1987 series**, in an crisis: two tanks, two long
  ribbed units, an upright ribbed stack, a heavy line with a round turn,
  and eight nodes on stems off a bus line, inside the record frame.
  Filmed close and nearly straight on. *Seen*; measured.
- **A console of the 2020 animated series**, close: tanks, a tall ribbed
  stack, ring and six-sided nodes, stems with round heads, one heavy
  striped line down the middle and thin lines between the rest. *Seen*:
  the same kinds of part, drawn by other people.

No designer's own page shows one. Nothing is traced: no part here has
the outline of a part in either picture, and the names are our own.

## Technique: how it is drawn on the filmed screen

P is a tank's height (32 px on the frame measured).

| Piece | Size in P | Note |
|---|---|---|
| Tank | 3.7 wide, 1 high | Both ends fully round. Its name inside, capitals 0.5 high, across three quarters of it. |
| Ribbed unit | 8.7 wide, 1.8 high | A bar 0.6 high with its name in it, capitals 0.4; along the bar's top and foot a row of 12 round-topped ribs, 0.5 wide and high, 0.2 apart. |
| Ribbed stack | ribs 1.9 wide, 0.44 high, 0.22 apart | The same idea upright: the ribs alone, with no bar. |
| Heavy line | 0.5 thick | Runs behind the parts. One runs its own name along itself. |
| A turn | outside radius about 1.2 | One round turn, no corners. The leg into the part is wider (1.4) than the line. |
| Node | 1.45 wide, 1.1 high, one every 1.7 | Six sides, the points left and right. A number inside, capitals 0.45 high. |
| Bus line | 0.19 thick | Straight; a stem half as thick runs up to each node. |
| Caption | capitals 0.4 high | Beside a small part, never inside it. |

- **Kind is shape, and one kind is one colour.** Both tanks are one
  colour, both units another, every rib of the stack the same, all eight
  nodes alike. The lines have a colour no part has.
- **What stays the same** between the two pictures: round ends mean a
  tank, ribs mean something that works, six sides mean a small node, and
  lines stop at a part and never cross one.
- **What varies:** the arrangement. It follows the real thing, so there
  is no grid to read off.
- **Names** go inside a part that is large enough and beside one that is
  not.
- **A state.** On the alert screen the failed end of each unit, every
  node, and the caption beside each failed part are red. Tanks, lines and
  ribs keep their colours though the words on them say they are offline:
  the colour marks where the trouble is, not everything it stops.
- **How full.** 2 tanks, 2 units, 1 stack, 1 block, 8 nodes: 14 things
  in a body 26 P wide and 13 P high.
- **Motion.** None can be read from stills.

## How it is drawn here

- The arrangement is stages, left to right, so that a caller names what
  flows into what and never gives a position. *Ours*: the filmed
  diagrams have none that data could fill.
- P follows the box: a stage with its gap is 5.2 P wide, a lane 2 P high,
  and the taps take 2 P more. Stages share spare width; spare height is
  left empty at the foot.
- A part is 3.6 P wide or more and 1 P high, and its name half as high
  as the part. A unit is as long as a tank, not twice as long, and 1 P
  high with its ribs. A node is 1.3 by 1 P: the filmed one's shape, a
  tenth smaller.
- **Lines.** Equal numbers of parts in two neighbouring stages are joined
  straight across, each to its own. Unequal numbers meet in one upright
  line, and the outermost lines turn into it with a round of 0.8 P.
- A line runs on behind a part, so a node narrower than its stage is
  still joined.
- **A label** of a line stands close over it, in the gap.
- **A state** colours the shape and its note, never the ribs. A line's
  state colours the whole of the lines between two stages.

### What it does with any data

| Data | What is drawn |
|---|---|
| No stages | One dim line: NO PARTS, or `empty`. |
| One stage | Its parts, no lines. |
| More than 5 stages, 3 parts or 10 taps | The first 5, 3 and 10. The schema refuses more. |
| More taps than the narrowest drawing has room for | As many as fit, and in the last place a dim node that counts the rest (+6). Two stages hold 3 beside a label, three hold 6, four hold 9, five all 10. |
| A long name, note or label | Smaller, then on lines where there is height, then as small as it must be. A note on two lines uses the empty height under it, and the label of a line the height over it. Never cut. |
| A node with a name over 4 characters | The whole name, in a block in place of the six-sided shape. The schema refuses more from a model; a program that feeds the widget itself may send one. |
| A tap with a code over 4 characters | The whole code, in a six-sided shape two places long (three over 10 characters), so fewer taps fit before the count. |
| A wide, low box | P follows the height; the stages stretch, so the lines and parts get longer and not thicker. |
| A narrow, high box | P follows the width; the room below stays empty. |
| A link on the last stage | Ignored. |

## Colour roles

- Each **shape** is a value block (`lc-blk value`) with its state class
  and its kind (`lw-flow-shape tank`, `unit`, `block`, `node`), so a
  theme may give each kind its own colour. Both themes here draw
  every kind in one.
- **Lines**, stems and ribs are `--leader`; a line that is flowing
  (`active`) is `--reading`, a shut one (`idle`) `--guide`, and a line in
  trouble takes the state's colour.
- **Notes** and labels are `--reading`, or the state's colour.

## Room

A stage wants 18 vh of width, a lane 8 vh of height and the taps 8 vh
more: five stages of three want 90 by 32 vh. The least that can be read
across a room is a P of 3 vh, 15 vh a stage.

## For the model

Use a flow diagram when the question is how one thing gets to another
and where it is stuck: water from tank to tap, power from panel to load,
gas to a stove. Do not use it for a list of devices (use a watch list or
switch rows), for how much there is of each (use gauges or a split band),
or for places on a map.

- `stages`: put the source first and where it all ends last. One stage
  is things at the same distance from the source, up to three. If there
  are more than five steps, leave out those that never matter to the
  person reading.
- `parts[].kind`: `tank` if it holds something, `unit` if it changes or
  moves what passes (a pump, a heater, a filter, a charger), `node` for a
  small device in the line (a valve, a sensor), `block` for the rest.
- `parts[].name`: one to three words, 20 characters at most; under 12
  reads best. A node takes a code of up to four; four wide letters are
  drawn a little smaller to fit the shape, in a tap as in a stage.
- `parts[].note`: the reading that matters for that part ("62 percent"),
  or its state in a word or two ("Not plugged in").
- `parts[].state`: `active` for what is working now, `idle` for what is
  off, a trouble state only on the part that is in trouble. Do not colour
  what the trouble stops further on.
- `link.state`: `active` while something flows, `idle` when it is shut,
  a trouble state when the fault is in the line itself.
- `link.label`: what runs in the line, only where it is not plain.
- `taps`: small things that belong to the system and are not in its flow.
  Give `tapsLabel` with them.
- Two stages with equal numbers are joined part to part, top to top. So
  put parts that feed each other in the same place in their stages. With
  unequal numbers every part joins every other: do not use that where
  only one of them does.

Example:

```json
{
  "about": "generate",
  "stages": [
    { "parts": [
        { "id": "roof", "kind": "block", "name": "Roof panels", "note": "410 watts", "state": "active" },
        { "id": "shore", "kind": "block", "name": "Shore power", "note": "Not plugged in", "state": "idle" } ],
      "link": { "label": "Charge", "state": "active" } },
    { "parts": [ { "id": "bank", "kind": "tank", "name": "House bank", "note": "13.2 volts" } ],
      "link": { "label": "12 volts" } },
    { "parts": [
        { "id": "inv", "kind": "unit", "name": "Inverter", "note": "Fault: over heat", "state": "crisis" },
        { "id": "dc", "kind": "block", "name": "Lights and fans", "note": "9 amps" } ] }
  ],
  "taps": [ { "code": "F1" }, { "code": "F2", "state": "crisis" }, { "code": "F3" } ],
  "tapsLabel": "Fuses"
}
```

## Where it falls short

It cannot draw a loop, a line that skips a stage,
or two lines between the same stages in different states; and nothing in
it says which way things flow except the order.
