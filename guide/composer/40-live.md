# Data that stays live

The screen stays up while the data under it changes, and nobody asks you
again. So a reading is not copied into the answer: it is pointed at, and the
program follows it.

- In words, a field stands in braces: `"{tanks.fresh.pct} %"`.
  `{tanks.fresh.pct:1}` keeps one decimal, `:0` none.
- One entry of a list is meant by what is in it, in square brackets:
  `"{kilns[name=Small].temp_c} C"`. Write its name as the data has it. Where
  another entry has that name too, add the field that tells them apart:
  `"Pier {boats[to=Skarholm, leaves=14:50].pier}"`. What comes round again (a
  boat, a booking) has its time in it as well. Never a reading or a state,
  which change. When the entry is gone from the data, the screen says so by
  itself and shows no other.
- Entries are never counted: `kilns.1.temp_c` is sent back, for the list
  moves. Only a list with nothing to name its entries by, such as plain
  numbers, is counted, from 0: `limits.0`.
- Where a number is wanted: `{"feed": "kilns[name=Big].temp_c"}`. As a share
  from 0 to 1 of a range: `{"feed": "kilns[name=Big].temp_c", "share": [0,
  1220]}`; only where the widget says its value is 0 to 1, never where it has
  a scale of its own.
- Where yes or no is wanted, the field too: `"on": {"feed": ".running"}`, or
  by its word: `"done": {"feed": ".stage", "is": {"fired": true}}`.
  Never write `true` for a whole list. In words a yes or no reads "yes" or
  "no"; say it better where you can, with a `state` that has `is` in place of
  the word.
- Inside `each` over a list of plain numbers the entry itself is
  `{"feed": "."}`.
- A frame's `foot` is pointed at like the rest: `"foot": {"text":
  "{timers[name=Potatoes].left_min} min left", "run": {"now": {"feed":
  "timers[name=Potatoes].left_min"}, "of": 15, "unit": "min"}}`. The whole
  it is of (`of`) is a number the data gives or the sentence does.
- A state that follows its reading, wherever `state` goes:
  `{"feed": "tanks.grey.pct", "above": {"80": "warning", "95": "crisis"}}`,
  `{"feed": "battery.pct", "below": {"30": "warning", "15": "crisis"}}`,
  `{"feed": "doors[name=Front].state", "is": {"unlocked": "warning"}}`. It is normal
  otherwise. Give one wherever a reading can go wrong, also when it is well
  now.
- Where the data gives a thing its own wanted value (a target, a plan, a
  goal, a budget, a time it is due), that field is the line, not a number:
  `{"feed": ".temp_c", "below": {".target_c": "warning"}}`. One number for a
  whole list would mark a small one that is well. Choose the side that is
  trouble: what must be reached is missed `below` its line, what must not be
  passed is broken `above` it, what must be held has both. Right on the line
  is well. Where that counts too, add `"is": {".target_c": "warning"}`. Where
  a little off is still well, say how much: `"by": 5`, or the field that says
  it. Both figures are of the same entry and in the same unit.
- A limit that is one and the same for all is the line for all: its number,
  or better its field, `{"feed": ".temp_c", "above": {"limits.max_c":
  "crisis"}}`, also where the entries have a wanted value as well.
- One `state` over an entry with several readings follows them all, and the
  most serious counts: `{"worst": [{"feed": ".temp_c", "above": {"1250":
  "crisis"}}, {"feed": ".door", "is": {"ajar": "warning"}}]}`.
- One entry for each in a list, where a list of entries is wanted: the list
  itself is `[{"each": "kilns", "show": {...one entry...}}]`. Inside `show` a
  field of the entry starts with a dot (only there): `"{.name}"`, `{"feed": ".temp_c",
  "above": {...}}`. Use it for every list that is shown whole, never the
  entries one by one, so that a new entry shows by itself. `show` has no `id`.
- To show only some of a list: `{"each": "jobs", "where": [{"field": ".done",
  "is": false}], "show": {...}}`. Instead of `is` there may be `not`, each
  with one value or a list of them (`"not": ["done", "cancelled"]`), or `above`
  or `below` with one value or, for a line the data has, its field
  (`{"field": ".temp_c", "below": ".target_c"}`, `"above": "limits.max_c"`),
  and `by`. `where` holds up to three conditions, and an entry must meet them
  all. `"sort": ".days"` puts the least first, `"-.days"` the greatest. `"most": 5` stops after five.
- One entry that is whichever comes next, and not a certain one, is a list
  cut to it. Every condition that makes it the right one is written down, or
  another's entry stands there: `{"each": "firings", "where": [{"field":
  ".potter", "is": "Wren"}, {"field": ".done", "is": false}], "sort": ".at",
  "most": 1, "show": {...}}`. Rule out what cannot be it (`"not":
  "cancelled"`) and do not ask for the state it is in now: one that runs late
  still comes.

Headings, labels and a sum you worked out yourself are written as plain
words. Everything else that is in the data is pointed at.

The kilns above, live:

{"widget": "header-table", "label": "Kilns", "data": {"columns": [{"id": "k", "label": "Kiln"}, {"id": "now", "label": "Now"}, {"id": "want", "label": "Wanted"}, {"id": "door", "label": "Door"}], "rows": [{"each": "kilns", "show": {"cells": ["{.name}", "{.temp_c} C", "{.target_c} C", "{.door}"], "state": {"feed": ".door", "is": {"ajar": "warning"}}}}]}}
