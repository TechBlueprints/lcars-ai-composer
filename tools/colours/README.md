# Where each colour comes from

Every colour in a theme has a recorded source. This folder holds the record
and the tool that checks it.

| File | What it is |
|---|---|
| `slate.json`, `ziggy.json`, `amber.json`, `ice.json`, `violet.json` | A theme's table: each colour, its role, and its source |
| `check.mjs` | Measures every colour the tables say came from a frame |
| `survey.mjs` | Lists the flat colours of a frame, to start a new table |
| `lib.mjs`, `frames.mjs` | The measuring itself, and reading tables and frames |
| `stylesheet.mjs` | Writes `themes/<theme>.css` from a theme's colour rules and its table |
| `rules-page.mjs` | Writes `rules/colour-<theme>.md` from a theme's colour rules |

## The three kinds of source

| `source` | Meaning | What the table records |
|---|---|---|
| `frame` | Measured from a published frame of a production | The frame, and the point it was measured at |
| `designer` | A value the production's own designer published | Who, and where the value is printed |
| `chosen` | No frame holds it, such as text on a block or a dimmed state | Why it was chosen |

A palette that someone else compiled is never a source.

## Citing a filmed frame

A frame taken from an episode or a film says where it is in the work, so
that anyone with their own copy can look. It is the frame's `cite`:

```json
"cite": { "work": "TNG", "episode": "S05E05", "time": "0:21:16" }
"cite": { "work": "NEM", "release": "2023 remaster", "chapter": 19, "time": "1:23:45" }
```

| Part | How it is written |
|---|---|
| `work` | The abbreviation the fan encyclopedias cite a series or a film by: `TNG`, `DS9`, `VOY`, `PIC`; `GEN`, `FC`, `INS`, `NEM`. `cite.mjs` has the list. A title is never spelled out |
| `episode` | `SxxEyy`, two digits each, as media libraries write it. A story in two parts may give both: `S04E08-E09` |
| `release` | For a film, which transfer, in a few words. Two transfers of one film can disagree about a colour, so a time alone does not settle it |
| `chapter` | For a film, the disc's chapter, where that is all that is known |
| `time` | Normal play time from the start of the episode or film, `h:mm:ss`, as the W3C's Media Fragments write it |

A new record gives the work, the episode or release, and the time. Frames
saved before this rule have no time: the check lists what each citation
still lacks, and anyone with the footage can add it. Where guides number a
season's episodes differently, the number is the one the series' own
publisher uses.

A page or a rule of the `ice` theme names a film frame by its capture
number, as "capture 1401". That is frame `r1401` of `ice.json` (`r` for the
2023 remaster, `o` for the 2009 disc), which holds its citation.

## Citing a designer's published piece

A picture its designer published has no time. It gives the public page it
is on, as the frame's `published`:

```json
"published": { "by": "ST", "page": "https://...", "which": "image 1 of 3" }
"published": { "by": "AJ", "page": "https://...", "image": "https://..." }
```

`by` is the maker's initials; the full names are in `NOTICE`. `page` is the
public page. `image` is the image's own address where the page serves one,
and `which` its place on the page where it does not. These are the only
links a table holds. The piece is what a colour was measured on or a part
compared against: nothing is traced or copied from it.

A theme that follows no production has no frames at all, and every colour
in its table is `chosen`. `ziggy.json` is one.

## Running the check

```bash
npm run colours:check
```

For each measured colour it reads a 3 by 3 spot at the recorded point and
fails when:

- the spot is not flat, so the point sits on an edge or a pattern, or
- the frame's colour there is not the table's value.

A JPEG may read one level off in a channel, because decoders round
differently. A PNG must match exactly. White is read as the lightest colour
that enough pixels hold, since it lives in lettering where no spot is flat.

It then lists each value a designer published beside the nearest roles in
the table, as a cross-check between two independent sources.

## Frames stay on your machine

Frames are not in the repository. A filmed frame says where it is in the work, and a designer's published piece gives its public page; where a picture of a filmed frame can be found is not recorded.
Put them in `research-local/frames/`, which git ignores, under the file name
the table gives. The table holds each frame's size and SHA-256, so the check
refuses a different file under the same name.

Without the frames the check still validates every table's shape, says which
frames it could not open, and passes. That is what CI runs. Use `--strict`
to make a missing frame a failure, and `--frames <dir>` to look elsewhere.

## Starting a table for a new theme

```bash
npm run colours:survey -- research-local/frames/<file> --rows 690
```

This prints the frame's flat colours by area, each with a point inside it.
Choose the roles from that list and record each point in a new
`<theme>.json`. Classic looks were never one fixed set of colours, so
measure several frames before settling a value.

## When to use each colour

A source says where a colour's value comes from. It does not say when the
colour may be used. That is the theme's rules file,
`themes/<theme>.rules.json`: which colour each kind of piece is in each
state, and where each colour may never go. `src/colourRules.ts` reads it.

```bash
npm run colours:css
npm run colours:rules
```

The first writes the theme's stylesheet from the rules, and the second
writes the rules as a page in `rules/`. A test fails if either is stale, if
any piece in any state has no colour or two, or if the rules use a colour
that has no source in the table here.

## Published values that are not used

`slate` draws the values measured on its frame. The table also records the
five its lead designer published, so the check can say how far each sits from
the measured role nearest to it.

## What a theme draws by hand

`themes/<theme>.css` sets colours and nothing else. A look that needs more
has a second stylesheet, written by hand and loaded after it:
`themes/<theme>.own.css` for shapes, movement and the colours of what is no
piece of the kit's, and `themes/<theme>.alerts.css` for an alert that changes the
whole screen. Each thing they draw is an entry under `own` in the theme's
rules, and is listed on the theme's page. Where one of them colours a piece
past the rules it sets `--lcars-own` on that piece (or
`--lcars-whole-screen` on the screen), and the check of a drawn screen
leaves it alone. A test holds both files to the theme's own colours.
