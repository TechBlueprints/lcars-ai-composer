import { useState } from "react";
import { LampKeys, type LampKeysData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** What a map shows, of our own. */
const layers: LampKeysData = {
  title: "Layers",
  keys: [
    { id: "road", label: "Road", on: true },
    { id: "rain", label: "Rain", on: false },
    { id: "wind", label: "Wind", on: false },
    { id: "fuel", label: "Fuel", on: true },
    { id: "camp", label: "Camp", on: true },
    { id: "snow", label: "Snow", on: false },
  ],
};

const levels: LampKeysData = {
  title: "Zones",
  note: "Heat",
  keys: [
    { id: "a", label: "Z1", on: true },
    { id: "b", label: "Z2", on: false },
    { id: "c", label: "Z3", on: true, state: "warning" },
    { id: "d", label: "Z4", on: true, state: "crisis" },
    { id: "e", label: "Z5", on: false, state: "await" },
    { id: "f", label: "Z6", on: false, state: "idle" },
  ],
};

const full: LampKeysData = { keys: Array.from({ length: 18 }, (_, i) => ({ id: String(i), label: `K${i + 1}`, on: i % 3 !== 1 })) };
const long: LampKeysData = {
  title: "Scenes",
  note: "Trailer",
  keys: ["Night", "Movie", "Lunch", "Drive", "Quiet"].map((label, i) => ({ id: label, label, on: i === 1 })),
};
const empty: LampKeysData = { title: "Layers", keys: [], empty: "No layers" };

/** Lamps that keep what was pressed. */
function Live({ data }: { data: LampKeysData }) {
  const [on, setOn] = useState(() => new Set(data.keys.filter((k) => k.on).map((k) => k.id)));
  const press = (id: string, now: boolean) =>
    setOn((was) => {
      const next = new Set(was);
      if (now) next.add(id);
      else next.delete(id);
      return next;
    });
  return (
    <DemoFrame title="Lamp keys" rows={3} arm="right" about="link" shade="b">
      {(rows) => <LampKeys row={rows.span(0, 1)} data={{ ...data, keys: data.keys.map((k) => ({ ...k, on: on.has(k.id) })) }} onPress={press} />}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: LampKeysData = {
  title: "Rear bedroom",
  note: "Off at 10:30",
  keys: ["Night", "Movie", "Wagon", "Drive", "Quiet"].map((label, i) => ({ id: label, label, on: i === 1 })),
};

export const demos: Demo[] = [
  { name: "layers of a map: press one", element: <Live data={layers} />, size: [62, 28], data: layers },
  { name: "every state a lamp can be in", element: <Live data={levels} />, size: [62, 28], data: levels },
  { name: "eighteen keys, the most, in a wide frame", element: <Live data={full} />, size: [120, 28], data: full },
  { name: "eighteen keys where eleven fit", element: <Live data={full} />, size: [62, 28], data: full },
  { name: "longer names", element: <Live data={long} />, size: [62, 28], data: long },
  { name: "nothing to press", element: <Live data={empty} />, size: [62, 28], data: empty },
  { name: "words at their longest in a narrow frame: the bar keeps room for them", element: <Live data={whole} />, size: [50, 28], data: whole },
];
