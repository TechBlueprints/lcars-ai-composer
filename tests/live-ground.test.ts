import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drawLiveMap, type MapLibrary } from "../src/widgets/LiveGround";

/** A map library that draws nothing and remembers what it was told. */
function fake(size: { x: number; y: number }) {
  const told = {
    map: [] as unknown[][],
    tiles: [] as unknown[][],
    fits: [] as unknown[][],
    removed: 0,
  };
  const library: MapLibrary = {
    map(element, options) {
      told.map.push([element, options]);
      return {
        fitBounds: (...asked) => told.fits.push(asked),
        // A map fitted to a room shows a little more than it was asked for
        getBounds: () => ({ getNorth: () => 43.1, getSouth: () => 42.8, getWest: () => -122.3, getEast: () => -121.9 }),
        getSize: () => size,
        // A pixel is a hundredth of a degree here, from the lake's corner
        containerPointToLatLng: ([x, y]) => ({ lat: 43 - y / 100, lng: -122 + x / 100 }),
        invalidateSize: () => undefined,
        remove: () => (told.removed += 1),
      };
    },
    tileLayer(address, options) {
      told.tiles.push([address, options]);
      return { addTo: () => undefined };
    },
  };
  return { library, told };
}

const lake = { north: 43, south: 42.88, west: -122.21, east: -121.99 };
const element = {} as HTMLElement;

describe("a live map under a map widget", () => {
  it("is drawn from the address it is handed, fitted to the ground asked for, and tells what the map shows", () => {
    const { library, told } = fake({ x: 900, y: 400 });
    const views: unknown[] = [];
    const away = drawLiveMap(element, { library, tiles: "https://maps.example/{z}/{x}/{y}.png", deepest: 16, options: { subdomains: "ab" } }, lake, 256, (view) => views.push(view));
    expect(told.map).toHaveLength(1);
    expect(told.map[0][0]).toBe(element);
    expect(told.tiles).toEqual([["https://maps.example/{z}/{x}/{y}.png", { subdomains: "ab", tileSize: 256, zoomOffset: 0, maxZoom: 22, maxNativeZoom: 16 }]]);
    expect(told.fits).toEqual([[[[42.88, -122.21], [43, -121.99]], { animate: false }]]);
    expect(views).toEqual([{ north: 43.1, south: 42.8, west: -122.3, east: -121.9 }]);
    away();
    expect(told.removed).toBe(1);
  });

  it("stands still: nothing on it answers a touch or a key, and it carries no credit of the library's own drawing", () => {
    const { library, told } = fake({ x: 900, y: 400 });
    drawLiveMap(element, { library, tiles: "x" }, lake, 256, () => undefined)();
    expect(told.map[0][1]).toMatchObject({ dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false, zoomControl: false, attributionControl: false });
  });

  it("asks for pictures of a deeper zoom, drawn smaller, on a scaled display", () => {
    const { library, told } = fake({ x: 900, y: 400 });
    drawLiveMap(element, { library, tiles: "x" }, lake, 128, () => undefined)();
    expect(told.tiles[0][1]).toMatchObject({ tileSize: 128, zoomOffset: 1, maxNativeZoom: 19 });
  });

  it("lies on under its frame: the ground asked for is fitted to the field that is seen, and what is told is what the field shows", () => {
    const { library, told } = fake({ x: 900, y: 400 });
    const box = (left: number, top: number, width: number, height: number) => ({ getBoundingClientRect: () => ({ left, top, width, height, right: left + width, bottom: top + height }) }) as unknown as HTMLElement;
    const views: { north: number; south: number; west: number; east: number }[] = [];
    // On a screen drawn at half size: the map is 900 of its own pixels wide and 450 of the display's
    drawLiveMap(box(0, 0, 450, 200), { library, tiles: "x" }, lake, 256, (view) => views.push(view), box(50, 20, 350, 150))();
    expect(told.fits[0][0]).toEqual([[42.88, -122.21], [43, -121.99]]);
    expect(told.fits[0][1]).toMatchObject({ animate: false, paddingTopLeft: [100, 40], paddingBottomRight: [100, 60] });
    expect(views[0].north).toBeCloseTo(43 - 0.4);
    expect(views[0].west).toBeCloseTo(-122 + 1);
    expect(views[0].south).toBeCloseTo(43 - 3.4);
    expect(views[0].east).toBeCloseTo(-122 + 8);
  });

  it("fits nothing and tells nothing while its room has no size", () => {
    const { library, told } = fake({ x: 0, y: 0 });
    const views: unknown[] = [];
    drawLiveMap(element, { library, tiles: "x" }, lake, 256, (view) => views.push(view))();
    expect(told.fits).toEqual([]);
    expect(views).toEqual([]);
  });
});

describe("the kit and maps", () => {
  const files = [...readdirSync("src"), ...readdirSync("src/widgets").map((name) => `widgets/${name}`)].filter((name) => /\.(tsx?|css)$/.test(name));
  const code = (name: string) => readFileSync(`src/${name}`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

  it("names no map: no address stands in its source", () => {
    for (const name of files) expect(code(name).match(/https?:\/\/(?!www\.w3\.org\/)[^\s"'`)]+/g), name).toBeNull();
  });

  it("runs on no map library: its source brings in React and its own files, and nothing else", () => {
    for (const name of files.filter((name) => !name.endsWith(".css"))) {
      const from = [...code(name).matchAll(/\bfrom\s+"([^"]+)"|\bimport\s*\(\s*"([^"]+)"\s*\)|^\s*import\s+"([^"]+)"/gm)].map((match) => match[1] ?? match[2] ?? match[3]);
      expect(from.filter((what) => !/^(react|react\/jsx-runtime|react-dom)$/.test(what) && !what.startsWith(".")), name).toEqual([]);
    }
    const manifest = JSON.parse(readFileSync("package.json", "utf8"));
    expect(manifest.dependencies ?? {}).toEqual({});
    expect(Object.keys(manifest.peerDependencies).sort()).toEqual(["@fontsource-variable/antonio", "react", "react-dom"]);
  });

  it("the live map has no default for whose map it is", () => {
    const source = code("widgets/LiveGround.tsx");
    expect(source).toMatch(/tiles: string;/);
    expect(source).toMatch(/credit: string;/);
    expect(source).not.toMatch(/tiles\s*=\s*["'`]|credit\s*=\s*["'`]/);
  });
});
