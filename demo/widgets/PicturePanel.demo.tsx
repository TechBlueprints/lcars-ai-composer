import { DemoFrame, type Demo } from "./demo";
import { PicturePanel, type PicturePanelData } from "lcars-ai-composer";

const svg = (w: number, h: number, inside: string) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`);
/** A lake under hills, from a few shapes. */
const lake = svg(1600, 900, '<rect width="1600" height="900" fill="#9fb4c4"/><path d="M0 520 L300 300 L520 440 L820 220 L1120 430 L1330 330 L1600 500 V900 H0Z" fill="#5b6b72"/><rect y="560" width="1600" height="340" fill="#3f5a6c"/><path d="M200 640 H700 M900 700 H1400 M400 790 H1000" stroke="#88a3b3" stroke-width="8"/><circle cx="1290" cy="150" r="60" fill="#e9e4d2"/>');
/** An upright drawing of a door with its seal. */
const door = svg(600, 1000, '<rect width="600" height="1000" fill="#23292f"/><rect x="110" y="70" width="380" height="860" rx="60" fill="none" stroke="#c7ced4" stroke-width="10"/><rect x="180" y="170" width="240" height="200" rx="24" fill="none" stroke="#c7ced4" stroke-width="6"/><circle cx="430" cy="540" r="16" fill="#c7ced4"/><path d="M490 620 V840" stroke="#e08a4a" stroke-width="14"/>');

const view: PicturePanelData = { picture: { src: lake, alt: "A lake under hills" }, caption: "Lower lake, from the ridge", note: "Taken 7:40" };
const seal: PicturePanelData = { picture: { src: door, alt: "The door, its seal marked on the right" }, caption: "Seal worn below the latch", state: "warning", whole: true };
const lost: PicturePanelData = { picture: { src: "data:image/png;base64,none", alt: "The gate's camera" }, caption: "Gate camera, no picture since this morning at about seven", state: "idle", note: "Camera 2 of 4, north side" };

/** Every string as long as the schema lets it be, in little room. */
const whole: PicturePanelData = { picture: { src: lake, alt: "A lake under hills" }, caption: "The lower lake seen from the ridge above the camp at sunrise", note: "Taken on Friday at 7:40 a.m." };

export const demos: Demo[] = [
  {
    name: "A wide picture that fills its place, a little cropped, with its caption and a note",
    element: (
      <DemoFrame title="The view" rows={7} about="mission">
        {(r) => <PicturePanel row={r.span(0, 6)} data={view} />}
      </DemoFrame>
    ),
    size: [84, 48],
    data: view,
  },
  {
    name: "An upright drawing that is not to be cropped, in a wide place, with a warning",
    element: (
      <DemoFrame title="The door" rows={7} about="load">
        {(r) => <PicturePanel row={r.span(0, 6)} data={seal} />}
      </DemoFrame>
    ),
    size: [84, 48],
    data: seal,
  },
  {
    name: "A picture that cannot be had, and words too long for their line",
    element: (
      <DemoFrame title="The gate" rows={5} about="tell">
        {(r) => <PicturePanel row={r.span(0, 4)} data={lost} />}
      </DemoFrame>
    ),
    size: [58, 40],
    data: lost,
  },
  {
    name: "The caption at its longest in a narrow frame: two small lines; the note gives way",
    element: (
      <DemoFrame title="Lake" rows={5} about="link">
        {(r) => <PicturePanel row={r.span(0, 4)} data={whole} />}
      </DemoFrame>
    ),
    size: [40, 40],
    data: whole,
  },
];
