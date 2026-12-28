# Progress run

One line a job: its name on a pill, a figure, a run of round lamps that
fill from the left between two stop bars, and at the end what is left. It
knows no particular subject: a download, a drive, a battery filling, a
wash.

Part: `src/widgets/ProgressRun.tsx` (`ProgressRun`). Data:
`progress-run.schema.json`. Demos: `demo/widgets/ProgressRun.demo.tsx`, seven.

## Does it need a model?

**Procedural.** How far a job is and what is left of it are arithmetic.
The names have to be short, and are given once for each job.

## Where it was seen, and how sure

*Compared against the public work named here. Nothing is traced or copied from it.*

Public pages: DR, https://www.artstation.com/artwork/klON9n (the communications console and the helm console, sheet 2).

On the communications console: a call's progress with the time remaining.
On the helm's second sheet: the same run cut into a solid
bar. *Seen* on two sheets.

## Technique: how the designers draw it

| Piece | Size | Note |
|---|---|---|
| Row | 1 | 48 px on a sheet 3840 px wide |
| Lamp | 0.42 across, 0.64 from one to the next | 33 of them |
| Lamp not reached | a thin outline, the same size |  |
| Stop bar at each end | 0.4 wide, as high as a lamp is or a little more |  |
| End pills | half round on the outer side | The name on the left one, what the last figure is on the right one |
| Second version | 14 lamps at 1.4 of their width | Filled ones orange, the others holes in the bar |

- **State.** None shown in trouble.
- **Tints.** Lamps and figures are one family.
- **Motion.** A still picture; the run plainly fills as time passes.

## How it is drawn here

- Lamps are as large as the row allows and as many as the width allows, so each stands for a different share in a different room. The last lamp is lit only when the job is done, and the first as soon as it has begun.
- In a state the lamps, the figures and the name's pill take that state's colour (*ours*).
- The second version is not a form of its own: it says the same with fewer lamps.

### What it does with any data

| Data | What is drawn |
|---|---|
| More jobs than rows | As many as fit less one, then a line that counts the rest. |
| No `value` or no `left` | The run takes the room. |
| A narrow frame (under 56 vh) | The pill at the right end is left out; its figure stays. |
| `level` under 0 or over 1 | Held to the ends. |
| A long name or figure | Smaller, then on two lines, then as small as it must be. Never cut. |
| Very little width | The run gives way to the words, down to two lamps. |
| No jobs | One dim line (`empty`, or NOTHING UNDER WAY). |

## Colour roles

No colour of its own.

- The **name's pill** is a label block with `s-<about>`.
- **Lamps** and **figures** are the pale tint of what the job is about (`.lc-line`); in a state `--state`; paused, dim.

## Room

One row a job. Measured by drawing it (`npm run room:sweep`), in
hundredths of the screen's height: 32 wide with a name of eight letters
and a figure of four; 3.3 more for each letter of the figure, 74 with one
of sixteen; a name of sixteen needs 48. In one row alone it shows the
first job and says how many it left out.

## For the model

Use it for a thing that starts, moves one way and ends. For a level that
goes up and down (a tank, a battery at rest) use a gauge.

- `runs[].level`: 0 to 1.
- `runs[].value`: how far, in the unit people use: `62%`, `186 MI`.
- `runs[].left`: what remains: `0:08:34`. When it is done give `0:00`, not
  the word `Done`, because the pill after it says LEFT; or change
  `leftName` to a word that suits every job, such as `STATE`.
- `runs[].state`: only when the job is not fine; `idle` when it is paused.
- Put the job that ends first at the top.

Example:

```json
{
  "runs": [
    { "id": "drive", "name": "Drive", "level": 0.62, "value": "186 mi", "left": "1 h 50", "about": "mission" },
    { "id": "maps", "name": "Maps", "level": 0.3, "value": "30%", "left": "2:40", "state": "warning", "about": "link" }
  ]
}
```
