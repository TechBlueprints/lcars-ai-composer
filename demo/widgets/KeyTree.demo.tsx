import { useState } from "react";
import { KeyTree, type KeyTreeData, type TreeNode } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";

/** A trailer's 12 volt board, of our own. */
const board: KeyTreeData = {
  roots: [
    {
      id: "bat",
      label: "Battery",
      value: "13.2 V",
      about: "load",
      feeds: [
        { id: "front", label: "Front", on: true, feeds: [{ id: "pump", label: "Pump", on: true }, { id: "lamps", label: "Lamps", on: true }] },
        { id: "rear", label: "Rear", on: false, feeds: [{ id: "fan", label: "Fan", on: true }, { id: "heat", label: "Heat", on: false }] },
        { id: "always", label: "Always on", feeds: [{ id: "alarm", label: "Alarm" }] },
      ],
    },
  ],
};

/** Roots in the middle that feed both ways. */
const mirrored: KeyTreeData = {
  roots: [
    { id: "a", label: "Inverter A", state: "warning", value: "82%", above: [{ id: "a1", label: "Air", on: true }, { id: "a2", label: "Oven", on: false }], feeds: [{ id: "a3", label: "Desk", on: true }, { id: "a4", label: "TV", on: true }] },
    { id: "b", label: "Inverter B", value: "31%", about: "generate", above: [{ id: "b1", label: "Heater", on: true }, { id: "b2", label: "Kettle", on: true, state: "crisis" }], feeds: [{ id: "b3", label: "Fridge" }, { id: "b4", label: "Charger", on: false }] },
  ],
};

/** Who is told of what: nothing to switch. */
const told: KeyTreeData = {
  roots: [
    { id: "s", label: "Smoke", state: "crisis", feeds: [{ id: "h", label: "House", state: "crisis", feeds: [{ id: "x", label: "Siren", state: "crisis" }, { id: "y", label: "Lights" }] }, { id: "p", label: "Phones", feeds: [{ id: "1", label: "One" }, { id: "2", label: "Two" }, { id: "3", label: "Three", state: "idle" }] }] },
  ],
};
const wide: KeyTreeData = { roots: [{ id: "r", label: "Network", feeds: Array.from({ length: 5 }, (_, i): TreeNode => ({ id: `s${i}`, label: `Switch ${i + 1}`, on: i !== 2, feeds: Array.from({ length: 5 }, (_, j) => ({ id: `s${i}-${j}`, label: `${i + 1}${"ABCDE"[j]}` })) })) }] };
const alone: KeyTreeData = { roots: [{ id: "r", label: "Shore power", value: "Not plugged in", state: "idle" }] };
const empty: KeyTreeData = { roots: [] };

function Live({ data, rows }: { data: KeyTreeData; rows: number }) {
  const [now, setNow] = useState<Record<string, boolean>>({});
  const apply = <T extends TreeNode>(n: T): T => ({ ...n, on: now[n.id] ?? n.on, feeds: n.feeds?.map(apply), ...("above" in n ? { above: (n as { above?: TreeNode[] }).above?.map(apply) } : {}) });
  return (
    <DemoFrame title="Key tree" rows={rows} about="load">
      {(r) => <KeyTree row={r.span(0, rows - 1)} data={{ ...data, roots: data.roots.map(apply) }} onSwitch={(id, on) => setNow((was) => ({ ...was, [id]: on }))} />}
    </DemoFrame>
  );
}

/** The same board only looked at: nothing can be pressed, so a branch that is off is a block with its middle cut out. */
function Shown({ data, rows }: { data: KeyTreeData; rows: number }) {
  return (
    <DemoFrame title="Key tree" rows={rows} about="load">
      {(r) => <KeyTree row={r.span(0, rows - 1)} data={data} />}
    </DemoFrame>
  );
}

/** Every string as long as the schema lets it be, in little room. */
const whole: KeyTreeData = {
  roots: [
    {
      id: "bank",
      label: "House batteries.",
      value: "13.24 V, 412 amp",
      about: "load",
      feeds: [
        { id: "front", label: "Front bedroom TV", value: "Since 7 this am.", on: true },
        { id: "rear", label: "Rear air cooling", value: "1,240 watts, max", on: false },
        { id: "heat", label: "Thermostat fault", value: "Low", on: true, state: "warning" },
      ],
    },
  ],
};

export const demos: Demo[] = [
  { name: "a fuse board: press a key", element: <Live data={board} rows={8} />, size: [74, 56], data: board },
  { name: "the same board, only looked at", element: <Shown data={board} rows={8} />, size: [74, 56], data: board },
  { name: "two sources in the middle, feeding both ways", element: <Live data={mirrored} rows={8} />, size: [84, 56], data: mirrored },
  { name: "who is told, nothing to switch", element: <Live data={told} rows={7} />, size: [62, 48], data: told },
  { name: "twenty-five ends where eight fit", element: <Live data={wide} rows={7} />, size: [74, 48], data: wide },
  { name: "twenty-five ends, a wide frame", element: <Live data={wide} rows={7} />, size: [150, 48], data: wide },
  { name: "a source alone, off", element: <Live data={alone} rows={4} />, size: [62, 32], data: alone },
  { name: "nothing", element: <Live data={empty} rows={4} />, size: [62, 32], data: empty },
  { name: "names and values at their longest: each on the lines it needs", element: <Live data={whole} rows={6} />, size: [58, 44], data: whole },
];
