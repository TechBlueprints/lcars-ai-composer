# Colour rules: ziggy

> Draft for the owner's review, written 2026-12-24 from the rules of the owner's Ziggy screen as it stood that day, with the orb's five levels on a reading: the serious and concern steps are new. It covers every kind of piece the kit draws, and the kit's stylesheet for it, themes/ziggy.css, is written from this file.

Written from `themes/ziggy.rules.json` by `npm run colours:rules`. Change that file, not this page.

To colour a piece, say what kind of piece it is and what state it is in. The rules below give its colour. Nobody picks a colour by eye.

## What a piece is about

A piece is the colour of what it is about, at rest and lit. Nothing else picks a piece's colour: there is no cycle of colours, no accent, and no colour picked to differ from a neighbour. A state can take a piece over: off is smoke, a crisis red, waiting on a person yellow. Decided. The owner, 2026-12-23: "All of ziggy's colors are supposed to have a meaning".

| A piece is about | Colour | Drawn down | As words | When |
|---|---|---|---|---|
| `generate` | `lime` `#b6ef22` | `lime-deep` `#485a19` | `lime-words` `#c2f245` | What is made here: power made on the spot, and what the screen picks or works out itself. |
| `load` | `orange` `#f06a0e` | `orange-deep` `#5d2a12` | `orange-words` `#f28235` | What is being used: power drawn, and the level of a store. |
| `mission` | `pink` `#ff3fa4` | `pink-deep` `#621b48` | `pink-words` `#ff5eb3` | The plan: a booking, a schedule, a job that runs unasked. |
| `link` | `green` `#20d05a` | `green-deep` `#124f2d` | `green-words` `#44d874` | What comes from outside, fetched over the network. |
| `talk` | `cyan` `#19c8e6` | `cyan-deep` `#0f4c60` | `cyan-words` `#3ed1ea` | What is said to the screen: a person's touch, and what a person or a device sends it. |
| `tell` | `red` `#d81a2e` | `red-deep` `#540d1d` | `red-words` `#e87682` | The screen telling you something: a row in crisis. |
| `wait` | `yellow` `#ffd01e` | `yellow-deep` `#624f18` | `yellow-words` `#ffd842` | Something waiting on a person. |

To colour such a piece, say what it is about. The table gives the colour.

## What each colour means

