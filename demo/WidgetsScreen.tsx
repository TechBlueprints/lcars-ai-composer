// Every widget on data that shows what it can be asked to hold: a page that
// scrolls, to look at a theme on and to run the check on. It is not an example
// of a layout.
//
//   ?screen=widgets                  all of them
//   ?screen=widgets&widget=Capsule   one of them
//   ?screen=widgets&widget=Capsule&demo=2   its third demo alone

import type { CSSProperties } from "react";
import { LcarsScreen } from "lcars-ai-composer";
import { WIDGETS } from "./widgets/all";
import "./WidgetsScreen.css";

const DEFAULT_SIZE: [number, number] = [62, 44];

export function WidgetsScreen({ theme, widget, demo }: { theme: string; widget?: string | null; demo?: string | null }) {
  const shown = WIDGETS.filter((item) => !widget || item.widget === widget);
  return (
    <LcarsScreen theme={theme}>
      <div className="demo-gallery">
        <nav>
          <a href={`?screen=widgets&theme=${theme}`}>All</a>
          {WIDGETS.map((item) => (
            <a key={item.widget} href={`?screen=widgets&theme=${theme}&widget=${item.widget}`}>
              {item.widget}
            </a>
          ))}
        </nav>
        {shown.map((item) => (
          <section key={item.widget} data-widget={item.widget}>
            <h2>{item.widget}</h2>
            <div className="demo-stages">
              {item.demos.map((one, at) => {
                if (demo && Number(demo) !== at) return null;
                const [width, height] = one.size ?? DEFAULT_SIZE;
                return (
                  // A stage names the theme again: an alert that changes a whole screen changes it alone
                  <figure key={one.name} className="demo-stage" data-lcars-theme={theme}>
                    <div style={{ width: `${width}vh`, height: `${height}vh`, "--frame-h": `${height}vh` } as CSSProperties}>{one.element}</div>
                    <figcaption>{one.name}</figcaption>
                  </figure>
                );
              })}
            </div>
          </section>
        ))}
        {shown.length === 0 && <p>No widget of that name.</p>}
      </div>
    </LcarsScreen>
  );
}
