export const version = "0.0.0";

// The screen, and the parts it is made of
export { LcarsScreen, LcarsStack, RAIL_CAP, RAIL_END, RAIL_LEAD, RailClock, RailTitle, displayScale, useDisplayScale } from "./LcarsScreen";
export {
  ARM_LEAST,
  ARM_MOST,
  BAND_ARM,
  BAND_BAR,
  BAND_LEAST,
  SIDE_ARM,
  SOLID_ARM,
  ArmBlock,
  ArmFill,
  BarGauge,
  BarLabels,
  Caption,
  Dots,
  FitLine,
  Frame,
  GaugeBand,
  Glyph,
  KeyStrip,
  Lamp,
  Notes,
  Panel,
  PictureCard,
  Pill,
  Readout,
  Row,
  RowPair,
  Seg,
  StatusLine,
  Strip,
  StripLabel,
  StripName,
  StripNumber,
  StripValue,
  frameRows,
  litLevel,
  type FrameRows,
  type GaugeSpec,
  type StateName,
} from "./chrome";
export { LcarsPicture, MovingPicture } from "./LcarsPicture";
export { KeyBlock, KeySeg, RefreshSeg, useSwipe } from "./controls";
export { useNow, type Clock } from "./clock";

// How a screen reacts: rows that frames trade, and the state a reading is in
export { allocateRows, columnHeight, rowsWithin, stackHeights, type RowDemand } from "./allocate";
export { atLeast, atMost, levelOf, over, under, type Lines } from "./levels";

// A theme's rules, and the check of a drawn screen against them
export { auditLcars, installAudit, type AuditFinding } from "./audit";
export {
  BASES,
  PIECES,
  STATES,
  STATE_WORDS,
  STRIP,
  SUBJECTS,
  colourFor,
  coloursOf,
  mayBe,
  readRules,
  rulesProblems,
  stateFor,
  type Basis,
  type ColourRule,
  type ColourUse,
  type Finish,
  type FrameShade,
  type MarkState,
  type Piece,
  type PieceAsk,
  type PieceColour,
  type State,
  type StateWord,
  type Subject,
  type ThemeRules,
} from "./colourRules";

