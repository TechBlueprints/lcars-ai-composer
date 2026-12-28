import { PictureBoard, type BoardCard, type PictureBoardData } from "lcars-ai-composer";
import { DemoFrame, type Demo } from "./demo";
import { SCENES } from "./pictures";

/** Places round a lake of our own. */
const NAMES = ["Heron Point", "The Narrows", "Old Boathouse", "Ridge Lookout", "Mill Weir", "Alder Landing", "Stone Bridge", "North Shore", "Fern Hollow", "Quarry Pool", "Lower Lock", "Sand Spit", "Ferry Slip"];
const card = (i: number, more: Partial<BoardCard> = {}): BoardCard => ({
  id: `place-${i + 1}`,
  name: NAMES[i],
  picture: { src: SCENES[i], alt: NAMES[i] },
  value: `${3 + i * 2} min`,
  ...more,
});

const seven: PictureBoardData = {
  layout: "compact",
  cards: [card(0, { kind: "Lookout", credit: "Photo · R. Vale" }), card(1), card(2, { credit: "M. Okoro" }), card(3), card(4), card(5), card(6)],
};

const thirteen: PictureBoardData = {
  layout: "large",
  cards: [
    card(0, { kind: "Lookout", credit: "Photo · R. Vale" }),
    card(1),
    card(2, { about: "talk", credit: "Ours" }),
    card(3),
    null,
    card(5),
    card(6, { about: "talk", credit: "Ours" }),
    card(7),
    card(8),
    null,
    card(10),
    card(11),
    card(12),
  ],
};

/** Every string as long as the schema lets it be. */
const longest: PictureBoardData = {
  layout: "compact",
  cards: Array.from({ length: 7 }, (_, i) =>
    card(i, { name: "The Old Boathouse at the Narrows", value: "120 min drive", credit: "Photo · Marguerite Okoro-Val", kind: "Lookout point.." }),
  ),
};

const empty: PictureBoardData = { layout: "compact", cards: [], empty: "No pictures yet" };

const shown = (title: string, data: PictureBoardData, about: "mission" | "link" = "mission") => (
  <DemoFrame title={title} rows={12} about={about} labels={false}>
    {(r) => <PictureBoard row={r.span(0, 11)} data={data} />}
  </DemoFrame>
);

export const demos: Demo[] = [
  { name: "Seven places: the first large, with what kind of place it is and who took its picture", element: shown("Round the lake", seven), size: [150, 84], data: seven },
  { name: "Thirteen on a display with room: two places empty, two cards about something else than their frame", element: shown("Round the lake", thirteen), size: [150, 84], data: thirteen },
  { name: "Every string at its longest: a name goes on two lines and is drawn smaller, never cut", element: shown("Round the lake", longest, "link"), size: [150, 84], data: longest },
  { name: "No pictures yet", element: shown("Round the lake", empty), size: [100, 60], data: empty },
];
