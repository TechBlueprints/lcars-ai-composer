/**
 * Every widget by its page's name (guide/widgets/), and one of them drawn
 * in a cell of a frame. A part is given its rows both ways the widgets take
 * them: `row` as a grid line and `rows` as their number, or as the frame's
 * rows for the ones named below.
 *
 * The list is written out, one line a widget: a new widget joins by a line
 * here, and a test fails while a widget with a page has none.
 */

import type { ComponentType, ReactNode } from "react";
import type { FrameRows } from "../chrome";
import { ArmStack } from "../widgets/ArmStack";
import { BandFrame } from "../widgets/BandFrame";
import { BearingPlot } from "../widgets/BearingPlot";
import { BigFigure } from "../widgets/BigFigure";
import { BracketTraces } from "../widgets/BracketTrace";
import { CalloutPlan } from "../widgets/CalloutPlan";
import { CapBar } from "../widgets/CapBar";
import { CapsuleGroup } from "../widgets/Capsule";
import { ConditionBand } from "../widgets/ConditionBand";
import { ContourPlot } from "../widgets/ContourPlot";
import { DataMatrix } from "../widgets/DataMatrix";
import { FacingArms } from "../widgets/FacingArms";
import { FlatScale } from "../widgets/FlatScale";
import { FlowDiagram } from "../widgets/FlowDiagram";
import { GlobePlot } from "../widgets/GlobePlot";
import { GridChart } from "../widgets/GridChart";
import { HeaderTable } from "../widgets/HeaderTable";
import { KeyBoard } from "../widgets/KeyBoard";
import { KeyFan } from "../widgets/KeyFan";
import { KeyTree } from "../widgets/KeyTree";
import { LampKeys } from "../widgets/LampKeys";
import { LevelBank } from "../widgets/LevelBank";
import { LevelPlan } from "../widgets/LevelPlan";
import { Notice } from "../widgets/Notice";
import { NumberedLines } from "../widgets/NumberedLines";
import { NumberedMarks } from "../widgets/NumberedMarks";
import { PictureBoard } from "../widgets/PictureBoard";
import { PicturePanel } from "../widgets/PicturePanel";
import { PlaceMap } from "../widgets/PlaceMap";
import { ProgressRun } from "../widgets/ProgressRun";
import { RangeNet } from "../widgets/RangeNet";
import { ReadingPanel } from "../widgets/ReadingPanel";
import { ReadoutGrid } from "../widgets/ReadoutGrid";
import { RecordSheet } from "../widgets/RecordSheet";
import { ResultList } from "../widgets/ResultList";
import { RingDial } from "../widgets/RingDial";
import { RingPlot } from "../widgets/RingPlot";
import { RingRoster } from "../widgets/RingRoster";
import { RoundPad } from "../widgets/RoundPad";
import { RunningText } from "../widgets/RunningText";
import { SignalStrip } from "../widgets/SignalStrip";
import { SlotRows } from "../widgets/SlotRows";
import { SplitBand } from "../widgets/SplitBand";
import { StepSlider } from "../widgets/StepSlider";
import { SwitchRows } from "../widgets/SwitchRows";
import { TiltDial } from "../widgets/TiltDial";
import { TrackPlot } from "../widgets/TrackPlot";
import { WatchList } from "../widgets/WatchList";
import { ZoneScale } from "../widgets/ZoneScale";
import { keepNames, ownOf } from "./own";

type Part = ComponentType<Record<string, unknown>>;

