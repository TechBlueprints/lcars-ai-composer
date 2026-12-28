# Running text

Words shown while they are still being written, as in a chat: each comes
in at the end as soon as it is known. The letters begin large and step
down as the text needs more room; then the lines move up. For what a
language model is answering, a report as it is taken down, a translation.
It knows no particular subject.

Part: `src/widgets/RunningText.tsx` (`RunningText`).
Data: `running-text.schema.json`. Demos: `demo/widgets/RunningText.demo.tsx`, drawn at
`/?screen=widgets&widget=RunningText`.

## Does it need a model?

**Inference required.** Each time: its words are being written as it
shows them, by a model that answers, translates or takes down speech.
Words that are already known belong in a notice or in numbered lines.

## Where it comes from

No picture. The owner, 2026-12-27: "When an LLm is streaming in text to
the display to show something specific, it should stream in as it knows
the words, just like it would in a chat interface", and "the LCARS UI
needs the ability to stream in words like this, probably scrolling them
up or autoresizing the text area for a message from an LLM". The rest is
ours.

## How it is drawn here

- Over the rows it is given, from their top left corner, so a word stays
  where it came in while more are added.
- Letters of 9, 7, 5.6 and 4.4 vh, a line 1.3 of them high: the largest
  that holds the text so far. Within one text they only get smaller.
- At the smallest, the lines move up, a whole line at a time: none is cut
  at the top or the foot. A line moves up only when there was time to read
  it, 16 characters a second, because a model writes several times faster
  than that (41 words in 0.7 s, measured). New words then wait below the
  foot. A finger moves the text too, and then it stays where it was put.
- While more is coming a block stands after the last word, as high as the
  capitals, and swells once in 1.2 s. It never stands alone on a line.
- A text that stopped before its end says `Message incomplete` under it.
- No word is cut. One longer than a whole line at the smallest letters is
  broken over two.

## Colour roles

The words are `--text`; the block a reading's colour, `--reading`; the
words under an incomplete text a warning's, `--state-words`. The frame
round it is about `generate` where a model wrote the words.

## Room

Least 2 rows and 34 vh. A frame over a whole screen holds about 750
characters before its lines move up.

## For the model

It is not offered to a model that describes a whole screen: its words are
not known when the description is written (`src/composer/names.ts`). A page
puts it up and feeds it.

- `text`: plain words, no markup. Lines are broken by the part itself; a
  line break is for a new thought.
- `state`: `growing` while more is coming, `broken` when it will not come.
- Give each new text a `key` of its own, so that it begins large again.

```json
{ "text": "Rain reaches the lake at about three and stays until", "state": "growing" }
```