| Colour | Value | Source | Means | Only on | Only when |
|---|---|---|---|---|---|
| `lime` | `#b6ef22` | chosen | What is made here: power made on the spot, and what the screen picks or works out itself. | frame, strip, lamp, header, label, value, gauge-head, series, plate, bar-step | any state |
| `lime-deep` | `#485a19` | chosen | A label about "generate" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `lime-words` | `#c2f245` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `orange` | `#f06a0e` | chosen | What is being used: power drawn, and the level of a store. Also a reading that is serious. | frame, strip, lamp, header, label, value, line, readout, level, square, gauge-head, mark, stroke, scale-readout, series, plate, bar-step | any state |
| `orange-deep` | `#5d2a12` | chosen | A label about "load" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `orange-words` | `#f28235` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `pink` | `#ff3fa4` | chosen | The plan: a booking, a schedule, a job that runs unasked. | frame, strip, lamp, header, label, value, gauge-head, series, plate, bar-step | any state |
| `pink-deep` | `#621b48` | chosen | A label about "mission" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `pink-words` | `#ff5eb3` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `green` | `#20d05a` | chosen | What comes from outside, fetched over the network. | frame, strip, lamp, header, label, value, gauge-head, series, plate, bar-step | any state |
| `green-deep` | `#124f2d` | chosen | A label about "link" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `green-words` | `#44d874` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `cyan` | `#19c8e6` | chosen | What is said to the screen: a person's touch, and what a person or a device sends it. | touch-ring, frame, strip, lamp, bar-key, header, label, key, value, gauge-head, open-key, series, plate, bar-step | any state |
| `cyan-deep` | `#0f4c60` | chosen | A label about "talk" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `cyan-words` | `#3ed1ea` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `red` | `#d81a2e` | chosen | The screen telling you something: a row in crisis. | frame, strip, lamp, header, label, value, gauge-head, key, series, plate, bar-step | any state |
| `red-deep` | `#540d1d` | chosen | A label about "tell" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `red-words` | `#e87682` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `yellow` | `#ffd01e` | chosen | Something waiting on a person. Also a reading with a concern, which does not blink. | frame, strip, lamp, header, label, value, line, readout, level, square, gauge-readout, gauge-head, mark, key, stroke, scale-readout, series, plate, bar-step | any state |
| `yellow-deep` | `#624f18` | chosen | A label about "wait" that cannot be pressed, at rest. | label | normal, concern, warning, serious |
| `yellow-words` | `#ffd842` | chosen | The words on that label. | label | normal, concern, warning, serious |
| `blue` | `#2152e0` | chosen | A reading that is fine. Blue is the readings' alone. | title, clock, value, level, bar-reading | any state |
| `ice` | `#7ad8ff` | chosen | A reading that is fine, as words and as the light end of a level. | date, line, readout, level, square, heading, stroke, scale-readout | any state |
| `white` | `#fffbea` | chosen | Words on blue and on red, and small bright marks. Also the words and lines about something that waits on a person. | title, clock, cap, dot, label, value, readout, gauge-head, key, figure, line, stroke, plate, bar-reading | any state |
| `amber` | `#ffa63a` | chosen | A warning on a reading. | value, line, readout, level, square, mark, stroke, scale-readout | warning, await |
| `red-hot` | `#ff5a64` | chosen | A crisis, as words, a level or a state square. | line, readout, level, square, stroke, scale-readout | crisis |
| `void` | `#0a0614` | chosen | The ground of a panel, and words on a light block. | caption, header, panel, label, key, value, readout, gauge-readout, gauge-head, scale-readout, plate, bar-step | any state |
| `smoke` | `#2a2546` | chosen | A piece that is off. | lamp, label, value, gauge-head, key, plate, bar-step | idle |
| `grey` | `#9a92b4` | chosen | Words about what is off, on a piece and on the void. | label, value, line, readout, gauge-head, key, scale-readout, plate, bar-step | idle |
| `bg` | `#07071a` | chosen | Nothing: the ground, and every gap. | screen | any state |
| `text` | `#eaf6ff` | chosen | Running text. | text, gauge-readout, scale-readout | any state |
| `well` | `#141a3c` | chosen | The empty channel of a gauge. | track | any state |
| `mark-red` | `#7d1326` | chosen | The mark where a scale's crisis range begins. | mark | crisis |
| `ice-1` | `#1c283a` | chosen | Structure: the place of something that is missing. | vacant | any state |
| `ice-2` | `#294156` | chosen | Structure in a panel: an outline, a ruled line, a level with no reading. | panel, readout, level, square, gauge-readout, gauge-foot, grid, stroke, scale-readout | any state |
| `ice-3` | `#375a72` | chosen | Structure: a quiet line of a drawing. | guide | any state |
| `ice-4` | `#44738e` | chosen | Structure in a panel: ticks, a state square at rest. | tick, square | any state |
| `ice-5` | `#5491af` | chosen | Structure in a panel: a scale's numbers. | note, scale-label, leader | any state |
| `ice-6` | `#66b2d5` | chosen | Structure in a panel: a second figure. | gauge-foot, edge | any state |

A colour is never used outside the last two columns.

## Other words for a state

The rules use the kit's own words for a state. A screen written in another word is read as the state beside it, in every theme.

| Word | Read as |
|---|---|
| fine | `normal` |
| ok | `normal` |
| in use | `active` |
| caution | `warning` |
| attention | `concern` |
| waiting | `await` |
| alert | `crisis` |
| error | `crisis` |
| danger | `crisis` |
| extreme attention | `crisis` |
| off | `idle` |

## Which colour a piece is

