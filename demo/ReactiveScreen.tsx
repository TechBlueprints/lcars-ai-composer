// A reactive screen: its author placed the frames, and the data sizes them.
// The picture and the column hold different things, so they stand back to
// back: their arms meet in the middle (rules/frames.md, rule 1).
// The two frames on the right share one column of rows. Each says how many it
// needs now, and they trade: when a gale is reported the weather takes rows
// from the plan, and the edge they share moves.

import { useEffect, useState, type ReactNode } from "react";
import {
  ArmBlock,
  ArmFill,
  Caption,
  FitLine,
  Frame,
  KeyBlock,
  KeyStrip,
  Lamp,
  LcarsScreen,
  LcarsStack,
  Notes,
  Panel,
  MovingPicture,
  PictureCard,
  RAIL_CAP,
  RailClock,
  RailTitle,
  Readout,
  RefreshSeg,
  Row,
  RowPair,
  Seg,
  StatusLine,
  Strip,
  StripLabel,
  StripName,
  StripValue,
  allocateRows,
  frameRows,
  levelOf,
  useNow,
  type Clock,
  type RowDemand,
  type State,
} from "lcars-ai-composer";
import { PLAN, REPORTS, VIEWS, WIND, countdown, minutesOf, type PlanItem, type Report } from "./station";

/** Rows for the two frames of the right-hand column together. */
const COLUMN_ROWS = 11;
/** How long each invented report stands before the next one comes in. */
const REPORT_MS = 25_000;

/** The weather, with a new report every so often, unless one is held. */
function useReport(held?: number): { report: Report; delivered: number; next: () => void } {
  const [at, setAt] = useState(() => ({ n: (held ?? 0) % REPORTS.length, delivered: Date.now() }));
  const next = () => setAt((was) => ({ n: (was.n + 1) % REPORTS.length, delivered: Date.now() }));
  useEffect(() => {
    if (held !== undefined) return;
    const timer = window.setInterval(next, REPORT_MS);
    return () => window.clearInterval(timer);
  }, [held]);
  return { report: REPORTS[at.n], delivered: at.delivered, next };
}

export function ReactiveScreen({ theme, clock, report }: { theme: string; clock: Clock; report?: number }) {
  return (
    <LcarsScreen theme={theme} clock={clock} columns={[3, 2]}>
      <Outlook />
      <Column report={report} />
    </LcarsScreen>
  );
}

/** The picture, on the wide side. Nothing on it moves but the picture. */
function Outlook() {
  const [n, setN] = useState(0);
  const step = (by: number) => setN((was) => (was + by + VIEWS.length) % VIEWS.length);
  const rows = frameRows([13]);
  const view = VIEWS[n];
  return (
    <Frame
      arm="right"
      shade="a"
      // The screen picks what is shown by itself
      about="generate"
      rows={rows}
      top={
        // The title stands at the bar's far end from its corner, behind a cap
        <>
          <Seg width={RAIL_CAP} />
          <RailTitle>Outlook</RailTitle>
          <Lamp about="link" />
          <Seg grow />
        </>
      }
      bottom={
        <>
          <KeyStrip />
          <Seg grow fit>
            <Caption>Drawn for this demo</Caption>
          </Seg>
        </>
      }
    >
      <ArmFill from={2} to={rows.at(5)} notch />
      <KeyBlock row={rows.span(5, 8)} onPress={() => step(-1)}>
        Back
      </KeyBlock>
      <KeyBlock row={rows.span(9, 12)} onPress={() => step(1)}>
        Next
      </KeyBlock>
      <PictureCard row={rows.span(0, 12)}>
        <Strip>
          <StripName key={view.name}>{view.name}</StripName>
          <StripValue>{view.distance}</StripValue>
          <StripLabel>{view.kind}</StripLabel>
        </Strip>
        <MovingPicture src={view.src} onSwipe={step} />
      </PictureCard>
    </Frame>
  );
}

function Column({ report }: { report?: number }) {
  const weather = useReport(report);
  const now = useNow(15_000);
  const minute = now.getHours() * 60 + now.getMinutes();
  const lines = weatherLines(weather.report);
  const left = PLAN.filter((item) => minutesOf(item.at) >= minute);
  const demands: RowDemand[] = [
    // The weather is served first while the wind is a gale
    { min: 2, want: lines.filter((line) => line.matters).length, max: lines.length, urgent: levelOf(weather.report.wind, WIND) === "crisis" },
    // The next booking has two rows
    { min: 3, want: Math.max(3, left.length + 1), max: PLAN.length + 1 },
  ];
  const [weatherRows, planRows] = allocateRows(COLUMN_ROWS, demands);
  return (
    <LcarsStack
      frames={[
        { n: weatherRows, k: 0 },
        { n: planRows, k: 0 },
      ]}
    >
      <Weather lines={lines} count={weatherRows} delivered={weather.delivered} onRefresh={weather.next} />
      <Today count={planRows} minute={minute} closed={weather.report.wind >= 34} />
    </LcarsStack>
  );
}

interface WeatherLine {
  label: string;
  line: string;
  state: State;
  /** It is worth a row as things are now. The others show when there is
   *  room. */
  matters: boolean;
}

