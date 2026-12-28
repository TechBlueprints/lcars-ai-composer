# Colour rules: slate

> Drawn since 2026-12-25. Worked out from the look's own material: its credits designer's still, its lead designer's published pages, and eleven episodes as filmed. Every rule says whether it was decided by the owner, seen, kept from the theme as it was first drawn, or proposed. The owner decided seven choices on 2026-12-25; what is proposed was not put to him and is on trial.

Written from `themes/slate.rules.json` by `npm run colours:rules`. Change that file, not this page.

To colour a piece, say what kind of piece it is and what state it is in. The rules below give its colour. Nobody picks a colour by eye.

## What a piece is about

What a piece is about never changes its colour. Colour belongs to a row's state and to data, not to an area. Seen. On the credits designer's still every frame is grey, whatever it holds.

## Steps this theme does not have

- A piece that is `concern` is drawn as `warning`. The mildest of the kit's four steps is drawn as a warning. Seen. The look's own material tells at most two steps of trouble apart: its one strong warm colour, orange-red, and the paler salmon.
- A piece that is `serious` is drawn as `crisis`. The third of the kit's four steps is drawn as a crisis. Seen. A pure red is on the look's material too, on the ship-wide alert emblem, but it has the hue of orange-red and measures 1.15 to 1 against it: side by side the two read as one colour, so it cannot be a step of its own.

## What each colour means