| Rule | Piece | State | Fill | Words | Surface | Where it comes from |
|---|---|---|---|---|---|---|
| Z1 | screen |  | `bg` |  |  | Kept from the theme as it was first drawn. |
| Z2 | frame |  | what it is about |  |  | Decided by the owner. |
| Z3 | strip | normal | `red`, `orange`, `yellow`, `lime`, `green`, `cyan`, `pink` |  |  | Kept from the theme as it was first drawn. |
| Z54 | strip | active | `red`, `orange`, `yellow`, `lime`, `green`, `cyan`, `pink` |  | spark | Kept from the theme as it was first drawn. |
| Z55 | caption |  |  | `void` |  | Kept from the theme as it was first drawn. |
| Z56 | lamp | normal | what it is about |  |  | Kept from the theme as it was first drawn. |
| Z57 | lamp | active | what it is about |  | lit | Kept from the theme as it was first drawn. |
| Z58 | lamp | idle | `smoke` |  |  | Kept from the theme as it was first drawn. |
| Z59 | bar-key | normal | `cyan` |  |  | Kept from the theme as it was first drawn. |
| Z60 | bar-key | active | `cyan` |  | lit | Kept from the theme as it was first drawn. |
| Z109 | bar-reading |  | `blue` | `white` | reading | Kept from the theme as it was first drawn. |
| Z110 | bar-step | normal | what it is about | `void` |  | Kept from the theme as it was first drawn. |
| Z111 | bar-step | idle | `smoke` | `grey` |  | Kept from the theme as it was first drawn. |
| Z4 | title |  | `blue` | `white` | reading | Kept from the theme as it was first drawn. |
| Z5 | clock |  | `blue` | `white` | reading | Kept from the theme as it was first drawn. |
| Z6 | date |  |  | `ice` |  | Kept from the theme as it was first drawn. |
| Z7 | header |  | what it is about | `void` | resin | Decided by the owner. |
| Z8 | panel |  | `void`; outline `ice-2` |  |  | Kept from the theme as it was first drawn. |
| Z9 | text |  |  | `text` |  | Kept from the theme as it was first drawn. |
| Z61 | note |  |  | `ice-5` |  | Kept from the theme as it was first drawn. |
| Z10 | track |  | `well` |  |  | Kept from the theme as it was first drawn. |
| Z11 | tick |  | `ice-4` |  |  | Kept from the theme as it was first drawn. |
| Z12 | scale-label |  |  | `ice-5` |  | Kept from the theme as it was first drawn. |
| Z13 | cap |  | `white` |  |  | Kept from the theme as it was first drawn. |
| Z14 | dot |  | `white` |  |  | Kept from the theme as it was first drawn. |
| Z15 | label | normal, concern, warning, serious | what it is about, drawn down | what it is about, as words | drawn-down | Decided by the owner. |
| Z16 | label | active | what it is about | `void` | lit | Kept from the theme as it was first drawn. |
| Z17 | label | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. |
| Z18 | label | crisis | `red` | `white` | lit, blinks | Kept from the theme as it was first drawn. |
| Z19 | label | idle | `smoke` | `grey` |  | Kept from the theme as it was first drawn. |
| Z62 | key | normal, concern, warning, serious | `cyan` | `void` | resin | Kept from the theme as it was first drawn. |
| Z63 | key | active | `cyan` | `void` | lit | Kept from the theme as it was first drawn. |
| Z112 | touch-ring | normal | `cyan` |  | resin | Kept from the theme as it was first drawn. |
| Z113 | touch-ring | active | `cyan` |  | lit | Kept from the theme as it was first drawn. |
| Z20 | value | normal | `blue` | `white` | reading | Kept from the theme as it was first drawn. |
| Z21 | value | active | what it is about | `void` | lit | Kept from the theme as it was first drawn. |
| Z22 | value | concern | `yellow` | `void` | reading | Decided by the owner. See O6. |
| Z23 | value | warning | `amber` | `void` | reading | Kept from the theme as it was first drawn. |
| Z24 | value | serious | `orange` | `void` | reading | Decided by the owner. See O2. |
| Z25 | value | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. See O6. |
| Z26 | value | crisis | `red` | `white` | lit, blinks | Kept from the theme as it was first drawn. |
| Z27 | value | idle | `smoke` | `grey` |  | Kept from the theme as it was first drawn. |
| Z28 | line | normal, active |  | `ice` |  | Kept from the theme as it was first drawn. |
| Z29 | line | concern |  | `yellow` |  | Proposed here. See O6. |
| Z30 | line | warning |  | `amber` |  | Kept from the theme as it was first drawn. |
| Z31 | line | serious |  | `orange` |  | Decided by the owner. See O2. |
| Z32 | line | crisis |  | `red-hot` |  | Kept from the theme as it was first drawn. |
| Z33 | line | idle |  | `grey` |  | Decided by the owner. |
| Z64 | readout | normal, active | outline `ice` | `white` |  | Kept from the theme as it was first drawn. |
| Z65 | readout | concern | outline `yellow` | `yellow` |  | Decided by the owner. See O6. |
| Z66 | readout | warning | outline `amber` | `amber` |  | Kept from the theme as it was first drawn. |
| Z67 | readout | serious | outline `orange` | `orange` |  | Proposed here. See O2. |
| Z68 | readout | crisis | outline `red-hot` | `red-hot` |  | Proposed here. |
| Z69 | readout | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. See O6. |
| Z70 | readout | idle | outline `ice-2` | `grey` |  | Proposed here. |
| Z34 | level | normal, active | `blue` running to `ice` |  |  | Kept from the theme as it was first drawn. |
| Z35 | level | concern | `yellow` |  |  | Decided by the owner. See O6. |
| Z36 | level | warning, await | `amber` |  |  | Kept from the theme as it was first drawn. |
| Z37 | level | serious | `orange` |  |  | Decided by the owner. See O2. |
| Z38 | level | crisis | `red-hot` |  |  | Kept from the theme as it was first drawn. |
| Z39 | level | idle | `ice-2` |  |  | Kept from the theme as it was first drawn. |
| Z40 | square | normal | `ice-4` |  |  | Kept from the theme as it was first drawn. |
| Z41 | square | active | `ice` |  |  | Kept from the theme as it was first drawn. |
| Z42 | square | concern | `yellow` |  |  | Decided by the owner. See O6. |
| Z43 | square | warning, await | `amber` |  |  | Kept from the theme as it was first drawn. |
| Z44 | square | serious | `orange` |  |  | Decided by the owner. See O2. |
| Z45 | square | crisis | `red-hot` |  |  | Kept from the theme as it was first drawn. |
| Z46 | square | idle | `ice-2` |  |  | Kept from the theme as it was first drawn. |
| Z71 | gauge-readout | normal, active, concern, warning, serious, crisis, idle | outline `ice-2` | `text` |  | Kept from the theme as it was first drawn. |
| Z72 | gauge-readout | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. |
| Z73 | gauge-foot |  | outline `ice-2` | `ice-6` |  | Kept from the theme as it was first drawn. |
| Z47 | gauge-head | normal, concern, warning, serious | what it is about | `void` | resin | Kept from the theme as it was first drawn. See O5. |
| Z48 | gauge-head | await | `yellow` | `void` | lit, blinks | Proposed here. |
| Z49 | gauge-head | crisis | `red` | `white` | lit | Kept from the theme as it was first drawn. |
| Z74 | gauge-head | active | what it is about | `void` | lit | Kept from the theme as it was first drawn. |
| Z75 | gauge-head | idle | `smoke` | `grey` |  | Kept from the theme as it was first drawn. |
| Z50 | mark | concern | `yellow` |  |  | Decided by the owner. See O6. |
| Z51 | mark | warning | `amber` |  |  | Kept from the theme as it was first drawn. |
| Z52 | mark | serious | `orange` |  |  | Decided by the owner. See O2. |
| Z53 | mark | crisis | `mark-red` |  |  | Kept from the theme as it was first drawn. |
| Z76 | key | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. See O6. |
| Z77 | key | crisis | `red` | `white` | lit, blinks | Kept from the theme as it was first drawn. |
| Z78 | key | idle | `smoke` | `grey` |  | Kept from the theme as it was first drawn. |
| Z79 | figure |  |  | `white` |  | Kept from the theme as it was first drawn. |
| Z80 | heading |  |  | `ice` |  | Kept from the theme as it was first drawn. |
| Z81 | grid |  | `ice-2` |  |  | Kept from the theme as it was first drawn. |
| Z82 | guide |  | `ice-3` |  |  | Kept from the theme as it was first drawn. |
| Z83 | leader |  | `ice-5` |  |  | Kept from the theme as it was first drawn. |
| Z84 | edge |  | `ice-6` |  |  | Kept from the theme as it was first drawn. |
| Z85 | open-key |  |  | `cyan` |  | Kept from the theme as it was first drawn. |
| Z86 | vacant |  | `ice-1` |  |  | Kept from the theme as it was first drawn. |
| Z87 | stroke | normal, active | `ice` |  |  | Kept from the theme as it was first drawn. |
| Z88 | stroke | concern | `yellow` |  |  | Decided by the owner. See O6. |
| Z89 | stroke | warning | `amber` |  |  | Proposed here. |
| Z90 | stroke | serious | `orange` |  |  | Decided by the owner. See O2. |
| Z91 | stroke | crisis | `red-hot` |  |  | Kept from the theme as it was first drawn. |
| Z92 | stroke | idle | `ice-2` |  |  | Kept from the theme as it was first drawn. |
| Z93 | line | await |  | `white` |  | Decided by the owner. |
| Z94 | stroke | await | `white` |  |  | Decided by the owner. |
| Z95 | scale-readout | normal | outline `ice-2` | `text` |  | Kept from the theme as it was first drawn. |
| Z96 | scale-readout | active | outline `ice-2` | `ice` |  | Decided by the owner. |
| Z97 | scale-readout | concern | outline `ice-2` | `yellow` |  | Decided by the owner. |
| Z98 | scale-readout | warning | outline `ice-2` | `amber` |  | Decided by the owner. |
| Z99 | scale-readout | serious | outline `ice-2` | `orange` |  | Decided by the owner. |
| Z100 | scale-readout | crisis | outline `ice-2` | `red-hot` |  | Decided by the owner. |
| Z101 | scale-readout | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. |
| Z102 | scale-readout | idle | outline `ice-2` | `grey` |  | Kept from the theme as it was first drawn. |
| Z103 | series | normal | what it is about |  |  | Decided by the owner. |
| Z104 | plate | normal, concern, warning, serious | what it is about | `void` | resin | Decided by the owner. |
| Z105 | plate | active | what it is about | `void` | lit | Kept from the theme as it was first drawn. |
| Z106 | plate | await | `yellow` | `void` | lit, blinks | Kept from the theme as it was first drawn. |
| Z107 | plate | crisis | `red` | `white` | lit, blinks | Kept from the theme as it was first drawn. |
| Z108 | plate | idle | `smoke` | `grey` |  | Kept from the theme as it was first drawn. |