// The part that takes the widget's data is named after its file, or is its
// group: Capsule.tsx has CapsuleGroup, BracketTrace.tsx BracketTraces
const PARTS: Record<string, Part> = {
  "arm-stack": ArmStack as Part,
  "band-frame": BandFrame as unknown as Part,
  "bearing-plot": BearingPlot as Part,
  "big-figure": BigFigure as Part,
  "bracket-trace": BracketTraces as Part,
  "callout-plan": CalloutPlan as Part,
  "cap-bar": CapBar as Part,
  "capsule": CapsuleGroup as Part,
  "condition-band": ConditionBand as Part,
  "contour-plot": ContourPlot as Part,
  "data-matrix": DataMatrix as Part,
  "facing-arms": FacingArms as Part,
  "flat-scale": FlatScale as Part,
  "flow-diagram": FlowDiagram as Part,
  "globe-plot": GlobePlot as Part,
  "grid-chart": GridChart as Part,
  "header-table": HeaderTable as Part,
  "key-board": KeyBoard as Part,
  "key-fan": KeyFan as Part,
  "key-tree": KeyTree as Part,
  "lamp-keys": LampKeys as Part,
  "level-bank": LevelBank as Part,
  "level-plan": LevelPlan as Part,
  "notice": Notice as Part,
  "numbered-lines": NumberedLines as Part,
  "numbered-marks": NumberedMarks as Part,
  "picture-board": PictureBoard as Part,
  "picture-panel": PicturePanel as Part,
  "place-map": PlaceMap as Part,
  "progress-run": ProgressRun as Part,
  "range-net": RangeNet as Part,
  "reading-panel": ReadingPanel as Part,
  "readout-grid": ReadoutGrid as Part,
  "record-sheet": RecordSheet as Part,
  "result-list": ResultList as Part,
  "ring-dial": RingDial as Part,
  "ring-plot": RingPlot as Part,
  "ring-roster": RingRoster as Part,
  "round-pad": RoundPad as Part,
  "running-text": RunningText as unknown as Part,
  "signal-strip": SignalStrip as Part,
  "slot-rows": SlotRows as Part,
  "split-band": SplitBand as Part,
  "step-slider": StepSlider as Part,
  "switch-rows": SwitchRows as Part,
  "tilt-dial": TiltDial as Part,
  "track-plot": TrackPlot as Part,
  "watch-list": WatchList as Part,
  "zone-scale": ZoneScale as Part,
};

export const WIDGET_NAMES = Object.keys(PARTS).sort();
keepNames(WIDGET_NAMES);

/** Those that place each line on the frame's own rows. */
const ON_FRAME_ROWS = new Set(["numbered-lines", "result-list", "arm-stack", "readout-grid", "reading-panel"]);

/** What stands in a widget's place when it cannot be drawn. */
export function NotDrawn({ name, why }: { name: string; why: string }) {
  return (
    <div className="lc-b la-crash" data-crash={`${name}: ${why}`} style={{ gridRow: 1 }}>
      <span className="lc-line t-crisis">Not drawn: {name}</span>
    </div>
  );
}

/** Something to put round each widget: a page that draws what a model wrote
 *  gives a boundary that catches a widget's error and draws NotDrawn in its
 *  place, so that one bad widget does not take the screen with it. The kit
 *  has none of its own: hold the data to the widget's schema first
 *  (checkSchema), and a widget has what it can draw. */
export type WidgetGuard = ComponentType<{ name: string; children: ReactNode }>;

/** One widget in a cell that has `n` rows of its frame. */
export function DrawnWidget({ name, n, data, guard }: { name: string; n: number; data: Record<string, unknown>; guard?: WidgetGuard }) {
  const Own = ownOf(name)?.draw;
  const Drawn = PARTS[name];
  if (!Drawn && !Own) return <NotDrawn name={name} why={ownOf(name) ? "it is a whole frame, and has one to itself" : "no widget of that name"} />;
  // The cell's own rows, counted from its first
  const rows: FrameRows = { template: "", n, k: 0, tail: n + 1, at: (i) => i + 1, span: (a, b) => `${a + 1} / ${b + 2}` };
  const drawn = Own ? <Own row={rows.span(0, n - 1)} rows={n} frameRows={rows} data={data} /> : ON_FRAME_ROWS.has(name) ? <Drawn rows={rows} data={data} /> : <Drawn row={rows.span(0, n - 1)} rows={n} data={data} />;
  return <Guarded name={name} data={data} guard={guard}>{drawn}</Guarded>;
}

/** What a program puts round a widget, or nothing. */
export function Guarded({ name, data, guard: Guard, children }: { name: string; data: Record<string, unknown>; guard?: WidgetGuard; children: ReactNode }) {
  if (!Guard) return children;
  return (
    // A new shape of data starts the guard afresh
    <Guard key={`${name}-${JSON.stringify(data).length}`} name={name}>
      {children}
    </Guard>
  );
}
