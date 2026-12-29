// A picture that fills its panel and crosses it slowly while it is shown, so
// that the part a still would crop passes by. The next one fades in over it
// once it has loaded; the old one keeps moving underneath until it is covered.
//
// The movement is one CSS transform for each picture (lcars.css, .lc-pic), so
// the compositor does the work.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useSwipe } from "./controls";

const FADE_MS = 1_000;

interface Layer {
  id: number;
  src: string;
  /** Width over height, once it has loaded. */
  ratio?: number;
}

/** Which way a picture goes: half go one way, half the other, and the same one
 *  always goes the same way. */
function goesBack(src: string): boolean {
  let h = 0;
  for (let i = 0; i < src.length; i++) h = (h * 31 + src.charCodeAt(i)) >>> 0;
  return h % 2 === 1;
}

export function LcarsPicture({
  src,
  seconds = 20,
}: {
  src?: string;
  /** How long a picture is shown: it crosses its panel in that time. */
  seconds?: number;
}) {
  const [layers, setLayers] = useState<Layer[]>([]);
  const last = useRef(0);
  const timers = useRef(new Set<number>());
  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  useEffect(() => {
    if (!src) {
      setLayers([]);
      return;
    }
    const id = ++last.current;
    // One still loading is not worth waiting for any more
    setLayers((all) => [...all.filter((layer) => layer.ratio), { id, src }]);
  }, [src]);

  const loaded = (id: number, img: HTMLImageElement) => {
    const ratio = img.naturalWidth / img.naturalHeight || 1;
    setLayers((all) => all.map((layer) => (layer.id === id ? { ...layer, ratio } : layer)));
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setLayers((all) => all.filter((layer) => layer.id >= id));
    }, FADE_MS + 200);
    timers.current.add(timer);
  };
  // No picture, rather than the last one under this one's name
  const failed = (id: number) => setLayers((all) => all.filter((layer) => layer.id > id));

  return (
    <>
      {layers.map((layer) => (
        <img
          key={layer.id}
          src={layer.src}
          alt=""
          draggable={false}
          className={[layer.ratio && "in", goesBack(layer.src) && "back"].filter(Boolean).join(" ")}
          style={{ "--r": layer.ratio ?? 1, "--pan": `${seconds + FADE_MS / 1000}s` } as CSSProperties}
          onLoad={(e) => loaded(layer.id, e.currentTarget)}
          onError={() => failed(layer.id)}
        />
      ))}
    </>
  );
}

const NOTHING = () => {};

/** A picture that crosses its place, on a frame's rows, in the thin outline
 *  every picture has. Under a Strip it is joined to the strip, and the two
 *  go in a PictureCard, where it needs no row. (The widget for one still
 *  picture with its caption is PicturePanel.) */
export function MovingPicture({
  row,
  src,
  seconds,
  onSwipe = NOTHING,
}: {
  row?: number | string;
  src?: string;
  seconds?: number;
  /** The panel was swiped left (+1) or right (-1). */
  onSwipe?: (by: 1 | -1) => void;
}) {
  return (
    <div className="lc-b lc-pic" style={row === undefined ? undefined : { gridRow: row }} {...useSwipe(onSwipe)}>
      <LcarsPicture src={src} seconds={seconds} />
    </div>
  );
}