Where a rule lists several fills, the piece's shade picks one, and the shade says nothing.

## Surfaces

A piece with no surface named is flat.

- **resin.** A solid block is one piece of clear coloured resin, a little brighter along its top edge. Kept from the theme as it was first drawn.
- **drawn-down.** A label at rest is the same resin, dark: its edge is fainter. Kept from the theme as it was first drawn.
- **reading.** A block that holds a reading is not a piece of her suit. It has a light top edge and no shade at its foot. Kept from the theme as it was first drawn.
- **lit.** A lit piece is its own colour, lighter in the middle, with a halo past its edges. Both grow with how strongly it is lit. Kept from the theme as it was first drawn.
- **spark.** A lit square of the strip is lit the same way, at one strength: it is small. Kept from the theme as it was first drawn.

## Decisions

- The owner, 2026-12-23: "All of ziggy's colors are supposed to have a meaning". Rules Z2, Z7.
- The owner, 2026-12-24, shown a muted solid block and a dark block with coloured words for a label that cannot be pressed: "A: dark, coloured words". Rules Z15.
- The owner, 2026-12-24, shown that her handlink notes gave the orb five colours and her look page gave her hair four: "use the 5 colors."; then: "she should have 5 levels." Her look page was changed that day to give her hair the same five. Rules Z22, Z65, Z35, Z42, Z50, Z88.
- The owner, 2026-12-24: "Ok, blue,.yellow or amber, orange, red . Those are the levels to use". Rules Z24, Z31, Z37, Z44, Z52, Z90.
- The owner, 2026-12-25, told that words about what is off were too faint to read in four themes, this one among them: "Yes, fix all four". Rules Z33.
- The owner, 2026-12-25, shown a table with the words about something waiting in white beside the same in amber, and asked whether to take "white waiting words": "yes". Rules Z93, Z94.
- The owner, 2026-12-25, shown a zone scale whose boxed figure took its state's colour beside one whose figure stayed pale, and asked whether to take "the coloured figure": "yes". Rules Z96, Z97, Z98, Z99, Z100.
- The owner, 2026-12-25, shown a ring plot whose second set was solid beside the same drawn down like a label: "the after on the right is better except for the rings. Those were more visible on the left". Rules Z103.
- The owner, 2026-12-25, asked whether a table's headers, dimmed in widgets but solid on the home screens, should be solid everywhere, and whether a record sheet's frame should go back to solid as frames are elsewhere: "yes same everywhere" to each. Rules Z104.

