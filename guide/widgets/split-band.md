# Split band

A long band that stands for one whole thing, cut by hairlines into parts
as long as their share of it: each part with a small name, small tabs on
the band's outer edge at points along it, and one dark callout riding
that edge at the point that matters now. One band, or two of the same
whole stacked to compare. It knows no particular subject: a day, a
route, a tank, a budget.

Part: `src/widgets/SplitBand.tsx` (`SplitBand`).
Data: `split-band.schema.json`. Demos: `demo/widgets/SplitBand.demo.tsx`, drawn at
`/?screen=widgets&widget=SplitBand`.

## Does it need a model?

**Inference recommended.** Once for each kind of whole: small parts have
to be put together, since the band shows eight at most, and each part
named in a word or two. A name that does not fit its part is still said,
on lines or after a number in a key under the band, but the band is then
lower and the eye has to leave it. In a trial with five parts whose names
had 16 to 20 letters, drawn alone and beside another frame on three
displays, all 30 names were said: 18 on one line and 12 on two. With
eight parts, three of them short, three names went to the key. The
shares are arithmetic, and a whole that always has the same few parts
with short names needs no model.

## What the designer drew

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: AJ, https://ion.studio/25th-century-lcars (`LCARSII_Elements_v01_4.gif`).

One source: the lead designer's element sheet (AJ; an
animation, 2000 by 500, measured on its last frame).
It shows the pattern twice: a pair of bands whole, and a second pair
running off the picture's edge. All sizes below are in H, one band's
height (45 pixels).

| What | Measured |
|---|---|
| The pair | Two bands, each 1 H high and 14.4 H long, one above the other in a black well with round corners, set into a dark frame member. 0.2 H of ground above, between and below them. |
| A band | One pale piece with corners rounded by about 0.1 H. |
| Edge hairline | One mid-grey hairline along the whole band, 0.13 H in from its outer edge: the top edge of the upper band, the bottom edge of the lower. So the pair is a mirror about the gap. |
| Cuts | Hairlines the full height, at 0.12, 0.28 and 0.53 of the length: unequal parts. The second cut is doubled, 0.11 H apart. Both bands of a pair, and both pairs, are cut at the same places. |
| Captions | Tiny capitals (0.09 H) at the start of a part, under the edge hairline. Two parts of four carry one. |
| Tabs | Small pieces of the band's colour on its outer edge: the strip between the edge and its hairline, standing out of the band by 0.11 H more (0.24 H in all), 0.4 to 0.55 H wide, each with a tiny code. A tab ends flush at a cut. Two stand side by side with a hairline between. |
| Callout | A black box with round corners, 2.6 H long, riding the outer edge: 0.13 H outside the band and 0.62 H in. A pale cap on its outer side. A title in white capitals 0.2 H high, and three lines of tiny grey figures set to the right. It starts 0.47 H after a cut. The lower band has a smaller one, 0.38 H high, with a title only. |
| Colours | Band pale, hairlines mid grey, lettering on the band mid grey, callout black with white and grey: nothing coloured touches another colour. |
| Other | A fine dashed rule along the upper band's inner edge. |

What is taken: the band and its proportions, the mirror pair, the edge
hairline, cuts by share, tabs that end at their point and stand side by
side, the callout riding the outer edge with its cap.

