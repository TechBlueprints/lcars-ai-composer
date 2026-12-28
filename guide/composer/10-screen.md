# The answer

You place everything yourself: columns side by side, frames stacked in a
column, bands of rows stacked in a frame.

```
{
  "title": the screen's name, 1 to 3 words, 20 characters at most,
  "columns": [           1 to 3 columns, left to right
    {
      "width": the column's width in units,
      "frames": [        1 to 3 frames, top to bottom
        {
          "id": a short word,
          "title": the frame's name, 24 characters at most,
          "about": one of the words above,
          "foot": { "text": what its bottom bar says of the whole frame, 28 characters at most, "run": { "now": the amount now, "of": the whole, "unit": 5 characters at most } },
          "bands": [     1 to 4 bands, top to bottom
            {
              "rows": how many rows of the frame this band has,
              "widgets": [   one widget, or two or three side by side
                { "widget": a name from the list, "label": the part's name for its side block, 14 characters at most, "width": its share of the band when it has company, "data": exactly as that widget's schema says }
              ]
            }
          ]
        }
      ]
    }
  ],
  "unmet": []            what was asked for and is not in the data
}
```

`foot` is left out where a frame has nothing to say of itself as a whole,
and `run` where the words are not an amount that runs down or fills.

# Fitting it

- The screen is 175 units wide less 2 between columns. The widths of the
  columns add up to that. A frame's side block takes 14 of its column's
  width; the widgets have the rest.
- All rows in a column are the same height. A column holds at most 17 rows
  with one frame, 13 with two, 8 with three. Fewer rows are taller: 10 to 13
  in a column reads best.
- Give a widget at least the rows and width it needs, or its words are cut.
  A list needs a row for each entry. A band with more rows than its widget
  can fill leaves a black hole.
- What matters most gets the most room and stands first.
