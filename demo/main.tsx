// The demo: six screens on invented data.
//
//   ?screen=fixed      every frame and row is where the author put it
//   ?screen=reactive   the author placed the frames; the data sizes them
//   ?screen=message    words over the whole display, and how long they stay
//   ?screen=pieces     every kind of piece in every state it can be in
//   ?screen=widgets    every widget (&widget=Capsule: one of them)
//   ?screen=composed   a whole screen from a description (&saved=pool-fit:
//                      one of them; ComposedScreen.tsx says what else)
//   &theme=slate|ziggy|amber|ice|violet
//   &night             the page says it is dimmed for the night (the class
//                      "night"): a theme may draw some colours lighter then
//   &at=14:30          holds the clock there
//   &report=0|1|2      holds the weather there (reactive)
//
// lcarsAudit() in the browser's console checks the screen that is drawn. The
// check also runs by itself, and logs what it finds.

import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { installAudit, readRules } from "lcars-ai-composer";
import "@fontsource-variable/antonio";
import "lcars-ai-composer/lcars.css";
import "lcars-ai-composer/themes/slate.css";
import "lcars-ai-composer/themes/slate.alerts.css";
import "lcars-ai-composer/themes/ziggy.css";
import "lcars-ai-composer/themes/ziggy.own.css";
import "lcars-ai-composer/themes/amber.css";
import "lcars-ai-composer/themes/amber.own.css";
import "lcars-ai-composer/themes/amber.alerts.css";
import amber from "lcars-ai-composer/themes/amber.rules.json";
import "lcars-ai-composer/themes/ice.css";
import "lcars-ai-composer/themes/ice.own.css";
import "lcars-ai-composer/themes/ice.alerts.css";
import ice from "lcars-ai-composer/themes/ice.rules.json";
import "lcars-ai-composer/themes/violet.css";
import "lcars-ai-composer/themes/violet.own.css";
import violet from "lcars-ai-composer/themes/violet.rules.json";
import slate from "lcars-ai-composer/themes/slate.rules.json";
import ziggy from "lcars-ai-composer/themes/ziggy.rules.json";
import { ComposedDemo, savedTheme } from "./ComposedScreen";
import { FixedScreen } from "./FixedScreen";
import { MessageScreen } from "./MessageScreen";
import { PiecesScreen } from "./PiecesScreen";
import { ReactiveScreen } from "./ReactiveScreen";
import { WidgetsScreen } from "./WidgetsScreen";

const THEMES = { slate: readRules(slate), ziggy: readRules(ziggy), amber: readRules(amber), ice: readRules(ice), violet: readRules(violet) };
const SCREENS = { fixed: FixedScreen, reactive: ReactiveScreen, message: MessageScreen, pieces: PiecesScreen };

const asked = new URLSearchParams(window.location.search);
const named = asked.get("theme") ?? (asked.get("screen") === "composed" ? savedTheme(asked.get("saved")) : undefined) ?? "";
const theme = (named in THEMES ? named : "slate") as keyof typeof THEMES;
if (asked.has("night")) document.documentElement.classList.add("night");
const Screen = SCREENS[asked.get("screen") as keyof typeof SCREENS] ?? FixedScreen;
const at = asked.get("at")?.match(/^(\d{1,2}):(\d{2})$/);
const report = asked.get("report");

/** The machine's clock, or the time of today the address asks for. */
const clock = () => {
  const now = new Date();
  if (at) now.setHours(Number(at[1]), Number(at[2]), 0, 0);
  return now;
};

function Demo() {
  useEffect(() => installAudit(THEMES[theme], { watch: true }), []);
  if (asked.get("screen") === "composed") return <ComposedDemo themes={THEMES} theme={theme} saved={asked.get("saved")} scale={Number(asked.get("scale")) || null} />;
  if (asked.get("screen") === "widgets") return <WidgetsScreen theme={theme} widget={asked.get("widget")} demo={asked.get("demo")} />;
  return <Screen theme={theme} clock={clock} report={report === null ? undefined : Number(report)} />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
