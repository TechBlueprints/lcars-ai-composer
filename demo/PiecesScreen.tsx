// Every kind of piece in every state it can be in: a sheet to look at a theme
// on, and to run the check on. It is not an example of a layout.

import {
  ArmBlock,
  BarGauge,
  BarLabels,
  Caption,
  Dots,
  Frame,
  GaugeBand,
  KeyBlock,
  KeyStrip,
  Lamp,
  LcarsScreen,
  Notes,
  Panel,
  RailClock,
  RailTitle,
  Readout,
  RefreshSeg,
  Row,
  STATES,
  Seg,
  StatusLine,
  Strip,
  StripLabel,
  StripName,
  StripValue,
  frameRows,
  litLevel,
  type Clock,
  type MarkState,
  type State,
  type Subject,
} from "lcars-ai-composer";

/** What the lit row for each state is about: each thing at least once. "Wait"
 *  goes with what waits on a person and "tell" with a crisis, as on a screen. */
const ABOUT: Subject[] = ["generate", "load", "mission", "link", "talk", "wait", "tell", "load"];
const MARKS: MarkState[] = ["concern", "warning", "serious", "crisis"];

const rows = frameRows([STATES.length, STATES.length]);
const LIT = STATES.length;
const noted = Date.now();

export function PiecesScreen({ theme, clock }: { theme: string; clock: Clock }) {
  return (
    <LcarsScreen theme={theme} clock={clock} columns={[1, 0.95, 1.25]}>
      <Frame
        arm="right"
        shade="a"
        about="load"
        rows={rows}
        top={
          <>
            <RailTitle>Pieces</RailTitle>
            <Seg grow>
              <Caption>Labels and lines</Caption>
            </Seg>
          </>
        }
        bottom={
          <>
            <KeyStrip />
            <Seg grow>
              <Caption>Lower half: lit</Caption>
            </Seg>
          </>
        }
      >
        {STATES.map((state, i) => (
          <ArmBlock key={state} row={rows.at(i)} kind="label" state={state} shade={i}>
            {state}
          </ArmBlock>
        ))}
        <Panel row={rows.span(0, LIT - 1)} lines>
          {STATES.map((state) => (
            <StatusLine key={state} state={state}>
              A line that is {state}
            </StatusLine>
          ))}
        </Panel>
        {STATES.map((state, i) => (
          <ArmBlock key={`${state}-lit`} row={rows.at(LIT + i)} kind="label" state={state} about={ABOUT[i]} lit={litLevel(i / 7)}>
            {ABOUT[i]}
          </ArmBlock>
        ))}
        {STATES.map((state, i) => (
          <Row key={`${state}-row`} row={rows.at(LIT + i)}>
            <StatusLine state={state}>{state}</StatusLine>
            <Readout state={state}>Boxed</Readout>
            <Notes parts={["A note", "another", "a third that may not fit"]} />
          </Row>
        ))}
      </Frame>

      <Frame
        arm="left"
        shade="b"
        about="talk"
        rows={rows}
        top={
          <>
            <Seg grow>
              <Caption>Values and levels</Caption>
            </Seg>
            <Lamp about="link" delivered={null} />
            <Lamp about="talk" />
            <Lamp about="link" delivered={noted} />
          </>
        }
        bottom={
          <>
            <Seg grow>
              <Caption>Dots</Caption>
              <Dots on={[true, false, true]} />
            </Seg>
            <RefreshSeg onRefresh={async () => true} />
          </>
        }
      >
        {STATES.map((state, i) => [
          <ArmBlock key={`${state}-value`} row={rows.at(i)} kind="value" state={state} shade={i}>
            {12 * i}
          </ArmBlock>,
          <BarGauge key={state} row={rows.at(i)} pct={30 + 8 * i} state={state} end={state} mark={{ at: 20, state: MARKS[i % MARKS.length] }} />,
        ])}
        {STATES.map((state, i) => [
          <ArmBlock key={`${state}-value-lit`} row={rows.at(LIT + i)} kind="value" state={state} shade={2} about={ABOUT[i]} lit>
            {12 * i}
          </ArmBlock>,
          <BarGauge key={`${state}-lit`} row={rows.at(LIT + i)} pct={12 * i} state={state} ticks={8} />,
        ])}
        <BarLabels row={rows.tail} marks={[0, 25, 50, 75, 100]} unit="%" />
      </Frame>

      <Frame
        arm="right"
        shade="c"
        about="mission"
        rows={rows}
        top={
          <>
            <Lamp about="mission" delivered={noted} />
            <Seg grow>
              <Caption>Gauges</Caption>
            </Seg>
            <RailClock />
            <Seg width="3vh" />
          </>
        }
        bottom={<Seg grow />}
      >
        <GaugeBand
          row={rows.span(0, LIT - 1)}
          clusters={[
            { name: "Good", gauges: gauges(["normal", "active", "idle", "await"]) },
            { name: "Getting worse", gauges: gauges(["concern", "warning", "serious", "crisis"]) },
          ]}
        />
        <GaugeBand
          row={rows.span(LIT + 2, rows.n - 1)}
          clusters={[
            { name: "With marks", gauges: MARKS.map((state, i) => ({ ...gauge(state, i), foot: `${i + 1} h`, range: { from: 60, to: 90, state } })) },
          ]}
        />
        <Strip row={rows.at(LIT)}>
          <StripName key="strip">A strip over a picture, long</StripName>
          <StripValue>Shut</StripValue>
          <StripLabel>Kind</StripLabel>
        </Strip>
        <Strip row={rows.at(LIT + 1)}>
          <StripName key="states">States</StripName>
          {(["warning", "crisis", "idle"] as State[]).map((state) => (
            <StripValue key={state} state={state}>
              {state}
            </StripValue>
          ))}
        </Strip>
        <KeyBlock row={rows.span(0, 1)} onPress={() => {}}>
          A key
        </KeyBlock>
        <KeyBlock row={rows.span(2, 3)} on onPress={() => {}}>
          Chosen
        </KeyBlock>
        {/* A name for a whole part of the frame: the arm itself, with a name on it */}
        <ArmBlock row={rows.span(4, LIT - 1)} kind="label" shade={1} tall slab>
          A part
        </ArmBlock>
        {ABOUT.map((about, i) => (
          <ArmBlock key={i} row={rows.at(LIT + i)} kind="label" about={about} shade={i}>
            {about}
          </ArmBlock>
        ))}
      </Frame>
    </LcarsScreen>
  );
}

/** Eight gauges side by side leave room for three letters. The last of each
 *  four is full: 100% is the widest figure a gauge has. */
const LEVELS = [22, 46, 73, 100];
const gauge = (state: State, i: number) => ({ name: state.slice(0, 3), pct: LEVELS[i], value: `${LEVELS[i]}%`, state });
const gauges = (states: State[]) => states.map(gauge);
