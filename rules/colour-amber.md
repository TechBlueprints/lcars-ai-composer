# Colour rules: amber

> Drawn since 2026-12-25. What was seen on the designer's picture or on a filmed frame is marked seen; what the owner decided on 2026-12-25 is marked decided; what is marked kept is how the theme was first drawn; everything marked proposed was chosen while the theme was worked out and is on trial. P1 and the F, A and M numbers are pictures in a list kept outside the repository; the colour table says what each measured one is. One thing is open: how it looks on a real screen (O3).

Written from `themes/amber.rules.json` by `npm run colours:rules`. Change that file, not this page.

To colour a piece, say what kind of piece it is and what state it is in. The rules below give its colour. Nobody picks a colour by eye.

## What a piece is about

What a piece is about never changes its colour, and neither does what it holds. Colour separates a block from its neighbours. Only three colours say anything, and they say a state: white, bright yellow and red. Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the code 01-585 sits on bright yellow, dark gold, pale yellow and olive brown blocks, 03-801 on dark gold and blue, 04-303 on pale yellow and dark gold. On filmed frames of one screen of the 1987 series (F5, F6) the blocks keep their colours while what the screen shows changes. No statement by a designer that a colour means anything was found; the look's lead designer is on record, in a history of the props, as not having been concerned with matching colours closely.

## Steps this theme does not have

- A piece that is `concern` is drawn as `warning`. The look's own material has two steps past normal, the ship's yellow and red conditions. The mildest of the kit's four is drawn as a warning. Proposed here.
- A piece that is `serious` is drawn as `crisis`. The third of the kit's four is drawn as a crisis, but it reddens no frame's corners and no screen. Proposed here.

## What each colour means

