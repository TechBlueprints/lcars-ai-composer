/**
 * Numbered marks: places on a ground, each a ring with a number in it and
 * its name beside it. The number is the place's own among the things
 * beside the map (a board of pictures, a list), so the eye goes from the
 * one to the other. Places too near each other to stand apart share one
 * ring, with a line out from it to each one's number and name.
 *
 * Where each mark stands and how it is drawn is markLayout.ts, which a
 * page with a live map of its own can use with its own markers; this is
 * the same on the kit's ground (ground.tsx): nothing under it, a picture,
 * or a live map laid under it (LiveGround).
 *
 * What it was compared with, and what is ours: guide/widgets/numbered-marks.md.
 */

import { useContext, useEffect, useLayoutEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import type { Subject } from "../colourRules";
import { AWAY, Field, useField, type Ground, type GroundBounds, type Place, type View } from "./ground";
import { light, Touched, useLinks } from "./link";
import { MARK_REACH, drawMark, drawPile, forgetMarkWidths, markInFront, standMarks, type MarkGround, type MarkSpot, type NumberedMark, type PileLook, type PinWords } from "./markLayout";

export interface NumberedPlace {
  id: string;
  name: string;
  /** Under the name, smaller: how far, a time, a reading. */
  line?: string;
  at: Place;
  /** What it is about: the colour of its ring and line. Left out, the frame's. */
  about?: Subject;
  /** The `id` of the picture on the same screen that shows this place: a
   *  touch on the mark lights that picture for a moment (link.ts), and the
   *  mark is lit with it. Left out, the place's own `id`. */
  picture?: string;
}

export interface NumberedMarksData {
  /** What the map shows: read out, not drawn. */
  name?: string;
  /** What the positions mean (ground.tsx). Left out, the positions are
   *  latitude and longitude and the map shows the places with room round
   *  them. */
  view?: View;
  ground?: Ground;
  /** The places, in the order of their numbers: the first is 1, and has a
   *  second ring round it. At most 40. */
  places: NumberedPlace[];
  /** Where the reader is: a dot. */
  home?: Place;
  /** What it says with no places. */
  empty?: string;
}

/** How much of the places' own spread is left clear on each side of them. */
const MARGIN = 0.22;
/** The least a view fitted to the places spans, in degrees: one place, or
 *  several at one address, still has ground round it. */
const LEAST_SPAN = 0.004;

/** The ground that shows these positions with room round them. */
export function viewRound(points: Place[]): GroundBounds | undefined {
  const at = points.filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  if (at.length === 0) return undefined;
  const [lats, lons] = [at.map((p) => p[0]), at.map((p) => p[1])];
  const side = (low: number, high: number): [number, number] => {
    const span = Math.max(LEAST_SPAN, high - low);
    const mid = (low + high) / 2;
    return [mid - span * (0.5 + MARGIN), mid + span * (0.5 + MARGIN)];
  };
  const [south, north] = side(Math.min(...lats), Math.max(...lats));
  const [west, east] = side(Math.min(...lons), Math.max(...lons));
  return { north: Math.min(85, north), south: Math.max(-85, south), west, east };
}

interface Laid {
  spots: MarkSpot[];
  piles: Map<MarkSpot, PileLook>;
  words: Map<number, PinWords>;
}

export function NumberedMarks({ row, data, under }: { row: string; data: NumberedMarksData; under?: ReactNode }) {
  const places = useMemo(() => (data.places ?? []).filter((p) => p && Array.isArray(p.at)).slice(0, 40), [data.places]);
  const home = Array.isArray(data.home) ? data.home : null;
  const view = useMemo(() => data.view ?? viewRound([...places.map((p) => p.at), ...(home ? [home] : [])]), [data.view, places, home]);
  const field = useField({ view, ground: data.ground }, under);
  const { w, h, vh, at, back, on } = field;
  const touched = useContext(Touched);
  const { lit } = useLinks();

  const marks = useMemo(
    () =>
      places.map(
        (p, place): NumberedMark => ({ place, id: p.picture ?? p.id, about: p.about, at: p.at, name: p.name ?? "", note: p.line ?? "" }),
      ),
    [places],
  );
  const seen = marks.filter((mark) => on(mark.at));

  // The typeface arrives after the first drawing, and words measured before
  // it were measured in another
  const [faces, setFaces] = useState(0);
  useEffect(() => {
    let live = true;
    document.fonts?.ready.then(() => {
      if (!live) return;
      forgetMarkWidths();
      setFaces((n) => n + 1);
    });
    return () => {
      live = false;
    };
  }, []);

  // Where each stands: counted on the field as it is drawn, since the words
  // are measured in it
  const [laid, setLaid] = useState<Laid | null>(null);
  const key = `${w} ${h} ${vh} ${faces} ${JSON.stringify([view, home, seen])} ${[...lit].join(" ")}`;
  // The list is the key: everything the places depend on is in it
  useLayoutEffect(() => {
    const el = field.ref.current;
    if (!el) return;
    const ground: MarkGround = {
      el,
      size: { x: w, y: h },
      point: (place) => {
        const [x, y] = at(place);
        return { x, y };
      },
      place: ({ x, y }) => back(x, y),
    };
    setLaid(standMarks(ground, seen, home, lit));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // A touch on a mark, or beside one, lights its picture; at a spot with
  // several, a touch on one's number or name lights that one
  const onTouch = (event: MouseEvent<HTMLDivElement>) => {
    const el = field.ref.current;
    if (!el || !laid) return;
    const line = (event.target as HTMLElement).closest<HTMLElement>("[data-place]");
    if (line) {
      const mark = marks[Number(line.dataset.place)];
      if (mark) light(mark.id);
      return;
    }
    const box = el.getBoundingClientRect();
    const drawn = box.width / (w || 1) || 1;
    const [x, y] = [(event.clientX - box.left) / drawn, (event.clientY - box.top) / drawn];
    let least = MARK_REACH * vh;
    let nearest: MarkSpot | null = null;
    for (const spot of laid.spots) {
      const far = Math.hypot(spot.point.x - x, spot.point.y - y);
      if (far < least) [least, nearest] = [far, spot];
    }
    nearest?.cards.forEach((card) => light(card.id));
  };

  const homeAt = home && on(home) ? at(home) : null;
  return (
    <div
      className="lc-b lc-panel lw-room lw-marks"
      style={{ gridRow: row }}
      role="img"
      aria-label={`${data.name ?? "Map"}: ${places.length} ${places.length === 1 ? "place" : "places"}`}
    >
      <Field field={field}>
        <div className="lw-marks-on" onClick={touched ? onTouch : undefined}>
          {homeAt && (
            <div className="lw-pin-at home" style={{ left: homeAt[0], top: homeAt[1], width: 2.2 * vh, height: 2.2 * vh }}>
              <div className="lw-pin-home" />
            </div>
          )}
          {laid?.spots.map((spot) => {
            const pile = laid.piles.get(spot);
            const first = spot.cards[0];
            const isLit = spot.cards.some((card) => lit.has(card.id));
            const drawing = pile ? drawPile(spot, pile, lit) : drawMark(first.place + 1, first.about, first.place === 0, isLit, laid.words.get(first.place) ?? null);
            return (
              <div
                key={spot.cards.map((card) => card.place).join("+")}
                className="lw-pin-at"
                style={{ left: spot.point.x, top: spot.point.y, width: drawing.size, height: drawing.size, zIndex: 3000 + markInFront(first.place, isLit) }}
                // Its own markup, as a page with a map of its own puts it on its markers; every word in it is set as text
                dangerouslySetInnerHTML={{ __html: drawing.html }}
              />
            );
          })}
        </div>
        {places.length === 0 ? <span className="lw-nothing">{data.empty ?? "No places"}</span> : seen.length === 0 && <span className="lw-nothing">{AWAY}</span>}
      </Field>
    </div>
  );
}
