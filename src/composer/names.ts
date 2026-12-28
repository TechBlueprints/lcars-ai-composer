/** A widget's file name to its page's name: BigFigure, big-figure. */
export const widgetName = (file: string) => file.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The page's name from whatever a model wrote: "Big figure", "BigFigure". */
export const cleanName = (name: unknown) =>
  widgetName(String(name ?? "").trim())
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

/** The widgets that are parts of a frame and not things in one, with what
 *  each is, in words for a model. A frame's arm is drawn from the labels of
 *  what it holds, and a frame with an arm on both sides is drawn where one
 *  holds a single thing (ComposedScreen.tsx); a frame whose arm is two bands
 *  is drawn only where a person asks for it. None stands in a frame's body,
 *  so none has a room to be measured in (room.json), a model is not offered
 *  them (prompt.ts), and an answer that names one goes back (answer.ts). A
 *  page of one's own may use them as any other part. */
export const FRAME_PARTS: Record<string, string> = {
  "arm-stack": "a frame's arm, which every frame has already: it is made of the labels of the widgets in the frame",
  "facing-arms": "a whole frame with an arm on both sides: the page draws one by itself round a single widget",
  "band-frame": "a whole frame whose arm is two bands: it is a look a person asks for, and says nothing",
  "readout-grid": "a grid whose rows are named on the frame's arm, so it has a frame of its own that a page's program draws: for columns of figures use a header table",
  "reading-panel": "a reading whose lines are named on the frame's arm, so it has a frame of its own that a page's program draws: for one reading use a big figure, for several a watch list",
};

/** The widgets whose data is not written once: they show words as they come,
 *  so a screen described ahead has nothing to put in them. They are not
 *  offered to a model either, and an answer that names one goes back. */
export const FED_PARTS: Record<string, string> = {
  "running-text": "for words that are still being written, which a page feeds it as they come: say what is known in a notice or numbered lines",
};

/** Why a widget with a page of its own is not one to put in an answer. */
export const notOffered = (name: string): string | undefined => FRAME_PARTS[name] ?? FED_PARTS[name];
