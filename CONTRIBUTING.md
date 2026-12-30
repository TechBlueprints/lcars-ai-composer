# Contributing

This project has rules about where things come from. They are what lets the
whole repository stay under one licence, so they are checked before anything
is merged.

## Original work only

- Write the code, styles and documents yourself, for this project.
- A contribution is never a copy or a trace of another work. Not of a
  production's screen, not of a designer's drawing, not of another project's
  code or pictures. Nothing is drawn over a picture, redrawn line for line
  from one, or carried over as a file, a path or a block of code.
- What a source may give is what can be said in words and numbers: what a
  part is for, how many pieces it has, a proportion, an order, a colour's
  value. The part is then drawn from that, by you, for this kit.
- When the part is finished, compare it with the public work it resembles,
  and record on its page what it was compared against and how it differs.
  The work is the yardstick held up afterwards, never the pattern cut
  round. [Every colour has a recorded source](#every-colour-has-a-recorded-source)
  says how a work is cited.
- A part need not resemble any work. A widget or a larger part that was
  designed here, for a use the kit has, is welcome with no film or show
  reference at all. Its page then says so in plain words (under "Where it
  comes from": the design is ours, it has no reference), and says which of
  the kit's own pieces and rules it is made of.
- Do not copy from another LCARS project, template or stylesheet, whatever
  its licence. Reading one for ideas is fine. Carrying its code, its class
  names or its colour values here is not.

## Nothing from the productions

- No artwork, screenshots, traced graphics, logos, footage or sounds from
  any show or film.
- No font files and no sound files at all, from anywhere. `npm run
  check:files` fails on them.
- An image belongs in `docs/screens/` and shows this kit's own screens.
  Nowhere else, and nothing else.

## A part earns its place by use

Not every screen design seen in a production is a good experience for the
person in front of it. Many were drawn to be glimpsed behind an actor: rows
of numerals that count nothing, labels that name nothing, shapes that fill
room. This kit is made to be used. A part is here only where it tells a
person something or lets them do something, and does it at least as well
as a plainer part would. Having been on a screen is not a reason to add it.

- Where a source shows something that means nothing, the part's page says
  so and leaves it out, or gives it a meaning and marks that meaning as
  ours.
- A part that is only a look says so on its page, and is used only where a
  person asks for it.
- A proposed part comes with what a person reads from it or does with it
  that the parts already here do not give them.

## Names

- Name a part for what it is: frame, arm, bar, gauge, handheld. Do not use a
  production's own name for a device, a ship or a system.
- A theme measured from a production is named for a colour, such as `slate`
  or `amber`. Its description says which production it was measured from,
  by its abbreviation.
- `ziggy` is the one theme named for something else. It is not measured from
  a production: it is the look of the author's own persona (see NOTICE), and
  no other theme takes a colour or a rule from it.

## Every colour has a recorded source

A colour in a theme is one of three things:

- measured from a published frame of a production, with its sample point
  recorded in `tools/colours/`,
- a value the production's own designer published, or
- chosen for the kit because no frame holds it, such as text on a block or
  a dimmed state, with the reason recorded.

A palette that someone else compiled is not a source. `npm run
colours:check` measures the first kind again; see `tools/colours/README.md`.

A theme need not follow a production. `ziggy` is the author's own look: it
has no frame, and every one of its colours is chosen, with the reason
recorded. A theme of your own is the same.

A filmed frame is cited by where it is in the work, never by where a picture
of it can be found: the work's abbreviation, the episode and the time, as
`TNG S05E05 0:21:16`, or for a film the release and the time, as
`NEM (2023 remaster) 1:23:45`. A new record gives all of it. A title is not
spelled out, in a record or on a page: the abbreviation finds the work.

A designer's published piece is cited by the maker's initials and the
address of the public page it is on, with the image's own address or its
place on that page. The piece is what a part or a colour was compared
against; nothing is traced or copied from it. Full names are in `NOTICE`
and the README's credit, and nowhere else. Two makers may share initials: the address settles it.

## Every theme has rules

- A theme is a rules file, `themes/<theme>.rules.json`. It gives every kind
  of piece one colour in every state it can be in, and says for each rule
  whether it was seen in the production, decided, proposed, or kept.
- `themes/<theme>.css` and `rules/colour-<theme>.md` are written from it, by
  `npm run colours:css` and `npm run colours:rules`. Do not edit them.
- `src/lcars.css` holds the structure and names no colour. A part never names
  one either: it says its state and what it is about.
- A widget (`src/widgets/`) draws lines, marks and words that are in no
  block. It takes their colours by what they are for, from the list `ROLES` in
  `src/pieces.ts`: a tick, a reading, a state. It never names a theme's own.
  It comes with demos, a page and a schema (`guide/widgets/`), and `npm run
  widgets:index` lists it. The page says first whether a program can drive it
  or it needs a model ([the test](guide/widgets/README.md#does-a-widget-need-a-model)).
- No words are cut, and none ends in "…" ([frames.md](rules/frames.md)). What
  does not fit stands on more lines, then in smaller letters, then in a wider
  box. `useWords`, `fitWords` and `shareWords` in `src/widgets/fit.ts` do it for
  a block or a mark, and `BarWords` in a bar.
- A box made wider or higher for its words is sized from the data, or from the
  room round the whole widget, never from a measure that the box itself
  changes. Two sizes that follow each other never come to rest: the widget
  jumps between two layouts for as long as it is on the screen, and the check
  may see only the good one. Draw a doubtful screen many times over.
- A change to a part, or to how a theme draws one, is looked at on the demo's
  three screens, and its widgets, at 1920 by 1080 in every theme, and
  `lcarsAudit()` in the browser's console finds nothing.

The frames themselves are never committed. Keep them in `research-local/`,
which git ignores. The only links in the repository's records are the
public pages of designers' published pieces.

## Licences

- Everything in the repository is under Apache 2.0.
- Anything the kit depends on when it runs must be under Apache 2.0, MIT,
  BSD or ISC terms. A package that is only a typeface may be under the SIL
  Open Font License: the kit names it, and never holds or ships it.
- Nothing under a GNU licence (GPL, LGPL, AGPL) may appear, even as a
  development tool. Nothing under a non-commercial licence either.
- The kit names no map and brings in no map library: `LiveGround` is handed
  both by whoever uses it. Leaflet is installed here as a development tool
  only, so that the demo can draw a live map when its address names one and
  so that the part is held to the real library's types. A test keeps the
  source free of any address and of any import but React and its own files.
- `npm run check:licenses` reads the lockfile and enforces this. It also
  lists development tools under any other licence, so they stay visible.

## Before you open a pull request

```
npm run check
```

A change to a part, a widget, a theme or the check itself is also looked at
as drawn. This needs Chrome on the machine:

```
npm run demo:build && npm run screens:check
```

It draws every screen of the demo in all five themes and ends with a fault
where the check finds anything. A new widget, or one whose drawing changed,
gets its room measured again: `npm run room:sweep -- --widgets=name`, the
entry in `src/composer/room.json` by hand from what it prints, then `npm run
room:verify -- --widgets=name`.
