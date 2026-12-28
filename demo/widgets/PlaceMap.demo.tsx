/** Demos of the place map. The Earth's land is earth.ts's; the people, the
 *  buoys and the outlooks are made up. */

import type { Demo } from "./demo";
import { DemoFrame } from "./demo";
import { sunOver } from "lcars-ai-composer";
import { PicturePanel, Touched, type PicturePanelData, type Place } from "lcars-ai-composer";
import { PlaceMap, type MapPlace, type PlaceMapData } from "lcars-ai-composer";

const people: PlaceMapData = {
  name: "Where everyone is",
  land: "earth",
  sun: sunOver(new Date(Date.UTC(2026, 11, 25, 17, 20))),
  chosen: "home",
  areas: [{ id: "storm", name: "Storm", at: [14, 134], reach: 1500, state: "warning" }],
  places: [
    { id: "home", name: "Home", line: "10:20 · 4 °C", at: [39.7, -105], state: "active" },
    { id: "nan", name: "Grandparents", line: "12:20 · 11 °C", at: [35.6, -82.5] },
    { id: "mia", name: "Mia", line: "18:20 · 9 °C", at: [48.9, 2.3] },
    { id: "jon", name: "Jon", line: "02:20 · 3 °C", at: [35.7, 139.7] },
    { id: "ada", name: "Ada", line: "04:20 · 24 °C", at: [-33.9, 151.2] },
    { id: "sam", name: "Sam", line: "14:20 · 27 °C", at: [-22.9, -43.2] },
    { id: "ben", name: "Ben", line: "19:20 · 17 °C", at: [-1.3, 36.8] },
    { id: "stop", at: [64.1, -21.9], name: "Stopover", rank: "minor" },
  ],
  links: [
    { from: "home", to: "nan", state: "active" },
    { from: "stop", to: "mia", broken: true },
  ],
};

/** A name, its reading, and where it floats: shares of the bay. */
const buoy = (id: string, name: string, line: string, x: number, y: number, more: Partial<MapPlace> = {}): MapPlace => ({ id, name, line, at: [x, y], ...more });
const bay: PlaceMapData = {
  name: "Buoys in the bay",
  chosen: "b7",
  places: [
    buoy("mast", "Harbour mast", "Receiving", 0.2, 0.7, { rank: "major", state: "active" }),
    buoy("b1", "Long shoal", "0.8 m · 12 °C", 0.1, 0.13),
    buoy("b2", "Gull rock", "0.9 m · 12 °C", 0.13, 0.36),
    buoy("b3", "Fairway", "1.1 m · 11 °C", 0.33, 0.24),
    buoy("b4", "North bar", "1.4 m · 11 °C", 0.42, 0.09),
    buoy("b5", "Outer light", "2.6 m · 9 °C", 0.68, 0.16, { event: true, state: "crisis" }),
    buoy("b6", "The race", "1.9 m · 10 °C", 0.6, 0.37, { state: "warning" }),
    buoy("b7", "Mid bay", "1.2 m · 11 °C", 0.4, 0.5),
    buoy("b8", "Kelp bank", "1.3 m · 11 °C", 0.72, 0.56),
    buoy("b9", "South bar", "1.0 m · 12 °C", 0.5, 0.74),
    buoy("b10", "Slack water", "0.4 m · 13 °C", 0.38, 0.88),
    buoy("b11", "Old wreck", "1.5 m · 10 °C", 0.78, 0.8),
    buoy("b12", "Deep hole", "No reading", 0.86, 0.4, { state: "idle" }),
  ],
  links: [
    { from: "mast", to: "b7", state: "active" },
    { from: "mast", to: "b2" },
    { from: "b7", to: "b6", state: "active" },
    { from: "b6", to: "b5", state: "crisis", broken: true },
  ],
};

const outlook: PlaceMapData = {
  name: "Roads tomorrow",
  land: "earth",
  view: { north: 50.5, south: 24, west: -126, east: -66 },
  areas: [
    { id: "snow", name: "Heavy snow", state: "crisis", outline: [[49, -117], [49, -104], [43, -103], [40, -108], [42, -117]] },
    { id: "ice", name: "Ice", state: "warning", outline: [[43, -103], [46, -96], [42, -87], [38, -90], [38, -102]] },
    { id: "rain", name: "Rain", state: "normal", outline: [[37, -96], [37, -84], [30, -84], [30, -95]] },
    { id: "clear", name: "Clear", outline: [[37, -120], [37, -106], [31.5, -106], [33, -117]] },
  ],
  chosen: "us",
  places: [
    { id: "us", name: "Us", line: "Leaving 08:00", at: [28.4, -81.6], state: "active" },
    { id: "stop1", name: "First night", line: "740 km", at: [33.5, -86.8] },
    { id: "stop2", name: "Second night", line: "1,020 km", at: [38.6, -90.2] },
    { id: "end", name: "Home", line: "2,980 km", at: [39.7, -105] },
  ],
  links: [
    { from: "us", to: "stop1", state: "active" },
    { from: "stop1", to: "stop2", state: "warning" },
    { from: "stop2", to: "end", state: "crisis" },
  ],
};

