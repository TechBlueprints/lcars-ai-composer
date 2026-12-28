/**
 * Whether a part of a screen is too dense to read at the size it has: its
 * words are drawn under the least size that can be read, or it is a map
 * that could not give every thing on it a name of its own. Such a part can
 * be touched to see it alone on the whole screen (ComposedScreen.tsx, onOpen).
 *
 * The owner, 2026-12-26, of widgets whose words end up very small in a
 * room too narrow for them and of a crowded map: "the ones too dense, it
 * would be good if they were clickable to see".
 */

/** Words smaller than this many units cannot be read from where the screen
 *  is read: 13 px on a screen 1080 high. The stylesheet's small print is 1.3. */
export const LEAST_TEXT = 1.2;

export type Dense = "small" | "unnamed";

/** What makes a part too dense, or null. `root` is the screen it is on. */
export function denseIn(part: Element, root: Element | null = part.closest(".lcars-screen")): Dense | null {
  // A map says so itself: how many names it left out, or that one name
  // stands for more ("+1")
  for (const count of part.querySelectorAll(".lw-unnamed:not([data-off])")) if (count.textContent?.trim()) return "unnamed";
  for (const more of part.querySelectorAll(".lw-more")) if (more.textContent) return "unnamed";
  // An svg may be drawn at another size than the page
  const drawn = root ? root.getBoundingClientRect().height / parseFloat(getComputedStyle(root).height) : 1;
  const walk = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const el = n.parentElement;
    if (!el || !(n.textContent ?? "").trim() || !el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
    // The record sheet's side codes are a texture, as small as the designers' own
    if (el.closest(".lw-record .lc-blk.plate")) continue;
    let px = parseFloat(getComputedStyle(el).fontSize);
    if (el instanceof SVGGraphicsElement) {
      const m = el.getScreenCTM();
      if (m) px *= Math.hypot(m.b, m.d) / (drawn || 1);
    }
    if (px / (window.innerHeight / 100) < LEAST_TEXT - 0.01) return "small";
  }
  return null;
}
