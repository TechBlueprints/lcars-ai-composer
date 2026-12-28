// Invented data: a small station on an island, with a light to keep, its own
// power and water, and boats that come and go. None of it is a real place.

import { atLeast, levelOf, over, under, type GaugeSpec, type Lines, type State, type Subject } from "lcars-ai-composer";

// ---- Where each reading changes state ----

/** A store's charge or level, in percent: worse as it falls. */
const STORE: Lines = [under(50), under(30), under(20), under(10)];
/** A tank that has to be emptied: worse as it fills. */
const WASTE: Lines = [over(50), over(70), atLeast(80), atLeast(90)];
/** A load, as a percent of what its circuit can carry. */
const LOAD: Lines = [over(50), over(65), over(75), over(90)];
/** Wind, in knots. */
export const WIND: Lines = [atLeast(17), atLeast(22), atLeast(28), atLeast(34)];

// ---- Power and stores ----

const store = (name: string, pct: number, foot?: string): GaugeSpec => ({
  name,
  pct,
  value: `${pct}%`,
  state: levelOf(pct, STORE),
  foot,
  range: { from: 0, to: 10 },
});

export const BATTERIES = [store("A", 82, "19°"), store("B", 44, "20°")];
export const FUEL = [store("Diesel", 27)];
export const WATER: GaugeSpec[] = [
  store("Rain", 61),
  store("Well", 18),
  { name: "Waste", pct: 92, value: "92%", state: levelOf(92, WASTE), range: { from: 90, to: 100 } },
];

export interface StatusRow {
  label: string;
  value?: string;
  state: State;
  line: string;
  about?: Subject;
  lit?: boolean;
}

export const STATUS: StatusRow[] = [
  { label: "Bank", value: "63%", state: "normal", line: "Charging 14.2 A" },
  { label: "Cable", state: "idle", line: "Off since Tuesday" },
  // A charge stage is a job that runs unasked
  { label: "Charger", value: "1.9 kW", state: "normal", line: "Absorption", about: "mission", lit: true },
];

export interface FlowRow {
  label: string;
  watts: number;
  most: number;
  about: Subject;
}

export const FLOW: FlowRow[] = [
  { label: "Light", watts: 480, most: 1500, about: "load" },
  { label: "Pumps", watts: 560, most: 800, about: "load" },
  { label: "Winch", watts: 0, most: 2000, about: "load" },
  { label: "Tide", watts: 2400, most: 3000, about: "generate" },
  { label: "Solar", watts: 260, most: 1200, about: "generate" },
];
/** A load is worse the more of its circuit it takes; a source never is. */
export const flowState = (row: FlowRow): State =>
  row.watts === 0 ? "idle" : row.about === "load" ? levelOf((row.watts / row.most) * 100, LOAD) : "normal";
export const power = (watts: number) => (watts >= 1000 ? `${(watts / 1000).toFixed(1)} kW` : `${watts} W`);

export const ROOMS = [
  { label: "Store", degrees: 2, state: "crisis" as State },
  { label: "Engine", degrees: 31, state: "normal" as State },
  { label: "Quarters", degrees: 19, state: "normal" as State },
];

// ---- The day ----

export interface PlanItem {
  at: string;
  name: string;
  notes: string[];
  /** It cannot go ahead until somebody does this. */
  needs?: string;
}

export const PLAN: PlanItem[] = [
  { at: "06:40", name: "Lower the light", notes: ["Log the hours"] },
  { at: "08:00", name: "Mail boat", notes: ["East slip", "Two bags out"] },
  { at: "09:30", name: "Water samples", notes: ["Five bottles", "North pool"] },
  { at: "11:15", name: "Survey launch Gannet", notes: ["East slip", "40 minutes"], needs: "Needs a berth" },
  { at: "13:00", name: "Tide turbine down for its yearly look", notes: ["Low water 13:20"] },
  { at: "15:30", name: "Supply barge", notes: ["Diesel", "Dry stores"] },
  { at: "18:45", name: "Light the light", notes: ["Sunset 18:52"] },
];

export const minutesOf = (at: string) => Number(at.slice(0, 2)) * 60 + Number(at.slice(3));
export const countdown = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}` : `${minutes} min`);

// ---- The weather, as three reports that follow each other ----

export interface Report {
  sky: string;
  wind: number;
  from: string;
  sea: string;
  air: number;
  /** What the harbour asks of boats. */
  notice?: string;
}

export const REPORTS: Report[] = [
  { sky: "High cloud, clearing", wind: 12, from: "West", sea: "Slight, 0.6 m", air: 14 },
  { sky: "Rain from the south west by the hour", wind: 24, from: "South west", sea: "Moderate, 1.8 m", air: 12, notice: "Small craft stay in" },
  { sky: "Driving rain", wind: 37, from: "South west", sea: "Rough, 3.4 m", air: 10, notice: "Harbour closed" },
];

// ---- Pictures, drawn here: a headland under four skies ----

export interface View {
  name: string;
  distance: string;
  /** What kind of place it is: said beside its name, and never pressed. */
  kind: string;
  src: string;
}

const view = (name: string, distance: string, kind: string, [top, low, land, water]: string[], sun: number): View => ({
  name,
  distance,
  kind,
  src: `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="900" viewBox="0 0 1800 900">
      <defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${low}"/></linearGradient></defs>
      <rect width="1800" height="900" fill="url(#s)"/>
      <circle cx="${sun}" cy="300" r="70" fill="${low}" opacity=".8"/>
      <path d="M0 640 260 470 420 520 640 380 900 560 1180 500 1420 600 1800 540V900H0Z" fill="${land}"/>
      <path d="M0 700H1800V900H0Z" fill="${water}"/>
      <path d="M622 390h36l-6-120h-24Zm2-126h32v-26h-32Z" fill="${low}"/>
    </svg>`,
  )}`,
});

export const VIEWS: View[] = [
  view("North head at first light", "1.2 km", "Headland", ["#20304a", "#d8a06a", "#1c2430", "#30465c"], 1240),
  view("The long pool, dead low water", "400 m", "Shore", ["#47708f", "#c9dbe2", "#3a4a3c", "#5e8494"], 420),
  view("Gannet rock in the last of the sun, from the landing stage on the east side", "2.6 km", "Sea stack", ["#3a2340", "#e07a4c", "#221a26", "#4a3448"], 1500),
];
