/**
 * ?screen=composed: a whole screen drawn from a description, as a model
 * writes one. The descriptions are in demo/compose/, each with the sentence
 * it answers and the data it points at; all of it is invented.
 *
 *   &saved=pool-fit   which one; left out, the list of them
 *   &theme=name       other colours than the description names
 *   &scale=0.5        how large it is drawn (a television across a room: half)
 *   &touch=1          a part too dense to read can be touched to see it alone;
 *                     a doc says the same with "touch": true
 *
 * A script draws one description after another without loading the page
 * again (tools/screens/browser.mjs does):
 *
 *   lcarsCompose.draw(doc)      a description with its data ({ feeds, brief });
 *                               its `theme`, if it names one, is the colours
 *   lcarsCompose.feeds(feeds)   new data under the same description
 *   lcarsCompose.check()        what is wrong with what is drawn
 *   lcarsCompose.screen()       the screen as arranged
 */

import { Component, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ComposedScreen, LcarsScreen, NotDrawn, Touched, WIDGET_NAMES, arrange, checkDrawn, follow, sizeOf, type Screen, type ScreenDoc, type ScreenFrame, type ThemeRules } from "lcars-ai-composer";

const files = import.meta.glob<ScreenDoc>("./compose/*.json", { eager: true, import: "default" });
const SAVED = Object.fromEntries(Object.entries(files).map(([path, doc]) => [path.replace(/^.*\/|\.json$/g, ""), doc]));

/** The colours a saved description names. */
export const savedTheme = (name: string | null): string | undefined => SAVED[name ?? ""]?.theme;

/** One widget that cannot draw what it was given says so in its own place,
 *  and the rest of the screen stands. */
class Guard extends Component<{ name: string; children: ReactNode }, { why: string | null }> {
  state = { why: null as string | null };
  static getDerivedStateFromError(error: unknown) {
    return { why: String(error) };
  }
  render() {
    return this.state.why === null ? this.props.children : <NotDrawn name={this.props.name} why={this.state.why} />;
  }
}

/** A touched key is lit this long before its part opens. */
const OPENS_AFTER_MS = 250;
/** A part shown alone goes back after this long without a touch. */
const CLOSES_AFTER_MS = 60_000;

function useWindow(): [number, number] {
  const [size, setSize] = useState<[number, number]>([window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const look = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener("resize", look);
    return () => window.removeEventListener("resize", look);
  }, []);
  return size;
}

export function ComposedDemo({ themes, theme, saved, scale: askedScale }: { themes: Record<string, ThemeRules>; theme: string; saved: string | null; scale: number | null }) {
  const [doc, setDoc] = useState<ScreenDoc | null>(() => SAVED[saved ?? ""] ?? null);
  // Another description starts afresh; new data moves the screen that is up
  const [nth, setNth] = useState(0);
  // The colours a script's description names; the address's own otherwise
  const [drawn, setDrawn] = useState<string | null>(null);
  const shown = drawn ?? theme;
  const [w, h] = useWindow();
  const scale = askedScale || doc?.scale || 1;
  const size = useMemo(() => sizeOf(w, h, scale), [w, h, scale]);

  // What the widgets show now: their data with every pointer followed
  const { screen, larger } = useMemo((): { screen: Screen | null; larger: number } => {
    const feeds = doc?.feeds ?? {};
    if (doc?.brief) return arrange(follow(doc.brief, feeds), size);
    return { screen: doc?.screen ? follow(doc.screen, feeds) : null, larger: 1 };
  }, [doc, size]);

  // A part too dense to read, touched: it is arranged alone on the whole
  // screen, as a screen with one frame is, until CLOSE or a minute without a
  // touch. The key is lit for a moment before the part opens, so the touch is
  // seen to land. A display across the room is never touched, so it has no
  // such key
  const touch = scale === 1 && (new URLSearchParams(window.location.search).get("touch") === "1" || !!doc?.touch);
  const [open, setOpen] = useState<{ frame: ScreenFrame; band: number } | null>(null);
  const onOpen = useCallback((frame: ScreenFrame, band: number) => window.setTimeout(() => setOpen({ frame, band }), OPENS_AFTER_MS), []);
  const onClose = useCallback(() => setOpen(null), []);
  // A part that already has the whole screen gains nothing by being opened: no key for it
  const parts = screen?.columns.reduce((n, c) => n + c.frames.reduce((m, f) => m + f.bands.length, 0), 0) ?? 0;
  const alone = useMemo(() => {
    const band = open?.frame.bands[open.band];
    if (!open || !band || !screen) return null;
    return arrange({ title: screen.title, frames: [{ id: `${open.frame.id}-alone`, title: open.frame.title, about: open.frame.about, matters: 1, widgets: band.widgets.map(({ widget, label, data }) => ({ widget, label, data })) }] }, size);
  }, [open, screen, size]);
  useEffect(() => {
    if (!open) return;
    let timer = window.setTimeout(onClose, CLOSES_AFTER_MS);
    const touched = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(onClose, CLOSES_AFTER_MS);
    };
    window.addEventListener("pointerdown", touched);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", touched);
    };
  }, [open, onClose]);

  useEffect(() => {
    (window as unknown as { lcarsCompose: unknown }).lcarsCompose = {
      draw: (next: ScreenDoc) => {
        setOpen(null);
        setDoc(next);
        setDrawn(next.theme && next.theme in themes ? next.theme : null);
        setNth((n) => n + 1);
      },
      feeds: (feeds: Record<string, unknown>) => setDoc((was) => (was ? { ...was, feeds } : was)),
      check: () => checkDrawn(themes[shown]),
      screen: () => screen,
      larger: () => larger,
      widgets: WIDGET_NAMES,
    };
  }, [screen, larger, themes, shown]);

  if (alone)
    return (
      <Touched.Provider value={touch}>
        <ComposedScreen key={`${nth} alone ${alone.larger}`} screen={alone.screen} theme={shown} scale={scale * alone.larger} size={{ w: size.w / alone.larger, h: size.h / alone.larger }} guard={Guard} onClose={onClose} />
      </Touched.Provider>
    );
  if (screen)
    return (
      <Touched.Provider value={touch}>
        <ComposedScreen key={`${nth} ${larger}`} screen={screen} theme={shown} scale={scale * larger} size={{ w: size.w / larger, h: size.h / larger }} guard={Guard} onOpen={touch && parts > 1 ? onOpen : undefined} />
      </Touched.Provider>
    );
  return (
    <LcarsScreen theme={theme}>
      <div style={{ gridColumn: "1 / -1", display: "grid", alignContent: "start", rowGap: "1vh" }}>
        <span className="lc-line">Saved descriptions</span>
        {Object.entries(SAVED).map(([name, one]) => (
          <a key={name} className="lc-line" href={`?screen=composed&saved=${name}`}>
            {name}: {one.ask}
          </a>
        ))}
      </div>
    </LcarsScreen>
  );
}
