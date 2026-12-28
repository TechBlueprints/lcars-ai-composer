# Colour rules: violet

> Drawn since 2026-12-25. The owner decided the eight things under settled that day; the rest is on trial. A rule marked seen is in the pictures the look's designers published; a proposed one is this theme's own answer where the pictures have none. Every value but three is measured from the designers' flat sheets, saved at their largest size and kept out of the repository; the three are chosen and say so. What the rules cannot say (a family's third tint, the cap that marks what is in use, a pill's round end) is drawn by hand and listed under what this theme draws of its own.

Written from `themes/violet.rules.json` by `npm run colours:rules`. Change that file, not this page.

To colour a piece, say what kind of piece it is and what state it is in. The rules below give its colour. Nobody picks a colour by eye.

## What a piece is about

What a piece is about gives it its colour family. The frame is never part of this: it is one dark indigo on every screen. Inside the frame, like things share a family, and the tints of a family only separate neighbours. Seen. On nine flat sheets published by the look's designers the frame is the same indigo, and the blocks inside it come in groups of one hue each. On the engineering console the list's groups are: rooms where people work, orchid; the power plant, a warm ramp; gear and links, blue; weapons and radar, violet. On the helm console the list of kinds of contact is its own legend: the marks on the map take the colours of that list. Which of the kit's kinds takes which family is this theme's own choice, and the owner's decision since 2026-12-25 (S1).

| A piece is about | Colour | Drawn down | As words | When |
|---|---|---|---|---|
| `generate` | `teal-1` `#6c9d99` | `teal-2` `#3f6864` | `teal-pale` `#a4c3be` | What is made here. Teal, with what is used: the look has teal on vital signs (pulse, temperature, medical rooms), and here it is the place's own power and stores. |
| `load` | `teal-1` `#6c9d99` | `teal-2` `#3f6864` | `teal-pale` `#a4c3be` | What is being used, and the level of a store. Teal, the same family as what is made. |
| `mission` | `violet-1` `#a18ace` | `violet-2` `#8359bb` | `violet-1` `#a18ace` | The plan: a booking, a schedule, a job that runs unasked. Violet is the screen's main family. |
| `link` | `blue-1` `#9ed6e7` | `blue-2` `#719dca` | `blue-1` `#9ed6e7` | From outside: fetched over the network, or plugged in. Blue was seen on readings of the surroundings and on gear and links. |
| `talk` | `pink` `#e49bec` | `orchid-1` `#b56cbd` | `pink` `#e49bec` | People, and what they say to the screen. Orchid was seen on people's names, calls and the rooms where people work. |
| `tell` | `violet-1` `#a18ace` | `violet-2` `#8359bb` | `violet-1` `#a18ace` | The screen telling you something. The look has no family for it: it is in the main family, violet, and its state says the rest. |
| `wait` | `violet-1` `#a18ace` | `violet-2` `#8359bb` | `violet-1` `#a18ace` | Something waiting on a person. No family either: violet, and the hollow yellow of its state says it. |

To colour such a piece, say what it is about. The table gives the colour.

## Steps this theme does not have

- A piece that is `concern` is drawn as `warning`. The look's own scale has three steps past normal: caution, emergency and danger. The kit has four. The mildest is drawn as the look's caution. Proposed here.

## What each colour means

