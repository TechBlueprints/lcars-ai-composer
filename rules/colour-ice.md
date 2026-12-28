# Colour rules: ice

> Drawn since 2026-12-25. The owner decided the nine things under settled that day, and the rules that draw them are marked decided. Every other rule is seen in the film or on a designer's page, or proposed: chosen while the theme was worked out, on trial, and he was not asked. Every value is measured on a saved picture (a designer's two published ones, and thirty captures of the 2002 film in two transfers) or chosen for a stated reason (see the colour table). Not seen on a real screen yet.

Written from `themes/ice.rules.json` by `npm run colours:rules`. Change that file, not this page.

To colour a piece, say what kind of piece it is and what state it is in. The rules below give its colour. Nobody picks a colour by eye.

## What a piece is about

What a piece is about never changes its colour. A block's blue only sets it apart from the block beside it. Seen. Two monitors carry the same names down their sidebars, as far as the lettering can be read. The block for the sensor mode is mid blue on one and a paler blue on the other, and the block for the primary system is the reverse (the 2023 remaster, captures 0164 and 0175).

## A lit piece and its state

A piece that is lit is drawn as one in use, unless it waits on a person, is in a crisis or is off. In this theme it also keeps `concern`, `warning`, `serious`. A piece that runs and has a warning, or something serious, shows the trouble: gold or red, not near white. Kept from the theme as it was first drawn.

## Steps this theme does not have

- A piece that is `concern` is drawn as `warning`. The film shows one step past normal. The mildest of the four steps is drawn as a warning. Proposed here.

## What each colour means