### Choices that were open

| Choice | Question | Chosen |
|---|---|---|
| S1 | How many levels does a reading have? | Five, the orb's and her hair's: blue while all is well, then yellow, amber, orange and red. |
| O1 | Is a warning amber or yellow? | Amber. Yellow is the step before it. |
| O3 | What are the steps called? | Warning, serious, crisis for amber, orange and red. The yellow step is called concern, the word her handlink notes and her look page both use. Other words for a state are mapped to these. |
| O4 | A pill on a five-step scale has yellow and amber as two steps. Does it keep five? | Yes. A reading has the same five now. The kit has no pill piece yet. |
| S2 | How faint may words about what is off be? | Light enough to read: one grey, on a piece and on the void. A mark, a line or a level that is off stays dark. |

## Rules in words

- **Z1.** The screen and every gap are near black.
- **Z2.** A frame's corners, bars and solid arm are the colour of what its contents are about.
- **Z3.** The strip in a bar has seven squares, one of each colour, in this order.
- **Z54.** A square of the strip is lit while any piece of its colour is lit.
- **Z55.** The words in a bar are dark on the bar's colour.
- **Z56.** A lamp is the colour of what its source is about: green for a source that is fetched, cyan for one that is sent.
- **Z57.** A lamp is lit for 90 seconds after its source delivers.
- **Z58.** A lamp is smoke while its source has nothing.
- **Z59.** A piece of a bar that can be pressed is cyan.
- **Z60.** It is lit for a moment when pressed.
- **Z109.** A reading in a frame's bottom bar is blue with white words, as the clock is.
- **Z110.** A block the amount has come up to is the colour of what its frame is about.
- **Z111.** A block the amount does not come up to is smoke, with grey words.
- **Z4.** The title is a reading: a blue block in its frame's top bar, with white words.
- **Z5.** The time is a reading: a blue block in its frame's top bar, with white words.
- **Z6.** The date is ice blue, in the clock's block.
- **Z7.** A header block is the colour of what it is about, solid, with dark words.
- **Z8.** A panel is the void inside a thin outline.
- **Z9.** Running text in a panel is near white.
- **Z61.** Small print beside a line of words is ice blue, drawn down.
- **Z10.** A gauge's empty channel is a dark blue well.
- **Z11.** A scale's ticks are ice blue, drawn down.
- **Z12.** A scale's numbers are ice blue, drawn down.
- **Z13.** The end of a gauge's level has a thin white cap.
- **Z14.** A lit dot is white. An unlit dot is the ground.
- **Z15.** A label at rest is its colour drawn down, with words in the colour. A concern or a warning on its row does not change it: a warning lights no piece. A name in a widget that cannot be pressed is such a label, and is drawn down too. The owner, 2026-12-25, shown a watch list's names solid beside the same drawn down, and asked whether to take "dimmed names": "yes". Shown then a record sheet, whose own frame is made of such blocks, and a ring plot, both ways: "the after on the right is better except for the rings". So a record sheet's frame is drawn down as well. He has not been shown a table's headers or the groups of a key fan, which the rule also reaches.
- **Z16.** A label is solid and lit while what it names is happening.
- **Z17.** The label of a row that waits on a person is yellow, lit, and blinks.
- **Z18.** The label of a row in crisis is red with white words, lit, and blinks.
- **Z19.** The label of a row that is off is smoke with grey words.
- **Z62.** A block that can be pressed is solid cyan with dark words: a touch is something said to the screen.
- **Z63.** It is lit for a moment when pressed, and stays lit while it is the one chosen.
- **Z112.** The ring round a mark on a map that can be touched is cyan: a touch is something said to the screen.
- **Z113.** It is lit for the moment after it is touched.
- **Z20.** A block that holds a reading is blue with white words. It is not a piece of the suit.
- **Z21.** A value whose row is happening now is lit in the colour of what is happening.
- **Z22.** A reading with a concern is a yellow block with dark words. It is not lit and does not blink.
- **Z23.** A reading with a warning is an amber block with dark words. It is not lit.
- **Z24.** A reading that is serious is an orange block with dark words. It is not lit.
- **Z25.** A value that waits on a person is yellow, lit, and blinks.
- **Z26.** A reading in crisis is a red block with white words, lit, and blinks.
- **Z27.** A value with nothing behind it is smoke with grey words.
- **Z28.** A status line is ice blue while all is well.
- **Z29.** A status line with a concern is yellow, like its reading.
- **Z30.** A status line with a warning is amber.
- **Z31.** A status line that is serious is orange.
- **Z32.** A status line in crisis is the lighter red.
- **Z33.** A status line that is off is the same grey as the words on a piece that is off.
- **Z64.** A boxed figure has white words in an ice blue outline.
- **Z65.** A boxed figure with a concern is yellow, words and outline.
- **Z66.** A boxed figure with a warning is amber, words and outline.
- **Z67.** A boxed figure that is serious is orange, words and outline. It follows the status line (Z31). No screen draws one yet.
- **Z68.** A boxed figure in crisis is the lighter red, words and outline. It follows the status line (Z32). No screen draws one yet.
- **Z69.** A boxed figure that waits on a person is a yellow block with dark words, lit, and blinks.
- **Z70.** A boxed figure that is off is grey in a faint outline. It follows the status line (Z33) and the panel (Z8). No screen draws one yet.
- **Z34.** A gauge's level runs from blue to ice blue while it is in range.
- **Z35.** A gauge's level with a concern is yellow.
- **Z36.** A gauge's level with a warning is amber.
- **Z37.** A gauge's level that is serious is orange.
- **Z38.** A gauge's level in crisis is the lighter red.
- **Z39.** A gauge with no reading has a dark level.
- **Z40.** A readout's state square is ice blue, drawn down, while there is nothing to say.
- **Z41.** A readout's state square is ice blue for the row in use.
- **Z42.** A readout's state square with a concern is yellow.
- **Z43.** A readout's state square with a warning is amber.
- **Z44.** A readout's state square that is serious is orange.
- **Z45.** A readout's state square in crisis is the lighter red.
- **Z46.** A readout's state square is dark when the row is off.
- **Z71.** The boxed figure over a gauge keeps its near-white words and faint outline. Its square says the state.
- **Z72.** The boxed figure over a gauge that waits on a person is a yellow block with dark words, lit, and blinks.
- **Z73.** The second figure at a gauge's foot is ice blue, a little drawn down, in a faint outline.
- **Z47.** The block that names a gauge is the colour of what the gauge is about: orange for a store's level. A concern or a warning does not change it.
- **Z48.** The block that names a gauge that waits on a person is yellow, lit, and blinks.
- **Z49.** The block that names a gauge in crisis is red with white words, lit.
- **Z74.** The block that names a gauge is lit while what it names is happening.
- **Z75.** The block that names a gauge with no reading is smoke with grey words.
- **Z50.** The mark where a scale's concern range begins is yellow, at all times.
- **Z51.** The mark where a scale's warning range begins is amber, at all times.
- **Z52.** The mark where a scale's serious range begins is orange, at all times.
- **Z53.** The mark where a scale's crisis range begins is dark red, at all times.
- **Z76.** A key that waits on a person is yellow, lit, and blinks, like a label.
- **Z77.** A key about something in crisis is red with white words, lit, and blinks, like a label.
- **Z78.** A key that cannot be pressed now is smoke with grey words.
- **Z79.** A number drawn large on the ground is white.
- **Z80.** The name of a drawing or a record, on the ground, is ice blue.
- **Z81.** A line ruled across a drawing is a faint ice blue, like a panel's outline.
- **Z82.** A quiet line of a drawing, such as a dial's rim, is ice blue, drawn well down.
- **Z83.** A line from a thing to its name is ice blue, drawn down, like the small print it leads to.
- **Z84.** The outline of what is drawn, and its main line, is ice blue, a little drawn down.
- **Z85.** The word in a key drawn as an outline is the key's own cyan.
- **Z86.** The place of something that is missing is the faintest ice blue.
- **Z87.** A line, a mark or an area that shows a reading is ice blue while all is well: her blue itself is too dark for a thin line on the void.
- **Z88.** One with a concern is yellow.
- **Z89.** One with a warning is amber.
- **Z90.** One that is serious is orange.
- **Z91.** One in crisis is the lighter red.
- **Z92.** One that is off is dark, like a gauge's level with no reading.
- **Z93.** A status line about something that waits on a person is white. In amber it could not be told from a warning beside it. What was shown was a table's words. A status line in a frame follows the same rule, and so do the words of every widget.
- **Z94.** A line, a mark or an area about something that waits on a person is white, like its words. What was asked about was the words. The lines and marks follow them, as they did in amber, and as her screen draws them.
- **Z95.** The boxed figure under a zone scale has near-white words in a faint outline while there is nothing to say.
- **Z96.** For the scale in use its words are ice blue.
- **Z97.** With a concern its words are yellow. The figure is what is read from across a room, so it says the state itself, as its square does.
- **Z98.** With a warning its words are amber.
- **Z99.** When it is serious its words are orange.
- **Z100.** In crisis its words are the lighter red.
- **Z101.** One that waits on a person is a yellow block with dark words, lit, and blinks, like the figure over a gauge.
- **Z102.** One that is off has grey words.
- **Z103.** A second set of data in a drawing is the colour of what it is about, solid. It is data and not a name: drawn down like a label it could hardly be seen.
- **Z104.** A plate (the header of a table's column, a block of a widget's own frame) is the colour of what it is about, solid, like a header block: it is not the name of a row, and is not drawn down like a label. Shown a record sheet both ways earlier that day he had preferred its frame drawn down; the later answer stands. A key fan's groups were not put to him and are labels still.
- **Z105.** A plate is lit while what it stands for is happening, like a label.
- **Z106.** A plate for something that waits on a person is yellow, lit, and blinks, like a label.
- **Z107.** A plate for something in crisis is red with white words, lit, and blinks, like a label.
- **Z108.** A plate for something that is off is smoke with grey words, like a label.