| Colour | Value | Source | Means | Only on | Only when |
|---|---|---|---|---|---|
| `ground` | `#000000` | frame | Nothing: the ground, every gap, a window in the frame. | screen, panel, label, value, gauge-head, key, plate | any state |
| `shell` | `#343a5c` | frame | Structure: the frame. Also a block that is off. | frame, guide, label, value, gauge-head, key, plate | any state |
| `slot` | `#24283f` | chosen | A slot in the frame: a gauge's empty channel, an unlit square of the strip. | strip, track, lamp, vacant, bar-step | any state |
| `violet-1` | `#a18ace` | frame | The plan, lightest tint. Also the title, the time and running text, and the words on a block that is off. | title, clock, header, text, label, value, line, level, square, gauge-head, caption, lamp, key, readout, gauge-readout, scale-readout, series, plate, figure, heading, stroke | any state |
| `rail` | `#6772b4` | frame | Periwinkle: small words and marks that belong to the frame, an outline, a lit dot, and a line of words that is off. | date, panel, scale-label, dot, line, lamp, note, readout, scale-readout, gauge-foot, leader, edge, bar-step | any state |
| `blue-1` | `#9ed6e7` | frame | From outside, lightest tint; its words on the ground. | header, label, value, line, level, square, gauge-head, caption, lamp, readout, gauge-readout, scale-readout, series, stroke | any state |
| `pink` | `#e49bec` | frame | People, lightest tint; their words on the ground. | header, label, value, line, level, square, gauge-head, caption, lamp, readout, gauge-readout, scale-readout, series, stroke | any state |
| `teal-1` | `#6c9d99` | frame | The home's own, lightest tint. | header, label, value, level, square, gauge-head, strip, series, stroke | any state |
| `violet-2` | `#8359bb` | frame | The plan, second tint. | header, label, value, level, square, gauge-head, strip, plate, stroke, bar-reading | any state |
| `blue-2` | `#719dca` | frame | From outside, second tint. | header, label, value, level, square, gauge-head, strip, plate, stroke, bar-reading | any state |
| `orchid-1` | `#b56cbd` | frame | People, second tint. | header, label, value, level, square, gauge-head, strip, plate, stroke, bar-reading | any state |
| `teal-2` | `#3f6864` | frame | The home's own, second tint. | header, label, value, level, square, gauge-head, plate, stroke, bar-reading | any state |
| `ink` | `#000000` | frame | Words on a coloured block. | header, label, value, gauge-head, key, plate, bar-reading, bar-step | any state |
| `rail-dim` | `#525a8a` | chosen | Periwinkle, dim: a tick, and the level and mark of what is off. | tick, level, square, readout, gauge-readout, scale-readout, gauge-foot, grid, stroke | any state |
| `line` | `#ffbf3b` | chosen | Gold line work: a level's cap. | cap | any state |
| `caution` | `#ffbd38` | frame | The look's caution: look at this soon. As an outline with nothing inside, waiting on a person. | label, value, line, level, square, gauge-head, strip, key, readout, gauge-readout, scale-readout, plate, stroke | warning, await, active |
| `emergency` | `#f39801` | frame | The look's emergency: this is serious. Also the mark on a scale. | label, value, line, level, square, gauge-head, mark, key, readout, scale-readout, plate, stroke | any state |
| `danger` | `#dc0000` | frame | The look's danger: this needs attention now. Red is nothing else. | label, value, level, square, gauge-head, strip, key, plate, stroke | crisis, active |
| `on-danger` | `#ffffff` | frame | Words on a red block. | label, value, gauge-head, key, plate | crisis |
| `teal-pale` | `#a4c3be` | chosen | The home's own, as words on the ground. | line, caption, lamp, readout, gauge-readout, scale-readout | any state |
| `danger-words` | `#ff6257` | chosen | The look's danger, as words on the ground: this needs attention now. | line, readout, scale-readout | any state |
| `gold-1` | `#f4e280` | frame | Gold, palest: a control that is pressed or chosen, the cap on a control in use, the outline of the control with the focus. | bar-key | any state |
| `gold-2` | `#f7cc4a` | frame | Gold: what is pressed. | touch-ring, key, bar-key, open-key | any state |
| `gold-3` | `#d9a420` | frame | Gold, second: every other control. | key | any state |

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
| V1 | screen |  | `ground` |  |  | Seen. The ground of all six flat screens is black. |
| V2 | frame |  | `shell` |  |  | Seen. On all nine flat sheets the title bar, the sweeps, the base rail and the filler blocks are one dark indigo. On the bridge wall display two frames stand back to back and both are that indigo. |
| V3 | strip | normal | `slot` |  |  | Proposed here. |
| V4 | title |  |  | `violet-1` |  | Seen. On the bridge wall display and the corridor panel the name in the title bar is lettering in a pale tint of the screen's main family, on a black gap in the bar. On the four consoles the title is light gold. |
| V5 | clock |  |  | `violet-1` |  | Proposed here. |
| V6 | date |  |  | `rail` |  | Proposed here. |
| V7 | header |  | what it is about, what it is about, drawn down | `ink` |  | Seen. The cells that head a table (two tables on each security sheet, two rows of six on the wall display) are blocks in the tints of one family with black lettering at the lower left, each cell one tint from the one beside it. |
| V8 | panel |  | `ground`; outline `rail` |  |  | Seen. On the security console the two text boxes are black inside a thin periwinkle outline. The large windows of every console are black, cut into the indigo. |
| V9 | text |  |  | `violet-1` |  | Proposed here. |
| V10 | track |  | `slot` |  |  | Seen. The two slide controls on the helm console are black slots cut into the indigo. |
| V11 | tick |  | `rail-dim` |  |  | Proposed here. |
| V12 | scale-label |  |  | `rail` |  | Seen. The numbers beside the helm console's slide controls are periwinkle. |
| V13 | cap |  | `line` |  |  | Proposed here. |
| V14 | dot |  | `rail` |  |  | Seen. Each row of the helm console's table has a cluster of four dots: the lit ones are filled periwinkle, the unlit ones are outlines. |
| V20 | label | normal, active | what it is about, what it is about, drawn down | `ink` |  | Seen. The lists down the arm of the security and engineering consoles are pills in the tints of one family to a kind, with black words set to the right; on four sheets each neighbour is one tint from the last. On the corridor panel the pill of the chosen item is the same gold as the others: only its lamp is filled. |
| V21 | label | warning | `caution` | `ink` |  | Proposed here. |
| V22 | label | serious | `emergency` | `ink` |  | Proposed here. |
| V23 | label | crisis | `danger` | `on-danger` |  | Proposed here. |
| V24 | label | await | `ground`; outline `caution` | `caution` |  | Proposed here. |
| V25 | label | idle | `shell` | `violet-1` |  | Proposed here. |
| V30 | value | normal, active | what it is about, what it is about, drawn down | `ink` |  | Seen. On the bridge wall display the blocks that hold a number are violets with dark numerals at the lower left, each one tint from the one beside it. |
| V31 | value | warning | `caution` | `ink` |  | Proposed here. |
| V32 | value | serious | `emergency` | `ink` |  | Proposed here. |
| V33 | value | crisis | `danger` | `on-danger` |  | Proposed here. |
| V34 | value | await | `ground`; outline `caution` | `caution` |  | Proposed here. |
| V35 | value | idle | `shell` | `violet-1` |  | Proposed here. |
| V40 | line | normal, active |  | what it is about, as words |  | Proposed here. |
| V42 | line | warning |  | `caution` |  | Proposed here. |
| V43 | line | serious |  | `emergency` |  | Proposed here. |
| V44 | line | crisis |  | `danger-words` |  | Seen. On the security console the two words that name the fire are red, in the notice box and again in the text box, and the numbers of the sensors in the burning room are red. On the helm console the name of the unknown contact is red. |
| V45 | line | await |  | `caution` |  | Proposed here. |
| V46 | line | idle |  | `rail` |  | Proposed here. |
| V50 | level | normal | what it is about, drawn down |  |  | Proposed here. |
| V55 | level | active | what it is about |  |  | Proposed here. |
| V56 | level | await | `caution` |  |  | Proposed here. |
| V51 | level | warning | `caution` |  |  | Proposed here. |
| V52 | level | serious | `emergency` |  |  | Proposed here. |
| V53 | level | crisis | `danger` |  |  | Proposed here. |
| V54 | level | idle | `rail-dim` |  |  | Proposed here. |
| V60 | square | normal | what it is about, drawn down |  |  | Proposed here. |
| V61 | square | active | what it is about |  |  | Seen. The lamp beside the chosen pill on the corridor panel is filled. On the security console the lamp is filled, in a lighter tint of its family, beside each line that reads one situation or more. |
| V62 | square | warning | `caution` |  |  | Proposed here. |
| V63 | square | serious | `emergency` |  |  | Proposed here. |
| V64 | square | crisis | `danger` |  |  | Seen. On the security console a filled red dot marks the room that is on fire, where every other room has a periwinkle dot. |
| V65 | square | await | `caution` |  |  | Proposed here. |
| V66 | square | idle | `rail-dim` |  |  | Proposed here. |
| V70 | gauge-head | normal, active | what it is about, what it is about, drawn down | `ink` |  | Proposed here. |
| V71 | gauge-head | warning | `caution` | `ink` |  | Proposed here. |
| V72 | gauge-head | serious | `emergency` | `ink` |  | Proposed here. |
| V73 | gauge-head | crisis | `danger` | `on-danger` |  | Proposed here. |
| V74 | gauge-head | await | `ground`; outline `caution` | `caution` |  | Proposed here. |
| V80 | mark | warning, serious, crisis | `emergency` |  |  | Proposed here. |
| K1 | strip | active | `danger`, `teal-1`, `caution`, `teal-1`, `blue-2`, `orchid-1`, `violet-2` |  |  | Proposed here. |
| K2 | caption |  |  | what it is about, as words |  | Proposed here. |
| K3 | lamp | normal | `rail` |  |  | Proposed here. |
| K4 | lamp | active | what it is about, as words |  |  | Proposed here. |
| K5 | lamp | idle | `slot` |  |  | Proposed here. |
| K6 | bar-key | normal | `gold-2` |  |  | Proposed here. |
| K7 | bar-key | active | `gold-1` |  |  | Proposed here. |
| K53 | bar-reading |  | what it is about, drawn down | `ink` |  | Proposed here. |
| K54 | bar-step | normal | `rail` | `ink` |  | Proposed here. |
| K55 | bar-step | idle | `slot` | `rail` |  | Proposed here. |
| K8 | note |  |  | `rail` |  | Proposed here. |
| K9 | key | normal, active | `gold-2`, `gold-3` | `ink` |  | Proposed here. |
| K56 | touch-ring | normal, active | `gold-2` |  |  | Proposed here. |
| K10 | key | warning | `caution` | `ink` |  | Proposed here. |
| K11 | key | serious | `emergency` | `ink` |  | Proposed here. |
| K12 | key | crisis | `danger` | `on-danger` |  | Proposed here. |
| K13 | key | await | `ground`; outline `caution` | `caution` |  | Proposed here. |
| K14 | key | idle | `shell` | `violet-1` |  | Proposed here. |
| K15 | readout | normal, active | outline `rail` | what it is about, as words |  | Proposed here. |
| K16 | readout | warning | outline `caution` | `caution` |  | Proposed here. |
| K17 | readout | serious | outline `emergency` | `emergency` |  | Proposed here. |
| K18 | readout | crisis | outline `danger-words` | `danger-words` |  | Proposed here. |
| K19 | readout | await | outline `caution` | `caution` |  | Proposed here. |
| K20 | readout | idle | outline `rail-dim` | `rail` |  | Proposed here. |
| K21 | gauge-head | idle | `shell` | `violet-1` |  | Proposed here. |
| K22 | gauge-readout | normal, active, warning, serious, crisis, idle | outline `rail-dim` | what it is about, as words |  | Proposed here. |
| K23 | gauge-readout | await | outline `caution` | `caution` |  | Proposed here. |
| K24 | scale-readout | normal, active | outline `rail-dim` | what it is about, as words |  | Proposed here. |
| K25 | scale-readout | warning | outline `rail-dim` | `caution` |  | Proposed here. |
| K26 | scale-readout | serious | outline `rail-dim` | `emergency` |  | Proposed here. |
| K27 | scale-readout | crisis | outline `rail-dim` | `danger-words` |  | Proposed here. |
| K28 | scale-readout | await | outline `caution` | `caution` |  | Proposed here. |
| K29 | scale-readout | idle | outline `rail-dim` | `rail` |  | Proposed here. |
| K30 | gauge-foot |  | outline `rail-dim` | `rail` |  | Proposed here. |
| K31 | series | normal | what it is about |  |  | Proposed here. |
| K32 | plate | normal, active | what it is about, drawn down | `ink` |  | Proposed here. |
| K33 | plate | warning | `caution` | `ink` |  | Proposed here. |
| K34 | plate | serious | `emergency` | `ink` |  | Proposed here. |
| K35 | plate | crisis | `danger` | `on-danger` |  | Proposed here. |
| K36 | plate | await | `ground`; outline `caution` | `caution` |  | Proposed here. |
| K37 | plate | idle | `shell` | `violet-1` |  | Proposed here. |
| K38 | figure |  |  | `violet-1` |  | Proposed here. |
| K39 | heading |  |  | `violet-1` |  | Proposed here. |
| K40 | grid |  | `rail-dim` |  |  | Proposed here. |
| K41 | guide |  | `shell` |  |  | Proposed here. |
| K42 | leader |  | `rail` |  |  | Proposed here. |
| K43 | edge |  | `rail` |  |  | Proposed here. |
| K44 | open-key |  |  | `gold-2` |  | Proposed here. |
| K45 | vacant |  | `slot` |  |  | Proposed here. |
| K46 | stroke | normal | what it is about, drawn down |  |  | Proposed here. |
| K47 | stroke | active | what it is about |  |  | Proposed here. |
| K48 | stroke | warning | `caution` |  |  | Proposed here. |
| K49 | stroke | serious | `emergency` |  |  | Proposed here. |
| K50 | stroke | crisis | `danger` |  |  | Proposed here. |
| K51 | stroke | await | `caution` |  |  | Proposed here. |
| K52 | stroke | idle | `rail-dim` |  |  | Proposed here. |

