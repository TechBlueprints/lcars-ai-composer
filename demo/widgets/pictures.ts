// Pictures for the demos, drawn here from a few shapes: no photograph is in the kit.
const svg = (inside: string) => "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000" viewBox="0 0 1600 1000">${inside}</svg>`);

/** A shore under hills at some hour: `sky`, `far`, `near` and `water` are its colours, `sun` where the sun stands across it. */
export const scene = (sky: string, far: string, near: string, water: string, sun = 0.7) =>
  svg(
    `<rect width="1600" height="1000" fill="${sky}"/>` +
      `<circle cx="${Math.round(1600 * sun)}" cy="250" r="90" fill="#f4ead2" opacity="0.85"/>` +
      `<path d="M0 560 L260 330 L470 470 L760 240 L1080 460 L1300 350 L1600 540 V1000 H0Z" fill="${far}"/>` +
      `<path d="M0 700 Q400 560 800 660 T1600 620 V1000 H0Z" fill="${near}"/>` +
      `<rect y="760" width="1600" height="240" fill="${water}"/>` +
      `<path d="M180 820 H640 M860 880 H1380 M380 940 H980" stroke="#ffffff" stroke-opacity="0.25" stroke-width="8"/>`,
  );

/** Thirteen of them, each its own hour and weather. */
export const SCENES = [
  scene("#9fb4c4", "#5b6b72", "#4e6a52", "#3f5a6c"),
  scene("#e3b98c", "#7a5a4e", "#5d5140", "#42516b", 0.25),
  scene("#b9c7cf", "#70808a", "#5e7662", "#4c6a7a", 0.5),
  scene("#2c3a55", "#1f2a3d", "#25384a", "#16202e", 0.8),
  scene("#c9d6dc", "#8a9aa0", "#6f8a6a", "#58798a", 0.4),
  scene("#f0cfa0", "#96705a", "#6a6046", "#4f6078", 0.15),
  scene("#8ea7bb", "#4f6170", "#3f5f58", "#35526a", 0.6),
  scene("#d7c3b0", "#84706a", "#66684c", "#4a5a70", 0.3),
  scene("#a8bfc8", "#62757c", "#52705c", "#446474", 0.75),
  scene("#3a4a66", "#27344a", "#2c4250", "#1b2838", 0.2),
  scene("#cfdbe0", "#93a2a8", "#78926f", "#5f8090", 0.55),
  scene("#e8c090", "#8a6452", "#625642", "#465670", 0.85),
  scene("#97adbd", "#566772", "#486650", "#3a566a", 0.35),
];