| Colour | Value | Source | Means | Only on | Only when |
|---|---|---|---|---|---|
| `night` | `#02030a` | frame | Nothing: the ground, every gap, and what a hollow piece is filled with. | screen, label, value, gauge-head, key, plate | any state |
| `panel` | `#03050e` | chosen | A display panel: a step off the ground. | panel | any state |
| `well` | `#0a1458` | chosen | An empty channel: the darkest blue. | track | any state |
| `sky` | `#47bae1` | chosen | The frame. One light blue for every piece of every frame. | frame | any state |
| `azure` | `#3a86f6` | chosen | A block. A blue says nothing; it only sets a block apart from the one beside it. | strip, label, gauge-head, series, plate | any state |
| `steel` | `#5590c8` | chosen | A block, as above; small print on the ground; a lamp whose feed has data. | strip, label, date, scale-label, note, lamp, readout, leader, bar-step | any state |
| `pale` | `#6aa6e6` | chosen | A block, as above. | strip, label, gauge-foot, edge | any state |
| `frost` | `#8ed2ed` | frame | A block that holds something to read: a header, a value at rest. | touch-ring, strip, header, value, key, bar-key, open-key, bar-reading | any state |
| `deep` | `#0325d3` | frame | Nothing. Too dark for words, so it is one square of a strip. | strip | any state |
| `salmon` | `#e09268` | frame | Nothing: the one warm colour that is only furniture. | strip | any state |
| `ink` | `#010538` | frame | Words on any block but a red one. | header, label, value, gauge-head, caption, key, plate, bar-reading, bar-step | any state |
| `text` | `#d2ecf4` | chosen | Words on the ground. | text, clock, line, gauge-readout, scale-readout, figure | any state |
| `title` | `#5a96cc` | chosen | The screen's title: words on the ground that stand back. | title, heading | any state |
| `shade-2` | `#1c3a6e` | chosen | A thin dark blue: a panel's outline, and a level or a square with nothing to read. | panel, level, square, readout, gauge-readout, gauge-foot, scale-readout, grid, stroke | any state |
| `shade-4` | `#3a6ea8` | chosen | A scale's ticks. | tick | any state |
| `cyan` | `#12b4f2` | frame | Live data that is fine: a level in range, a square with nothing to say. | level, square, stroke | normal |
| `white` | `#e4f6fb` | chosen | Lit: in use right now, or pressed. Also a level's cap, a lit dot, the words of a boxed figure and the outline of a control that has the focus. | touch-ring, label, value, gauge-head, line, level, square, cap, dot, lamp, key, bar-key, readout, plate, stroke | any state |
| `gold` | `#e3ac2e` | chosen | A warning: look at this soon. | label, value, level, square, gauge-head, line, mark, readout, key, scale-readout, plate, stroke | warning |
| `red` | `#b80c1a` | chosen | Serious, or a crisis: a block. | label, value, gauge-head, key, plate | serious, crisis |
| `red-words` | `#ee5548` | chosen | Serious, or a crisis, on the ground: words, a level, a square, a mark. | line, level, square, mark, readout, scale-readout, stroke | serious, crisis |
| `cream` | `#f2f8c4` | frame | Words on a red block; and what waits on a person. | label, value, gauge-head, line, level, square, readout, gauge-readout, key, scale-readout, plate, stroke | serious, crisis, await |
| `off` | `#1a212c` | chosen | Off: nothing to show, or not available. | label, value, gauge-head, lamp, key, plate, bar-step | idle |
| `off-words` | `#8492a0` | chosen | The words of something that is off. | label, value, gauge-head, line, readout, key, scale-readout, plate, bar-step | idle |
| `shade-1` | `#12274c` | chosen | The darkest blue over the ground: an empty place in a drawing. | any piece | any state |
| `shade-3` | `#2b5488` | chosen | A dark blue a step over the outline: a guide line in a drawing. | any piece | any state |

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
| I1 | screen |  | `night` |  |  | Seen. Black lies between the blocks and behind the words where a monitor fills the picture (the 2023 remaster, captures 0164 and 0175). |
| I2 | frame |  | `sky` |  |  | Decided by the owner. |
| I3 | strip | normal, active | `azure`, `pale`, `deep`, `steel`, `frost`, `azure`, `salmon` |  |  | Proposed here. |
| I4 | title |  |  | `title` |  | Seen. A screen's title is large blue words on black (the 2023 remaster, captures 0896, 0589 and 0171; the last is in chapter 3 and not in the colour table). |
| I5 | clock |  |  | `text` |  | Proposed here. |
| I6 | date |  |  | `steel` |  | Proposed here. |
| I7 | header |  | `frost` | `ink` |  | Seen. Every block that carries words carries them dark, set at the block's lower right: on pale, mid and deep blue, on white, gold, peach and orange (the 2023 remaster, captures 0164, 0175 and 0884). The tall block at the head of a sidebar is the lightest blue there (capture 0164). |
| I8 | panel |  | `panel`; outline `shade-2` |  |  | Seen. AJ's redrawing of this look on his own page draws each small panel as an outline of the frame's blue with the ground inside. In the film text has no panel or outline at all (the 2023 remaster, captures 0164 and 1401). The outline here is a dark blue line, not the frame's blue: that is ours. |
| I9 | text |  |  | `text` |  | Seen. Lines of data, lists and number tables are pale blue-white on black (the 2023 remaster, captures 0164 and 1401); so are the words in AJ's redrawing of this look on his own page. |
| I10 | track |  | `well` |  |  | Proposed here. |
| I11 | tick |  | `shade-4` |  |  | Proposed here. |
| I12 | scale-label |  |  | `steel` |  | Proposed here. |
| I13 | cap |  | `white` |  |  | Proposed here. |
| I14 | dot |  | `white` |  |  | Proposed here. |
| I20 | label | normal | `azure`, `steel`, `pale` | `ink` |  | Proposed here. |
| I21 | label | active | `white` | `ink` | lit | Decided by the owner. |
| I22 | label | warning | `gold` | `ink` |  | Decided by the owner. |
| I23 | label | serious | `red` | `cream` |  | Decided by the owner. |
| I24 | label | await | `night`; outline `cream` | `cream` |  | Decided by the owner. |
| I25 | label | crisis | `red`; outline `cream` | `cream` |  | Decided by the owner. |
| I26 | label | idle | `off` | `off-words` |  | Proposed here. |
| I30 | value | normal | `frost` | `ink` |  | Proposed here. |
| I31 | value | active | `white` | `ink` | lit | Decided by the owner. |
| I32 | value | warning | `gold` | `ink` |  | Decided by the owner. |
| I33 | value | serious | `red` | `cream` |  | Decided by the owner. |
| I34 | value | await | `night`; outline `cream` | `cream` |  | Decided by the owner. |
| I35 | value | crisis | `red`; outline `cream` | `cream` |  | Decided by the owner. |
| I36 | value | idle | `off` | `off-words` |  | Proposed here. |
| I70 | gauge-head | normal | `azure` | `ink` |  | Proposed here. |
| I71 | gauge-head | active | `white` | `ink` | lit | Decided by the owner. |
| I72 | gauge-head | warning | `gold` | `ink` |  | Decided by the owner. |
| I73 | gauge-head | serious | `red` | `cream` |  | Decided by the owner. |
| I74 | gauge-head | await | `night`; outline `cream` | `cream` |  | Decided by the owner. |
| I75 | gauge-head | crisis | `red`; outline `cream` | `cream` |  | Decided by the owner. |
| I76 | gauge-head | idle | `off` | `off-words` |  | Proposed here. |
| I40 | line | normal |  | `text` |  | Seen. Lines of data are pale blue-white on black (the 2023 remaster, captures 0164 and 1401). |
| I41 | line | active |  | `white` |  | Decided by the owner. |
| I42 | line | warning |  | `gold` |  | Decided by the owner. |
| I43 | line | serious, crisis |  | `red-words` |  | Decided by the owner. |
| I44 | line | await |  | `cream` |  | Decided by the owner. |
| I45 | line | idle |  | `off-words` |  | Decided by the owner. |
| I50 | level | normal | `cyan` |  |  | Proposed here. |
| I51 | level | active | `white` |  |  | Decided by the owner. |
| I52 | level | warning | `gold` |  |  | Decided by the owner. |
| I53 | level | serious, crisis | `red-words` |  |  | Decided by the owner. |
| I54 | level | await | `cream` |  |  | Decided by the owner. |
| I55 | level | idle | `shade-2` |  |  | Proposed here. |
| I60 | square | normal | `cyan` |  |  | Seen. Small squares, brackets and line drawings are cyan on the film's blue screens (the 2023 remaster, captures 0493 and 0421). No gauge was seen on a blue screen. |
| I61 | square | active | `white` |  |  | Decided by the owner. |
| I62 | square | warning | `gold` |  |  | Decided by the owner. |
| I63 | square | serious, crisis | `red-words` |  |  | Decided by the owner. |
| I64 | square | await | `cream` |  |  | Decided by the owner. |
| I65 | square | idle | `shade-2` |  |  | Proposed here. |
| I80 | mark | warning | `gold` |  |  | Decided by the owner. |
| I81 | mark | serious, crisis | `red-words` |  |  | Decided by the owner. |
| I15 | caption |  |  | `ink` |  | Proposed here. |
| I16 | note |  |  | `steel` |  | Proposed here. |
| I17 | lamp | normal | `steel` |  |  | Proposed here. |
| I18 | lamp | active | `white` |  | lit | Decided by the owner. |
| I19 | lamp | idle | `off` |  |  | Proposed here. |
| I82 | key | normal | `frost` | `ink` |  | Proposed here. |
| I83 | key | active | `white` | `ink` | lit | Decided by the owner. |
| K36 | touch-ring | normal | `frost` |  |  | Proposed here. |
| K37 | touch-ring | active | `white` |  | lit | Proposed here. |
| I84 | bar-key | normal | `frost` |  |  | Proposed here. |
| I85 | bar-key | active | `white` |  | lit | Decided by the owner. |
| K33 | bar-reading |  | `frost` | `ink` |  | Proposed here. |
| K34 | bar-step | normal | `steel` | `ink` |  | Proposed here. |
| K35 | bar-step | idle | `off` | `off-words` |  | Proposed here. |
| I90 | readout | normal, active | outline `steel` | `white` |  | Proposed here. |
| I91 | readout | warning | outline `gold` | `gold` |  | Decided by the owner. |
| I92 | readout | serious, crisis | outline `red-words` | `red-words` |  | Proposed here. |
| I93 | readout | await | outline `cream` | `cream` |  | Decided by the owner. |
| I94 | readout | idle | outline `shade-2` | `off-words` |  | Proposed here. |
| I95 | gauge-readout | normal, active, warning, serious, crisis, idle | outline `shade-2` | `text` |  | Proposed here. |
| I96 | gauge-readout | await | outline `cream` | `cream` |  | Decided by the owner. |
| I97 | gauge-foot |  | outline `shade-2` | `pale` |  | Proposed here. |
| K1 | key | warning | `gold` | `ink` |  | Proposed here. |
| K2 | key | serious | `red` | `cream` |  | Proposed here. |
| K3 | key | crisis | `red`; outline `cream` | `cream` |  | Proposed here. |
| K4 | key | await | `night`; outline `cream` | `cream` |  | Proposed here. |
| K5 | key | idle | `off` | `off-words` |  | Proposed here. |
| K6 | scale-readout | normal, active | outline `shade-2` | `text` |  | Proposed here. |
| K7 | scale-readout | warning | outline `shade-2` | `gold` |  | Proposed here. |
| K8 | scale-readout | serious, crisis | outline `shade-2` | `red-words` |  | Proposed here. |
| K9 | scale-readout | await | outline `cream` | `cream` |  | Proposed here. |
| K10 | scale-readout | idle | outline `shade-2` | `off-words` |  | Proposed here. |
| K11 | series | normal | `azure` |  |  | Proposed here. |
| K12 | plate | normal | `azure` | `ink` |  | Proposed here. |
| K13 | plate | active | `white` | `ink` | lit | Proposed here. |
| K14 | plate | warning | `gold` | `ink` |  | Proposed here. |
| K15 | plate | serious | `red` | `cream` |  | Proposed here. |
| K16 | plate | crisis | `red`; outline `cream` | `cream` |  | Proposed here. |
| K17 | plate | await | `night`; outline `cream` | `cream` |  | Proposed here. |
| K18 | plate | idle | `off` | `off-words` |  | Proposed here. |
| K19 | figure |  |  | `text` |  | Proposed here. |
| K20 | heading |  |  | `title` |  | Proposed here. |
| K21 | grid |  | `shade-2` |  |  | Proposed here. |
| K22 | guide |  | `shade-3` |  |  | Proposed here. |
| K23 | leader |  | `steel` |  |  | Proposed here. |
| K24 | edge |  | `pale` |  |  | Proposed here. |
| K25 | open-key |  |  | `frost` |  | Proposed here. |
| K26 | vacant |  | `shade-1` |  |  | Proposed here. |
| K27 | stroke | normal | `cyan` |  |  | Proposed here. |
| K28 | stroke | active | `white` |  |  | Proposed here. |
| K29 | stroke | warning | `gold` |  |  | Proposed here. |
| K30 | stroke | serious, crisis | `red-words` |  |  | Proposed here. |
| K31 | stroke | await | `cream` |  |  | Proposed here. |
| K32 | stroke | idle | `shade-2` |  |  | Proposed here. |