| Colour | Value | Source | Means | Only on | Only when |
|---|---|---|---|---|---|
| `bg` | `#000000` | frame | Nothing: the ground, and every gap. Also the inside of a hollow piece. | screen, label, value, plate, key | any state |
| `shade-2` | `#4d5266` | frame | Structure. A grey says nothing; its shade only separates neighbours. | any piece | any state |
| `shade-3` | `#575d73` | frame | Structure. A grey says nothing; its shade only separates neighbours. | any piece | any state |
| `shade-4` | `#656b81` | frame | Structure. A grey says nothing; its shade only separates neighbours. | any piece | any state |
| `shade-5` | `#70748d` | frame | Structure. A grey says nothing; its shade only separates neighbours. | any piece | any state |
| `shade-6` | `#909ebb` | frame | Structure. A grey says nothing; its shade only separates neighbours. | any piece | any state |
| `label-1` | `#2a3040` | frame | Structure: a label at rest or off, and a block that can be pressed. | label, key, series, plate | normal, idle |
| `label-2` | `#3a4155` | chosen | Structure: the second shade of a label. | label, plate | normal, idle |
| `reading` | `#57b6e6` | frame | Live data: a reading that is fine, or the row in use. | touch-ring, label, value, line, level, square, readout, scale-readout, plate, key, stroke | normal, active |
| `light-salmon` | `#f7957c` | frame | A warning, and nothing else. | label, value, line, level, square, gauge-head, mark, readout, scale-readout, plate, key, stroke | warning |
| `orange-red` | `#e9452a` | frame | A crisis, and nothing else. It is on no frame and no piece at rest. | label, value, line, level, square, gauge-head, mark, readout, scale-readout, plate, key, stroke | crisis |
| `white` | `#ffffff` | frame | Lettering and fine detail: the cap on a level, a lit dot. As a state, what waits on a person. | cap, dot, label, value, line, level, square, readout, plate, key, stroke | any state |
| `idle-block` | `#231f20` | frame | Off: a block with nothing to show. | value | idle |
| `surface` | `#08090b` | frame | The ground of a display panel. | panel | any state |
| `well` | `#121720` | chosen | The empty channel of a gauge. | track | any state |
| `text` | `#cfd5e4` | chosen | Pale words: running text, and the words on a slate label. | text, label, key, gauge-readout, scale-readout, plate | any state |
| `ink` | `#000000` | chosen | Words on a grey or coloured block. | any piece | any state |
| `shade-1` | `#31384a` | frame | Structure: the place of something that is missing. | vacant, bar-step | any state |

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
| G1 | screen |  | `bg` |  |  | Seen. The ground of the still is black. |
| G2 | frame |  | `shade-3`, `shade-6`, `shade-5` |  |  | Seen. On the still the left frame is the third grey and the right frame the lightest. |
| G3 | strip | normal, active | `shade-2`, `shade-4`, `shade-6`, `shade-3`, `shade-5`, `shade-4`, `shade-2` |  |  | Kept from the theme as it was first drawn. |
| G4 | title |  |  | `shade-5` |  | Seen. The frame's title on the still is grey. |
| G5 | clock |  |  | `shade-6` |  | Kept from the theme as it was first drawn. |
| G6 | date |  |  | `shade-5` |  | Kept from the theme as it was first drawn. |
| G7 | header |  | `shade-6` | `ink` |  | Kept from the theme as it was first drawn. |
| G8 | panel |  | `surface`; outline `shade-2` |  |  | Seen. The still's text panel is near black inside a thin grey outline. |
| G9 | text |  |  | `text` |  | Kept from the theme as it was first drawn. |
| G10 | track |  | `well` |  |  | Kept from the theme as it was first drawn. |
| G11 | tick |  | `shade-4` |  |  | Kept from the theme as it was first drawn. |
| G12 | scale-label |  |  | `shade-5` |  | Kept from the theme as it was first drawn. |
| G13 | cap |  | `white` |  |  | Seen. On film (PIC S03E08) a gauge's level ends in a white cap. |
| G14 | dot |  | `white` |  |  | Seen. The row of dots in the still's lower bar is white and dark. |
| G20 | label | normal | `label-1`, `label-2` | `text` |  | Seen. The labels beside the still's value blocks are dark slate (#2a3040) with pale words. The second shade is chosen: the still's own second label shade, #676884, leaves pale words at 3.7 to 1. |
| G21 | label | active | `reading` | `ink` |  | Seen. On film (PIC S03E08) the row in use is one blue-green across, its code cell and its value, with dark words at 2.7 to 4.4 to 1, in three captures counted. On the credits designer's still the label beside a blue value stays slate; the still does not say that those are rows in use. |
| G22 | label | warning | `light-salmon` | `ink` |  | Proposed here. |
| G23 | label | crisis | `orange-red` | `ink` |  | Seen. On the credits designer's still one row is orange-red, label and value alike, with near-black lettering on both. |
| G24 | label | await | `bg`; outline `white` | `white` |  | Decided by the owner. |
| G25 | label | idle | `label-1`, `label-2` | `shade-6` |  | Decided by the owner. |
| G30 | value | normal | `shade-6`, `shade-5`, `shade-4` | `ink` |  | Seen. Most value blocks on the still are greys with dark words. |
| G31 | value | active | `reading` | `ink` |  | Seen. Three value blocks on the still are blue with dark words, one in each group. |
| G32 | value | warning | `light-salmon` | `ink` |  | Proposed here. |
| G33 | value | crisis | `orange-red` | `ink` |  | Seen. On the credits designer's still one row is orange-red, label and value alike, with near-black lettering on both. |
| G34 | value | await | `bg`; outline `white` | `white` |  | Decided by the owner. |
| G35 | value | idle | `idle-block` | `shade-6` |  | Decided by the owner. |
| G40 | line | normal, active |  | `reading` |  | Seen. The status lines in the still's panel are blue. |
| G41 | line | warning |  | `light-salmon` |  | Proposed here. |
| G42 | line | crisis |  | `orange-red` |  | Seen. Two lines of words in the still's panel are orange-red. |
| G43 | line | await |  | `white` |  | Decided by the owner. |
| G44 | line | idle |  | `shade-5` |  | Decided by the owner. |
| G50 | level | normal, active | `reading` |  |  | Seen. On film (PIC S03E08) a gauge's level is blue-green under a white cap. |
| G51 | level | warning | `light-salmon` |  |  | Proposed here. |
| G52 | level | crisis | `orange-red` |  |  | Proposed here. |
| G53 | level | await | `white` |  |  | Decided by the owner. |
| G54 | level | idle | `shade-2` |  |  | Kept from the theme as it was first drawn. |
| G60 | square | normal, idle | `shade-4` |  |  | Kept from the theme as it was first drawn. |
| G61 | square | active | `reading` |  |  | Kept from the theme as it was first drawn. |
| G62 | square | warning | `light-salmon` |  |  | Proposed here. |
| G63 | square | crisis | `orange-red` |  |  | Proposed here. |
| G64 | square | await | `white` |  |  | Decided by the owner. |
| G70 | gauge-head | normal, await | `shade-4` | `ink` |  | Kept from the theme as it was first drawn. |
| G71 | gauge-head | warning | `light-salmon` | `ink` |  | Proposed here. |
| G72 | gauge-head | crisis | `orange-red` | `ink` |  | Seen. On film (PIC S03E03) a station's header block is red beside pale ones; on the still an orange-red block has near-black lettering. |
| G80 | mark | warning | `light-salmon` |  |  | Seen. On film (PIC S03E08) an upright scale has five marks beside it: red from 78 to 97, salmon from 67 to 77, blue-green from 37 to 65, salmon from 20 to 36 and grey under that. Salmon is the range next to the red one, and the range under the good one. |
| G81 | mark | crisis | `orange-red` |  |  | Seen. On film (PIC S03E08) a scale has a red mark beside its top range, 78 to 97, the red of the blocks. On the still the cap above the slider is orange-red. |
| K1 | caption |  |  | `ink` |  | Kept from the theme as it was first drawn. |
| K2 | note |  |  | `shade-5` |  | Kept from the theme as it was first drawn. |
| K3 | lamp | normal, active, idle | its frame's own |  |  | Kept from the theme as it was first drawn. |
| K4 | key | normal | `label-1` | `text` |  | Kept from the theme as it was first drawn. |
| K5 | bar-key | normal, active | its frame's own |  |  | Kept from the theme as it was first drawn. |
| K44 | bar-reading |  | its frame's own | `ink` |  | Kept from the theme as it was first drawn. |
| K45 | bar-step | normal | its frame's own | `ink` |  | Kept from the theme as it was first drawn. |
| K46 | bar-step | idle | `shade-1` | `shade-6` |  | Kept from the theme as it was first drawn. |
| K6 | readout | normal, active | outline `reading` | `white` |  | Kept from the theme as it was first drawn. |
| K7 | readout | warning | outline `light-salmon` | `light-salmon` |  | Kept from the theme as it was first drawn. |
| K8 | readout | crisis | outline `orange-red` | `orange-red` |  | Proposed here. |
| K9 | readout | await | outline `white` | `white` |  | Decided by the owner. |
| K10 | readout | idle | outline `shade-2` | `shade-5` |  | Proposed here. |
| K11 | gauge-readout | normal, active, warning, await, crisis, idle | outline `shade-2` | `text` |  | Kept from the theme as it was first drawn. |
| K32 | scale-readout | normal, await | outline `shade-2` | `text` |  | Kept from the theme as it was first drawn. |
| K33 | scale-readout | active | outline `shade-2` | `reading` |  | Decided by the owner. |
| K34 | scale-readout | warning | outline `shade-2` | `light-salmon` |  | Decided by the owner. |
| K35 | scale-readout | crisis | outline `shade-2` | `orange-red` |  | Decided by the owner. |
| K36 | scale-readout | idle | outline `shade-2` | `shade-5` |  | Kept from the theme as it was first drawn. |
| K37 | series | normal | `label-1` |  |  | Kept from the theme as it was first drawn. |
| K38 | plate | normal | `label-1`, `label-2` | `text` |  | Kept from the theme as it was first drawn. |
| K39 | plate | active | `reading` | `ink` |  | Kept from the theme as it was first drawn. |
| K40 | plate | warning | `light-salmon` | `ink` |  | Kept from the theme as it was first drawn. |
| K41 | plate | crisis | `orange-red` | `ink` |  | Kept from the theme as it was first drawn. |
| K42 | plate | await | `bg`; outline `white` | `white` |  | Kept from the theme as it was first drawn. |
| K43 | plate | idle | `label-1`, `label-2` | `shade-6` |  | Kept from the theme as it was first drawn. |
| K12 | gauge-foot |  | outline `shade-2` | `shade-6` |  | Kept from the theme as it was first drawn. |
| K14 | key | active | `reading` | `ink` |  | Kept from the theme as it was first drawn. |
| K47 | touch-ring | normal | `shade-4` |  |  | Kept from the theme as it was first drawn. |
| K48 | touch-ring | active | `reading` |  |  | Proposed here. |
| K15 | key | warning | `light-salmon` | `ink` |  | Kept from the theme as it was first drawn. |
| K16 | key | crisis | `orange-red` | `ink` |  | Kept from the theme as it was first drawn. |
| K17 | key | await | `bg`; outline `white` | `white` |  | Decided by the owner. |
| K18 | key | idle | `label-1` | `shade-6` |  | Decided by the owner. |
| K19 | figure |  |  | `shade-6` |  | Kept from the theme as it was first drawn. |
| K20 | heading |  |  | `shade-5` |  | Kept from the theme as it was first drawn. |
| K21 | grid |  | `shade-2` |  |  | Kept from the theme as it was first drawn. |
| K22 | guide |  | `shade-3` |  |  | Kept from the theme as it was first drawn. |
| K23 | leader |  | `shade-5` |  |  | Kept from the theme as it was first drawn. |
| K24 | edge |  | `shade-6` |  |  | Kept from the theme as it was first drawn. |
| K31 | open-key |  |  | `shade-6` |  | Decided by the owner. |
| K25 | vacant |  | `shade-1` |  |  | Kept from the theme as it was first drawn. |
| K26 | stroke | normal, active | `reading` |  |  | Kept from the theme as it was first drawn. |
| K27 | stroke | warning | `light-salmon` |  |  | Kept from the theme as it was first drawn. |
| K28 | stroke | crisis | `orange-red` |  |  | Kept from the theme as it was first drawn. |
| K29 | stroke | await | `white` |  |  | Decided by the owner. |
| K30 | stroke | idle | `shade-2` |  |  | Kept from the theme as it was first drawn. |
| K13 | gauge-head | active, idle | `shade-4` | `ink` |  | Kept from the theme as it was first drawn. |

