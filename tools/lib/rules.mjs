// The rules behind `npm run check:files` and `npm run check:licenses`.
// They are plain functions so that tests can hold them to CONTRIBUTING.md.

/** The one folder where an image may live: pictures of this kit's own screens. */
export const SCREENS_DIR = "docs/screens/";

const FONTS = new Set(["woff", "woff2", "ttf", "otf", "eot", "ttc"]);
const SOUND_AND_VIDEO = new Set([
  "mp3", "wav", "ogg", "oga", "m4a", "aac", "flac", "aif", "aiff",
  "mp4", "mov", "webm", "mkv", "avi",
]);
const IMAGES = new Set([
  "png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "tif", "tiff", "svg", "ico",
]);

/**
 * Why a tracked file may not be in the repository, or null when it may.
 * @param {string} path a path relative to the repository's root
 * @returns {string | null}
 */
export function judgeFile(path) {
  const name = path.split("/").pop() ?? "";
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase() : "";
  if (FONTS.has(ext)) return "a font file: the repository holds none";
  if (SOUND_AND_VIDEO.has(ext)) return "a sound or video file: the repository holds none";
  if (IMAGES.has(ext) && !path.startsWith(SCREENS_DIR)) {
    return `an image outside ${SCREENS_DIR}`;
  }
  return null;
}

/**
 * What a stylesheet the kit ships may not have in it, or null when it has none
 * of it. The kit names typefaces and holds none, and a stylesheet of its own
 * fetches nothing.
 * @param {string} css
 * @returns {string | null}
 */
export function judgeStylesheet(css) {
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
  if (/@font-face/i.test(rules)) return "it holds a typeface";
  if (/@import/i.test(rules)) return "it fetches another stylesheet";
  if (/\burl\(/i.test(rules)) return "it fetches a file";
  return null;
}

/** Licences that code the kit runs on may carry. */
export const RUNTIME_LICENCES = new Set([
  "Apache-2.0", "MIT", "MIT-0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "0BSD",
]);

/**
 * A package that holds a typeface and nothing the kit runs. The kit names one
 * for a user to install, so its licence is its own: the Open Font License is
 * let through for these, and for nothing else.
 */
export const isTypeface = (name) => /^@fontsource(-variable)?\//.test(name);

/** GPL, LGPL and AGPL in any version, however the identifier is written. */
const GNU = /(^|[^a-z])[al]?gpl/i;

/**
 * Whether a licence expression is satisfied when `accepts` says which
 * single licences are acceptable. Understands OR, AND, WITH and brackets:
 * "(MIT OR GPL-3.0)" passes if MIT is acceptable, "MIT AND GPL-3.0" only if
 * both are.
 * @param {string} expression
 * @param {(id: string) => boolean} accepts
 * @returns {boolean}
 */
export function satisfies(expression, accepts) {
  const tokens = expression.match(/\(|\)|[^\s()]+/g) ?? [];
  let at = 0;
  const peek = () => (tokens[at] ?? "").toUpperCase();

  function factor() {
    if (tokens[at] === "(") {
      at += 1;
      const inner = either();
      if (tokens[at] === ")") at += 1;
      return inner;
    }
    const id = tokens[at];
    at += 1;
    if (id === undefined || id === ")") return false;
    let ok = accepts(id);
    if (peek() === "WITH") {
      // An exception attached to a licence does not change which licence it is.
      at += 2;
    }
    return ok;
  }
  function both() {
    let ok = factor();
    while (peek() === "AND") {
      at += 1;
      ok = factor() && ok;
    }
    return ok;
  }
  function either() {
    let ok = both();
    while (peek() === "OR") {
      at += 1;
      ok = both() || ok;
    }
    return ok;
  }

  const ok = either();
  return ok && at >= tokens.length;
}

/**
 * Judge one package's declared licence.
 * A package the kit runs on must be under a licence in RUNTIME_LICENCES.
 * A development tool may be under another licence, which is reported, but
 * never under a GNU one. A typeface may also be under the Open Font License.
 * @param {string | undefined} licence what the package declares
 * @param {{ dev: boolean, typeface?: boolean }} how
 * @returns {{ ok: boolean, note: string | null }}
 */
export function judgeLicence(licence, { dev, typeface = false }) {
  const declared = typeof licence === "string" ? licence.trim() : "";
  if (typeface && /^OFL-1\.1(-(no-)?RFN)?$/i.test(declared)) {
    return { ok: true, note: `${declared} (a typeface: installed by whoever uses it, not shipped)` };
  }
  if (!declared) {
    return dev
      ? { ok: true, note: "declares no licence (development tool, not shipped)" }
      : { ok: false, note: "declares no licence" };
  }
  if (satisfies(declared, (id) => RUNTIME_LICENCES.has(id))) {
    return { ok: true, note: null };
  }
  if (!dev) {
    return { ok: false, note: `${declared} is not a licence the kit may run on` };
  }
  if (!satisfies(declared, (id) => !GNU.test(id))) {
    return { ok: false, note: `${declared} is a GNU licence` };
  }
  return { ok: true, note: `${declared} (development tool, not shipped)` };
}