Where a rule lists several fills, the piece's shade picks one, and the shade says nothing.

## Surfaces

A piece with no surface named is flat.

- **lit.** Nothing glows. How near white a lit piece is says how strongly it is running: a weak one is drawn toward pale blue, 40 % near white when it barely runs. Proposed here.

## Decisions

- The owner, 2026-12-25: "Yes", to all eight choices, put to him one by one with a comparison sheet and a picture of the red screen. Rules I2, I21, I22, I23, I24, I25, I31, I32, I33, I34, I35, I71, I72, I73, I74, I75, I41, I42, I43, I44, I51, I52, I53, I54, I61, I62, I63, I64, I80, I81, I18, I83, I85, I91, I93, I96.
- The owner, 2026-12-25: "Everything except push", to a list of steps of which this was one. Rules I45.

### Choices that were open

| Choice | Question | Chosen |
|---|---|---|
| O1 | How are the steps of trouble drawn? | Three steps: gold with dark words for a warning; red with cream words for something serious; the same with a cream edge, beating, for a crisis. |
| O2 | Does near white mean only that a piece is in use? | Yes. The film's white blocks at rest are left out. |
| O3 | What are the words on red? | Cream, on the red as drawn (#b80c1a, a step lighter than the film's). The film sets dark words there. |
| O4 | How does a piece look that waits on a person? | A hollow cream box with cream words, breathing slowly. |
| O5 | Is the tan console around a monitor drawn? | No. |
| O6 | Whose blue is the frame? | The designer's one light blue, for every frame. The film's deeper blues are the blocks. |
| O7 | Does an alert turn the whole screen red? | Yes. It is used only for a real emergency (see modes, alert-red). |
| O8 | Is ice this theme's name? | Yes, ice. |
| O9 | What colour is a word on the ground about something that is off? | The grey of the words on a piece that is off, in every widget. A mark or a line that is off stays dark. |

## Rules in words

- **I1.** The screen and every gap are black.
- **I2.** Every piece of every frame is one light blue: corners, bars and the solid arm.
- **I3.** The squares of a bar's strip are blues in a fixed order, closed by one salmon square. They say nothing and never change. A bar's short end piece with nothing in it is salmon too.
- **I4.** The title is steel blue words on the ground. It never takes a state colour.
- **I5.** The time is pale blue-white, like the other words on the ground.
- **I6.** The date is small print: steel blue.
- **I7.** A header block is the lightest blue with dark words.
- **I8.** A panel is a step off the ground inside a thin outline of dark blue.
- **I9.** Running text is pale blue-white on the ground.
- **I10.** A gauge's empty channel is the darkest blue.
- **I11.** A scale's ticks are a blue drawn down toward the ground.
- **I12.** A scale's numbers are small print: steel blue.
- **I13.** The end of a gauge's level has a thin white cap.
- **I14.** A lit dot is white. An unlit dot is the ground.
- **I20.** A label at rest is a blue with dark words. Labels down an arm take three blues in turn, so no two neighbours match.
- **I21.** The label of a row in use is lit: near white with dark words. How near white says how strongly it is running.
- **I22.** The label of a row with a warning is gold with dark words.
- **I23.** The label of a row with something serious is red with cream words.
- **I24.** The label of a row that waits on a person is hollow: a cream outline and cream words on the ground, breathing slowly.
- **I25.** The label of a row in a crisis is red with cream words and a cream edge, and beats between two reds.
- **I26.** The label of a row that is off is near black with grey words.
- **I30.** A value at rest is the lightest blue with dark words.
- **I31.** A value in use is lit: near white with dark words. How near white says how strongly it is running.
- **I32.** A value with a warning is gold with dark words.
- **I33.** A value with something serious is red with cream words.
- **I34.** A value that waits on a person is hollow: a cream outline and cream words on the ground, breathing slowly.
- **I35.** A value in a crisis is red with cream words and a cream edge, and beats between two reds.
- **I36.** A value that is off is near black with grey words.
- **I70.** The block that names a gauge is mid blue with dark words.
- **I71.** The block that names a gauge in use is lit: near white with dark words. How near white says how strongly it is running.
- **I72.** The block that names a gauge with a warning is gold with dark words.
- **I73.** The block that names a gauge with something serious is red with cream words.
- **I74.** The block that names a gauge that waits on a person is hollow: a cream outline and cream words on the ground, breathing slowly.
- **I75.** The block that names a gauge in a crisis is red with cream words and a cream edge, and beats between two reds.
- **I76.** The block that names a gauge that is off is near black with grey words.
- **I40.** A status line is pale blue-white while all is well.
- **I41.** A status line about what is in use is near white.
- **I42.** A status line with a warning is gold.
- **I43.** A status line about something serious or in a crisis is red words on the ground. Red is decided. That serious and a crisis share one red here is ours, on trial: he was not asked.
- **I44.** A status line about something that waits on a person is cream.
- **I45.** A status line that is off is grey, and so is any other word on the ground about what is off.
- **I50.** A gauge's level is cyan while it is in range.
- **I51.** A gauge's level is near white for what is in use.
- **I52.** A gauge's level with a warning is gold.
- **I53.** A gauge's level for something serious or in a crisis is red. Red is decided. That serious and a crisis share one red here is ours, on trial: he was not asked.
- **I54.** A gauge's level for something that waits on a person is cream.
- **I55.** A gauge's level with nothing to read is a dark blue.
- **I60.** A readout's state square is cyan while it is in range.
- **I61.** A readout's state square is near white for what is in use.
- **I62.** A readout's state square with a warning is gold.
- **I63.** A readout's state square for something serious or in a crisis is red. Red is decided. That serious and a crisis share one red here is ours, on trial: he was not asked.
- **I64.** A readout's state square for something that waits on a person is cream.
- **I65.** A readout's state square with nothing to read is a dark blue.
- **I80.** The mark where a scale's warning range begins is gold, at all times.
- **I81.** The mark where a scale's serious or crisis range begins is red, at all times. Red is decided. That serious and a crisis share one red here is ours, on trial: he was not asked.
- **I15.** The words in a bar are dark on the frame's light blue.
- **I16.** Small print beside a line of words is steel blue.
- **I17.** A lamp is steel blue while its feed has data.
- **I18.** A lamp is lit, near white, for 90 seconds after its feed delivers.
- **I19.** A lamp is near black while its feed has nothing.
- **I82.** An arm block that can be pressed has round ends and is the lightest blue with dark words. The round ends are the mark, not the colour: see control.
- **I83.** It is lit, near white, while it is the one chosen, and brighter while it is pressed.
- **K36.** The ring round a mark on a map that can be touched is the lightest blue, as a control is.
- **K37.** It is lit, near white, for the moment after it is touched.
- **I84.** A piece of a bar that can be pressed has round ends and is the lightest blue.
- **I85.** It is lit, near white, while it is the one chosen, and brighter while it is pressed.
- **K33.** A reading in a frame's bottom bar is the lightest blue, with dark words.
- **K34.** A block the amount has come up to is steel blue, as a lamp with data is.
- **K35.** A block the amount does not come up to is near black, with dim words.
- **I90.** A boxed figure on a row has near-white words in a steel blue outline. The one place where near white is not something in use, with a level's cap and a lit dot. The structure draws it so; the owner was not asked about it.
- **I91.** A boxed figure with a warning is gold, words and outline.
- **I92.** A boxed figure about something serious or in a crisis is red, words and outline. It follows the line of words (I43). No screen draws one yet and the stylesheet has nothing for it.
- **I93.** A boxed figure that waits on a person is cream, words and outline, and the outline breathes slowly.
- **I94.** A boxed figure that is off is grey in a dark blue outline. It follows the line of words (I45) and the panel (I8). No screen draws one yet. The stylesheet draws the words; the outline is still the steel blue of one at rest.
- **I95.** The boxed figure over a gauge keeps its pale words and thin dark blue outline. Its square says the state.
- **I96.** The boxed figure over a gauge that waits on a person is cream, words and outline, and the outline breathes slowly.
- **I97.** The second figure at a gauge's foot is pale blue in a thin dark blue outline.
- **K1.** A control about something with a warning is gold with dark words, like any block.
- **K2.** A control about something serious is red with cream words.
- **K3.** In a crisis it is red with cream words and a cream edge, and it beats (W4).
- **K4.** A control that waits on a person is the hollow cream box, breathing (W5).
- **K5.** A control that cannot be used now is near black with grey words.
- **K6.** The boxed figure under a zone scale is the pale blue-white of words on the ground, in the thin dark blue outline, as a gauge's figure is.
- **K7.** With a warning its words are gold.
- **K8.** Serious or in a crisis they are the red of words on the ground.
- **K9.** Waiting on a person its words and its outline are cream.
- **K10.** Off, its words are grey in the thin dark blue outline.
- **K11.** A second set of data in a drawing is mid blue, beside the cyan of the first.
- **K12.** A plate (the header of a table's column, a block of a widget's own frame) is mid blue with dark words. The blue says nothing.
- **K13.** In use it is lit, near white.
- **K14.** With a warning it is gold.
- **K15.** Serious, it is red with cream words.
- **K16.** In a crisis it has the cream edge as well, and beats (W4).
- **K17.** Waiting on a person it is the hollow cream box.
- **K18.** Off, it is near black with grey words.
- **K19.** A large figure in a drawing is the pale blue-white of words on the ground.
- **K20.** The name of a drawing or a record, on the ground, is the title's steel blue.
- **K21.** A drawing's grid is the thin dark blue of a panel's outline: the dimmest thing in it.
- **K22.** A guide line in a drawing is the next blue up.
- **K23.** A line that leads from a name to what it names is steel blue, like small print.
- **K24.** The outline of a thing drawn on the ground is pale blue.
- **K25.** The word in a control drawn as an outline is the lightest blue, the control's own.
- **K26.** An empty place in a drawing is the darkest of the blues drawn down to the ground.
- **K27.** A line, a mark or an area that shows a reading is cyan while all is well, as a level in range is.
- **K28.** In use it is near white.
- **K29.** With a warning it is gold.
- **K30.** Serious or in a crisis it is the red of words on the ground.
- **K31.** Waiting on a person it is cream.
- **K32.** Off, it keeps the thin dark blue, as a level with nothing to read does, so that nothing off looks lit.

## A piece that can be pressed

- **Mark:** A control has round ends. A piece with square ends is not pressed. Colour does not mark a control: at rest it is the lightest blue, and it takes whatever colour its state gives it.
- **Pressed:** Lit, near white, while it is pressed.
- **Focus:** A near-white outline. `white`
- Proposed here.

## What this theme draws of its own

A rule gives a piece its colour and nothing else. What follows is drawn by a stylesheet written by hand, which a screen loads after the theme: `themes/ice.own.css`, and for an alert that changes the whole screen `themes/ice.alerts.css`. An entry marked "not drawn" is on record only.

### Shapes

- **W1. A control has round ends.** A control has round ends, and nothing else has. A piece with square ends is not pressed. Colour does not mark a control: at rest it is the lightest blue, and it takes whatever colour its state gives it. That round ends mean a control, and only that, is this theme's own. Proposed here.
- **W8. The tan surround.** Not drawn. It is not drawn: the owner decided so (O5). Seen. Around each monitor the console is a black surface with tan bars, tan corner pieces and gold-khaki keys lit from behind (the 2023 remaster, captures 0493, 1509, 1368 and 0506; the 2009 disc, capture 0233). It frames the monitor and is not part of its picture.
- **W10. No small square in a corner.** The small square of the ground set into a frame's top corner is the grey look's. It is not drawn. Seen. None of the six corners of the classic screens that can be read has the small square, nor any corner of the 2002 film or of the 2021 panels; the grey look's designer left it out of his amber version of a screen whose grey version has it.

### Colours for what is no piece of the kit's

- **W2. A bar's short end piece.** A short piece of a bar with nothing in it is salmon, and says nothing. Never the piece at the corner's end of a bar: that one touches the corner and is the frame's colour. Seen. On the designer's redrawing a few small pieces are salmon among the frame's one blue.
- **W3. The order blocks stand in.** The names down an arm take the three blues of their rule (I20) in the order they stand in, whatever shade a part gave them, so that no two neighbours match. A name that is not in an arm is mid blue. Proposed here.
- **W6. Words on the ground in a drawing.** A status line follows the rules (I40 to I45). Words a drawing sets on the ground beside what they name take that thing's colour: cyan while all is well, as a level in range is. A list's small print is steel blue. Words about what is off are grey (the owner, 2026-12-25); a mark, a line or a level that is off keeps a dark blue, so nothing off looks lit. Proposed here.
- **W9. A name for a whole part of the frame.** A label in an arm that names a whole part of the frame, some rows tall, is the arm itself with a name on it, and has the frame's blue. The three blues a column of names takes by turns (W3) are meant for rows; a block three rows tall in one of them reads as a piece of its own and outweighs the screen. A name that is lit or in a state is drawn by its rule. Proposed here.

### Movement

- **W4. A crisis beats.** A block in a crisis beats between its red and a dark red, 1.2 seconds a beat, with its cream edge on. Something serious is the same red and still. A figure on the ground does not beat. Decided. The owner, 2026-12-25: "Yes", to all eight choices, put to him one by one with a comparison sheet and a picture of the red screen.
- **W5. What waits on a person breathes.** The cream outline of a piece that waits on a person fades to a third and back, slowly: 2.4 seconds a breath. Its words stay. Decided. The owner, 2026-12-25: "Yes", to all eight choices, put to him one by one with a comparison sheet and a picture of the red screen.

### States of the whole screen

- **W7. The red screen.** When: A condition band on the screen states a crisis: danger to people now, when acting on it matters more than reading anything else on the screen. For anything else grave enough for a crisis, use a notice or the row itself: that piece alone is red and the screen stays blue. A warning, a forecast or a fault never does it. The whole screen turns red. This theme's own, on trial: words on a red block are cream, where the film's are dark and hardly read; a serious piece has the cream edge, or it would look like a piece at rest; a crisis beats between red and cream; a level in range, a scale and small print are the pinkish white; controls are the pinkish white with dark words. A warning, a block that is off and one that waits on a person stay as they are. Seen. the 2023 remaster, captures 1753, 1973, 1501, 1509 and 1471; the 2009 disc, captures 1942 and 1890. Every frame, bar, corner piece and block that was a blue is red, in two reds; the block in use is cream where it was white; words on the ground are cream, the title included on one screen; pale blocks are a pinkish white. The ground stays black and a drawing of something else keeps its colours.
  - every frame, bar, corner piece and block at rest: the red
  - a gauge's empty channel, and the strip's dark square: the dark red
  - words on the ground, the title, the clock, and what is in use: cream
  - a level in range, ticks, small print, a control, a bar's short end piece: the pinkish white
  - words on a block: cream
  - a mark or a drawn part that is off: 55 % of the grey of words about what is off, over the ground

## Limits

- **L1.** About two blocks in three are blue. White and the warm colours are the rest. Seen. Counted by block, not by area, down the sidebars of three captures of the 2023 remaster (0164, 0175 and 0884): 28 blocks, of which 19 are a blue, 4 white, 3 orange, peach or brown, 1 gold and 1 pale yellow.
- **L2.** Blues run down a sidebar, and a block that is not blue most often closes it at the foot. Seen. In four of the five sidebars looked at the last block is not blue (the 2023 remaster, captures 0164, 0175, 0506 and 0884). In the fifth (0718) the warm blocks sit in the lower half and a blue ends the column. Two of the five also have a warm block higher up.
- **L3.** Two blocks side by side never share a blue, so that the shade can do its one job. Proposed here.
- **L4.** Fills are flat. Glow belongs inside a drawing and nowhere else. Seen. Blocks, bars and corner pieces are flat. Suns, a halo round a ship and a waveform glow (the 2023 remaster, captures 0164 and 1501).
- **L5.** A screen at rest shows blues, white only where something is in use, and salmon. Any gold, orange, red, pale yellow or grey on it is a state. Proposed here.
- **L6.** A picture's colours belong to the picture. The rules here colour the frame and its pieces, not what a drawing shows. Seen. A drawing keeps its own colours whatever the frame does: orange suns, a pink planet, a hostile ship in red on a blue screen, a blue ship on a red one (the 2023 remaster, captures 0164, 0166, 1366 and 1973).

## Open choices

None.