Where a rule lists several fills, the piece's shade picks one, and the shade says nothing.

## Decisions

- The owner, 2026-12-25, on this theme's open choices: "Slate: yes do all 6 as recommend". Rules G24, G34, G43, G53, G64, K9, K17, K29.
- The owner, 2026-12-25, told that words about what is off were too faint to read in four themes, this one among them: "Yes, fix all four". Rules G25, G35, G44, K18, K31.
- The owner, 2026-12-25, shown a zone scale whose boxed figure took its state's colour beside one whose figure stayed pale, and asked whether to take "the coloured figure": "yes". Rules K33, K34, K35.

### Choices that were open

| Choice | Question | Chosen |
|---|---|---|
| D1 | May this theme borrow a colour from another? | No. An earlier draft had an amber and three reds from the kit's Ziggy theme. They are gone. |
| D2 | Blue means both a reading that is fine and the row in use. Is that one meaning or two? | Keep both, as live data. |
| D3 | How should the label of a row look when the row has a state? | The full colour, like the row's value. There is no dimmed form of a state colour. |
| D4 | Should a control carry a mark? | No. A control is known by its place, and is brighter while pressed. A small companion square, taken as a trial on 2026-12-24, is dropped: neither the designers' stills nor eleven filmed episodes show one. |
| D5 | Do the greys and the orange-red take the lead designer's printed values? | No. They stay as measured on the credits designer's still. This replaces the choice of 2026-12-24 to take his five; they stay on record in the colour table. His own way of colouring (three greys, like beside like, orange-red as a frame's colour) is not drawn. |
| D6 | Is white and hollow right for what waits on a person? | Yes. The look gives waiting no colour, and salmon is left to mean a warning only. |
| D7 | Which of the look's two whole-screen alerts should stay? | Both, each with its own part: see L7 and L8. |
| D8 | How faint may words about what is off be? | Light enough to read: the lightest grey on a block, the fifth on the ground (G25, G35, G44). No grey was changed, and a mark, a line or a level that is off stays dark. Which of the greys is this theme's own choice. |

## Rules in words

- **G1.** The screen and every gap are black.
- **G2.** A frame is grey. Frames side by side take different greys, and the grey says nothing.
- **G3.** The squares of a bar's strip are greys in a fixed order.
- **G4.** The title is grey. It never takes a state colour.
- **G5.** The time is the lightest grey.
- **G6.** The date is grey.
- **G7.** A header block is the lightest grey with dark words.
- **G8.** A panel is near black with a thin grey outline.
- **G9.** Running text in a panel is pale grey.
- **G10.** A gauge's empty channel is a dark well.
- **G11.** A scale's ticks are grey.
- **G12.** A scale's numbers are grey.
- **G13.** The end of a gauge's level has a thin white cap.
- **G14.** A lit dot is white. An unlit dot is the ground.
- **G20.** A label at rest is dark slate with pale words.
- **G21.** The label of the row in use is blue with dark words, like the row's value.
- **G22.** The label of a row with a warning is salmon with dark words, like the row's value. Salmon's place is seen on film: on a scale's marks it lies between the good range and the red one (G80). That the label of a row takes it is this theme's own choice, on trial since 2026-12-25.
- **G23.** The label of a row in crisis is orange-red with dark words, like the row's value.
- **G24.** The label of a row that waits on a person is hollow: the ground inside a white outline, with white words. Nothing in the look's own material settles it. The look gives waiting no colour and says it in words. On film one control is drawn as a thin outline with its words in the outline's colour, and the heading of a setting that a person is choosing stands in a thin box, in the reading's blue-green.
- **G25.** The label of a row that is off keeps its slate and its words go the lightest grey, 4.9 to 1. That they can be read is decided; which of the measured greys is this theme's own. The words of a hollow key take the same grey, on or off: the choice a switch does not hold, and the letters of the arched key board.
- **G30.** A value at rest is a grey block with dark words.
- **G31.** The value of the row in use is blue with dark words.
- **G32.** A value with a warning is salmon with dark words. Salmon's place is seen on film: on a scale's marks it lies between the good range and the red one (G80). That a value takes it is this theme's own choice, on trial since 2026-12-25.
- **G33.** A value in crisis is orange-red with dark words.
- **G34.** A value that waits on a person is hollow: the ground inside a white outline, with white words. Nothing in the look's own material settles it.
- **G35.** A value block that is off is the near-black of an unlit cell, with words in the lightest grey, 6.1 to 1.
- **G40.** A line of words is blue while all is well.
- **G41.** A line of words with a warning is salmon. Salmon's place is seen on film: on a scale's marks it lies between the good range and the red one (G80). That a line of words takes it is this theme's own choice, on trial since 2026-12-25.
- **G42.** A line of words in crisis is orange-red.
- **G43.** A line of words that waits on a person is white. Nothing in the look's own material settles it.
- **G44.** A line of words that is off is the fifth grey, 4.6 to 1, and so is any other word on the ground about what is off. A mark, a line and a level that are off stay dark.
- **G50.** A gauge's level is blue while it is in range.
- **G51.** A gauge's level with a warning is salmon. Salmon's place is seen on film: on a scale's marks it lies between the good range and the red one (G80). That a gauge's level takes it is this theme's own choice, on trial since 2026-12-25.
- **G52.** A gauge's level in crisis is orange-red. It follows the row (G33). No frame shows a level in crisis.
- **G53.** A level that waits on a person is white. No screen draws one today. Nothing in the look's own material settles it.
- **G54.** A gauge with no reading has a dark grey level.
- **G60.** A readout's state square is grey while there is nothing to say.
- **G61.** A readout's state square is blue for the row in use.
- **G62.** A readout's state square with a warning is salmon. Salmon's place is seen on film: on a scale's marks it lies between the good range and the red one (G80). That a readout's square takes it is this theme's own choice, on trial since 2026-12-25.
- **G63.** A readout's state square in crisis is orange-red. It follows the row (G33).
- **G64.** A readout's state square that waits on a person is white. Nothing in the look's own material settles it.
- **G70.** The block that names a gauge is grey with dark words. A gauge does not wait on a person, so waiting leaves it grey.
- **G71.** The block that names a gauge with a warning is salmon with dark words. Salmon's place is seen on film: on a scale's marks it lies between the good range and the red one (G80). That a gauge's name takes it is this theme's own choice, on trial since 2026-12-25.
- **G72.** The block that names a gauge in crisis is orange-red with dark words.
- **G80.** The mark on a bar where its warning range begins is salmon, at all times.
- **G81.** The mark beside a scale where its crisis range lies is orange-red, at all times.
- **K1.** The words in a bar are dark on the bar's grey.
- **K2.** Small print beside a line of words is grey.
- **K3.** A lamp is its frame's own grey, whatever its source does. This theme lights nothing.
- **K4.** A block that can be pressed is dark slate with pale words, like a label at rest.
- **K5.** A piece of a bar that can be pressed is its frame's own grey.
- **K44.** A reading in a frame's bottom bar is the frame's own grey with dark words.
- **K45.** A block the amount has come up to is the frame's own grey.
- **K46.** A block the amount does not come up to is the darkest grey, with the lightest for its words.
- **K6.** A boxed figure has white words in a blue outline.
- **K7.** A boxed figure with a warning is salmon, words and outline.
- **K8.** A boxed figure in crisis is orange-red, words and outline. It follows the line of words (G42). No screen draws one yet.
- **K9.** A boxed figure that waits on a person is white, words and outline, and its outline is heavier. What was decided is white and hollow. The heavier outline is the kit's own.
- **K10.** A boxed figure that is off is the fifth grey in a dark outline. It follows the line of words (G44) and the panel (G8). No screen draws one yet.
- **K11.** The boxed figure over a gauge keeps its pale words and thin grey outline. Its square says the state.
- **K32.** The boxed figure under a zone scale has pale words in a thin grey outline while there is nothing to say, and while it waits on a person: its square says that.
- **K33.** For the scale in use its words are blue. The figure is what is read from across a room, so it says the state itself, as its square does.
- **K34.** With a warning its words are salmon.
- **K35.** In crisis its words are orange-red.
- **K36.** One that is off has words of the fifth grey, like other words about what is off.
- **K37.** A second set of data in a drawing is dark slate, the first of a label's two.
- **K38.** A plate (the header of a table's column, a block of a widget's own frame) is dark slate with pale words, like a label at rest.
- **K39.** A plate for what is in use is blue with dark words, like a label.
- **K40.** A plate for something with a warning is salmon with dark words, like a label.
- **K41.** A plate for something in crisis is orange-red with dark words, like a label.
- **K42.** A plate for something that waits on a person is hollow, like a label: the ground inside a white outline, with white words.
- **K43.** A plate for something that is off keeps its slate and its words go the lightest grey, like a label.
- **K12.** The second figure at a gauge's foot is the lightest grey in a thin grey outline.
- **K14.** The key that is chosen is blue with dark words, like the label of the row in use.
- **K47.** The ring round a mark on a map that can be touched is the fourth grey: a dark key would be lost on the map.
- **K48.** It is blue for the moment after it is touched, as the key that is chosen is.
- **K15.** A key about something with a warning is salmon with dark words, like its label (G22).
- **K16.** A key about something in crisis is orange-red with dark words, like its label (G23).
- **K17.** A key that waits on a person is hollow: the ground inside a white outline, with white words.
- **K18.** A key that cannot be pressed now keeps its slate and its words go the lightest grey, like a label that is off (G25).
- **K19.** A number drawn large on the ground is the lightest grey, like the clock.
- **K20.** The name of a drawing or a record, on the ground, is grey, like the title.
- **K21.** A line ruled across a drawing is the darkest grey that shows on the ground, like a panel's outline.
- **K22.** A quiet line of a drawing, such as a dial's rim, is the third grey.
- **K23.** A line from a thing to its name is the fifth grey, like the small print it leads to.
- **K24.** The outline of what is drawn, and its main line, is the lightest grey.
- **K31.** The word in a key drawn as an outline is the lightest grey: the key's own slate cannot be read on the ground.
- **K25.** The place of something that is missing is the darkest grey.
- **K26.** A line, a mark or an area that shows a reading is blue while all is well.
- **K27.** One with a warning is salmon.
- **K28.** One in crisis is orange-red.
- **K29.** One that waits on a person is white.
- **K30.** One that is off is dark grey, like a gauge's level with no reading.
- **K13.** The block that names a gauge stays grey for a gauge in use and for one with no reading.

## A piece that can be pressed

- **Mark:** A control is known by its shape and its place, as on the designers' screens (a pill, a pad, a key). No colour and no mark is on every control and on nothing else.
- **Pressed:** The piece is 45 % brighter while it is pressed.
- **Focus:** A white outline. `white`
- Decided. The owner, 2026-12-25, on this theme's open choices: "Slate: yes do all 6 as recommend".

## Limits

- **L1.** Colour is rare. Nearly all of a screen is grey. Seen. On the credits designer's still, greys are 94.6 % of the flat coloured area, the two blues 4.7 %, orange-red 0.5 % and salmon 0.2 %. Lettering and line graphics are not counted.
- **L2.** Fills are flat. Glow belongs inside a graphic and nowhere else. Seen. Frames and blocks on the still are flat. Only the graphics glow.
- **L3.** Orange-red says a crisis and salmon says a warning, and neither is on a frame or on a piece at rest. On the designers' own screens orange-red is also a frame's colour (43 % of frame area on the lead designer's element sheet), a title's lettering and a chosen toggle, and on film titles are salmon with nothing wrong; a screen read at a glance needs one colour kept for trouble, so here it is kept. Decided. The owner, 2026-12-25, on this theme's open choices: "Slate: yes do all 6 as recommend".
- **L4.** Words on a coloured block are dark. There is no dimmed form of a state colour and no light lettering on one. Seen. The lettering on the still's orange-red, blue and grey blocks is near-black.
- **L5.** No colour and no rule comes from another theme. Decided. The owner, 2026-12-24: "Ziggys theme is just for Ziggy. It could be informed by the other themes but not the inverse".
- **L6.** If more than about one row in five is orange-red when nothing is wrong, the threshold is wrong, not the colour. Kept from the theme as it was first drawn.
- **L7.** Two alerts change the whole screen, each brought by its own part in crisis. A notice brings the filmed one: every colour but red goes to grey, and red lines run round the frames. A condition band brings the lead designer's: the screen turns orange-red and black. Both are in themes/slate.alerts.css, which a screen loads after the theme to have them. Without it a notice or a band in crisis changes nothing but itself. While either is on, the check of a drawn screen leaves the colours alone. Decided. The owner, 2026-12-25, on this theme's open choices: "Slate: yes do all 6 as recommend".
- **L8.** The red and black alert is only for a real emergency: danger to people now, when acting on it matters more than reading anything else on the screen. In it a warning and the row in use cannot be told from a row at rest. For anything else grave enough for a crisis, use a notice, which keeps more to read. For a warning, a forecast, a fault or something to do, use no alert: the part is in warning or serious, and the screen keeps its colours. A band and a notice always say how grave they are. On trial: the owner was told, beside his answer on the two alerts, that the red and black one is for real emergencies; the rest was not put to him. Proposed here.
- **L9.** The colours are the credits still's as measured, not the lead designer's five printed values. His own way of colouring (three greys, like beside like, orange-red as a frame colour) is not drawn. Decided. The owner, 2026-12-25, on this theme's open choices: "Slate: yes do all 6 as recommend".

## Open choices

### O3. Is the label of the row in use blue like its value, or does it stay slate?

- **Today:** Blue with dark words, like the value. Film shows the row in use lit across, counted in three captures; the credits designer's still leaves the label slate beside a blue value.
- **Option 1:** Blue, like the value
- **Option 2:** Slate
- **Recommended:** Blue. It is what was filmed, and one rule covers every state: a row's state colours its label and its value alike.
