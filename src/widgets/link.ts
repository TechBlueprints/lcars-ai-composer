/**
 * Things on one screen that belong together: a place on a map and the
 * picture of it. The picture has a name (`id`), the place says which
 * picture is its own (`picture`), and a touch on the place lights that
 * picture for a moment, so the eye finds it.
 *
 * The owner, 2026-12-26: "ones where we have poi / map items, it would be
 * good if the map items when clicked flashed the picture they were
 * highlighitng".
 *
 * A place answers a touch only where the screen is touched (`Touched`) and
 * its picture is on the screen: on a display nobody touches, and beside no
 * picture, a map is drawn as it always was.
 */

import { createContext, useEffect, useSyncExternalStore } from "react";

/** Whether the screen the widgets stand on is one a person touches. */
export const Touched = createContext(false);

/** How long a picture stays lit after its place was touched. A pressed key
 *  is lit for 0.6 s (controls.tsx); this is for the eye to travel to the
 *  picture, so it is longer. */
export const LIT_MS = 1500;

/** The pictures on the screen by name, and how many have each. */
const shown = new Map<string, number>();
/** The names lit now, each with the timer that puts it out. */
const lit = new Map<string, number>();
const heard = new Set<() => void>();
let state = { shown: new Set<string>(), lit: new Set<string>() };
const tell = () => {
  state = { shown: new Set(shown.keys()), lit: new Set(lit.keys()) };
  for (const hear of heard) hear();
};
const hear = (fn: () => void) => {
  heard.add(fn);
  return () => void heard.delete(fn);
};
const now = () => state;

/** Lights what has this name, for a moment. */
export function light(name: string) {
  window.clearTimeout(lit.get(name));
  lit.set(
    name,
    window.setTimeout(() => {
      lit.delete(name);
      tell();
    }, LIT_MS),
  );
  tell();
}

/** For the thing that has the name: it is on the screen while it is drawn.
 *  True while it is lit. */
export function useShown(name?: string): boolean {
  useEffect(() => {
    if (!name) return;
    shown.set(name, (shown.get(name) ?? 0) + 1);
    tell();
    return () => {
      const left = (shown.get(name) ?? 1) - 1;
      if (left > 0) shown.set(name, left);
      else shown.delete(name);
      tell();
    };
  }, [name]);
  return useSyncExternalStore(hear, now, now).lit.has(name ?? "");
}

/** For what points at names: which of them are on the screen, and which lit. */
export function useLinks(): { shown: ReadonlySet<string>; lit: ReadonlySet<string> } {
  return useSyncExternalStore(hear, now, now);
}
