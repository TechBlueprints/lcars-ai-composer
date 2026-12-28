// Every widget's demos, by the widget's name, in name order. A demo file added
// to this folder is found by its name.
import type { Demo } from "./demo";

const files = import.meta.glob<{ demos: Demo[] }>("./*.demo.tsx", { eager: true });

export const WIDGETS = Object.entries(files)
  .map(([path, { demos }]) => ({ widget: path.replace(/^\.\/|\.demo\.tsx$/g, ""), demos }))
  .sort((a, b) => a.widget.localeCompare(b.widget));