| Colour | Value | Source | Means | Only on | Only when |
|---|---|---|---|---|---|
| `ground` | `#000000` | frame | Nothing: the ground, every gap, and a panel. | screen, panel | any state |
| `tan` | `#d8c58f` | frame | Structure: a sweep, or the block that heads a group. A tan says nothing; which tan only separates neighbours. | frame, header, gauge-foot, edge | any state |
| `tan-deep` | `#a48751` | frame | Structure, and the fine marks of a scale. It says nothing. | frame, tick, scale-label, note, label, scale-readout, leader | any state |
| `tan-grey` | `#b6a57f` | frame | Structure, or a row's name. It says nothing. | frame, label, plate | any state |
| `gold` | `#d5bb3e` | frame | The date, and a bottom bar past its sweep. Never a block: beside it a warning's yellow would not stand apart. | date, frame, bar-reading | any state |
| `gold-deep` | `#9b7c2d` | frame | An ordinary block; a level at rest. It says nothing. | value, gauge-head, level, square, plate, stroke | any state |
| `olive` | `#786747` | frame | What is off: the words of a piece that is off, and the level of a gauge that is. Also the quiet line of a drawing, such as a dial's rim, which says nothing. | label, value, gauge-head, line, level, readout, key, plate, guide, stroke, bar-step | any state |
| `cream` | `#fcf09a` | frame | Something to read or to press: a value block, a control, a figure on the ground, the time. | touch-ring, value, text, clock, key, bar-key, gauge-readout, scale-readout, figure, open-key | any state |
| `peri` | `#7c99cf` | frame | An ordinary block, or a bar past its sweep. It says nothing. Never a sweep. | strip, label, gauge-head, square, frame, series, plate | any state |
| `blue` | `#71a2d8` | frame | An ordinary value block, or a bullet. It says nothing. | value, square | any state |
| `sky` | `#b9def5` | frame | A row's name, a chip in a bar, or a lamp whose feed has data. | label, strip, lamp, bar-step | any state |
| `words` | `#bfe4f8` | frame | Words on the ground. | line, readout | any state |
| `title` | `#fcb617` | chosen | The screen's title. | title, heading | any state |
| `white` | `#f5f6ef` | frame | In use, now: the piece in use, a pressed control, a feed that has just delivered, a level's end, a lit dot. | touch-ring, label, value, gauge-head, line, level, square, cap, dot, lamp, key, bar-key, scale-readout, plate, stroke | any state |
| `yellow` | `#fece1e` | frame | A warning: look at this soon. | label, value, gauge-head, line, level, square, mark, readout, key, scale-readout, plate, stroke | warning |
| `red` | `#e2242a` | chosen | A crisis: trouble that cannot wait. | label, value, gauge-head, level, square, mark, key, plate, stroke | crisis |
| `red-words` | `#db5f5a` | chosen | A crisis, in words on the ground. | line, readout, scale-readout | crisis |
| `unlit` | `#08080a` | chosen | A piece that is off: its light is out. | label, value, gauge-head, square, lamp, key, plate, bar-step | idle |
| `rule` | `#5a4a2d` | chosen | The thin outline of a boxed figure. | readout, gauge-readout, gauge-foot, scale-readout, grid, vacant | any state |
| `well` | `#2e271b` | chosen | A gauge's empty channel. | track | any state |
| `ink` | `#000000` | chosen | Words on any coloured piece. | caption, header, key, label, value, gauge-head, plate, bar-reading, bar-step | any state |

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
| A1 | screen |  | `ground` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the ground is #000000, and two thirds of the screen are unlit. |
| A2 | frame |  | `tan`, `tan-deep`, `tan-grey` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the five corners that are rounded outside are tans: two pale tan, two grey tan, one gold-brown. Two corners that are square outside are mustard gold, and the sidebar ends in a square L of periwinkle. |
| A3 | strip | normal, active | `peri`, `sky`, `peri`, `peri`, `sky`, `peri`, `peri` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the thin bars are periwinkle with pale blue segments and coded chips. |
| A4 | title |  |  | `title` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the title's lettering reads #fcb818, the orange gold of the one pill. |
| A5 | clock |  |  | `cream` |  | Proposed here. |
| A6 | date |  |  | `gold` |  | Proposed here. |
| A7 | header |  | `tan` | `ink` |  | Seen. On a frame of the 1987 bridge as the 2023 series rebuilt it, looked at in a browser and not saved, the blocks that head a column are cream-tan with dark words. On the designer's picture (P1: flat art, 1920 by 1242, measured) the block before the title is pale tan. |
| A8 | panel |  | `ground`; outline `ground` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) both text panels are #000000 and have no outline; only the two graphics have a hairline box, in gold-brown. |
| A9 | text |  |  | `cream` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the large numerals on the ground read #f0e25d and #d8bf3e, and the readout's numerals #aa8c53, #facf1e and a blue: block colours, not the pale blue of words. |
| A10 | track |  | `well` |  |  | Proposed here. |
| A11 | tick |  | `tan-deep` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the brackets of the scan graphic are #a48751 and the hairlines of both graphic boxes read gold-brown. |
| A12 | scale-label |  |  | `tan-deep` |  | Proposed here. |
| A13 | cap |  | `white` |  |  | Proposed here. |
| A14 | dot |  | `white` |  |  | Proposed here. |
| A15 | caption |  |  | `ink` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) four chips with a code are set in the thin bars, and all four codes are dark. |
| A16 | note |  |  | `tan-deep` |  | Proposed here. |
| A17 | lamp | normal | `sky` |  |  | Proposed here. |
| A18 | lamp | active | `white` |  |  | Proposed here. |
| A19 | lamp | idle | `unlit` |  |  | Proposed here. |
| A20 | label | normal | `peri`, `tan-grey`, `sky`, `tan-grey` | `ink` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the sidebar runs grey tan, periwinkle, dark gold, periwinkle: warm and cool by turns. |
| A21 | label | active | `white` | `ink` |  | Decided by the owner. |
| A22 | label | warning | `yellow` | `ink` |  | Decided by the owner. |
| A23 | label | await | `peri`, `tan-grey`, `sky`, `tan-grey` | `ink` | waiting, blinks | Proposed here. |
| A24 | label | crisis | `red` | `ink` |  | Seen. On filmed screens of the 1987 series some blocks of a sidebar are red, their codes dark (F8, F11, F13). |
| A25 | label | idle | `unlit` | `olive` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the first line of text has no lit bullet where the other four have one; its code is #08080a on black. On the wall strip (A3), in the normal condition, two pieces in three are dark. |
| A30 | value | normal | `gold-deep`, `blue`, `cream` | `ink` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the first value column has these three colours and no other; the column beside it shares only pale yellow with it, and no row of the two has the same colour twice. |
| A31 | value | active | `white` | `ink` |  | Decided by the owner. |
| A32 | value | warning | `yellow` | `ink` |  | Decided by the owner. |
| A33 | value | await | `gold-deep`, `blue`, `cream` | `ink` | waiting, blinks | Proposed here. |
| A34 | value | crisis | `red` | `ink` |  | Seen. On filmed screens of the 1987 series some blocks of a sidebar are red, their codes dark (F8, F11, F13). |
| A35 | value | idle | `unlit` | `olive` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the first line of text has no lit bullet where the other four have one; its code is #08080a on black. On the wall strip (A3), in the normal condition, two pieces in three are dark. |
| A40 | square | normal | `blue` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the half-round bullets beside four lines of text are blue, olive brown, dark gold and periwinkle. |
| A41 | square | active | `white` |  |  | Decided by the owner. |
| A42 | square | warning | `yellow` |  |  | Decided by the owner. |
| A43 | square | await | `blue` |  | waiting, blinks | Proposed here. |
| A44 | square | crisis | `red` |  |  | Proposed here. |
| A45 | square | idle | `unlit` |  |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the first line of text has no lit bullet where the other four have one; its code is #08080a on black. On the wall strip (A3), in the normal condition, two pieces in three are dark. |
| A50 | level | normal, await | `gold-deep` |  |  | Proposed here. |
| A51 | level | active | `white` |  |  | Decided by the owner. |
| A52 | level | warning | `yellow` |  |  | Decided by the owner. |
| A54 | level | crisis | `red` |  |  | Proposed here. |
| A55 | level | idle | `olive` |  |  | Proposed here. |
| A60 | gauge-head | normal | `gold-deep`, `peri` | `ink` |  | Proposed here. |
| A61 | gauge-head | active | `white` | `ink` |  | Decided by the owner. |
| A62 | gauge-head | warning | `yellow` | `ink` |  | Decided by the owner. |
| A63 | gauge-head | await | `gold-deep`, `peri` | `ink` | waiting, blinks | Proposed here. |
| A64 | gauge-head | crisis | `red` | `ink` |  | Seen. On filmed screens of the 1987 series some blocks of a sidebar are red, their codes dark (F8, F11, F13). |
| A65 | gauge-head | idle | `unlit` | `olive` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the first line of text has no lit bullet where the other four have one; its code is #08080a on black. On the wall strip (A3), in the normal condition, two pieces in three are dark. |
| A70 | line | normal |  | `words` |  | Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the three lines that say what the system is doing read #bfe4f9. |
| A71 | line | active |  | `white` |  | Decided by the owner. |
| A72 | line | warning |  | `yellow` |  | Decided by the owner. |
| A73 | line | await |  | `words` | waiting, blinks | Proposed here. |
| A74 | line | crisis |  | `red-words` |  | Seen. On two filmed screens of the 1987 series the title and headings are red in an alert (F8, F11), and on a third a fault's caption and its line of words (F6). The lettering is lighter than a red block on the same frames. |
| A75 | line | idle |  | `olive` |  | Proposed here. |
| A80 | mark | warning | `yellow` |  |  | Proposed here. |
| A81 | mark | crisis | `red` |  |  | Proposed here. |
| A82 | key | normal | `cream` | `ink` |  | Decided by the owner. |
| A83 | key | active | `white` | `ink` |  | Proposed here. |
| K33 | touch-ring | normal | `cream` |  |  | Proposed here. |
| K34 | touch-ring | active | `white` |  |  | Proposed here. |
| A84 | bar-key | normal | `cream` |  |  | Decided by the owner. |
| A85 | bar-key | active | `white` |  |  | Proposed here. |
| K30 | bar-reading |  | `gold` | `ink` |  | Proposed here. |
| K31 | bar-step | normal | `sky` | `ink` |  | Proposed here. |
| K32 | bar-step | idle | `unlit` | `olive` |  | Proposed here. |
| A90 | readout | normal, active | outline `words` | `words` |  | Proposed here. |
| A91 | readout | warning | outline `yellow` | `yellow` |  | Decided by the owner. |
| A92 | readout | await | outline `words` | `words` | waiting, blinks | Proposed here. |
| A93 | readout | crisis | outline `red-words` | `red-words` |  | Proposed here. |
| A94 | readout | idle | outline `rule` | `olive` |  | Proposed here. |
| A95 | gauge-readout | normal, active, warning, crisis, idle | outline `rule` | `cream` |  | Proposed here. |
| A96 | gauge-readout | await | outline `rule` | `cream` | waiting, blinks | Proposed here. |
| A97 | gauge-foot |  | outline `rule` | `tan` |  | Proposed here. |
| K1 | key | warning | `yellow` | `ink` |  | Kept from the theme as it was first drawn. |
| K2 | key | await | `cream` | `ink` | waiting, blinks | Kept from the theme as it was first drawn. |
| K3 | key | crisis | `red` | `ink` |  | Kept from the theme as it was first drawn. |
| K4 | key | idle | `unlit` | `olive` |  | Proposed here. |
| K5 | scale-readout | normal, await | outline `rule` | `cream` |  | Kept from the theme as it was first drawn. |
| K6 | scale-readout | active | outline `rule` | `white` |  | Kept from the theme as it was first drawn. |
| K7 | scale-readout | warning | outline `rule` | `yellow` |  | Kept from the theme as it was first drawn. |
| K8 | scale-readout | crisis | outline `rule` | `red-words` |  | Kept from the theme as it was first drawn. |
| K9 | scale-readout | idle | outline `rule` | `tan-deep` |  | Kept from the theme as it was first drawn. |
| K10 | series | normal | `peri` |  |  | Kept from the theme as it was first drawn. |
| K11 | plate | normal | `peri`, `tan-grey`, `gold-deep` | `ink` |  | Kept from the theme as it was first drawn. |
| K12 | plate | active | `white` | `ink` |  | Kept from the theme as it was first drawn. |
| K13 | plate | warning | `yellow` | `ink` |  | Kept from the theme as it was first drawn. |
| K14 | plate | await | `peri`, `tan-grey`, `gold-deep` | `ink` | waiting, blinks | Kept from the theme as it was first drawn. |
| K15 | plate | crisis | `red` | `ink` |  | Kept from the theme as it was first drawn. |
| K16 | plate | idle | `unlit` | `olive` |  | Kept from the theme as it was first drawn. |
| K17 | figure |  |  | `cream` |  | Kept from the theme as it was first drawn. |
| K18 | heading |  |  | `title` |  | Kept from the theme as it was first drawn. |
| K19 | grid |  | `rule` |  |  | Kept from the theme as it was first drawn. |
| K20 | guide |  | `olive` |  |  | Kept from the theme as it was first drawn. |
| K21 | leader |  | `tan-deep` |  |  | Kept from the theme as it was first drawn. |
| K22 | edge |  | `tan` |  |  | Kept from the theme as it was first drawn. |
| K23 | open-key |  |  | `cream` |  | Kept from the theme as it was first drawn. |
| K24 | vacant |  | `rule` |  |  | Kept from the theme as it was first drawn. |
| K25 | stroke | normal, await | `gold-deep` |  |  | Kept from the theme as it was first drawn. |
| K26 | stroke | active | `white` |  |  | Kept from the theme as it was first drawn. |
| K27 | stroke | warning | `yellow` |  |  | Kept from the theme as it was first drawn. |
| K28 | stroke | crisis | `red` |  |  | Kept from the theme as it was first drawn. |
| K29 | stroke | idle | `olive` |  |  | Kept from the theme as it was first drawn. |