## A piece that can be pressed

- **Mark:** A control is a solid cyan block, because a touch is something said to the screen. A label that cannot be pressed is drawn down, so on an arm only a control is solid at rest.
- **Pressed:** The control is lit for a moment.
- **Focus:** A white outline. `white`
- Kept from the theme as it was first drawn.

## What this theme draws of its own

A rule gives a piece its colour and nothing else. What follows is drawn by a stylesheet written by hand, which a screen loads after the theme: `themes/ziggy.own.css`. An entry marked "not drawn" is on record only.

### Shapes

- **W2. No small square in a corner.** The small square of the ground set into a frame's top corner is the grey look's. It is not drawn. Decided. The owner, 2026-12-25: "I thought the small square meant it was clickable? IF not, get rid of it". Every frame had it, whatever it held, and nothing there can be pressed.
- **W3. A touched mark on a map shines.** A numbered mark on a map that was touched has a halo past its ring, in the colour of a touch at seven tenths, as every lit piece has (the finish "lit"). The ring is a line and no block, so no rule for a piece reaches it. Kept from the theme as it was first drawn.

### Colours for what is no piece of the kit's

- **W1. A picture's outline says whose picture it is.** The thin line round a picture is the colour of what the picture is about, seven tenths of it over the void, so that the strip above stays the brighter piece. What a strip says about its picture beside the name (who took it, what kind of place it is) is a label at rest and is drawn down as one (Z15), which gives the strip a second tone. Decided. The owner, 2026-12-25, of the strips over pictures: "dont feel very lcars, maybe due to the solo color"; shown the outline and the drawn-down label on two screens: "Build it".

