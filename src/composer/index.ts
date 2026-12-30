/**
 * A whole screen from a description: a model (or a person) says what the
 * screen is to show, and the program checks it, arranges it and draws it.
 *
 *   readAnswer, capped, problemsWith   an answer a program can use (answer.ts)
 *   pin, follow                        its pointers into the data (bind.ts)
 *   arrange                            a brief into a screen (arrange.ts)
 *   setOut                             a set screen into a screen (setOut.ts)
 *   ownWidget                          a part the kit has not (own.ts)
 *   ComposedScreen                     the screen, drawn (ComposedScreen.tsx)
 *   checkDrawn                         what is wrong with the drawing (check.ts)
 *   systemPrompt, userPrompt           what a model is given (prompt.ts)
 *   firstAnswer, secondLook            the steps from a sentence to a screen (steps.ts)
 *
 * The files beside this one have short names for their own use (look, held,
 * lost); from the kit they are had under the longer ones below.
 */

export {
  byHand as writtenByHand,
  capped,
  dataProblems,
  doubled as doubledReadings,
  problemsWith,
  readAnswer,
  sendBack,
  shapeProblems,
  untrue as untrueToData,
  type AnswerForm,
  type WidgetSchemas,
} from "./answer";
export { arrange } from "./arrange";
export { crossed as crossedFigures } from "./against";
export { held as heldText, shortened as shortenedText, dead as deadPointers, follow, lost as lostEntries, pathsIn as pointersIn, pin, resolve as resolvePointers, stale as staleParts, unclear as unclearPointers } from "./bind";
export { checkDrawn, type CheckResult, type Finding } from "./check";
export { ComposedScreen } from "./ComposedScreen";
export { LEAST_TEXT, denseIn, type Dense } from "./dense";
export { ARM as ARM_UNITS, LEAST_ROW, benchSize, bodyWidth, columnWidths, facingInset, frameHeights, frameRowCount, rowHeight, rowsHeld, sizeOf, type Size } from "./geometry";
export { saysLeftOut } from "./leftOut";
export { FED_PARTS, FRAME_PARTS, cleanName, widgetName } from "./names";
export { byNumber as entryByNumber, inWords as pointerInWords, look as lookUp, namesOf as namingFields, type Lost } from "./path";
export { MOST_WIDE, ROOM as WIDGET_ROOM, ROW as ROW_HEIGHTS, carries as rowsCarried, need as roomNeeded, widthFor as widthNeeded } from "./room";
export { FOOT_SCHEMA, capTo, checkSchema } from "./schema";
export type { Band, Brief, BriefFrame, Foot, Gone, Matters, Old, Screen, ScreenDoc, ScreenFrame, SetColumn, SetFrame, SetScreen, WidgetUse } from "./spec";
export { setOut, setProblems } from "./setOut";
export { ownNames, ownOf, ownWidget, type OwnFrameProps, type OwnRoom, type OwnRows, type OwnWidget } from "./own";
export { DrawnWidget, NotDrawn, WIDGET_NAMES, type WidgetGuard } from "./widgets";

// What a model is given, and the steps from a sentence to a screen
export { drawnInWords, statesOf } from "./drawn";
export {
  CORE as CORE_WIDGETS,
  answerSchema,
  catalogue as widgetCatalogue,
  digest as digestData,
  isLong as isLongData,
  lookQuestion,
  lookSchema,
  menu as widgetMenu,
  offered as offeredWidgets,
  picked,
  pickSchema,
  pickSystem,
  pickUser,
  roomTable,
  shape as schemaInWords,
  systemPrompt,
  userPrompt,
  type Guide,
  type Notes,
  type PromptFor,
  type Request,
  type WidgetPage,
} from "./prompt";
export { firstAnswer, secondLook, type Ask, type Asked, type Drawn, type First, type Looked, type Turn } from "./steps";