Where a rule lists several fills, the piece's shade picks one, and the shade says nothing.

## Surfaces

A piece with no surface named is flat.

- **waiting.** Nothing glows. A piece that waits on a person is its own flat colour for six tenths of each 1.6 seconds, then drawn down to four tenths, words and all. Proposed here.

## Decisions

- The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him. Rules A21, A22, A31, A32, A41, A42, A51, A52, A61, A62, A71, A72, A82, A84, A91.

### Choices that were open

| Choice | Question | Chosen |
|---|---|---|
| O1 | Is amber this theme's name? | Yes, amber. |
| O5 | Is white for what is in use, or picked? | Yes. |
| O6 | Is bright yellow kept for a warning only? | Yes. |
| O7 | Is a pale yellow pill always something to press, and nothing else round pale yellow? | Yes. |
| O8 | Does a crisis turn the corners of its frame red? | Yes. |
| O9 | Is a crisis white on an alert screen? | Yes. |
| O10 | Are a route and what is picked white on a map, though films use red and yellow? | Yes. |
| O4 | Do the red and the dark gold get lighter at night, so that black words on them can be read? | Yes, at night only. |
| O2 | May filmed frames be saved, so that the red can be measured? | Yes. They are kept in a folder git ignores, and never committed. |
| O11 | Can words about what is off be read, on a switch that cannot be used too? | Yes. The key such a switch holds is olive brown with black words, the other an olive brown outline and word. On an alert screen words on the ground about what is off are three quarters of the paler red, like those on a piece. The colours are this theme's own choice. |