## Limits

- **L1.** Two colours never meet without a gap. Pieces that touch are one piece in one colour. Kept from the theme as it was first drawn.
- **L2.** Blue is the readings' alone. No piece of a frame is blue. Kept from the theme as it was first drawn.
- **L3.** A piece is lit only while what it is about is happening. Nothing is lit by a timer. Kept from the theme as it was first drawn.
- **L4.** A warning lights no piece. It is read from the reading. Kept from the theme as it was first drawn.
- **L5.** Yellow words say a concern and nothing else. Until 2026-12-24 the rule was that text is never yellow. That rule rested on her hair having no yellow, and her hair has the orb's five colours now. Proposed here.
- **L6.** Red is on no piece at rest. Kept from the theme as it was first drawn.
- **L7.** No other theme takes a colour or a rule from this one. Decided. The owner, 2026-12-24: "Ziggys theme is just for Ziggy. It could be informed by the other themes but not the inverse".

## Open choices

### O2. Serious is orange, and orange already means load. Can the two share it?

- **Today:** The draft uses the handlink's orange for both. A reading that is serious is an orange block, line, level or square; a piece about load is an orange frame, header or label. Orange words on the void measure 6.5 to 1. The demo's sheet of pieces draws both: a serious value and a lit load block are the same orange, and only the light and the words tell them apart.
- **Option 1:** Share the one orange
- **Option 2:** A second orange for serious, from her hair rather than the handlink
- **Recommended:** Decide it on the demo's sheet of pieces, which draws both.

