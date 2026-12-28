import { useState } from "react";
import { CapsuleGroup, type CapsuleGroupData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

const places: CapsuleGroupData = {
  columns: 2,
  items: [
    { id: "eat", label: "Eat", selected: true },
    { id: "outdoor", label: "Outdoor" },
    { id: "kids", label: "Kids", selected: true },
    { id: "museum", label: "Museum" },
    { id: "unique", label: "Unique" },
    { id: "photos", label: "Our photos", selected: true },
    { id: "shops", label: "Shops", disabled: true },
    { id: "all", label: "All" },
  ],
};

const levels: CapsuleGroupData = {
  columns: 1,
  ends: "flat-right",
  items: [
    { id: "1", label: "07-20" },
    { id: "2", label: "09-15", state: "concern" },
    { id: "3", label: "11-40", state: "warning" },
    { id: "4", label: "13-05", state: "serious" },
    { id: "5", label: "15-30", state: "crisis" },
    { id: "6", label: "17-00", state: "await" },
    { id: "7", label: "19-45", disabled: true },
  ],
};

const many: CapsuleGroupData = {
  columns: 3,
  items: Array.from({ length: 14 }, (_, i) => ({ id: String(i), label: `Cam ${i + 1}`, selected: i === 2 })),
};

const long: CapsuleGroupData = {
  columns: 2,
  items: [
    { id: "a", label: "Campground Wi-Fi" },
    { id: "b", label: "Satellite", selected: true },
    { id: "c", label: "Cellular backup" },
    { id: "d", label: "VPN" },
  ],
};

const empty: CapsuleGroupData = { columns: 2, items: [], empty: "No cameras" };

/** Keys that keep what was pressed: many of many, or one of many. */
function Keys({ data, one }: { data: CapsuleGroupData; one?: boolean }) {
  const [on, setOn] = useState(() => new Set(data.items.filter((i) => i.selected).map((i) => i.id)));
  const live = { ...data, items: data.items.map((i) => ({ ...i, selected: on.has(i.id) })) };
  const press = (id: string) =>
    setOn((was) => {
      if (one) return new Set([id]);
      const next = new Set(was);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  return (
    <DemoFrame title="Kinds of place" rows={4} about="link">
      {(r) => <CapsuleGroup row={r.span(0, 3)} rows={4} data={live} onPress={press} />}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: CapsuleGroupData = {
  columns: 3,
  items: [
    { id: "a", label: "Trail car parks.", selected: true },
    { id: "b", label: "Swimming & boats" },
    { id: "c", label: "Watersportcentre" },
    { id: "d", label: "Laundry with sun" },
    { id: "e", label: "Museums + castle", disabled: true },
    { id: "f", label: "Farmers' markets" },
  ],
};

export const demos: Demo[] = [
  { name: "Keys in two columns; press one to choose it. One is off.", element: <Keys data={places} />, data: places },
  {
    name: "Tags with a flat end, one a row, in every level",
    element: (
      <DemoFrame title="Levels" rows={7} about="mission">
        {(r) => <CapsuleGroup row={r.span(0, 6)} rows={7} data={levels} />}
      </DemoFrame>
    ),
    size: [40, 52],
    data: levels,
  },
  {
    name: "Fourteen keys in room for nine: the last counts the rest",
    element: (
      <DemoFrame title="Cameras" rows={3} about="link">
        {(r) => <CapsuleGroup row={r.span(0, 2)} rows={3} data={many} onPress={() => {}} />}
      </DemoFrame>
    ),
    size: [62, 30],
    data: many,
  },
  {
    name: "Long labels are drawn smaller, never cut",
    element: (
      <DemoFrame title="Links" rows={2} about="link">
        {(r) => <CapsuleGroup row={r.span(0, 1)} rows={2} data={long} onPress={() => {}} />}
      </DemoFrame>
    ),
    size: [48, 26],
    data: long,
  },
  {
    name: "An empty list says so",
    element: (
      <DemoFrame title="Cameras" rows={2} about="link">
        {(r) => <CapsuleGroup row={r.span(0, 1)} rows={2} data={empty} />}
      </DemoFrame>
    ),
    size: [48, 26],
    data: empty,
  },
  {
    name: "Labels at their longest in three narrow columns: two lines, and one long word smaller",
    element: (
      <DemoFrame title="Kinds" rows={3} about="mission">
        {(r) => <CapsuleGroup row={r.span(0, 2)} rows={3} data={whole} />}
      </DemoFrame>
    ),
    size: [44, 32],
    data: whole,
  },
];
