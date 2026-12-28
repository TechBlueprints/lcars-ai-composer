/**
 * A live map for a map widget to lie over. The widget's data says which
 * ground it wants; a map of that ground, fitted to the widget's own field,
 * nearly always shows a little more of it on two sides. So this hands the
 * widget the edges its field really shows, and a mark lands on the map
 * where the map has the place.
 *
 * The kit has no map of its own and names none. Whoever uses this hands it
 * three things: the map library, the address the map's pictures come from,
 * and the credit their maker asks for. The library is Leaflet, which the
 * page installs for itself, with its stylesheet:
 *
 *   import L from "leaflet";
 *   import "leaflet/dist/leaflet.css";
 *
 *   const map = { library: L, tiles: "https://maps.example/{z}/{x}/{y}.png", credit: "Map: its makers" };
 *
 *   <LiveGround bounds={data.view} map={map}>
 *     {(view, under) => <TrackPlot row={row} data={{ ...data, view }} under={under} />}
 *   </LiveGround>
 *
 * For GridChart, TrackPlot, RangeNet and ContourPlot, with a view in
 * degrees. The map stands still: it is ground to put marks on, and takes
 * no touch. Without the network the widget stands on the bare panel, in
 * the right places.
 *
 * Where the map is drawn, and where its credit stands. The owner,
 * 2026-12-27: "for credit I think we could always show it in the bottom
 * rail rather than on top of the map. I also think the map should fill the
 * area, and be wrapped under the column and bars". Whoever places the
 * widget draws its frame, and need do nothing:
 *
 * - In a frame (the widget is a grid item of one, chrome.tsx), the map
 *   lies under the frame: across the widget's rows and both columns, and
 *   on under the top bar or the bottom bar where the widget's rows reach
 *   it. The widget's own panel is not drawn then, the map shows through,
 *   and the veil that lets lines and names be read lies over all of the
 *   map. What the widget draws stays in its field, clear of the frame.
 * - The credit stands in the frame's bottom bar, in the widest segment of
 *   it, beside what the bar says already.
 * - With no frame, in a frame that has no bottom bar (one left open at
 *   its foot), or in a bar too short to hold the credit whole on two
 *   lines, the credit stays on the map, in the field's lower left corner:
 *   it is what the map is used on, so it is never left out and never cut.
 * - With no frame, or as one of two areas side by side, the map stays in
 *   the widget's field.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDisplayScale } from "../LcarsScreen";
import type { GroundBounds } from "./ground";

/** A map as the library draws it, as far as this needs it. */
export interface DrawnMap {
  fitBounds(bounds: [[number, number], [number, number]], options?: object): unknown;
  getBounds(): { getNorth(): number; getSouth(): number; getWest(): number; getEast(): number };
  getSize(): { x: number; y: number };
  /** The place under a point of the map, in the map's own pixels. */
  containerPointToLatLng(point: [number, number]): { lat: number; lng: number };
  invalidateSize(options?: boolean): unknown;
  remove(): unknown;
}

/** As much of Leaflet as this uses. What `import L from "leaflet"` gives
 *  fits it; so does anything else that answers the same way. */
export interface MapLibrary {
  map(element: HTMLElement, options?: object): DrawnMap;
  tileLayer(address: string, options?: object): { addTo(map: never): unknown };
}

/** Whose map, and how it is had. None of it has a default. */
export interface LiveMapSource {
  library: MapLibrary;
  /** Where the map's pictures come from, with {z}, {x} and {y} where the
   *  library puts a picture's zoom and place. */
  tiles: string;
  /** Whose map it is, in the words its maker asks for. Always drawn, whole:
   *  in the bottom bar of the frame the widget stands in, or else on the
   *  map, in its lower left corner, where a widget's names keep off it. */
  credit: string;
  /** The deepest zoom the address has pictures for. Default 19. */
  deepest?: number;
  /** Anything else the library's tile layer is to be told. */
  options?: object;
}

const EDGES = ["north", "south", "west", "east"] as const;

/** The map still, as ground: nothing on it answers a touch or a key. */
const STILL = {
  zoomSnap: 0.25,
  zoomControl: false,
  attributionControl: false,
  dragging: false,
  scrollWheelZoom: false,
  doubleClickZoom: false,
  touchZoom: false,
  boxZoom: false,
  keyboard: false,
  zoomAnimation: false,
  fadeAnimation: false,
};

/** Draws the map in an element, fitted to the ground asked for, and keeps
 *  it fitted while the element's room changes. Tells what the map shows
 *  each time. Gives back what takes it away again. `field`: the part of the
 *  map that is to show that ground, where the map is larger than it and
 *  lies on under a frame; what is told is then what the field shows. */
