// The time a screen goes by.
//
// Every part that shows the time or acts on it asks here. A screen can be
// given a clock of its own (LcarsScreen, `clock`): held at an hour, to look at
// how the screen is then, or set to another place's time.

import { createContext, useContext, useEffect, useState } from "react";

export type Clock = () => Date;

export const ClockContext = createContext<Clock>(() => new Date());

/** The time, looked at again every so often. */
export function useNow(everyMs = 1000): Date {
  const clock = useContext(ClockContext);
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const look = () => setNow(clock());
    look();
    const timer = window.setInterval(look, everyMs);
    return () => window.clearInterval(timer);
  }, [clock, everyMs]);
  return now;
}