## Rules in words

- **A1.** The screen and every gap are black.
- **A2.** A frame's sweep (its corner, the end of each bar at the corner, the solid arm) is one tan: pale tan, the frame beside it gold-brown, a small frame grey tan. The tan says nothing. A rounded corner is never a cool colour. A frame that shares a column with another is a small one. Past the sweep the bars have colours of their own (W3), and in a crisis the corners turn red (W4).
- **A3.** The chips of the strip in a bar are periwinkle, every third pale blue. They say nothing and never change.
- **A4.** The title is orange gold lettering on the ground, beside the frame's bar. It never takes a state's colour.
- **A5.** The time is pale yellow lettering on the ground.
- **A6.** The date is mustard gold, a step back from the time.
- **A7.** A block that heads a column or a group is pale tan with black words.
- **A8.** A panel is the ground itself: black, with no fill and no outline. The frame that wraps it is its edge. Where a drawing asks for a panel's outline it gets the ground's own black, so none shows.
- **A9.** Figures and running text on the ground are pale yellow. The lesser of two figures is gold-brown.
- **A10.** A gauge's empty channel is olive brown drawn down over the ground.
- **A11.** A scale's ticks are gold-brown.
- **A12.** A scale's numbers are gold-brown.
- **A13.** The end of a gauge's level has a thin white cap.
- **A14.** A lit dot is white. An unlit dot is the ground.
- **A15.** The words in a bar are black on the bar.
- **A16.** Small print beside a line of words is gold-brown.
- **A17.** A lamp is a pale blue chip while its feed has data.
- **A18.** A lamp is white for 90 seconds after its feed delivers.
- **A19.** A lamp is dark while its feed has nothing.
- **A20.** A row's name at rest is a cool colour and a tan by turns, in the order the arm's blocks stand in: periwinkle, grey tan, pale blue, grey tan. So no name is the colour of the one above it. The colour says nothing. In a frame whose own sweep is grey tan, the tan between is gold-brown, so a name is never its frame's colour. See W5 and W6.
- **A21.** The row's name of the row in use is white with black words.
- **A22.** A row's name with a warning is bright yellow with black words.
- **A23.** A row's name that waits on a person keeps the colour it has at rest and blinks.
- **A24.** A row's name in a crisis is red with black words.
- **A25.** A row's name that is off goes dark, and its words are olive brown. On the picture the words of a piece that is off cannot be read. Here they can: 3.7 to 1.
- **A30.** A value block at rest takes the next of three: dark gold, blue, pale yellow. No name in an arm has any of the three, so a name and the value beside it never match. The colour says nothing. A value block that is not in an arm is dark gold.
- **A31.** The value block of the row in use is white with black words.
- **A32.** A value block with a warning is bright yellow with black words.
- **A33.** A value block that waits on a person keeps the colour it has at rest and blinks.
- **A34.** A value block in a crisis is red with black words.
- **A35.** A value block that is off goes dark, and its words are olive brown. On the picture the words of a piece that is off cannot be read. Here they can: 3.7 to 1.
- **A40.** The bullet beside a readout is half round and an ordinary block colour. The colour says nothing. A rule gives a bullet one colour.
- **A41.** The bullet of the row in use is white.
- **A42.** A bullet with a warning is bright yellow.
- **A43.** A bullet that waits on a person keeps the colour it has at rest and blinks.
- **A44.** A bullet in a crisis is red.
- **A45.** A bullet that is off goes dark.
- **A50.** A gauge's level at rest is dark gold: warm, as four fifths of the look is, and dark, so that a warning's yellow and a crisis's red stand apart from it. Blue was tried first: a screen of gauges then measured a third cool. A level does not blink while its row waits on a person; its name and its figure do.
- **A51.** The gauge's level of the row in use is white.
- **A52.** A gauge's level with a warning is bright yellow.
- **A54.** A gauge's level in a crisis is red.
- **A55.** A gauge that is off has an olive brown level, if it has one at all.
- **A60.** The block that names a gauge is dark gold or periwinkle, by turns, with black words.
- **A61.** The block that names a gauge of the row in use is white with black words.
- **A62.** A block that names a gauge with a warning is bright yellow with black words.
- **A63.** A block that names a gauge that waits on a person keeps the colour it has at rest and blinks.
- **A64.** A block that names a gauge in a crisis is red with black words.
- **A65.** A block that names a gauge that is off goes dark, and its words are olive brown. On the picture the words of a piece that is off cannot be read. Here they can: 3.7 to 1.
- **A70.** A line of words is pale blue while all is well.
- **A71.** A line of words about what is in use is white.
- **A72.** A line of words with a warning is bright yellow.
- **A73.** A line of words that waits on a person stays pale blue and blinks.
- **A74.** A line of words in a crisis is red: the paler of the two reds.
- **A75.** A line of words that is off is olive brown.
- **A80.** The line on a bar gauge where its warning range begins is bright yellow, at all times.
- **A81.** The mark beside a scale that shows its trouble range is red, at all times.
- **A82.** An arm block that can be pressed is a pale yellow pill with black words. The shape and the colour together are the mark: see W1.
- **A83.** It is white while it is pressed, and while it is the one chosen.
- **K33.** The ring round a mark on a map that can be touched is pale yellow, as a control is.
- **K34.** It is white for the moment after it is touched.
- **A84.** A piece of a bar that can be pressed is a pale yellow pill.
- **A85.** It is white while it is pressed, and while it is the one chosen.
- **K30.** A reading in a frame's bottom bar is the bar's own mustard gold, with black words.
- **K31.** A block the amount has come up to is a pale blue chip, as a lamp with data is.
- **K32.** A block the amount does not come up to is dark, with olive words.
- **A90.** A boxed figure on a row of its own words is pale blue, as the words are, in an outline of the same.
- **A91.** A boxed figure with a warning is bright yellow, words and outline.
- **A92.** A boxed figure that waits on a person stays pale blue and blinks.
- **A93.** A boxed figure in a crisis is the paler red, words and outline.
- **A94.** A boxed figure that is off is olive brown in a thin gold-brown outline.
- **A95.** The boxed figure over a gauge is pale yellow in a thin gold-brown outline, whatever its state. Its bullet says the state.
- **A96.** The boxed figure over a gauge that waits on a person blinks.
- **A97.** The second figure at a gauge's foot is pale tan in the same thin outline.
- **K1.** A block that can be pressed, about something with a warning, is bright yellow with black words, like its row's name.
- **K2.** A block that can be pressed and waits on a person keeps its pale yellow and blinks.
- **K3.** A block that can be pressed, about something in a crisis, is red with black words.
- **K4.** A block that cannot be pressed now goes dark, like any piece that is off, and its words are olive brown.
- **K5.** The boxed figure under a zone scale is pale yellow in a thin gold-brown outline while there is nothing to say, and while it waits on a person.
- **K6.** For the scale in use its words are white.
- **K7.** With a warning its words are bright yellow.
- **K8.** In a crisis its words are the paler red.
- **K9.** One that is off has gold-brown words, like other words a drawing sets on the ground about what is off (W12).
- **K10.** A second set of data in a drawing is periwinkle, the first colour of a name.
- **K11.** A plate (the header of a table's column, a block of a widget's own frame) takes the next of three by its shade: periwinkle, grey tan, dark gold, with black words. The colour says nothing.
- **K12.** A plate for what is in use is white with black words.
- **K13.** A plate for something with a warning is bright yellow with black words.
- **K14.** A plate for something that waits on a person keeps the colour it has at rest and blinks.
- **K15.** A plate for something in a crisis is red with black words.
- **K16.** A plate for something that is off goes dark, and its words are olive brown.
- **K17.** A number drawn large on the ground is pale yellow, like the time.
- **K18.** The name of a drawing or a record, on the ground, is orange gold lettering, like the screen's title.
- **K19.** A line ruled across a drawing is the thin outline's dark brown: the dimmest thing on it.
- **K20.** A quiet line of a drawing, such as a dial's rim, is olive brown.
- **K21.** A line from a thing to its name is gold-brown, like the small print it leads to.
- **K22.** The outline of what is drawn, and its main line, is pale tan.
- **K23.** The word in a key drawn as an outline is pale yellow, the key's own colour.
- **K24.** The place of something that is missing is the thin outline's dark brown.
- **K25.** A line, a mark or an area that shows a reading is dark gold while all is well, and while it waits on a person: as a gauge's level is.
- **K26.** One for what is in use is white.
- **K27.** One with a warning is bright yellow.
- **K28.** One in a crisis is red.
- **K29.** One that is off is olive brown.