const crowded: PlaceMapData = {
  name: "As long a name as it takes",
  land: "earth",
  chosen: "p17",
  areas: Array.from({ length: 8 }, (_, i) => ({ id: `a${i}`, name: `Area with a long name ${i + 1}`, at: [-40 + ((i * 37) % 100), -150 + i * 42] as Place, reach: 900 + i * 160, state: (["warning", "active", "crisis", "concern"] as const)[i % 4] })),
  places: Array.from({ length: 40 }, (_, i) => ({
    id: `p${i}`,
    name: i % 3 ? `Place ${i + 1}` : `A longer place name ${i + 1}`,
    line: i % 4 ? `${(i * 379) % 9999} km` : "A line as long as may be",
    at: [-48 + ((i * 53) % 112), -170 + ((i * 97) % 335)] as Place,
    rank: i % 9 === 0 ? ("major" as const) : i % 5 === 0 ? ("minor" as const) : undefined,
    state: i % 7 ? undefined : ("warning" as const),
    event: i === 11,
  })),
  links: Array.from({ length: 12 }, (_, i) => ({ from: `p${i}`, to: `p${i * 3 + 1}`, broken: i % 2 === 1 })),
};

const small: PlaceMapData = { ...people, name: undefined, places: people.places?.slice(0, 5) };
const bare: PlaceMapData = { name: "Ships at sea", land: "earth", places: [], empty: "No ships at sea" };

const show = (title: string, data: PlaceMapData, about: "link" | "load" | "tell" | "wait" = "link") => (
  <DemoFrame title={title} rows={10} about={about} labels={false}>
    {(r) => <PlaceMap row={r.span(0, 9)} data={data} />}
  </DemoFrame>
);

/** Every string as long as the schema lets it be, in little room. */
const whole: PlaceMapData = { ...small, name: "Everyone, wherever they are." };

/** A marsh with three cameras: each pictured place can be touched, and lights its picture. */
const drawn = (inside: string) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">${inside}</svg>`);
const marsh: PlaceMapData = {
  name: "East marsh",
  places: [
    buoy("gate", "Gate", "Open to 18:00", 0.08, 0.82, { rank: "major", state: "active" }),
    buoy("hide", "Reed hide", "3 people in", 0.32, 0.42, { picture: "pic-hide" }),
    buoy("walk", "Boardwalk", "Dry", 0.56, 0.66, { picture: "pic-walk" }),
    buoy("tower", "Watch tower", "Closed for wind", 0.8, 0.24, { state: "warning", picture: "pic-none" }),
    buoy("pond", "Heron pond", "12 seen today", 0.62, 0.3),
  ],
  links: [
    { from: "gate", to: "hide" },
    { from: "gate", to: "walk" },
    { from: "walk", to: "pond" },
  ],
};
const hide: PicturePanelData = {
  id: "pic-hide",
  picture: { src: drawn('<rect width="1600" height="900" fill="#a9bcc0"/><rect y="560" width="1600" height="340" fill="#5d7a55"/><rect x="560" y="330" width="520" height="300" fill="#6b5437"/><path d="M520 340 L820 210 L1120 340Z" fill="#4a3a26"/><rect x="620" y="420" width="400" height="46" fill="#1c1a16"/>'), alt: "A wooden hide among reeds" },
  caption: "Reed hide",
  note: "07:40",
};
const walk: PicturePanelData = {
  id: "pic-walk",
  picture: { src: drawn('<rect width="1600" height="900" fill="#c7d3d6"/><rect y="430" width="1600" height="470" fill="#4d7480"/><path d="M0 430 Q500 380 900 420 T1600 400 V470 H0Z" fill="#6c8a5e"/><path d="M620 900 L760 470 L840 470 L980 900Z" fill="#8a6f4a"/>'), alt: "A boardwalk over water" },
  caption: "Boardwalk",
  note: "07:42",
};
/** The map beside two pictures, on a screen that is touched. The tower's picture is not on it, so the tower has no ring. */
const pair = (
  <Touched.Provider value>
    <DemoFrame title="Marsh walk" rows={[8, 5, 5]} about="mission" labels={false}>
      {(r) => (
        <>
          <PlaceMap row={r.span(0, 7)} data={marsh} />
          <PicturePanel row={r.span(8, 12)} data={hide} />
          <PicturePanel row={r.span(13, 17)} data={walk} />
        </>
      )}
    </DemoFrame>
  </Touched.Provider>
);

export const demos: Demo[] = [
  { name: "A world with its night side: where people are, the time there, and a storm", element: show("Family", people), size: [150, 78], data: people },
  { name: "No land, a wide net: buoys and their readings, one read and one calling", element: show("Harbour", bay), size: [130, 72], data: bay },
  { name: "A colour over each area of a country, and a way through them", element: show("The way home", outlook, "load"), size: [124, 72], data: outlook },
  { name: "As much as it holds: forty places, eight areas, twelve links", element: show("Everything at once", crowded), size: [150, 78], data: crowded },
  { name: "In a small room", element: show("Family", small), size: [62, 40], data: small },
  { name: "Nothing on it", element: show("At sea", bare), size: [100, 56], data: bare },
  { name: "On a screen that is touched, beside pictures of two of its places: each has a ring to touch, which lights its picture", element: pair, size: [84, 96], data: marsh },
  { name: "A map's name at its longest in a narrow frame: whole, on two lines if it must", element: show("Family", whole), size: [44, 60], data: whole },
];
