# Two whole answers

The data: `{"now": "14:05", "kilns": [{"name": "Big", "temp_c": 1180, "target_c": 1220, "climb_c_per_min": 2, "door": "shut"}, {"name": "Small", "temp_c": 310, "target_c": 200, "climb_c_per_min": -3, "door": "ajar"}], "shelf": [{"pot": "Blue bowl", "stage": "dry"}, {"pot": "Tall jug", "stage": "cracked"}, {"pot": "Six cups", "stage": "dry"}], "clay_kg": 40}`

"When can I open the small kiln?" (310 down to 200 at 3 a minute is 37
minutes: 14:42.)

{"title": "Small kiln", "frames": [{"id": "open", "title": "Safe to open", "about": "mission", "matters": 1, "widgets": [{"widget": "big-figure", "label": "Open at", "data": {"value": "14:42", "label": "In 37 minutes"}}]}, {"id": "now", "title": "Cooling", "about": "generate", "matters": 2, "widgets": [{"widget": "header-table", "label": "Now", "data": {"columns": [{"id": "what", "label": "Small kiln"}, {"id": "now", "label": "Now"}, {"id": "want", "label": "Wanted"}], "rows": [{"id": "t", "cells": ["Temperature", "310 C", "200 C"]}, {"id": "d", "cells": ["Door", "Ajar", "Shut"], "state": "warning"}]}}]}], "unmet": []}

"How is the studio, and is there a photo of the jug?"

{"title": "Studio", "frames": [{"id": "kilns", "title": "Kilns", "about": "generate", "matters": 1, "foot": {"text": "As of 14:05"}, "widgets": [{"widget": "header-table", "label": "Kilns", "data": {"columns": [{"id": "k", "label": "Kiln"}, {"id": "now", "label": "Now"}, {"id": "want", "label": "Wanted"}, {"id": "door", "label": "Door"}], "rows": [{"id": "big", "cells": ["Big", "1180 C", "1220 C", "Shut"], "state": "active"}, {"id": "small", "cells": ["Small", "310 C", "200 C", "Ajar"], "state": "warning"}]}}]}, {"id": "shelf", "title": "Drying shelf", "about": "load", "matters": 2, "foot": {"text": "2 of 3 dry", "run": {"now": 2, "of": 3, "unit": "dry"}}, "widgets": [{"widget": "watch-list", "label": "Pots", "data": {"groups": [{"items": [{"id": "jug", "name": "Tall jug", "status": "Cracked", "state": "serious"}, {"id": "bowl", "name": "Blue bowl", "status": "Dry"}, {"id": "cups", "name": "Six cups", "status": "Dry"}]}]}}]}], "unmet": ["photo of the jug: the data has none"]}
