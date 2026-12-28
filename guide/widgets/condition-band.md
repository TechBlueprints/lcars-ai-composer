# Condition band

A band across a frame that states one condition the whole screen is
under, in a few words: its words in the band, and ticks that spread from
the words to both ends, one at a time and thinner as they go, then clear
and start again. It knows no particular condition: a storm warning,
quiet hours, a generator running, a departure in twenty minutes.

Part: `src/widgets/ConditionBand.tsx` (`ConditionBand`).
Data: `condition-band.schema.json`. Demos: `demo/widgets/ConditionBand.demo.tsx`, drawn at
`/?screen=widgets&widget=ConditionBand`.

## Does it need a model?

**Procedural.** The conditions a screen can be under are written down
beforehand, each with its words and its state, and the data says which
one holds. *Our judgement:* a condition nobody foresaw needs a model to
word it, but whether it is a `crisis` is safer left to a rule, since
that can turn the whole screen red.

## What the designer drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/25th-century-lcars (`LCARS_II.gif`).

One source: the lead designer's own animation of a screen going into an
alert (AJ; 1400 by 788, 349 frames at 24 a second).

| What | Measured |
|---|---|
| Where it is | Across the whole screen, in the gap between the upper and lower groups of pieces. In the normal state that gap is empty ground. |
| The band | 51 pixels high. A hairline of the ground, 2 pixels, runs its whole length 8 pixels in from the top edge and another 10 in from the bottom. |
| Words | Three words in capitals, dark on the band's colour, as high as the ticks. They stand where the screen's two halves meet, which is left of the band's middle. |
| Ticks | Dark, 21 pixels high (0.41 of the band), one every 17 pixels (0.33) on both sides. The one nearest the words is 15 pixels wide (0.88 of its pitch). Each one after is about 0.8 pixels thinner, to 5 pixels at the thirteenth; after that about 0.3 thinner each, to 2 pixels at the twenty-third. |
| How many | 13 on the short side and 23 on the long side: as many as fit. |
| Motion | A tick appears every 3 frames on the short side. The long side adds ticks faster, so that both sides reach their ends together, 14 steps (1.75 s) after the first. Then the band clears and starts again. A new tick fades in over one step. |
| Colour | Two colours only: the alert's red and black. |

What is taken: the band with its two hairlines, the words, the ticks'
height, pitch and taper, both sides finishing together, and the 1.75 s
cycle.

What is not taken: the far ticks lean more and more (his screen is seen
at an angle); a new tick fades in (ours appears whole); the words stand
off centre.

## The recipe

To draw one, with H the band's height:

1. Fill a band the full width of the frame's body, one row high, in the
   colour of the condition's state, with the state's dark lettering
   colour for everything on it.
2. Draw two hairlines of the ground along its length: one 0.16 H down
   from the top, one 0.19 H up from the bottom, each 0.035 H thick.
3. Set the words between them in capitals 0.41 H high, in the middle of
   the band, with 0.33 H clear on each side.
4. On each side lay ticks 0.41 H high from the words outward, one every
   0.33 H, as many whole ones as fit.
5. Tick number i (0 nearest the words) is `0.88 - 0.048 i` of its pitch
   wide up to the thirteenth, then `0.30 - 0.017 (i - 12)`, and never
   under 0.11. Each tick stands at the side of its pitch nearer the
   words.
6. Reveal the ticks outward in equal steps so that both sides finish
   86 % of the way through a cycle of 1.75 s, hold, clear, and repeat.

**Checked against:** the designer's frame with every tick out, beside
our "Quiet hours" band at 45 pixels high, both counted the same way. His
(51 high): pitch 17 to 18, widths 15 down to 2 over 23 ticks, 5 at the
thirteenth, 29 between the hairlines. Ours: pitch 14 to 15, widths 12
down to 2 over 22 ticks, 4 at the thirteenth, 29 between the hairlines
(so our hairlines stand a little nearer the edges than his).

**Where it fails:** the recipe was written from one animation of one
screen, and there is no second picture of such a band to hold back. The
step from 0.048 to 0.017 at the thirteenth tick may be the camera angle
and not the design. A band under about 14 H wide has no room for ticks
beside long words, and is then a plain bar with words.

## How it is drawn here

- A grid item of a frame's body, one row high, or two for a tall band.
  Given more it stays two rows high, 13 vh at the most, in their middle.
- Words, ticks and hairlines begin after whatever a theme draws at the
  start of a block in some state, such as a round cap on one in use.
- It is a value block, so its colour and its lettering are the theme's
  for the state. *Ours:* it takes any state. The designer's is an alert
  only.
- *Ours:* `ticks: "still"` shows every tick and moves nothing;
  `progress` fills the ticks to a share of the way to each end and does
  not cycle; `at: "start"` puts the words at the start and runs all the
  ticks one way.
- The designer's alert also recolours the whole screen to two colours,
  with ground and pieces swapped. In the slate theme a band in state
  `crisis` does that to the screen it is on, where the screen loads
  `themes/slate.alerts.css`; `serious` does not. The amber theme does it
  too, in its own way, where the screen loads `themes/amber.alerts.css`:
  every piece at rest turns red and what is to be read is pale. So does
  the ice theme (`themes/ice.alerts.css`), with cream words. The ziggy
  and violet themes have no such alert: in violet's look an alert does
  not recolour a screen.

## Colour roles

None of its own. The band is `lc-blk value` with the state's class, the
ticks are the block's lettering colour, and the hairlines are `--ground`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| Words too long for the room | The ticks give way first, down to none. Then the words are drawn as small as they must be, and are never cut. |
| 32 characters in a band 30 H wide | Fits at full size with a few ticks. |
| No `state`, which its data must give | Drawn as `warning`, never as `crisis`: nothing turns the whole screen red by being left out. |
| `ticks: "none"` | Words only, in the middle or at the start. |
| `progress` 0 | No ticks. `progress` 1: every tick. |
| A wide band | At most 60 ticks a side; past the twenty-ninth they are all 0.11 of a pitch. |

## Room

One row of a frame, the full width of its body. At least 20 H wide for
ticks to read as a run. In a band one row high the longest words, 32
characters, need about 33 vh to keep their full size, and 20 vh to be
read at all.

## For the model

Use a condition band for one condition that holds over everything else
on the screen right now. One band on a screen, two at most. It is not a
row of a list, not a title, and not a place for a reading or a sentence.

- `text`: two to four words naming the state: "Storm warning", "Quiet
  hours", "Generator running". No verb in the future, no figure that
  changes every minute.
- `state`: how grave. Always give it, `normal` too. `crisis` only for a
  real emergency, danger to people now, because in the slate theme it turns
  the whole screen red, and no warning on the screen can
  then be told apart. A crisis that is not one goes in a notice.
  `serious` for a grave condition that is no emergency, `warning` for
  take care, `active` for something under way, `normal` for a plain
  standing condition, `await` when a person must act, `idle` for
  something off.
- `ticks`: leave out for a condition that is live now. `still` for one
  that simply holds (quiet hours). `none` for `await`.
- `progress`: only when the condition has a known course, as a share
  from 0 to 1 (a countdown: time gone over time in all).
- `at`: leave out. `start` only in a narrow frame.

Example:

```json
{ "text": "Storm warning", "state": "crisis" }
```

```json
{ "text": "Leaving in 20 minutes", "state": "active", "progress": 0.6 }
```

## Where seen, and how sure

Seen once, on the look's lead designer's own page, in an animation he
made of an alert. The filmed series shows a different alert (an emblem
panel and a strip of slanted ticks). Sure of the measurements; not sure
the form was ever used on screen.