## A piece that can be pressed

- **Mark:** A control is a pale yellow pill: a piece with round ends, in the colour of the commonest pill on the picture. The shape and the colour together are the mark. A square block may be pale yellow; a round piece that cannot be pressed is any block colour but pale yellow; a figure on a scale, a pill in the other themes, is a small square block here.
- **Pressed:** The pill is white while it is pressed, and while it is the one chosen. A control that cannot be used now is dark, like any piece that is off. A switch that cannot be used shows which way it is set: the key it holds is --am-olive with black words, the other an outline and a word in --am-olive.
- **Focus:** A white outline. `white`
- Decided. The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him. That it is white while pressed, and dark when it cannot be used, he was not asked: on trial.

## What this theme draws of its own

A rule gives a piece its colour and nothing else. What follows is drawn by a stylesheet written by hand, which a screen loads after the theme: `themes/amber.own.css`, and for an alert that changes the whole screen `themes/amber.alerts.css`. An entry marked "not drawn" is on record only.

### Shapes

- **W1. A control is a pill.** Every piece that can be pressed has both ends round, whatever shape its widget gave it, and is white while pressed. With its pale yellow that is the mark (A82, A84, L7). A capsule that is a key keeps the flat end it was given. A switch that cannot be used shows which way it is set: the key it holds is olive brown with black words, the other an olive brown outline and word. Decided. The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him.
- **W2. The bullet beside a boxed figure is half round.** The mark that says a boxed figure's state is a half-round bullet on this look, not a square (A40 to A45). Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the marks beside four lines of text are half-round bullets, blue, olive brown, dark gold and periwinkle.
- **W18. No small square in a corner.** The small square of the ground set into a frame's top corner is the grey look's. It is not drawn. Seen. None of the six corners of the classic screens that can be read has the small square, nor any corner of the 2002 film or of the 2021 panels; the grey look's designer left it out of his amber version of a screen whose grey version has it.