Where a rule lists several fills, the piece's shade picks one, and the shade says nothing.

## Decisions


### Choices that were open

| Choice | Question | Chosen |
|---|---|---|
| S1 | Which kind takes which family? | The plan violet, from outside blue, people and rooms orchid, power and tanks teal. |
| S2 | Is everything one presses gold, or does a key take its group's family? | Every key is gold, and gold is otherwise line work only. |
| S3 | How is trouble drawn, and waiting on a person? | Yellow, then orange, then red, over the whole block (V21 to V23, V31 to V33). Waiting is a hollow yellow outline (V24, V34). |
| S4 | How is a value in use marked? | A filled half-round cap cut into its free end; its colour does not change. |
| S5 | Do blocks with words use the deepest tints? | No: they stop at three tints, so that black words can be read (L7). |
| S6 | Do red words on black get a lighter red? | Yes, --vi-danger-words (V44). A block, a level and a mark keep the measured red. |
| S7 | Do words on what is off get lighter? | Yes: the palest violet on the indigo block (V25, V35), and the full periwinkle on the ground (V46). A level and a mark that are off stay dim. |
| S8 | What is a chart's title plate, a block over some of its columns with their name? | A block of the full periwinkle, --vi-rail, with black words, 4.6 to 1. It was the dim periwinkle with words in the palest violet, 2.2 to 1. |

