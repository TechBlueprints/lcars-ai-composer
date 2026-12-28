// A message over the whole display: one frame, with the words in it. The
// bottom bar says how long it still has, in figures and in blocks that go
// out from the right, each saying the time it stands for (rules/frames.md,
// rule 13). It is about what a person says, or about what the screen makes
// itself where a model wrote it. Only the button takes it away: a touch
// anywhere else does nothing.

import { useEffect, useState } from "react";
import { ArmFill, Frame, LcarsScreen, RailClock, RailTitle, RunningText, Seg, frameRows, type Clock } from "lcars-ai-composer";
import { FixedScreen } from "./FixedScreen";
import "./MessageScreen.css";

const ROWS = 14;
/** The button's rows, at the foot. */
const KEY_ROWS = 2;
const rows = frameRows([ROWS]);

/** What one block of the countdown may stand for, in seconds. */
const STEPS = [5, 10, 15, 20, 30, 60, 120, 300, 600];
const MOST_BLOCKS = 6;

/** Seconds the demo's message stays. */
const STAYS = 60;

function Countdown({ total, left }: { total: number; left: number }) {
  const step = STEPS.find((s) => total / s <= MOST_BLOCKS) ?? total / MOST_BLOCKS;
  const [unit, name] = step >= 60 ? [60, "min"] : [1, "s"];
  return (
    <>
      <Seg width="6vh" />
      <span className="lc-seg reading message-left" role="timer">
        <span className="lc-cap">{left >= 120 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : `${left} s`} left</span>
      </span>
      {Array.from({ length: Math.ceil(total / step) }, (_, i) => (
        <span key={i} className={`lc-seg run message-block ${i * step < left ? "t-normal" : "t-idle"}`}>
          <span className="lc-cap">{`${Math.round((Math.min(total, (i + 1) * step) / unit) * 10) / 10} ${name}`}</span>
        </span>
      ))}
    </>
  );
}

export function MessageScreen({ theme, clock }: { theme: string; clock: Clock }) {
  const [left, setLeft] = useState(STAYS);
  useEffect(() => {
    if (left <= 0) return;
    const timer = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [left]);
  if (left <= 0) return <FixedScreen theme={theme} clock={clock} />;
  return (
    <LcarsScreen theme={theme} clock={clock} columns={[1]}>
      <Frame
        arm="left"
        about="talk"
        rows={rows}
        top={
          <>
            <Seg width="6vh" />
            <RailTitle>Message from the slip</RailTitle>
            <Seg grow />
            <RailClock />
            <Seg width="6vh" />
          </>
        }
        bottom={<Countdown total={STAYS} left={left} />}
      >
        <ArmFill from={2} to={rows.tail + 1} notch />
        <RunningText row={rows.span(0, ROWS - 1 - KEY_ROWS)} data={{ text: "The mail boat is in early. Bring both bags down, and the water samples with them." }} />
        <div className="lc-b message-foot" style={{ gridRow: rows.span(ROWS - KEY_ROWS, ROWS - 1) }}>
          <button type="button" className="lc-blk lc-key s-talk t-normal message-dismiss" onClick={() => setLeft(0)}>
            Dismiss
          </button>
        </div>
      </Frame>
    </LcarsScreen>
  );
}