### O6. Yellow now says two things: a concern, and something waiting on a person. Are they told apart well enough?

- **Today:** A concern is a steady yellow block, level, square or mark, with a yellow status line. Waiting on a person is a yellow block that is lit and blinks, with white words and lines beside it: the owner chose white for those on 2026-12-25, since in amber they could not be told from a warning's. He was asked about the words, not about the two yellows, so this stays open. Yellow words are new: her rules said text is never yellow. Yellow words on the void measure 13.6 to 1. Her look page keeps the two apart the same way: yellow in her hair is a concern, and on her clothes it is something waiting on a person. Her screen already has both yellows: a UV pill of 3 to 5, and a booking still to book. The demo's sheet of pieces draws both.
- **Option 1:** Keep both as drafted
- **Option 2:** Change how waiting on a person is drawn
- **Recommended:** Decide it on the demo's sheet of pieces, which draws both.

### O5. Does the block that names a gauge change when the gauge has a concern or a warning, or is serious?

- **Today:** The rules say a warning lights no piece, and the draft leaves the block its own colour. Her own screen did the same on 2026-12-24, drawn with each step forced: the block kept its colour through a concern, a warning and serious, and turned red only for a crisis.
- **Option 1:** Leave it its own colour
- **Option 2:** It takes the state's colour
- **Recommended:** Leave it. The level beside it already shows the state.