## Rules in words

- **V1.** The screen and every gap are black.
- **V2.** A frame is dark indigo, on every screen and whatever it holds. Frames side by side are the same indigo.
- **V3.** A square of the strip is a dark slot while nothing of its kind is lit. Built from: The look has rows of small key cells in the tints of one family (gold on the wall display, blue in its base rail). The kit's strip is a legend of its seven kinds, so each square takes its kind's colour and not a ramp.
- **V4.** The title is pale violet. It never takes a state colour.
- **V5.** The time is pale violet, like the title. Built from: No screen of the look has a clock. On the bridge wall display the number at the far end of the title bar is the same pale violet as the name.
- **V6.** The date is periwinkle, like the small words on the frame. Built from: No screen of the look has a date. Small words and numbers that sit on the frame are periwinkle on every console.
- **V7.** A block that names a column or a group takes the family of what it is about, with black words. Neighbours are one tint apart.
- **V8.** A panel is black with a thin periwinkle outline.
- **V9.** Running text in a panel is pale violet. Built from: The look sets the sentences in its text boxes in gold. Gold is kept here for what is pressed and for line work, so that gold on this screen always means one of those.
- **V10.** A gauge's empty channel is black, so a gauge sits on the frame's indigo and not on a black panel.
- **V11.** A scale's ticks are dim periwinkle. Built from: The ticks beside the helm console's slide controls are periwinkle. They are drawn a step dimmer here so the numbers stand in front of them.
- **V12.** A scale's numbers are periwinkle.
- **V13.** The end of a gauge's level has a thin cap in the gold of a leader line. Built from: The knob on each of the helm console's slide controls is gold.
- **V14.** A lit dot is periwinkle. An unlit dot is an outline.
- **V20.** A label is a block in the family of what it is about, with black words. Down a column the tint moves one step a block and turns at the end of the family (drawn, it steps through three tints, W2; a rule can name two). It does not change while its row is in use.
- **V21.** The label of a row with a warning is the caution yellow with black words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V22.** The label of a row that is serious is the emergency orange with black words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V23.** The label of a row that needs attention now is red with white words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet. The engineering console's four engine safety blocks are red with white lettering; the danger key has black. White is used: it measures 5.3 to 1 on the red and black 4.0.
- **V24.** The label of a row that waits on a person is hollow: a yellow outline and yellow words on the ground. Built from: Not found in the look. Its notices are hollow boxes: an outline and words in one colour on the ground, as the box that names the fire is.
- **V25.** The label of a row that is off falls back into the frame: indigo, with pale violet words. What is on has black words on a light block, so the two cannot be mistaken. Built from: Where a row of cells has nothing to show, the slot is a plain indigo block, and small numbers on the indigo are periwinkle. Reading that as the look's way to show a piece that is off is mine. The look's own small numbers on the indigo are periwinkle, 2.4 to 1 by day and 1.9 at night; the palest violet is 3.7 and 2.7.
- **V30.** A value is a block in the family of what it is about, with black words, one tint on from its label. While its row is in use it keeps its colour and a filled half-round cap in the family's pale tint is cut into its free end.
- **V31.** A value with a warning is the caution yellow with black words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V32.** A value that is serious is the emergency orange with black words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V33.** A value that needs attention now is red with white words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet. The engineering console has four red blocks with white lettering, and the communications console one red block.
- **V34.** A value that waits on a person is hollow: a yellow outline and yellow words on the ground. Built from: Not found in the look. Built from its hollow notice box.
- **V35.** A value with nothing to show is an indigo block with pale violet words. Built from: Empty slots in a row of cells are plain indigo blocks on every console. The look's own small numbers on the indigo are periwinkle, 2.4 to 1 by day and 1.9 at night; the palest violet is 3.7 and 2.7.
- **V40.** A line of words or a figure on the ground is the pale tint of what it is about. Built from: Figures under a header cell and the number beside a pill are a pale tint of their family (the security console's tables, the helm console's list). The status words beside the security console's list are periwinkle; the kit's line is the reading itself, so it takes the figures' colour.
- **V42.** A status line with a warning is the caution yellow. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V43.** A status line that is serious is the emergency orange. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V44.** A status line that needs attention now is red words, in a lighter red than a block: the danger red on black is 4.0 to 1 by day and 2.5 at night, this one 7.1 and 4.0.
- **V45.** A status line about something that waits on a person is yellow. Built from: Not found in the look. A line of words cannot be hollow, so it is the same yellow as a warning.
- **V46.** A status line that is off is periwinkle: 4.6 to 1 by day and 2.8 at night. The same line on is the pale tint of its family. Built from: The outlined keys on the security console's lower screen are a dimmer periwinkle than the status words.
- **V50.** A gauge's level is the second tint of what the gauge is about. Built from: On the helm console each value in a list has a small bar beside it in the colour of its row.
- **V55.** The level of a gauge in use is the lightest tint of what it is about. Built from: The lamp beside a row that has something going on is a lighter tint of the row's family (the security console's list).
- **V56.** The level of a gauge that waits on a person is the caution yellow. Built from: Not found in the look. A level cannot be hollow, so it is the same yellow as a warning.
- **V51.** A gauge's level with a warning is the caution yellow. Built from: The security console's caution key.
- **V52.** A gauge's level that is serious is the emergency orange. Built from: The security console's emergency key.
- **V53.** A gauge's level that needs attention now is red. Built from: On the security console the room that is on fire is filled red, and nothing else on the plan changes colour.
- **V54.** A gauge with no reading has a dim periwinkle level. Built from: Not found in the look: the outlines of its unlit keys are the frame's indigo, which is 1.9 to 1 on black. A periwinkle at about two thirds of its lightness is used, which is 3.2 to 1.
- **V60.** The mark beside a readout is the second tint of what it is about. Built from: The lamp beside a pill is an outline while there is nothing to report. The kit's mark is a small filled square, so at rest it is the family's quieter tint.
- **V61.** The mark beside the row in use is the lightest tint of what it is about.
- **V62.** The mark beside a row with a warning is filled caution yellow. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V63.** The mark beside a row that is serious is filled emergency orange. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V64.** The mark beside a row that needs attention now is filled red.
- **V65.** The mark beside a row that waits on a person is caution yellow. Built from: Not found in the look.
- **V66.** The mark beside a row that is off is dim periwinkle. Built from: Not found in the look: see the gauge with no reading.
- **V70.** The block that names a gauge takes the family of what the gauge is about, with dark words. Built from: No gauge with a naming block was found. The cells that name a table are family blocks with dark words.
- **V71.** The block that names a gauge with a warning is the caution yellow. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V72.** The block that names a gauge that is serious is the emergency orange. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V73.** The block that names a gauge that needs attention now is red with white words. Built from: The security console's four condition keys read normal, caution, emergency and danger, in green, yellow, orange and red, each with black lettering. No reading drawn in one of these states was found on any sheet.
- **V74.** The block that names a gauge that waits on a person is hollow: a yellow outline and yellow words. Built from: Not found in the look. Built from its hollow notice box.
- **V80.** The mark where a scale's range of trouble begins is the emergency orange, at all times. Built from: No scale with range marks was found. The kit's gauges have one mark, so it takes one colour: the middle of the look's three condition keys.
- **K1.** A lit square of the strip is the colour of its kind: red for the screen telling you something, teal for what is used and what is made, yellow for something waiting on a person (hollow, W8), blue for what comes from outside, orchid for people, violet for the plan.
- **K2.** A name in a bar is the pale tint of what its frame is about. The look's own words on the frame are periwinkle, which is 2.4 to 1 on the indigo; a name must be read across a room.
- **K3.** A lamp on a bar is periwinkle while its source has data.
- **K4.** Just after its source delivers it is the pale tint of what the source is about.
- **K5.** It is a dark slot while its source has nothing.
- **K6.** A piece of a bar that can be pressed is gold.
- **K7.** Pressed, or the one chosen, it is the palest gold.
- **K53.** A reading in a frame's bottom bar is the second tint of what its frame is about, with black words.
- **K54.** A block the amount has come up to is periwinkle, with black words.
- **K55.** A block the amount does not come up to is a dark slot, with periwinkle words.
- **K8.** Small print beside a line of words is periwinkle, as small words are on every console.
- **K9.** A control is gold with black words, and its neighbour the next gold. In use it keeps its gold and gains the cap (W4), in the palest gold.
- **K56.** The ring round a mark on a map that can be touched is gold, as a control is, and keeps its gold when it is touched.
- **K10.** A control about something with a warning is the caution yellow with black words, like any block.
- **K11.** Serious, it is the emergency orange.
- **K12.** In a crisis it is the danger red with white words.
- **K13.** Waiting on a person it is a hollow yellow outline with yellow words.
- **K14.** A control that cannot be used now is a block of the frame's indigo with pale violet words.
- **K15.** A boxed figure in a row is the pale tint of what it is about, in a periwinkle outline.
- **K16.** With a warning its words and its outline are the caution yellow.
- **K17.** Serious, they are the emergency orange. It follows the status line (V43). No screen draws one yet.
- **K18.** In a crisis they are the red of words on the ground. It follows the status line (V44). No screen draws one yet.
- **K19.** Waiting on a person it is the hollow yellow box: its outline doubled.
- **K20.** Off, its words are periwinkle in the dim periwinkle outline. It follows the status line (V46). No screen draws one yet.
- **K21.** The block that names a gauge with no reading is the frame's indigo with pale violet words, as any block that is off.
- **K22.** A gauge's figure is the pale tint of what the gauge is about, in a thin dim outline, in every state but waiting: the square beside it shows the state.
- **K23.** Waiting on a person, its words and outline are the caution yellow.
- **K24.** The boxed figure under a zone scale is drawn as a gauge's figure is.
- **K25.** With a warning its words are the caution yellow.
- **K26.** Serious, they are the emergency orange.
- **K27.** In a crisis they are the red of words on the ground.
- **K28.** Waiting on a person its words and outline are the caution yellow.
- **K29.** Off, its words are periwinkle.
- **K30.** The line under a gauge is periwinkle, as small words are, in the thin dim outline of the gauge's figure.
- **K31.** A second set of data in a drawing is the lighter tint of what it is about, beside the second tint of the first.
- **K32.** A plate (the header of a table's column, a block of a widget's own frame) is the second tint of what it is about, with black words. In use it keeps its colour.
- **K33.** A plate with a warning is the caution yellow with black words, like any block.
- **K34.** Serious, it is the emergency orange.
- **K35.** In a crisis it is the danger red with white words.
- **K36.** Waiting on a person it is a hollow yellow outline with yellow words.
- **K37.** Off, it is a block of the frame's indigo with pale violet words.
- **K38.** A large figure in a drawing is the main family's light tint.
- **K39.** The name of a drawing or a record, on the ground, is the main family's light tint, as the title is.
- **K40.** A drawing's grid is the dim periwinkle.
- **K41.** A guide line in a drawing is the frame's indigo.
- **K42.** A line that leads from a name to what it names is periwinkle.
- **K43.** The outline of a thing drawn on the ground is periwinkle.
- **K44.** The word in a control drawn as an outline is gold, the control's own.
- **K45.** An empty place in a drawing is a slot in the frame.
- **K46.** A line, a mark or an area that shows a reading is the second tint of what it is about, as a level is.
- **K47.** In use it is the lighter tint.
- **K48.** With a warning it is the caution yellow.
- **K49.** Serious, the emergency orange.
- **K50.** In a crisis, the danger red.
- **K51.** Waiting on a person it is the caution yellow: a line cannot be hollow.
- **K52.** Off, it is the dim periwinkle, as a level with nothing to read is.

