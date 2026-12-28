/**
 * What a theme draws by itself at the start of a filled block: a round
 * cap on one that is in use, say. A widget whose words begin there asks
 * how far in it reaches, in pixels, and begins them after it. 0: nothing
 * is drawn there.
 */
export function startMark(block: Element): number {
  const mark = getComputedStyle(block, "::before");
  if (mark.content === "none" || mark.content === "normal" || mark.position !== "absolute") return 0;
  // The ground round it is the spread of its shadow, the last of the shadow's four lengths
  const ring = mark.boxShadow === "none" ? 0 : Number(/(-?[\d.]+)px(?: inset)?$/.exec(mark.boxShadow)?.[1] ?? 0);
  return Math.ceil((parseFloat(mark.left) || 0) + (parseFloat(mark.width) || 0) + Math.max(0, ring));
}
