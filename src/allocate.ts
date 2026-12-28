// Rows for the frames of one column: how a screen reacts to its data.
//
// Every row in a column has the same height, so stacked frames can trade whole
// rows one for one: a frame that needs more takes them from the frame that
// needs them less, and the arms still line up row for row. Each frame says
// what it needs (RowDemand); allocateRows shares the column's rows out;
// stackHeights turns the result into the frames' heights.

export interface RowDemand {
  /** The fewest rows the frame can be drawn with. */
  min: number;
  /** The rows it needs to show what matters now. */
  want: number;
  /** The most rows it has any use for. */
  max: number;
  /** Something in it needs to be seen: it is served before the others. */
  urgent?: boolean;
}

/** Share `total` rows among frames: everyone's fewest, then what the urgent
 *  ones want, then what the others want, then what is left over up to each
 *  one's most. Rows nobody has a use for go to the last frame, whose arm fills
 *  them. */
export function allocateRows(total: number, demands: RowDemand[]): number[] {
  const rows = demands.map((demand) => demand.min);
  let left = total - rows.reduce((sum, n) => sum + n, 0);
  const give = (who: number[], upTo: (demand: RowDemand) => number) => {
    let moved = true;
    while (left > 0 && moved) {
      moved = false;
      for (const i of who) {
        if (left > 0 && rows[i] < Math.max(demands[i].min, upTo(demands[i]))) {
          rows[i] += 1;
          left -= 1;
          moved = true;
        }
      }
    }
  };
  const all = demands.map((_, i) => i);
  give(all.filter((i) => demands[i].urgent), (demand) => demand.want);
  give(all, (demand) => demand.want);
  give(all, (demand) => demand.max);
  if (left > 0 && rows.length > 0) rows[rows.length - 1] += left;
  return rows;
}

/** The geometry of a frame in vh, as lcars.css sets it: the screen's edge, the
 *  gap between two frames and between two blocks, the break between two
 *  clusters of rows, and the bars with the solid arm at each corner. A test
 *  holds the two together. */
export const GEOMETRY = { pad: 1.2, "frame-gap": 2.2, g: 1, brk: 0.4, bar: 4.4, lead: 2.6, tail: 2.6, foot: 3.4 } as const;

const { pad: PAD, "frame-gap": FRAME_GAP, g: G, brk: BRK } = GEOMETRY;
const CHROME = GEOMETRY.bar + GEOMETRY.lead + GEOMETRY.tail + GEOMETRY.foot + 4 * G;

/** What the rows of a frame have of its height, in vh: all but its bars and
 *  corners, the breaks between its `k + 1` clusters, and a gap a row. */
const rowsRoom = (height: number, k: number) => height - CHROME - k * BRK - (k - 1) * G;

/** The most rows of at least `m` vh that a frame `height` vh tall holds, in
 *  `k + 1` clusters. */
export function rowsWithin(height: number, m: number, k: number): number {
  return Math.max(1, Math.floor(rowsRoom(height, k) / (m + G) + 1e-6));
}

/** The height in vh of a column of `n` frames, less the gaps between them, on
 *  a screen drawn at `scale` (LcarsScreen): 100 / scale vh tall. */
export function columnHeight(n: number, scale = 1): number {
  return 100 / scale - 2 * PAD - (n - 1) * FRAME_GAP;
}

/** Heights in vh of the frames of one column, each with `n` rows in `k + 1`
 *  clusters, such that every row in the column has the same height. They add
 *  up to the column's height. */
export function stackHeights(frames: { n: number; k: number }[]): number[] {
  const column = columnHeight(frames.length);
  const fixed = (frame: { n: number; k: number }) => CHROME + (frame.n + frame.k - 1) * G + frame.k * BRK;
  const rows = frames.reduce((sum, frame) => sum + frame.n, 0);
  const m = (column - frames.reduce((sum, frame) => sum + fixed(frame), 0)) / rows;
  return frames.map((frame) => fixed(frame) + frame.n * m);
}
