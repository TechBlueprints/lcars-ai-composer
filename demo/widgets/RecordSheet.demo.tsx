import { RecordSheet, type RecordSheetData } from "lcars-ai-composer";
import type { Demo } from "./demo";

/** A plain trailer drawn from boxes and circles, for the picture window. */
const trailer =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 320"><rect width="240" height="320" fill="#39424e"/>' +
      '<rect y="212" width="240" height="108" fill="#59636e"/>' +
      '<rect x="34" y="118" width="172" height="86" rx="26" fill="#cfd6dc"/>' +
      '<rect x="56" y="136" width="42" height="26" rx="6" fill="#39424e"/><rect x="112" y="136" width="30" height="26" rx="6" fill="#39424e"/>' +
      '<rect x="158" y="136" width="26" height="60" rx="5" fill="#8b959f"/>' +
      '<circle cx="104" cy="208" r="17" fill="#1c2127"/><circle cx="104" cy="208" r="7" fill="#8b959f"/>' +
      '<rect x="6" y="190" width="30" height="5" fill="#cfd6dc"/></svg>',
  );

const site: RecordSheetData = {
  title: "Campsite record 14",
  head: [
    { label: "Park:", value: "Pine Hollow State Park" },
    { label: "Loop:", value: "East loop, lakeside" },
    { label: "Booked:", value: "Friday to Monday" },
  ],
  fields: [
    { label: "Hook-ups:", value: "30 amp, water" },
    { label: "Pad:", value: "Gravel, 12 m, level" },
    { label: "Shade:", value: "Afternoon" },
    { label: "Dump station:", value: "At the gate" },
    { label: "Quiet hours:", value: "10 pm to 7 am" },
    { label: "Signal:", value: "Two bars" },
  ],
  name: "Site 14, Pine Hollow",
  picture: { src: trailer, alt: "A trailer on a pad" },
  pictureCaption: { label: "File", value: "5573" },
  codes: ["Rec 4027", "02-3309", "03-1415", "04-1078", "05-2118", "06-1883"],
  foot: ["Park", "Loop", "Site"],
  about: "mission",
};

const tank: RecordSheetData = {
  title: "Grey tank",
  head: [
    { label: "Holds:", value: "140 litres" },
    { label: "Last emptied:", value: "Tuesday" },
  ],
  fields: [
    { label: "Level:", value: "96 percent", state: "crisis" },
    { label: "Rate:", value: "9 litres an hour" },
    { label: "Full in:", value: "40 minutes", state: "crisis" },
    { label: "Nearest dump:", value: "At the gate, 300 m" },
  ],
  name: "Grey tank, 96 percent",
  note: "Empty it before the next shower",
  state: "crisis",
  about: "load",
};

const full: RecordSheetData = {
  title: "Ferry booking, the week after next",
  head: [
    { label: "Operator and route:", value: "Northern Sound Ferries, mainland to the island terminal" },
    { label: "Reference:", value: "NSF-2209-KX-448817-A" },
    { label: "Check-in closes:", value: "45 minutes before sailing" },
  ],
  fields: Array.from({ length: 8 }, (_, i) => ({
    label: `Line ${i + 1} of eight:`,
    value: i === 2 ? "Sixty characters of a field value, which is as long as it go" : "Kept short",
  })),
  name: "The long vehicle lane, trailers over 7 metres",
  note: "Waiting on the operator's reply about the height limit",
  state: "await",
  codes: ["A", "B", "C", "D", "E", "F"],
  foot: ["One", "Two", "Three", "Four"],
  about: "link",
};

/** Every string as long as the schema lets it be, beside a picture. */
const longest: RecordSheetData = {
  title: "Thirty-six characters of a title, ok",
  head: Array.from({ length: 3 }, () => ({
    label: "Twenty characters x:",
    value: "Sixty characters of a head value, which is as long as it go",
  })),
  fields: Array.from({ length: 8 }, () => ({ label: "Sixteen chars x:", value: "Thirty characters beside it xx" })),
  name: "Forty-eight characters of a name is the most now",
  note: "Fifty-six characters of a note about the state, the most",
  picture: { src: trailer, alt: "A trailer on a pad" },
  pictureCaption: { label: "Ten chars:", value: "Twelve chars" },
  codes: ["Nine char", "Nine char", "Nine char", "Nine char", "Nine char", "Nine char"],
  foot: ["Eight ch", "Eight ch", "Eight ch", "Eight ch"],
  state: "serious",
  about: "link",
};

const warn: RecordSheetData = {
  title: "Fridge",
  head: [{ label: "Set to:", value: "3 degrees" }],
  fields: [
    { label: "Inside:", value: "7 degrees", state: "warning" },
    { label: "Door:", value: "Closed" },
    { label: "Power:", value: "Shore" },
  ],
  name: "Fridge, 7 degrees",
  note: "Warmer than it is set",
  state: "warning",
  about: "load",
};

const empty: RecordSheetData = { title: "Next stop" };

const off: RecordSheetData = {
  title: "Generator",
  fields: [{ label: "Stowed:", value: "Rear locker" }],
  name: "Generator, off",
  state: "idle",
  about: "generate",
};

const sheet = (data: RecordSheetData, name: string, size: [number, number] = [78, 64]): Demo => ({
  name,
  element: <RecordSheet data={data} />,
  size,
  data,
});

export const demos: Demo[] = [
  sheet(site, "A place: head lines, six fields, a picture window, the name at the foot"),
  sheet(tank, "A crisis: four pieces of the frame, the title and the note take its colour"),
  sheet(warn, "A warning, in a small box", [52, 40]),
  sheet(full, "As full as it gets: three head lines, eight fields, four foot cells. Waiting on a person"),
  sheet(longest, "As narrow as it gets, with a picture and every string at its longest", [54, 64]),
  sheet(empty, "Only a title: the sheet says there is no record", [52, 40]),
  sheet(off, "Something that is off", [52, 40]),
];
