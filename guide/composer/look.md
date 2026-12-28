The program drew your screen. This is all there is to read on it, and which
of its entries are drawn as in trouble and which as plain:

{{drawn}}

Before it goes on the wall, look at it as the person who said "{{ask}}"
would: they stand in front of it and do not see the data. Hold it against
the data, field by field, and answer with one JSON object:

{
  "missing": what they still need for that and cannot read there. The answer
    itself, the figures it was made from, the limit a reading goes by, a
    thing that is wrong and is not named, something they asked for that the
    data does not have or that a screen cannot do (ring, play, send, book)
    and the screen does not say so (that goes in `unmet`),
  "unmarked": what is drawn as plain and by the data is wrong, out of its
    range, late, missing, broken, or not begun or done when it should be. Go
    through the plain entries one by one, and hold each reading against the
    limit or the wanted value the data gives for it,
  "extra": what is there that they asked to leave out, that has nothing to do
    with what they said, or that fills a list where only a few of its entries
    bear on it,
  "screen": null when the three lists are empty. Otherwise your whole answer
    again, the same JSON object as before, with those things put right and
    everything else as it was
}

Sent again, the screen keeps to the same rules: words within their widget's
limits, readings pointed at, a list still one `each`. An entry of a list is
marked by a `state` that follows its own field (`is`, `above`, `below`) and
goes by its own wanted value where it has one; one is left out by `where`;
the entries are not written out for it.

Each list holds a few words an entry, or nothing. A good screen stays as it
is: list only what would leave the person wrong or asking, not what could
also be shown.