/** What there is to say about the weather, what matters most first. */
function weatherLines(report: Report): WeatherLine[] {
  const wind = levelOf(report.wind, WIND);
  const rising = wind !== "normal";
  const lines: WeatherLine[] = [
    { label: "Sky", line: report.sky, state: "normal", matters: true },
    { label: "Wind", line: `${report.wind} knots ${report.from}`, state: wind, matters: true },
    { label: "Sea", line: report.sea, state: rising ? "concern" : "normal", matters: rising },
    { label: "Air", line: `${report.air}° at the light`, state: "normal", matters: !rising },
    { label: "Glass", line: rising ? "Falling fast" : "Steady", state: "normal", matters: rising },
  ];
  if (report.notice) lines.splice(1, 0, { label: "Harbour", line: report.notice, state: wind, matters: true });
  return lines;
}

function Weather({
  lines,
  count,
  delivered,
  onRefresh,
}: {
  lines: WeatherLine[];
  count: number;
  delivered: number;
  onRefresh: () => void;
}) {
  const rows = frameRows([count]);
  // Fewer rows than lines: those that matter stay, in their order
  const shown = [...lines].sort((a, b) => Number(b.matters) - Number(a.matters)).slice(0, count);
  const inOrder = lines.filter((line) => shown.includes(line));
  return (
    <Frame
      arm="left"
      shade="b"
      about="link"
      rows={rows}
      top={
        <>
          <Seg grow>
            <Caption>Weather</Caption>
          </Seg>
          <Lamp about="link" delivered={delivered} />
          <RailClock />
          <Seg width={RAIL_CAP} />
        </>
      }
      bottom={
        <>
          <Seg grow />
          <RefreshSeg onRefresh={async () => onRefresh()} />
        </>
      }
    >
      {inOrder.map((line, i) => (
        <ArmBlock key={line.label} row={rows.at(i)} kind="label" state={line.state}>
          {line.label}
        </ArmBlock>
      ))}
      <Panel row={rows.span(0, Math.max(0, inOrder.length - 1))} lines>
        {inOrder.map((line) => (
          <FitLine key={line.line} state={line.state}>
            {line.line}
          </FitLine>
        ))}
      </Panel>
      {inOrder.length < count && <ArmFill from={rows.at(inOrder.length)} to={rows.tail + 1} />}
    </Frame>
  );
}

/** The plan. The next booking has two rows; one that is over leaves first when
 *  there are too few. */
function Today({ count, minute, closed }: { count: number; minute: number; closed: boolean }) {
  const rows = frameRows([count]);
  const next = PLAN.find((item) => minutesOf(item.at) >= minute);
  const height = (item: PlanItem) => (item === next ? 2 : 1);
  const shown = [...PLAN];
  const need = () => shown.reduce((sum, item) => sum + height(item), 0);
  while (need() > count && shown.length > 1) {
    if (shown[0] !== next) shown.shift();
    else shown.pop();
  }
  let at = 0;
  const cells: ReactNode[] = shown.flatMap((item) => {
    const first = at;
    at += height(item);
    const over = minutesOf(item.at) < minute;
    const needs = item.needs ?? (closed && /boat|barge|launch/i.test(item.name) && !over ? "Needs a new time" : undefined);
    const state: State = over ? "idle" : needs ? "await" : "normal";
    const soon = item === next && minutesOf(item.at) - minute <= 30;
    const row = rows.span(first, at - 1);
    const name = (
      <FitLine key={item.name} min={0.5} state={state}>
        {item.name}
      </FitLine>
    );
    const figures = (
      <>
        {needs && !over && <Readout state="await">{needs}</Readout>}
        {item === next && <Readout>{countdown(minutesOf(item.at) - minute)}</Readout>}
      </>
    );
    return [
      <ArmBlock key={`${item.at}-label`} row={row} kind="label" state={soon && state === "normal" ? "active" : state} tall={height(item) > 1}>
        {item.at}
      </ArmBlock>,
      height(item) > 1 ? (
        <RowPair key={item.at} row={row}>
          <Row>{name}</Row>
          <Row>
            <Notes parts={item.notes} lead />
            {figures}
          </Row>
        </RowPair>
      ) : (
        <Row key={item.at} row={row}>
          {name}
          {figures}
          <Notes parts={item.notes} />
        </Row>
      ),
    ];
  });
  const hidden = PLAN.length - shown.length;
  return (
    <Frame
      arm="left"
      shade="c"
      about="mission"
      rows={rows}
      top={
        <Seg grow>
          <Caption>Today</Caption>
        </Seg>
      }
      bottom={
        <Seg grow fit>
          {hidden > 0 && <Caption>{`${hidden} more not shown`}</Caption>}
        </Seg>
      }
    >
      {cells}
      {at === 0 && (
        <Row row={rows.at(0)}>
          <StatusLine state="idle">Nothing planned</StatusLine>
        </Row>
      )}
      {at < count && <ArmFill from={rows.at(at)} to={rows.tail + 1} />}
    </Frame>
  );
}