What is not taken: the doubled cut and the dashed rule (no meaning could
be given to either); the well and the frame member round the pair (the
frame's body is the ground already).

## The recipe

To draw one, with H the band's height:

1. Decide the whole (a day, a distance, a volume) and its parts in
   order; every part's length is its size over the sum.
2. Draw a pale band 1 H high with corners rounded by 0.1 H. For a pair,
   a second band 0.2 H below, cut from the same whole.
3. Draw a hairline (0.022 H, the lettering colour thinned) along the
   outer edge, 0.13 to 0.16 H in: the top of a single or upper band, the
   bottom of a lower one.
4. Cut the band with hairlines of the same weight at each part's start.
5. Name a part in small capitals at its start.
6. At a point worth marking, raise a tab: the strip outside the edge
   hairline, standing out of the band by as much again, ending at the
   point, with a short code. Tabs that would overlap stand side by side.
7. At the one point that matters now, set a black box with round
   corners over the outer edge: 0.13 to 0.16 H outside, 0.62 H in, a
   pale cap on its outer side, a title 0.2 to 0.26 H high and up to
   three small lines set to the right.
8. Never let two colours share an edge: a part in another state is cut
   off by the ground, not by a hairline.

**Checked against:** a pair drawn from data of our own (a day's drive as
planned, over the day so far) set beside the designer's pair. The same:
1 H bands 0.2 H apart, mirror edges, hairline cuts at shares, tabs ending
at their points, the callout over the outer edge with its cap and its
lines to the right.

**What still differs:**

- Our lettering is to be read and his is texture. Names are 0.26 H where
  his captions are 0.09 H; tabs are 0.32 H high where his are 0.24 H.
- Our names run along the inner edge, his under the outer hairline. The
  callout covers the outer 0.62 H, so a name there would be hidden.
- Ours has states: a part can take a state's colour, with the ground
  between it and its neighbour. His bands are one pale piece.
- No doubled cut, no dashed rule, no well.

**Where it fails:** the recipe rests on one sheet by one designer, with
both pairs cut at the same places, so nothing was held back to test it
on. That the cuts stand for shares of a whole is our reading; on his
sheet they may be decoration.

## How it is drawn here

- A grid item of a frame's body. Give one band a span of two rows; give
  a pair three or four. Every size follows the height it is given, until
  H is a seventh of the band's length or 15 vh: it is always a band.
- No letters are under 1.25 vh high. What has no height for that is left
  out: tabs, the callout's lines. A name is never left out and never cut
  (the owner, 2026-12-26: words cut short are a fault; "It either needs
  to shrink text, wrap lines, or put a different bar around it"). In
  turn: one line, drawn smaller; as many lines as it needs between the
  outer strip and the inner edge, or under the callout where that lies
  over its part; and where the part has no room for it at all, the part
  shows a number and the name stands after that number in a **key** on
  the ground under the bands. Each number in the key stands on a small
  block of its part's colour. The key's letters are 2.2 vh; where the key
  would then take more than 0.36 of the widget's height they are 1.9,
  1.65 or at the least 1.4 vh. The bands are lower by the key's height.
  The number, the key, its place and its look are ours: the designer's
  sheet names no part that is too short for its name. The larger letters
  and the blocks were decided by the owner, 2026-12-28.
- A part is a value block alone in its own cell, so every theme gives
  it the same colour at rest and each state's colour.
- A tab is a piece of the part it lies on and takes that part's colour.
- What a theme draws at the start of a part in use, such as a round cap,
  stands under the outer strip, clear of the tabs, and
  the part's name begins after it.
- Hairlines are the block's lettering colour thinned; the callout is the
  ground with the theme's text colour; its small lines and its cap are
  greys.

## Colour roles

None of its own for a part or a tab: `lc-blk value` with the state's
class. The callout box is `--ground`, its title `--text` (or `--state`
when the callout has a state), its lines `--leader`, its cap `--edge`.

## What it does at the limits

| Data | What is drawn |
|---|---|
| A name too long for its part | On one line, drawn smaller, down to 0.6 of its size but never under 1.25 vh. Past that, on lines, at the largest size at which they stand in the part (down to 0.4, never under 1.25 vh). Past that, the part shows a number, without the theme's start mark, and the name stands after that number in the key under the bands, in the part's state colour if it has one. Never cut, never left out. Until 2026-12-28 such a name was left out and nothing said so. |
| Parts numbered in both bands of a pair | One key under the pair, numbered through: the upper band's first. |
| A sliver of a part | Never thinner than 0.27 H, so its cuts stay apart. Shares are then no longer exact. |
| Two tabs at one point, or close | Side by side, the later one starting where the earlier ends. The row is kept inside its part. |
| A tab on a part too short for it, or more tabs than a part has room for | Not drawn. The first of a crowded row goes first. |
| A tab the callout would cover | Not drawn. |
| A callout near the far end | Moved back until it is inside the band. |
| A callout too long for the band | Its lines are left out; then its title is drawn smaller, to half size. |
| A part of size 0 or less | Left out. More than eight parts, six tabs or two bands: the rest are left out. |
| Two neighbours in different states | 0.09 H of ground between them, not a hairline. |

## Room

At least 12 H long (about 55 vh for a band two rows high) for names and
a callout with lines. Shorter, it still draws, with more of its names on
lines or in the key, and so with a lower band.

## For the model

Use a split band when one whole divides into parts in a fixed order and
the reader should see how big each part is: the legs of a day, the
stretches of a route, what a tank's water went to. Use a pair to set two
versions of the same whole against each other (planned and actual,
yesterday and today). It is not a gauge (one level: use a level), not a
list (use rows), and not a chart of unrelated amounts.

- `parts`: two to six, in order, with `size` in one unit throughout.
  They must cover the whole: give what is left as a part of its own.
  `name` in one or two words. `state` only for a part in a state: the
  part happening now is `active`, a delay `warning`, a part not
  available `idle`.
- `tabs`: up to four marks at points worth reading: a clock time, a
  mile, "Half". `at` is the point's share of the whole, from 0 to 1;
  work it out from the same sizes as the parts.
- `callout`: at most one, at the point that matters now. `title` in one
  to three words, up to three short `lines` of figures.
- Two bands must be cut from the same whole and the same unit, or the
  eye will compare lengths that do not compare.

Example:

```json
{
  "bands": [
    {
      "parts": [
        { "name": "Drive", "size": 190 },
        { "name": "Lunch", "size": 45 },
        { "name": "Drive", "size": 130, "state": "active" },
        { "name": "Fuel", "size": 20 },
        { "name": "Drive", "size": 95 }
      ],
      "tabs": [
        { "at": 0.395, "code": "11:10" },
        { "at": 1, "code": "16:00" }
      ],
      "callout": { "at": 0.56, "title": "Now 12:30", "lines": ["212 of 410 mi", "On time"] }
    }
  ]
}
```

## Where seen, and how sure

Seen on the look's lead designer's own element sheet, twice on the one
sheet. Not found on a filmed screen. Sure of the measurements; the
meaning given to the cuts is ours.
