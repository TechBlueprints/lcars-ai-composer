// Touch controls. A control is a block of the arm or a segment of a bar. A
// touch is something said to the screen, so every control is about that
// ("talk"), and it is in use for a moment when pressed.

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { cls, stateClass } from "./chrome";

/** How long a control shows that it was pressed. */
const PRESSED_MS = 600;

/** Whether a control was pressed a moment ago, and the call that says so. */
function usePressed(): [pressed: boolean, press: () => void] {
  const [pressed, setPressed] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [
    pressed,
    () => {
      window.clearTimeout(timer.current);
      setPressed(true);
      timer.current = window.setTimeout(() => setPressed(false), PRESSED_MS);
    },
  ];
}

/** A block of the arm that does something when touched. `on`: it is the one
 *  that is chosen, and stays lit. */
export function KeyBlock({ row, on, onPress, children }: { row: number | string; on?: boolean; onPress: () => void; children: ReactNode }) {
  const [pressed, press] = usePressed();
  return (
    <button
      type="button"
      className={cls("lc-a lc-blk lc-key tall s-talk", "t-normal", (pressed || on) && "lit")}
      style={{ gridRow: row }}
      onClick={() => {
        press();
        onPress();
      }}
    >
      {children}
    </button>
  );
}

/** A segment of a bar that does something when touched: open a part, choose
 *  one of a few. `on`: it is the one that is chosen, or what it opens is open,
 *  and it stays lit. */
export function KeySeg({ on, onPress, label, children }: { on?: boolean; onPress: () => void; label?: string; children: ReactNode }) {
  const [pressed, press] = usePressed();
  return (
    <button
      type="button"
      className={cls("lc-seg lc-key s-talk", stateClass(pressed || on ? "active" : "normal"))}
      aria-label={label}
      aria-pressed={on ?? undefined}
      onClick={() => {
        press();
        onPress();
      }}
    >
      <span className="lc-cap">{children}</span>
    </button>
  );
}

/** How long a refresh shows as under way, at least, and how long it shows that
 *  it failed. */
const READING_MS = 1500;
const FAILED_MS = 5000;

/** A segment of a bar that has a source read again. It says so while it is
 *  under way, and says so when it fails. */
export function RefreshSeg({
  onRefresh,
}: {
  /** Reads the source again. It failed if this throws, or gives false. */
  onRefresh: () => Promise<unknown>;
}) {
  const [state, setState] = useState<"" | "busy" | "failed">("");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const press = async () => {
    if (state === "busy") return;
    window.clearTimeout(timer.current);
    setState("busy");
    const ok = await onRefresh().then(
      (answer) => answer !== false,
      () => false,
    );
    timer.current = window.setTimeout(() => {
      setState(ok ? "" : "failed");
      if (!ok) timer.current = window.setTimeout(() => setState(""), FAILED_MS);
    }, READING_MS);
  };
  return (
    <button type="button" className={cls("lc-seg lc-key s-talk", stateClass(state === "busy" ? "active" : "normal"))} onClick={press}>
      <span className="lc-cap">{state === "busy" ? "Reading" : state === "failed" ? "No answer" : "Refresh"}</span>
    </button>
  );
}

/** A finger travels this far across for a swipe, and further across than
 *  down. */
const SWIPE_PX = 60;

/** Handlers for a part that is swiped left (+1) or right (-1). */
export function useSwipe(onSwipe: (by: 1 | -1) => void) {
  const from = useRef<{ id: number; x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: PointerEvent) => {
      from.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: PointerEvent) => {
      const start = from.current;
      from.current = null;
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - start.y)) onSwipe(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => {
      from.current = null;
    },
  };
}
