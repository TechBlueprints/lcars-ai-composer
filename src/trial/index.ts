/**
 * The trial: one-sentence requests over made-up data (trial/requests.json
 * and its sets), and how an answer is scored (trial/scoring.md). It is here
 * so that whoever has the kit and a model of their own can run the same
 * test. The kit reaches no model: the caller hands it one.
 */

export { LINES, WALL_CLOCK, beforeDrawing, canBeDrawn, causes, honestClock, honestNumber, isRight, known, madeUp, onPoint, requestsOf, says, saysAny, scoreAnswer, troubled, usesIn, type DrawnScreen, type Line, type Score, type TrialRequest, type Ways } from "./score";
export { changed, marksLater, marksOf, type Known as KnownMarks, type Marks } from "./marks";
export { SAYS_MOVED, movesOf, type Moves } from "./moves";
export { DISPLAYS, afterChange, changesFor, type Change, type ReactCase } from "./react";
export { TRIAL_THEMES, runTrial, summaryOf, themeFor, type Answered, type Draw } from "./run";
