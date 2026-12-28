/**
 * Picture panel: one picture, as large as its place allows, with a thin
 * outline round it and one line of words under it. For a scan, a camera's
 * view, a chart somebody drew, a photo of a place: whatever is to be looked
 * at and not read off. It knows no particular subject.
 *
 * What it is, what was measured and what to put in it:
 * guide/widgets/picture-panel.md. Data: guide/widgets/picture-panel.schema.json.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { stateClass } from "../chrome";
import type { Subject, State } from "../colourRules";
import { useWords } from "./fit";
import { useShown } from "./link";
import "./PicturePanel.css";

export interface PicturePanelData {
  /** A name for the picture, one of its own on the screen: a place on a map
   *  that says it is `picture` of this lights it for a moment when touched
   *  (link.ts). */
  id?: string;
  /** The picture's address, and what it shows for who cannot see it. */
  picture: { src: string; alt: string };
  /** The line under it: what it is, or what is happening. */
  caption?: string;
  /** The line's state, where what the picture shows is in one. */
  state?: State;
  /** Words at the caption's other end: a time, a number, a source. */
  note?: string;
  /** true: never crop, though the panel is then narrower. For a chart or a
   *  drawing whose edges matter. */
  whole?: boolean;
  about?: Subject;
}

/** The most of a picture that is cropped to fill the place, as a share of
 *  its longer side; past it the panel takes the picture's own shape. */
const MOST_CROPPED = 0.2;

function Line({ text, className }: { text: string; className: string }) {
  const ref = useWords<HTMLSpanElement>(text, { min: 0.5, high: "parent" });
  return (
    <span ref={ref} className={className}>
      <span className="lw-fit">{text}</span>
    </span>
  );
}

/** The picture, as a grid item of a frame's body. `row` is a span of rows,
 *  four or more. */
export function PicturePanel({ row, data }: { row: number | string; data: PicturePanelData }) {
  const { src, alt } = data.picture;
  const lit = useShown(data.id);
  const place = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  // The picture's shape, width over height; 0: it could not be had
  const [shape, setShape] = useState<number | null>(null);
  useEffect(() => setShape(null), [src]);
  useLayoutEffect(() => {
    const el = place.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((was) => (was && was.w === w && was.h === h ? was : { w, h }));
    };
    measure();
    const seen = new ResizeObserver(measure);
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  // With no picture the outline keeps the whole place
  let size: { width: number; height: number } | undefined = box && shape === 0 ? { width: box.w, height: box.h } : undefined;
  if (box && shape) {
    // How far the picture's shape may be stretched toward the place's
    const give = data.whole ? 1 : 1 - MOST_CROPPED;
    const ratio = Math.max(shape * give, Math.min(shape / give, box.w / box.h));
    const width = Math.min(box.w, box.h * ratio);
    size = { width: Math.floor(width), height: Math.floor(width / ratio) };
  }
  const words = !!(data.caption || data.note);
  // Under a panel much narrower than its place the words have the place's
  // width, and stand in its middle
  const narrow = !!box && !!size && size.width < box.w * 0.6;
  // The note gives way to a caption that would not fit beside it at three
  // fifths of its size. A letter is about 0.43 of its height wide
  const wide = box ? (100 * (narrow || !size ? box.w : size.width)) / window.innerHeight : 999;
  const note = data.note && (data.caption?.length ?? 0) * 2.7 * 0.43 * 0.6 + data.note.length * 1.7 * 0.48 + 2 <= wide ? data.note : undefined;
  return (
    <div className={`lc-b lw-picture ${data.about ? `s-${data.about}` : ""} ${words ? "said" : ""} ${lit ? "lit" : ""}`} style={{ gridRow: row }}>
      <div ref={place} className="lw-picture-place">
        <div className="lw-picture-fit" style={size && !narrow ? { width: size.width } : undefined}>
          <div className={`lw-picture-frame ${shape ? "in" : ""}`} style={size ? { width: size.width, height: size.height } : undefined}>
            {shape === 0 ? (
              <span className="lw-picture-none">No picture</span>
            ) : (
              <img key={src} src={src} alt={alt} draggable={false} onLoad={(e) => setShape(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight || 1)} onError={() => setShape(0)} />
            )}
            {/* Lit by a touch on its place: an edge drawn as each look draws a key that is pressed */}
            {lit && <i className="lc-blk lc-key s-talk t-active lit lw-picture-lit" aria-hidden="true" />}
          </div>
          {words && (
            <div className={`lw-picture-words ${narrow ? "middle" : ""}`}>
              {data.caption && <Line className={`lw-picture-caption ${data.state ? stateClass(data.state) : ""}`} text={data.caption} />}
              {(note || !data.caption) && <Line className="lw-picture-note" text={data.note!} />}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