export function drawLiveMap(
  element: HTMLElement,
  { library, tiles, deepest = 19, options }: Omit<LiveMapSource, "credit">,
  bounds: GroundBounds,
  tileSize: number,
  onView: (view: GroundBounds) => void,
  field?: HTMLElement,
): () => void {
  const map = library.map(element, STILL);
  // A smaller picture is one from a deeper zoom, so a scaled display is as sharp
  library.tileLayer(tiles, { ...options, tileSize, zoomOffset: Math.log2(256 / tileSize), maxZoom: 22, maxNativeZoom: deepest }).addTo(map as never);
  const fit = () => {
    map.invalidateSize(false);
    // Without a size there is nothing to fit to, and no edges to tell
    const size = map.getSize();
    if (size.x < 2 || size.y < 2) return;
    const ground: [[number, number], [number, number]] = [[bounds.south, bounds.west], [bounds.north, bounds.east]];
    if (field) {
      // The field on the map, in the map's own pixels whatever scale the screen is drawn at
      const all = element.getBoundingClientRect();
      const its = field.getBoundingClientRect();
      const drawn = all.width / size.x || 1;
      const [left, top, right, bottom] = [(its.left - all.left) / drawn, (its.top - all.top) / drawn, (its.right - all.left) / drawn, (its.bottom - all.top) / drawn];
      if (right - left < 2 || bottom - top < 2) return;
      map.fitBounds(ground, {
        animate: false,
        paddingTopLeft: [Math.max(0, left), Math.max(0, top)],
        paddingBottomRight: [Math.max(0, size.x - right), Math.max(0, size.y - bottom)],
      });
      const [nw, se] = [map.containerPointToLatLng([left, top]), map.containerPointToLatLng([right, bottom])];
      onView({ north: nw.lat, south: se.lat, west: nw.lng, east: se.lng });
      return;
    }
    map.fitBounds(ground, { animate: false });
    const shown = map.getBounds();
    onView({ north: shown.getNorth(), south: shown.getSouth(), west: shown.getWest(), east: shown.getEast() });
  };
  fit();
  const room = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
  room?.observe(element);
  if (field) room?.observe(field);
  return () => {
    room?.disconnect();
    map.remove();
  };
}

/** The map itself, in whatever box it is put in, fitted to the widget's field. */
function Drawn({ map, bounds, tileSize, field, onView }: { map: Omit<LiveMapSource, "credit">; bounds: GroundBounds; tileSize: number; field: HTMLElement; onView: (view: GroundBounds) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const { library, tiles, deepest, options } = map;
  const { north, south, west, east } = bounds;
  useEffect(() => {
    if (!box.current) return;
    return drawLiveMap(box.current, { library, tiles, deepest, options }, { north, south, west, east }, tileSize, onView, field);
  }, [library, tiles, deepest, options, north, south, west, east, tileSize, onView, field]);
  return <div ref={box} className="lw-live" />;
}

/** The frame a widget stands in, for a map that lies under it. */
interface Host {
  frame: HTMLElement;
  /** The rows the map takes: the widget's, and on to the frame's top or
   *  foot where the widget's rows reach the bar there. */
  row: string;
  top: boolean;
  foot: boolean;
  /** The segment of the bottom bar that says the credit, if there is one. */
  seg: HTMLElement | null;
}

/** How many tracks a track list has, as the browser gives it back. */
const tracksOf = (list: string) => [...list.matchAll(/repeat\((\d+),[^)]*\)|\S+/g)].reduce((n, m) => n + (m[1] ? Number(m[1]) : 1), 0);

/** The frame the widget whose field holds `room` stands in: null with no
 *  frame, or as one of two areas side by side. A frame's rows are its top
 *  bar, the lead, the body's rows, the tail and the bottom bar
 *  (chrome.tsx, frameRows). */
function hostOf(room: HTMLElement): Host | null {
  const cell = room.closest<HTMLElement>(".lc-frame > .lc-b");
  const frame = cell?.parentElement;
  if (!cell || !frame || cell.matches(".main, .side")) return null;
  const its = getComputedStyle(cell);
  const [from, to] = [parseInt(its.gridRowStart, 10), parseInt(its.gridRowEnd, 10)];
  const tracks = tracksOf(getComputedStyle(frame).gridTemplateRows);
  if (!(from >= 3) || !(to > from) || !(to <= tracks - 1)) return null;
  const top = from === 3 && !frame.classList.contains("open-top");
  const foot = to === tracks - 1 && !frame.classList.contains("open-foot");
  const segs = [...frame.querySelectorAll<HTMLElement>(":scope > .lc-bar.bottom > .lc-seg:not(.lamp, .lc-key, .reading, .run)")];
  const seg = segs.sort((a, b) => b.offsetWidth - a.offsetWidth)[0] ?? null;
  return { frame, row: `${top ? 1 : from} / ${foot ? tracks + 1 : to}`, top, foot, seg };
}