## A piece that can be pressed

- **Mark:** Seen: what is pressed is gold, a pill with one round end or a nearly square key, with black words. Lists in other families are not pressed.
- **Pressed:** Seen in part: of a pair of keys, the one that holds is filled gold and the other is an outline. Proposed: a key lit by a press takes the palest gold and a filled half-round cap.
- **Focus:** Not found. Proposed: a thin outline in the palest gold. `gold-1`
- Seen. The corridor panel has two sets of three gold pills, each with a lamp. The security console has a row of six gold view keys, two gold mode keys, and ten pairs of gold on and off keys. The engineering console's lower screen is a keyboard of about ninety keys, most of them gold or the warm ramp.

## What this theme draws of its own

A rule gives a piece its colour and nothing else. What follows is drawn by a stylesheet written by hand, which a screen loads after the theme: `themes/violet.own.css`. An entry marked "not drawn" is on record only.

### Shapes

- **W1. A bar ends in a half round.** The end of a bar away from its corner is a half round, and a name set in that piece keeps clear of it. A control or a lamp at the end of a bar keeps its own shape. Seen. On the flat sheets the look's designers published, a bar's free end is a half round on every console.
- **W3. A control is a pill with one round end.** A control in an arm has its outer end round, the one away from the frame's contents. Controls side by side take the two golds of their rule (K9) by turns, in the order they stand in. The words of a control set into a bar are black: they are on gold, not on the frame. Seen. On the flat sheets the look's designers published, what is pressed is a pill with one round end or a nearly square key, in gold.
- **W4. What is in use has a cap.** A value whose row is in use, or lit, keeps its colour and gains a filled half round in a black slot at its free end, in the pale tint of what it is about. The row's name is left alone: one cap to a row. A control that is on has the same cap in the palest gold. The cap never lies on the words: where a widget sets a block's words at its start, they begin after the cap; a chart's tag, a matrix's cell and a node of a flow have a slimmer one. Seen. On the flat sheets the look's designers published, what is in use has a filled lamp beside it and does not change itself.
- **W5. The strip's square for what waits.** The lit square for something waiting on a person is hollow: a yellow outline with nothing inside, as every piece that waits is (V24). Its rule (K1) can only give it the yellow. Proposed here.
- **W8. An inner frame.** Not drawn. Not drawn: the kit's frame is one arm between two bars. Seen. On the bridge wall display a second frame sits inside the first, in the main family's deepest tint.
- **W9. Gold line work.** Not drawn. Not drawn. Gold is kept for what is pressed, a level's end and a leader line (L6); running text is the main family's light tint (V9). Seen. On the flat sheets the look's designers published: leader lines with one round turn and a dot, a line drawing in gold with its named parts, a chevron above a chosen key, and sentences set in gold.
- **W11. No small square in a corner.** The small square of the ground set into a frame's top corner is the grey look's. It is not drawn. Seen. None of the six corners of the classic screens that can be read has the small square, nor any corner of the 2002 film or of the 2021 panels; the grey look's designer left it out of his amber version of a screen whose grey version has it.
- **W12. A dark line parts a level from its cap.** The gold cap at the end of a gauge's level (V13) has a thin line of the ground between it and the level. Pieces do not touch, and a level in a warning is nearly the same gold as the cap. Proposed here.

