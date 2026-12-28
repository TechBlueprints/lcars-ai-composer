/**
 * The Earth's land for a map or a globe, as outlines of latitudes and
 * longitudes: a ring in a ring is a lake, and one in that an island.
 *
 * There are two of it, both made by tools/earth.mjs from Natural
 * Earth, which is in the public domain. The coarse one comes with the
 * widgets and is for a world. The near one is five times as large: a map
 * asks for it when it shows little enough of the world to need it, and
 * draws the coarse one until it is here, or if it never comes.
 *
 * Asia stops at the date line and its last cape stands by itself on the
 * other side, so no ring runs over the edge of a flat map.
 */

import { useEffect, useMemo, useState } from "react";
import * as far from "./earthFar";
import type { Place } from "./ground";

const SIGNS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

/** The outlines in a text of whole steps from point to point, as
 *  tools/earth.mjs writes them. */
function unpack(outlines: string, steps: number): Place[][] {
  return outlines.split(" ").map((text) => {
    const ring: Place[] = [];
    const at: Place = [0, 0];
    let [n, bits, which] = [0, 0, 0];
    for (const sign of text) {
      const six = SIGNS.indexOf(sign);
      n += (six & 31) << bits;
      bits += 5;
      if (six > 31) continue;
      at[which] += n & 1 ? -(n + 1) / 2 : n / 2;
      if (which) ring.push([at[0] / steps, at[1] / steps]);
      [n, bits, which] = [0, 0, 1 - which];
    }
    return ring;
  });
}

interface Lake {
  ring: Place[];
  /** How much of a flat map it takes, in square degrees at the equator:
   *  such a map draws everything larger the further it lies from there. */
  size: number;
}
interface Land {
  land: Place[][];
  lakes: Lake[];
}
const landOf = ({ land, lakes, steps }: { land: string; lakes: string; steps: number }): Land => ({
  land: unpack(land, steps),
  lakes: unpack(lakes, steps).map((ring) => {
    const twice = ring.reduce((sum, [lat, lon], i) => {
      const [lat2, lon2] = ring[(i + 1) % ring.length];
      return sum + lon * lat2 - lon2 * lat;
    }, 0);
    return { ring, size: Math.abs(twice / 2) / Math.cos((ring[0][0] * Math.PI) / 180) };
  }),
});

const FAR = landOf(far);
/** The land of a whole world, no more than 0.15 degrees out. */
export const EARTH = [...FAR.land, ...FAR.lakes.map((lake) => lake.ring)];

let near: Promise<Land> | null = null;
const fetchNear = () => {
  near ??= import("./earthNear").then(landOf);
  // Asked for again by the next map, should it not have come
  near.catch(() => (near = null));
  return near;
};

/** The Earth's land for a map with a cell every `each` degrees: the near
 *  outlines where the coarse ones would show, and no lake smaller than two
 *  cells, which would be one dark cell here and none there, by chance. */
export function useEarth(each: number): Place[][] {
  const wanted = each < 0.6;
  const [fine, setFine] = useState<Land | null>(null);
  useEffect(() => {
    if (!wanted || fine) return;
    let here = true;
    fetchNear().then(
      (land) => here && setFine(land),
      () => {},
    );
    return () => {
      here = false;
    };
  }, [wanted, fine]);
  return useMemo(() => {
    const { land, lakes } = (wanted && fine) || FAR;
    return [...land, ...lakes.filter((lake) => lake.size >= 2 * each * each).map((lake) => lake.ring)];
  }, [wanted, fine, each]);
}

/** A ring that runs round a pole, as one closed on a flat map: down one
 *  edge to the pole and up the other. Any other ring as it is. */
export function flatRing(outline: Place[]): Place[] {
  const [a, b] = [outline[0], outline[outline.length - 1]];
  if (outline.length < 3 || Math.abs(b[1] - a[1]) < 300) return outline;
  const pole = outline.reduce((sum, [lat]) => sum + lat, 0) < 0 ? -90 : 90;
  const [west, east] = a[1] < b[1] ? [-180, 180] : [180, -180];
  return [[a[0], west], ...outline, [b[0], east], [pole, east], [pole, west]];
}