export function LiveGround({ bounds, map, children }: { bounds: GroundBounds; map: LiveMapSource; children: (view: GroundBounds, under: ReactNode) => ReactNode }) {
  const [view, setView] = useState(bounds);
  // The same edges again are no news to the widget
  const onView = useCallback((now: GroundBounds) => setView((was) => (EDGES.every((edge) => was[edge] === now[edge]) ? was : now)), []);
  // A picture is that much smaller on a scaled display
  const tileSize = 2 ** Math.round(Math.log2(256 / useDisplayScale()));
  const { north, south, west, east } = bounds;
  const { library, tiles, credit, deepest, options } = map;

  // The widget's field, once it is drawn, and the frame it is then found to stand in
  const [room, setRoom] = useState<HTMLDivElement | null>(null);
  const [host, setHost] = useState<Host | null | undefined>(undefined);
  // How far the widget's veil darkens its ground: under a frame the veil lies over all of the map
  const [dim, setDim] = useState("0.35");
  // Whoever draws the frame may draw it anew: looked at again each time this is drawn
  // With no list, on purpose (see the line above). It ends by itself: the
  // same frame found again is not a new one
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (!room) return;
    const next = hostOf(room);
    setHost((was) => (was && next && was.frame === next.frame && was.row === next.row && was.seg === next.seg ? was : next));
    const veil = room.parentElement?.querySelector<HTMLElement>(":scope > i")?.style.opacity;
    if (veil) setDim(veil);
  });

  // Whether the bar has been found too short to say whose map it is
  const [tight, setTight] = useState<HTMLElement | null>(null);
  const seg = host?.seg ?? null;
  const inBar = seg !== null && tight !== seg;
  useLayoutEffect(() => {
    const line = inBar ? seg.querySelector<HTMLElement>(":scope > .lw-credit-line") : null;
    if (!seg || !line) return;
    const [bar, its] = [seg.getBoundingClientRect(), line.getBoundingClientRect()];
    if (its.top < bar.top - 0.5 || its.bottom > bar.bottom + 0.5 || its.left < bar.left - 0.5 || its.right > bar.right + 0.5) setTight(seg);
  }, [seg, inBar, credit]);
  // Tried again when the bar changes its width, and once the typeface is in
  useEffect(() => {
    if (!seg) return;
    let wide = seg.offsetWidth;
    const watch = new ResizeObserver(() => {
      if (seg.offsetWidth === wide) return;
      wide = seg.offsetWidth;
      setTight(null);
    });
    watch.observe(seg);
    let live = true;
    document.fonts?.ready.then(() => live && setTight(null));
    return () => {
      live = false;
      watch.disconnect();
    };
  }, [seg]);

  const drawn = useMemo(
    () => room && <Drawn map={{ library, tiles, deepest, options }} bounds={{ north, south, west, east }} tileSize={tileSize} field={room} onView={onView} />,
    [room, library, tiles, deepest, options, north, south, west, east, tileSize, onView],
  );
  const below = Boolean(host);
  const under = useMemo(
    () => (
      <div ref={setRoom} className={below ? "lw-live-room below" : "lw-live-room"}>
        {host === null && drawn}
        {host !== undefined && !inBar && (
          <div className="lw-credit">
            <p data-label="fixed">{credit}</p>
          </div>
        )}
      </div>
    ),
    [host, below, drawn, inBar, credit],
  );
  return (
    <>
      {children(view, under)}
      {host &&
        createPortal(
          <div
            className="lc-b lw-live-under"
            style={{ gridRow: host.row, ...(host.top ? null : { "--top": "0px" }), ...(host.foot ? null : { "--foot-r": "0px" }) } as CSSProperties}
            aria-hidden="true"
          >
            {drawn}
            <i className="lw-live-veil" style={{ opacity: dim }} />
          </div>,
          host.frame,
        )}
      {inBar &&
        createPortal(
          <span className="lc-cap lw-credit-line" data-label="fixed">
            {credit}
          </span>,
          seg,
        )}
    </>
  );
}