### Colours for what is no piece of the kit's

- **W3. A bar past its sweep.** After a gap, a top bar is periwinkle and a bottom bar mustard gold. The piece at the corner's end of a bar is the sweep's own and keeps the frame's tan. Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) nine of 13 thin bars are cool, six of them periwinkle, and the bar under everything is mustard gold.
- **W4. A frame with a crisis in it.** Its corners turn red; its blocks keep their own colours, so the one in crisis still stands out. Only a block in a true crisis does it: not one that is serious, and not a figure. As filmed in the 1987 series: in an alert the first block, the lower corner and its rail are red, and the rest of the frame is not (F8, F11). Decided. The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him.
- **W5. A small frame.** A frame that shares a column with another is a small one, and its sweep is grey tan whichever shade it was given. In a frame whose sweep is grey tan the tan between the cool names is gold-brown, so a name is never its frame's own colour. Kept from the theme as it was first drawn.
- **W6. A block that is not in an arm.** In an arm the blocks walk their lists in the order they stand in (A20, A30). A widget's own name takes periwinkle, grey tan or dark gold by its shade, and a widget's own value block is dark gold: pale yellow on a round piece is a control's. Kept from the theme as it was first drawn.
- **W7. A reading on a strip.** The name of a strip is pale tan, as a header is, and a reading beside it pale yellow. Proposed here.
- **W8. A tag.** A pill that cannot be pressed (a capsule that holds a reading) takes the next of six: dark gold, periwinkle, grey tan, pale blue, olive brown, blue. Never pale yellow. Proposed here.
- **W9. The record sheet.** Its sidebar has tans above the rails, a cool corner and block below, one small pale yellow block, and dark gold last. Its rails are tan with one cool cell each. Seen. Six record screens of the 1987 series, on eight filmed frames, two of them in the colour table (F8, F11).
- **W10. The flow diagram.** One kind of part is one colour all over the diagram: a tank periwinkle, a unit blue, a block pale yellow, a node pale tan. Lines are gold-brown, which no part is. Seen. A filmed system diagram (F11) gives one kind one colour.
- **W11. A map.** A map is drawn with the colours the rules give a drawing. Only its first area is this file's: periwinkle, so that areas are blue, brown and pale tan. Seen. Sixteen filmed map views. The rules were written from the 1987 series and the 1994 film and tried on the 1995 series.
  - the ground: Black, or the picture of what is mapped.
  - grid lines: The thin outline's dark brown, 2.5 to 1, or olive brown, 3.8. A grid is the dimmest thing on a map.
  - numerals and small print: Gold-brown. Filmed ones are far dimmer; these can be read.
  - areas: A dark tint, 16 to 68 % of a colour over the ground, told apart by hue: periwinkle, gold-brown, pale tan. Bright yellow and red are areas only as a state.
  - names: A main place pale yellow, a lesser one pale tan. They stand on the ground beside their mark, never on a block.
  - a route: White, heavier for the part that lies ahead. Filmed routes are red, which is a crisis here (white: the owner, 2026-12-25).
  - what is picked: White. On film it is yellow on six of six, which is a warning here (white: the owner, 2026-12-25).
  - reach: Rings round a thing in the thing's own colour.