### Colours for what is no piece of the kit's

- **W2. A family's tints, one step a neighbour.** The rules give a block the first or the second tint of what it is about (V20, V30, V70, K32). Drawn, the names down a column go first, second, third, second, in the order they stand in, whatever shade a part gave them, and a control among them has its place in the turn. The values beside them run one step ahead, so a name and its value differ too. The names over a row of gauges and a widget's own blocks step the same way. A block that names a group is the second tint; the name of a strip over a picture is the first. Blue and orchid have a third tint for this; violet and teal turn at their second, since their third is too deep for black words. Seen. On the flat sheets the look's designers published, a family has three to five tints, and neighbours step through them one at a time, turning at the family's end.
  - every third block about what comes from outside: blue, third tint (#3774ad)
  - every third block about people: orchid, third tint (#963f9e)
- **W6. Words and marks on the ground in a drawing.** Periwinkle is small print, and what is off. So what a drawing sets on the ground to be read is not periwinkle: a name on a map and a pointer are the main family's light tint, and a figure in a list or a table is the pale tint of what its row is about. Small print under a map's name stays periwinkle. The name of a record that is off is periwinkle, as a line that is off is. Words a widget sets over a coloured piece are black. Proposed here.
- **W7. A chart's title plate, and a table's header.** The block over some of a chart's columns, with their name, is the full periwinkle with black words, 4.6 to 1. A table's header cell has slightly round corners, about a twelfth of its height, as on the look's tables. Decided. The owner, 2026-12-25: "Yes, fix all four", to a table of faint words in four themes with this one in it (S8).
- **W10. A name for a whole part of the frame.** A label in an arm that names a whole part of the frame, some rows tall, is the arm itself with a name on it: the frame's indigo, with the pale words a name in a bar has (K2). The tints a column of names steps through (W2) are meant for rows; a block three rows tall in one of them outweighs the screen. A name that is lit or in a state is drawn by its rule. Proposed here.

## Limits

- **L1.** Most of a screen is black. The frame's indigo is the largest single colour on most screens, the screen's main family comes next, and every other family is a small share. Seen. Counted from the nine flat sheets' files, the white page round each left out. The ground (no channel above 48 of 255) is 62 % to 77 % of every screen. Of the coloured area the frame's indigo is 25 % to 55 %; on the wall display the violets are 43 %.
- **L2.** A frame never takes a family colour or a state colour. Seen. No frame on any of the nine flat sheets is anything but indigo.
- **L3.** No two coloured pieces touch. Black is between them. Seen. Counted on the wall display: no two blocks of different colours lie within five pixels of each other. The same on seven more sheets. The one sheet that breaks it is the communications console, where the keys of two fans nearly meet.
- **L4.** Red is trouble, or a control whose whole purpose is an emergency, and nothing else. It goes on the piece in trouble and on the words that name it. Nothing near it changes colour. Seen. Red is on five things: the room on fire with its notice and its sensors (security, second sheet), the unknown contact (helm), one emergency call block (communications), four engine safety blocks (engineering), and the danger key. On the security console's first sheet, with no fire, red is under 0.1 %.
- **L5.** An alert does not recolour a screen, and nothing blinks. Seen. In three filmed frames of the bridge under an alert the room's lights are red, and the wall panels and consoles in shot keep their gold, violet, pink and blue.
- **L6.** Gold is only what is pressed, a leader line and a level's cap. The look also sets sentences and line drawings in gold and has a warm ramp for its power plant; neither is used here, so that yellow and orange can each mean a state. Proposed here.
- **L7.** A block with words stops at the tints that keep black words at 3 to 1 or better. The look's deepest tints carry black words that can hardly be read. Proposed here.

## Open choices

None.
