// A fixed screen: every frame, row and block is where its author put it, and
// only the readings change. Two frames stand back to back and share their
// rows, so a label on one arm and its value on the other are on one line.

import { useState } from "react";
import {
  ArmBlock,
  BarGauge,
  BarLabels,
  Caption,
  Dots,
  FitLine,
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
  Row,
  Seg,
  StatusLine,
  Strip,
  StripName,
  StripValue,
  frameRows,
  litLevel,
  type Clock,
} from "lcars-ai-composer";
import { BATTERIES, FLOW, FUEL, PLAN, ROOMS, STATUS, WATER, flowState, power } from "./station";

const rows = frameRows([STATUS.length, FLOW.length, ROOMS.length]);
const FLOW_0 = STATUS.length;
const ROOMS_0 = FLOW_0 + FLOW.length;

/** The warmest the rooms' scale goes, and where a warning begins on it. */
const HOTTEST = 40;
const COLD = 4;

/** Everything on the first two frames is measured here: the station's own
 *  devices say it to the screen. */
export function FixedScreen({ theme, clock }: { theme: string; clock: Clock }) {
  const [heard] = useState(() => Date.now());
  return (
    <LcarsScreen theme={theme} clock={clock} columns={[1.1, 0.95, 1.1]}>
      <Frame
        arm="right"
        shade="a"
        about="talk"
        rows={rows}
        armWidth="17vh"
        top={
          <>
            <RailTitle>Skerry Station</RailTitle>
            <Seg grow>
              <Caption>Stores</Caption>
            </Seg>
          </>
        }
        bottom={
          <>
            <KeyStrip />
            <Seg grow>
              <Caption>Invented data</Caption>
            </Seg>
          </>
        }
      >
        <GaugeBand row={rows.span(0, ROOMS_0 - 3)} clusters={[{ name: "Battery", gauges: BATTERIES }]} />
        <GaugeBand
          row={rows.span(ROOMS_0 - 2, rows.n - 1)}
          clusters={[
            { name: "Fuel", gauges: FUEL },
            { name: "Water", gauges: WATER },
          ]}
        />
        {STATUS.map((row, i) => (
          <ArmBlock key={row.label} row={rows.at(i)} kind="label" state={row.state} about={row.about} lit={row.lit}>
            {row.label}
          </ArmBlock>
        ))}
        {FLOW.map((row, i) => (
          <ArmBlock
            key={row.label}
            row={rows.at(FLOW_0 + i)}
            kind="label"
            state={flowState(row)}
            about={row.about}
            lit={row.watts > 0 && litLevel(row.watts / row.most)}
          >
            {row.label}
          </ArmBlock>
        ))}
        {ROOMS.map((row, i) => (
          <ArmBlock key={row.label} row={rows.at(ROOMS_0 + i)} kind="label" state={row.state}>
            {row.label}
          </ArmBlock>
        ))}
      </Frame>

      <Frame
        arm="left"
        shade="b"
        about="talk"
        rows={rows}
        armWidth="11vh"
        top={
          <>
            <Seg grow>
              <Caption>Distribution</Caption>
            </Seg>
            <Lamp about="talk" delivered={heard} />
          </>
        }
        bottom={
          <>
            <Seg grow>
              <Caption>Relays</Caption>
              <Dots on={[true, true, false, true]} />
            </Seg>
            <Seg width="6vh" />
          </>
        }
      >
        <Panel row={rows.span(0, FLOW_0 - 1)} lines>
          {STATUS.map((row) => (
            <StatusLine key={row.label} state={row.state}>
              {row.line}
            </StatusLine>
          ))}
        </Panel>
        {STATUS.map(
          (row, i) =>
            row.value && (
              <ArmBlock key={row.label} row={rows.at(i)} kind="value" state={row.state} about={row.about} lit={row.lit}>
                {row.value}
              </ArmBlock>
            ),
        )}
        {FLOW.map((row, i) => [
          row.watts > 0 && (
            <ArmBlock
              key={`${row.label}-value`}
              row={rows.at(FLOW_0 + i)}
              kind="value"
              shade={1}
              state={flowState(row)}
              about={row.about}
              lit={litLevel(row.watts / row.most)}
            >
              {power(row.watts)}
            </ArmBlock>
          ),
          <BarGauge
            key={row.label}
            row={rows.at(FLOW_0 + i)}
            pct={(row.watts / row.most) * 100}
            state={flowState(row)}
            end={power(row.most)}
          />,
        ])}
        {ROOMS.map((row, i) => [
          <ArmBlock key={`${row.label}-value`} row={rows.at(ROOMS_0 + i)} kind="value" shade={2} state={row.state}>
            {row.degrees}°
          </ArmBlock>,
          <BarGauge
            key={row.label}
            row={rows.at(ROOMS_0 + i)}
            pct={(row.degrees / HOTTEST) * 100}
            state={row.state}
            ticks={8}
            mark={(COLD / HOTTEST) * 100}
          />,
        ])}
        <BarLabels row={rows.tail} marks={[0, 10, 20, 30, 40]} unit="°C" />
      </Frame>

      <Watch />
    </LcarsScreen>
  );
}

const watchRows = frameRows([1, 5, 4]);

/** The third frame: the next boats, and two keys. */
function Watch() {
  const [answered, setAnswered] = useState(false);
  const [horn, setHorn] = useState(0);
  const boats = PLAN.slice(1, 6);
  return (
    <Frame
      arm="right"
      shade="a"
      about="mission"
      rows={watchRows}
      armWidth="15vh"
      top={
        <>
          {/* The harbour's own feed: it has sent nothing yet */}
          <Lamp about="link" delivered={null} />
          <Seg grow />
          <RailClock />
          <Seg width="3vh" />
        </>
      }
      bottom={
        <Seg grow fit>
          <Caption>{horn > 0 ? `Watch · Horn sounded ${horn}` : "Watch · Horn silent"}</Caption>
        </Seg>
      }
    >
      <ArmBlock row={watchRows.at(0)} kind="label" shade={1}>
        Slip
      </ArmBlock>
      <Strip row={watchRows.at(0)}>
        <StripName key="east">East slip and the landing stage</StripName>
        <StripValue>3 due</StripValue>
      </Strip>
      {boats.map((boat, i) => {
        const waits = boat.needs !== undefined && !answered;
        return [
          <ArmBlock key={`${boat.at}-label`} row={watchRows.at(1 + i)} kind="label" state={waits ? "await" : i === 0 ? "active" : "normal"}>
            {boat.at}
          </ArmBlock>,
          <Row key={boat.at} row={watchRows.at(1 + i)}>
            <FitLine key={boat.name} min={0.5} state={waits ? "await" : "normal"}>
              {boat.name}
            </FitLine>
            {waits && <Readout state="await">{boat.needs}</Readout>}
            {i === 0 && <Readout>25 min</Readout>}
            <Notes parts={boat.notes} />
          </Row>,
        ];
      })}
      <KeyBlock row={watchRows.span(6, 7)} onPress={() => setAnswered((was) => !was)}>
        {answered ? "Ask again" : "Give a berth"}
      </KeyBlock>
      <KeyBlock row={watchRows.span(8, 9)} onPress={() => setHorn((times) => times + 1)}>
        Horn
      </KeyBlock>
      <Panel row={watchRows.span(6, 9)} lines>
        <StatusLine state="concern">Fog bank six miles off</StatusLine>
        <StatusLine state="warning">Spring tide tonight</StatusLine>
        <StatusLine state="serious">Buoy 4 not seen</StatusLine>
        <StatusLine state="crisis">Store room freezing</StatusLine>
      </Panel>
    </Frame>
  );
}