- **W12. Words on the ground in a drawing.** A status line follows the rules (A70 to A75). Words a drawing sets on the ground beside what they name take that thing's colour: dark gold at rest and while it waits, as a level is. Words about what is off, and a drawing's small print, are gold-brown, which is easier to read than olive brown. A reading in no state is pale yellow, a figure, and never white: white is a piece in use. Kept from the theme as it was first drawn.
- **W17. A name for a whole part of the frame.** A label in an arm that names a whole part of the frame, some rows tall, is the arm itself with a name on it, and has the frame's tan. The colours a column of names takes by turns (W6) are meant for rows, and one tall block in a cool colour outweighs all that is warm. In a frame with a crisis the frame is red and the name keeps its own colour. A name that is lit or in a state is drawn by its rule. Proposed here.

### States of the whole screen

- **W13. Dimmed for the night.** When: The page dims its screen for the night, and says so with the class "night" on the screen or on anything around it. The kit dims nothing by itself. Black words cannot get darker with the screen, so the two colours they were hardest to read on are lighter. Read off drawn screens in a browser, dimmed to 72 %: black words on the red are 3.5 to 1, before 2.7; on the dark gold 4.5, before 3.1. The red stops at 3.5 because its red channel is full there: a lighter one is pinker. Decided. The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him.
  - --am-red: #fe4542, for #e2242a
  - --am-gold-deep: #be9e51, for #9b7c2d
