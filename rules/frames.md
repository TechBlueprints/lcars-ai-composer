# How frames face, close and divide

A frame is an arm between two bars: it opens to one side. This page says
which side, when a frame has both its bars, and what stands between two
frames. The colour rules say nothing of this, and it holds in every theme.

The rules were counted on saved pictures of the looks the themes are made
from: 204 pictures, 43 different screens that show at least one whole
frame, and 102 frames on those (17 in the grey look, 40 classic, 26 from
the 2002 film, 19 from the 2021 flat art). The pictures and the table
that names them are kept outside the repository.

Two words. Two frames are **back to back** when their arms stand together
inside the screen and each opens toward the screen's edge. They are
**face to face** when their arms are on the outside and they open toward
each other.

## Does it need a model?

The three levels and the test that tells them apart are on [the widgets'
list](../guide/widgets/README.md#does-a-widget-need-a-model). The layout
a program makes by itself has its level on [the composer's
page](../guide/composer/README.md#does-it-need-a-model).

- *Frame* (`Frame`, `ArmBlock`, `Seg`). **Procedural.** The arm, the
  bars and the blocks are drawn from names and from how many rows the
  contents take, at widths set below.
- *Facing and closing* (`arm`, `top`, `bottom`). **Procedural.** Which way a
  frame opens and which bars it has follow from where it stands and what
  stands beside it, by rules 1 to 7.
- *Bottom bar* (`foot`). **Procedural.** It takes one reading of the
  whole area, such as the age of the data, a count or the time left, and
  which one is settled when the frame is made. Rule 13 says what belongs
  there and what does not.
- *Fixed layout* (`Panel`, `frameRows`). **Procedural.** A person places
  every frame once, and only the readings change.
- *Reactive layout* (`allocateRows`). **Procedural.** Each frame says
  how many rows it needs, wants and can use, and arithmetic shares them
  out again whenever the data changes.

## The rules

1. **Back to back divides; face to face holds.**
   - Two frames side by side that hold two different things stand back to
     back. *Seen:* 14 screens with 16 such pairs; on 12 of the 14 each
     side holds its own thing.
   - A pair of brackets stands face to face round one thing: a picture, a
     scan, a graph, a block of figures. *Seen:* 16 pairs on 11 screens;
     14 hold one thing.
   - *Against, or not settled:* two face-to-face pairs hold more than one
     thing, and two walls of panels give every frame the same hand. So
     frames that face each other across a whole screen of different
     things are seen twice, against twelve times for back to back.
2. **A frame that stands alone has its arm at the screen's outer edge, on
   the left.** *Seen:* 14 screens with one frame; the arm is on the left
   on 13.
3. **Controls and codes go in the arms of a pair.** Where two frames are
   back to back, what a person presses or reads off as a code stands in
   the arms between them. *Seen:* at least 7 of the 16 pairs.
4. **A whole thing closes top and bottom; a bar is left off only where
   something else closes that side.** Of the 102 frames, 62 have both
   bars, 17 a top bar only, 14 a bottom bar only, and 9 cannot be read.
   Every bracket of a face-to-face pair has both. A bottom bar is drawn
   where it says something or frames what is above it; where it would do
   neither it may be left off, in the one way seen that this kit builds
   (rule 5). *Decided* by the owner, 2026-12-25, shown two stacked
   sections joined into one shape: "I wouldn't say that it needs to close
   with a bar under it unless that bar is used to provide information or
   framing on the above area."
5. **Header over body is the older looks' way to stack two sections.**
   One arm, broken once: the upper frame turns into a bar at its foot,
   the lower one starts with a bar at its head, and the two bars run side
   by side with a thin gap. The top of the header and the foot of the
   body are left open. *Seen:* 10 times on 9 screens, all classic or from
   the 2002 film. *Not seen* in the grey look or the 2021 flat art, which
   stack frames that each close on their own.
6. **Frames are divided by their own parts, never by a line.** Between
   two frames side by side stand their arms and a gap (16 of 16 pairs).
   Between two stacked sections stand one's bottom bar, a gap and the
   other's top bar (12 times). A thin line standing free between two
   frames is seen nowhere.
7. **A divider is a piece inside one frame**, between two parts that
   share it. *Seen* 11 times, three ways: a bar as thick as the frame's
   own, which often carries what picks between the parts or names them
   (4); a thin outline round each part (3); a gap and nothing else (4).
   *Not settled:* which of the three is used when.

Three more, about what stands in a frame's bars and arm:

8. **A title set into a bar stands at the bar's far end from its
   corner**, with only a cap beyond it. *Seen:* 11 of 12 title bars; the
   cap is 0.66 to 1.5 bar heights long. Where a title or a clock does
   stand next to a corner, no sample has less than about four corner
   radii of straight bar between them.
9. **Each name once.** A screen called what its first frame is called has
   that name once, as the screen's title.
10. **A name for a whole part of a frame is the arm itself.** A block in
    the arm that names a part some rows tall is not one of a column of
    row names: it is the arm with a name on it. A theme whose row names
    take colours by turns gives it the frame's own colour, or one tall
    block outweighs the screen.

Three more, about the arm's width and what the bottom bar is for:

11. **A frame's arm may be two bands that turn each corner together.**
    The outer band is the frame's colour. The inner band is the same
    colour half way down to the ground, never a second colour: a colour
    is a meaning, and the second band means nothing of its own. They are
    a hairline apart (0.3vh). *Seen* only in the grey look: 18 such
    frames on 12 of 82 screens; in 5 of the 18 the outer band is the
    darker one. One flat drawing, measured to a pixel, has bands of 47
    and 45 px with 2 px between, each with a thin bar of its own (16 and
    11 px), broken twice across both at the same heights.
    - **Sizing.** *Decided* by the owner, 2026-12-25 and 26: "The ratio
      should never be less than 1.8:1 unless specified by a person", of
      "Two bands, one frame". The wider band is at least 1.8 times the
      narrower. A frame drawn nearer than that names the person who said
      so, and nothing that arranges screens may set that. The outer band
      is the wide one here, because it holds the arm's blocks and their
      words, which need the frame's full colour behind them.
    - **Each band has its own bar.** The outer band's bar is the bar and
      holds the names. The inner band's is a thinner strip under it at
      the top and over it at the foot, 0.6 of it. Each band is two to
      four times its own bar, which beside a 4.4vh bar leaves an arm of
      15.1vh to 27.7vh for both; 21.3vh is the usual one.
    - **They break together**, at the same heights, by a block's gap, and
      neither ever breaks alone. A block in a state takes its stretch of
      the inner band with it.
    - **Corners.** The inner band's outer corner follows the outer band's
      inner one, a hairline inside it.
    - *Not built:* a block that stands on the top bar, as the drawing
      has; a frame with two bands that is open at one end (rule 5).
    - **When to use one** (*proposed 2026-12-26, waiting for the owner's
      yes*). The 18 frames counted are all in the grey look; none is on
      the 36 screens of the older, film-blue and animated looks. They do
      not show that two bands mark a section as more important: panels of
      equal size stand side by side with one band and with two, and on
      one screen the big red frame has one. Nor are they a mark of alert:
      three frames seen both calm and in red alert have two bands in
      both. One frame does go from one band to two in red alert, which is
      too little for a rule. So, proposed: it is a look, not a signal. It
      is used in the grey look only, where a person asks for it, and
      never as the only sign that something matters or is wrong; colour
      and words say that.
12. **Every arm on a screen is one width.** *Decided* by the owner,
    2026-12-26: "I've said many times they should be the same width". The
    saved screens do not agree with each other on this: of nine pairs of
    frames side by side, two have arms about alike and the others are
    plainly unequal. So it is the owner's word and not a count. The width
    is 11 units of 100 to the screen's height, 2.5 of a 4.4 bar.
13. **The bottom bar is the first place for what is said of the whole
    area**: how long it stays, how old it is, a count, a credit, how far
    along something is. Rows are for the area's contents. *Decided* by
    the owner, 2026-12-27, of a message's time left drawn as a row above
    the bar: "Couldn't the timer and the countdown bars have gone into
    the bottom bar", and "should have encouraged to use the bottom bar
    for this type of thing I think".
    - A short reading there is a segment of the bar, after a short lead.
      An amount that runs down or fills is a row of blocks after it, lit
      up to where it is, each saying the amount it ends at.
    - *Not the answer.* What was asked for, what must be done and the
      time to do it by stand in the frame, large. The bar's words are
      small and are read second.
    - *Nothing in a bar is cut.* Where room is short the blocks stand for
      more each, then go; then the words are smaller, then on two lines.
    - *What the program has to say comes first.* An entry that is gone or
      old data keeps the bar; the reading stands beside it only where
      both fit.
    - It gives a bar more to inform with. It does not put a bar on a
      frame that has nothing of the kind to say (rule 4).
    - What a finger presses stays out unless it is small: the bar is thin.

And two that hold for what stands in a frame:

- **No words are cut.** A name, label or figure that is cut off, or that
  ends in "…", is a fault on every screen and in every widget. *Decided*
  by the owner, 2026-12-26: "It either needs to shrink text, wrap lines,
  or put a different bar around it. shrinking text could be reducing
  words, abbreviation, or a smaller font." The practice here, which is
  ours: more lines first, then smaller letters down to the smallest that
  can be read, then a wider box. No widget abbreviates or drops words on
  its own. One thing does shorten: where a model's answer points at a
  name in the data and the name is longer than its place, the composer
  draws the first whole words that fit, never part of a word and never
  an ellipsis ("Northernmost Upper Terrace Reserve" in a place of 24
  letters reads "Northernmost Upper"). The name stays whole for a thing
  in trouble, and for two things whose shortened names would read the
  same. *Decided* by the owner, 2026-12-28, of long names drawn whole:
  "I think they should generally be shortened unless critical." That a
  thing in trouble is what is critical is our reading.
- **A map lies under its frame.** *Decided* by the owner, 2026-12-27:
  "the map should fill the area, and be wrapped under the column and
  bars". The bars, the arm and the corners are drawn over it, so it is
  seen up to their inner edge with no margin; what stands on it keeps to
  the part that is seen. Whose map it is stands in the frame's bottom
  bar, whole. Where there is no bar to say it, or one too short, the
  credit stays on the map, in the field's lower left corner. It is never
  left out and never cut.

## How the kit follows them

| Rule | In the kit |
|---|---|
| 1, 2 | `Frame` takes `arm="left"` or `"right"`. A described screen (`ComposedScreen`) turns the first of several columns to the right, so that its arm meets the next column's, and gives one column alone its arm on the left. `FacingArms` is the pair of brackets round one thing; a described frame asks for it with `facing`. |
| 3 | `KeyBlock` is a key in an arm, and with `on` it is the chosen one and stays lit. A described frame has `keys`: a key to a row, above the name of the part beside them. |
| 4, 5 | `Frame` takes `open="top"` for a header and `open="foot"` for the body under it, in one `LcarsStack`. At an open end the arm runs straight on to the edge and what the bar would hold stands there as words; the two bars that meet are a block's gap apart. `ComposedScreen` draws any two frames that are a whole column this way in the `amber` and `ice` themes, and where a description names the pair (`over`); the body keeps its bottom bar where that has something to say. The other themes close every frame. A caller with a theme of its own says which with `paired`. |
| 6 | `LcarsScreen` and `LcarsStack` put a gap between frames and draw nothing in it. |
| 8 | `RAIL_LEAD` is the run of bar before a title that must stand by its corner, `RAIL_END` the run after a clock, and `RAIL_CAP` the block that closes a bar beyond a title or a clock at its far end. |
| 9 | `ComposedScreen` leaves a frame's caption empty where the screen's title says the same. |
| 10 | `ArmBlock` takes `slab`. The amber, ice and violet themes give such a block the frame's colour; the others draw it as any name. `ComposedScreen` sets it on a name three rows tall or more. |

| 11 | `Frame` takes `bands`, the wider band against the narrower, and `bandBy`, who asked for less than `BAND_LEAST`; `BAND_ARM` is the arm for both and `BAND_BAR` the inner bar's share of the bar. The `BandFrame` widget is such a frame with its blocks. A model that describes a screen is not offered it. |
| 12 | `ARM_UNITS` (`src/composer/geometry.ts`) is the arm of every described screen. `SIDE_ARM`, the same width, is what a `Frame` has where its author gives no `armWidth`. |
| 13 | A described frame has `foot`: a reading of at most 28 letters, and with `run` an amount of a known whole. On a page of one's own it is a `Seg` with the class `reading`, and `run` for the blocks. |
| No words are cut | `useWords`, `fitWords` and `shareWords` (`src/widgets/fit.ts`) wrap and shrink words to their box, and `BarWords` does it in a bar. |
| A map under its frame | `LiveGround`, when it stands in a `Frame`. |

The check of a drawn screen (`auditLcars`) holds every frame's arm to at
least twice its bar and at most four times, at an open end as at a closed
one, and counts the words at an open end as words on the ground, not as a
caption in a bar. A frame with two bands is held band by band, each to its
own bar; and the check reports one whose wider band is less than 1.8 times
the narrower with nobody named, or whose inner band is not the frame's own
colour half way down.

A picture has a thin outline with nothing between it and the picture, and
under a strip the strip is its top edge: `MovingPicture` under a `Strip`,
and the `PicturePanel` widget. *Decided* by the owner, 2026-12-25, of a
picture on a console: "the border doesn't have padding on the inside, it
surrounds the photo", and "it should be directly attached to the top bar
if there is one, no padding".

A picture under a strip is one piece with it, and the piece's two top
corners are rounded as the inside of a frame's corner is, the curve where
a frame's bar meets its arm: `PictureCard`, and every card of the
`PictureBoard` widget. The foot stays square, and so does a picture with
no strip. This is the kit's own and has no film or show reference.
*Decided* by the owner, 2026-12-28: "the top corners should be rounded at
the same angle as the arms", and, shown them with the corner's outside
curve, that the curve "should match the inside of the elbow rather than
the outside".

The small square of the ground in a frame's top corner is the grey look's
alone: no corner of the classic screens that can be read has it, nor any
of the 2002 film or of the 2021 panels. Only the `slate` theme draws it.
