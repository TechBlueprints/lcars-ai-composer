# The answer

A program places what you choose: you give no sizes and no positions.

```
{
  "title": the screen's name, 1 to 3 words, 20 characters at most,
  "frames": [            1 to 6 frames, each about one thing
    {
      "id": a short word,
      "title": the frame's name, 24 characters at most,
      "about": one of the words above,
      "matters": 1 for the one the screen is about, 2 for what belongs, 3 for if there is room,
      "foot": { "text": what its bottom bar says of the whole frame, 28 characters at most, "run": { "now": the amount now, "of": the whole, "unit": 5 characters at most } },
      "widgets": [       1 to 3 widgets, top to bottom
        { "widget": a name from the list, "label": the part's name for its side block, 14 characters at most, "data": exactly as that widget's schema says }
      ]
    }
  ],
  "unmet": []            what was asked for and is not in the data
}
```

`foot` is left out where a frame has nothing to say of itself as a whole,
and `run` where the words are not an amount that runs down or fills.