- **W14. The red alert.** When: A condition band on the screen is in a crisis. Serious does not do it, and neither does a row in a crisis. The whole screen turns red and what is to be read is pale. It keeps the ground, the layout, the clock, a warning's bright yellow, a control's pale yellow, a lit lamp's white, a dark piece, black words on pieces, and every picture. What the other pale pieces mean is proposed: on film one to four blocks of a sidebar are pale and nothing says why. Here pale means read this, and what is in use is the dimmer pale. Seen. Four whole screens in an alert: one of the 1995 series and three of the later films (the colour table's frames A2, and A1, A4 and A5). The rule was written from the first two and tried on the others. A wall strip of the 1987 series (frame A3) turns red piece by piece, each keeping its strength.
  - every piece at rest, and every sweep and bar: the red
  - words, figures and small print on the ground: the paler red of words about a crisis
  - a crisis: white
  - in use, a lamp, the title, the date, a scale's ticks: pale tan
  - words of what is off, on a piece and on the ground: three quarters of the paler red
  - a chart's title plate: the red, with black words
  - a gauge's empty channel: 22 % of the red over the ground
  - outlines and a map's grid: 55 % of the red over the ground
  - the red, dimmed for the night: #fe4542, as everywhere (W13)
- **W15. The yellow condition.** Not drawn. Nothing changes for a warning but the piece that carries it. Seen. A wall strip of the 1987 series (the colour table's frame A3) lights yellow for the yellow condition. No screen was seen to change for it.
- **W16. A blue screen.** Not drawn. Not found on any picture looked at. Nothing is proposed. Proposed here.

## Limits

- **L1.** A third of a screen is lit. Of that, about four fifths is warm and one fifth cool. Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured): 34 % of the screen is lit; warm 78.4 %, cool 21.0 %, white 0.5 % of the lit area that sorts to a colour. On three filmed screens (F2, F6, F8) a fifth to a third is lit, and warm falls to a third where the body is a drawing or the screen is in an alert.
- **L2.** Neighbours differ. No block at rest is the colour of the one above it in its arm, or of the one beside it in the next arm. Two pieces of the same kind side by side (two days, two headers, two lamps, two controls) may match. Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) 53 of 58 pairs of neighbours differ.
- **L3.** Where nothing is wrong, red is on no piece and in no words. Only the mark of a gauge's trouble range is red. Seen. The designer's picture (P1: flat art, 1920 by 1242, measured) has no red pixel in a flat block, a bar or a line of text, and the filmed screens at rest have none on a frame.
- **L4.** Fills are flat. No piece has a glow, a rim or an outline; glow belongs inside a graphic. Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) every frame, bar, block and pill is one flat colour. Only the scan, the rings and the signal strips glow.
- **L5.** Words on a coloured piece are black, on every colour, and at least 4.5 to 1. Seen. On the designer's picture (P1: flat art, 1920 by 1242, measured) the code on fifteen blocks of nine colours reads near black. A sixteenth, one bright yellow pill, has dark blue words. In a filmed alert words on red are dark too, and at 1.6 to 1 cannot be read; the theme's red is lighter so that they can. Olive brown carries black words at 3.8 to 1 and so is on no arm block here.
- **L6.** Bright yellow and red are never the colour of a piece at rest, and orange gold is on no piece at all. On the picture four pieces are bright yellow and one is orange gold with nothing wrong. Decided. The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him.
- **L7.** A pale yellow piece with a round end is a control, and nothing else with a round end is pale yellow. Decided. The owner, 2026-12-25: "Amber: yes", to the eight choices as they were recommended to him.
- **L8.** Only a crisis turns anything but its own piece red: first the corners of its frame, then, if the screen states it as a condition, the whole screen. Seen. In the 1987 series an alert turns a frame's first block, its lower corner and that corner's rail red (F8, F11). In the 1995 series and the later films it turns the whole screen (A1, A2, A4, A5). A mere fault reddens only its caption and its line (F6).

## Open choices

### O3. Do the values and the choices still marked proposed look right on a real screen across a room, by day and at night?

- **Today:** Seen only as captures from a browser at 1920 by 1080.
- **Option 1:** They stand.
- **Option 2:** He names the ones to change.
- **Recommended:** Look at two whole screens in this theme, and at a condition band in a crisis, once by day and once dimmed for the night. Nothing else waits on it.