// Widgets: whole parts for one kind of thing each, drawn from data
export { ArmStack, fitArmStack, type ArmStackBlock, type ArmStackData } from "./widgets/ArmStack";
export { BandFrame, type BandFrameBlock, type BandFrameData } from "./widgets/BandFrame";
export { BigFigure, type BigFigureData } from "./widgets/BigFigure";
export { CapBar, type CapBarData } from "./widgets/CapBar";
export { Capsule, CapsuleGroup, type CapsuleEnds, type CapsuleGroupData, type CapsuleItem } from "./widgets/Capsule";
export { DataMatrix, type DataMatrixData, type MatrixCell } from "./widgets/DataMatrix";
export { HeaderTable, type HeaderTableColumn, type HeaderTableData, type HeaderTableGroup, type HeaderTableRow } from "./widgets/HeaderTable";
export { NumberedLines, type NumberedLine, type NumberedLinesData } from "./widgets/NumberedLines";
export { NumberedMarks, viewRound, type NumberedMarksData, type NumberedPlace } from "./widgets/NumberedMarks";
export {
  MARK_REACH,
  drawMark,
  drawPile,
  forgetMarkWidths,
  markInFront,
  markRoom,
  markSpots,
  standMarks,
  type MarkDrawing,
  type MarkGround,
  type MarkSpot,
  type NumberedMark,
  type PileLook,
  type PinWords,
} from "./widgets/markLayout";
export { ReadingPanel, type ReadingBox, type ReadingLine, type ReadingPanelData } from "./widgets/ReadingPanel";
export { ReadoutGrid, keptRows, type ReadoutGridCell, type ReadoutGridColumn, type ReadoutGridData, type ReadoutGridRow } from "./widgets/ReadoutGrid";
export { RECORD_LIMITS, RecordSheet, type RecordField, type RecordSheetData } from "./widgets/RecordSheet";
export { ResultList, type ResultItem, type ResultListData } from "./widgets/ResultList";
export { StepSlider, type StepSliderData } from "./widgets/StepSlider";
export { WatchList, type WatchGroup, type WatchItem, type WatchListData } from "./widgets/WatchList";
export { KeyBoard, typed, type KeyBoardData, type BoardKey } from "./widgets/KeyBoard";
export { KeyFan, type FanKey, type KeyFanData } from "./widgets/KeyFan";
export { KeyTree, type TreeNode, type TreeRoot, type KeyTreeData } from "./widgets/KeyTree";
export { LampKeys, type LampKey, type LampKeysData } from "./widgets/LampKeys";
export { LevelBank, type LevelBankLevel, type LevelBankData } from "./widgets/LevelBank";
export { ProgressRun, type ProgressItem, type ProgressRunData } from "./widgets/ProgressRun";
export { RingDial, type RingMark, type RingDialData } from "./widgets/RingDial";
export { RingPlot, type RingPlotMark, type RingPlotData } from "./widgets/RingPlot";
export { RoundPad, type PadKey, type RoundPadData } from "./widgets/RoundPad";
export { RunningText, type RunningTextData } from "./widgets/RunningText";
export { SignalStrip, type SignalSeries, type SignalStripData } from "./widgets/SignalStrip";
export { slotsOf, SlotRows, type SlotRow, type SlotRowsData } from "./widgets/SlotRows";
export { SwitchRows, type SwitchItem, type SwitchRowsData } from "./widgets/SwitchRows";
export { TiltDial, type TiltAxis, type TiltDialData } from "./widgets/TiltDial";
export { placeRanges, rangeAt, marks, ZoneScale, type ZoneScaleRange, type ZoneScaleItem, type ZoneScaleData } from "./widgets/ZoneScale";
export { BracketTraces, type TraceKind, type LimitState, type TraceLimit, type Trace, type BracketTraceData } from "./widgets/BracketTrace";
export { CalloutPlan, type PlanShape, type PlanPart, type PlanSpan, type PlanPoint, type PlanView, type CalloutPlanData } from "./widgets/CalloutPlan";
export { ConditionBand, type ConditionBandData } from "./widgets/ConditionBand";
export { FacingArms, type FacingArmsBlock, type FacingArmsData } from "./widgets/FacingArms";
export { FlatScale, type FlatScaleMark, type FlatScaleItem, type FlatScaleData } from "./widgets/FlatScale";
export { FLOW_LIMITS, FlowDiagram, type FlowKind, type FlowPart, type FlowLink, type FlowStage, type FlowTap, type FlowDiagramData } from "./widgets/FlowDiagram";
export { Notice, type NoticeData } from "./widgets/Notice";
export { PictureBoard, boardLattice, type BoardCard, type BoardLattice, type BoardLayout, type BoardSize, type BoardSlot, type PictureBoardData } from "./widgets/PictureBoard";
export { PicturePanel, type PicturePanelData } from "./widgets/PicturePanel";
export { RingRoster, type RosterMark, type RingRosterData } from "./widgets/RingRoster";
export { SplitBand, type SplitBandPart, type SplitBandTab, type SplitBandCallout, type SplitBandRow, type SplitBandData } from "./widgets/SplitBand";
export { BearingPlot, type BearingContact, type BearingZone, type BearingPlotData } from "./widgets/BearingPlot";
export { ContourPlot, type ContourLevel, type ContourPlotData } from "./widgets/ContourPlot";
export { GlobePlot, sunOver, type GlobePlace, type GlobeTrack, type GlobeArea, type GlobeCard, type GlobePlotData } from "./widgets/GlobePlot";
export { GridChart, type ChartArea, type ChartPlace, type GridChartData } from "./widgets/GridChart";
export { LevelPlan, type LevelRoom, type Level, type LevelPlanData } from "./widgets/LevelPlan";
export { PlaceMap, type MapPlace, type MapArea, type MapLink, type PlaceMapData } from "./widgets/PlaceMap";
export { RangeNet, type NetNode, type NetLink, type RangeNetData } from "./widgets/RangeNet";
export { TrackPlot, type PlotTrack, type PlotMark, type PlotPatch, type TrackPlotData } from "./widgets/TrackPlot";
// What the map widgets share: the ground under them and what a position means
export { smoothRing, type Ground, type GroundBounds, type Place, type View } from "./widgets/ground";
// A place on a map and the picture of it: a touch on one lights the other
export { LIT_MS, Touched, light, useLinks, useShown } from "./widgets/link";
// A live map under a map widget, on a map library and a map that whoever uses the kit names
export { LiveGround, drawLiveMap, type DrawnMap, type LiveMapSource, type MapLibrary } from "./widgets/LiveGround";

// A whole screen from a description: the check of an answer, the pointers
// into its data, the arranger and the screen it draws (composer/index.ts)
export * from "./composer";

// The trial: how an answer to one of its requests is scored, and the runner
// that takes a model and a drawing of yours (trial/index.ts)
export {
  DISPLAYS as TRIAL_DISPLAYS,
  LINES as SCORE_LINES,
  SAYS_MOVED,
  TRIAL_THEMES,
  WALL_CLOCK,
  afterChange as wrongAfterChange,
  beforeDrawing as wrongBeforeDrawing,
  canBeDrawn,
  causes as causesOfMisses,
  changed as changedData,
  changesFor,
  isRight as isRightAnswer,
  madeUp as madeUpReadings,
  marksLater,
  marksOf,
  movesOf,
  onPoint,
  requestsOf as trialRequests,
  runTrial,
  says as saysAmong,
  saysAny as saysAnyAmong,
  scoreAnswer,
  summaryOf as trialSummary,
  themeFor as trialTheme,
  troubled as troubledEntries,
  usesIn as widgetsOn,
  type Answered,
  type Change,
  type Draw,
  type DrawnScreen,
  type KnownMarks,
  type Line as ScoreLine,
  type Marks,
  type Moves,
  type ReactCase,
  type Score,
  type TrialRequest,
  type Ways,
} from "./trial";
