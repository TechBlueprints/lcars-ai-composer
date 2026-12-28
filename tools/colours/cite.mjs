// Where in a production a filmed frame is: the work, the episode or the
// release, and the time. A citation says where to look in the work itself.
// It is never a link, and never says where a picture can be found.
//
//   TNG S05E05 0:21:16
//   NEM (2023 remaster) ch. 19 1:23:45
//
// Three habits that already exist are used, so nothing here is new:
//   the work    a series or a film by the abbreviation the fan
//               encyclopedias use (TNG, DS9, VOY ...; GEN, FC, NEM ...).
//               A title is never spelled out: the abbreviation is enough
//               to find the work, and a title is someone's mark
//   the episode SxxEyy, two digits each, as media libraries write it;
//               a story in two parts may give both, S04E08-E09
//   the time    normal play time from the start of the episode or film,
//               h:mm:ss, minutes and seconds two digits (the time form of
//               the W3C's Media Fragments)

/** The series, by the abbreviation the fan encyclopedias cite them with. */
export const SERIES = {
  TOS: "the 1966 series",
  TAS: "the 1973 animated series",
  TNG: "the 1987 series",
  DS9: "the 1993 series",
  VOY: "the 1995 series",
  ENT: "the 2001 series",
  DIS: "the 2017 series",
  PIC: "the 2020 series",
  LD: "the 2020 animated series",
  PRO: "the 2021 animated series",
  SNW: "the 2022 series",
};

/** The films, the same way. */
export const FILMS = {
  TMP: "the 1979 film",
  TWOK: "the 1982 film",
  TSFS: "the 1984 film",
  TVH: "the 1986 film",
  TFF: "the 1989 film",
  TUC: "the 1991 film",
  GEN: "the 1994 film",
  FC: "the 1996 film",
  INS: "the 1998 film",
  NEM: "the 2002 film",
};

const EPISODE = /^S\d{2}E\d{2}(-E\d{2}|\/S\d{2}E\d{2})?$/;
const TIME = /^\d+:[0-5]\d:[0-5]\d(\.\d+)?$/;

/**
 * What is wrong with a frame's citation. An empty list means it is well
 * formed; it may still lack its time, which `citeLacks` reports.
 * @param {{ work?: string, episode?: string, release?: string, chapter?: number, time?: string }} cite
 * @returns {string[]}
 */
export function citeProblems(cite) {
  const problems = [];
  if (cite === null || typeof cite !== "object" || Array.isArray(cite)) return ["a citation is an object"];
  for (const key of Object.keys(cite)) {
    if (!["work", "episode", "release", "chapter", "time"].includes(key)) problems.push(`a citation has no "${key}"`);
  }
  if (typeof cite.work !== "string" || cite.work.trim() === "") {
    problems.push("a citation names its work by its abbreviation");
    return problems;
  }
  const series = Object.hasOwn(SERIES, cite.work);
  if (!series && !Object.hasOwn(FILMS, cite.work)) {
    problems.push(`"${cite.work}" is not a work this table knows: a series is one of ${Object.keys(SERIES).join(", ")}, a film one of ${Object.keys(FILMS).join(", ")}. A title is not spelled out`);
    return problems;
  }
  if (cite.episode !== undefined) {
    if (!series) problems.push("only a series has an episode; a film has a release and a chapter");
    else if (!EPISODE.test(cite.episode)) problems.push(`episode "${cite.episode}" is not written SxxEyy`);
  }
  if (series && (cite.release !== undefined || cite.chapter !== undefined)) {
    problems.push("a series is cited by its episode, not by a release or a chapter");
  }
  if (cite.release !== undefined && (typeof cite.release !== "string" || cite.release.trim() === "")) {
    problems.push("a release is a few words, such as \"2023 remaster\"");
  }
  if (cite.chapter !== undefined && !(Number.isInteger(cite.chapter) && cite.chapter > 0)) {
    problems.push("a chapter is a whole number");
  }
  if (cite.time !== undefined && !TIME.test(String(cite.time))) {
    problems.push(`time "${cite.time}" is not written h:mm:ss`);
  }
  return problems;
}

/**
 * What a well-formed citation still does not say. A time needs the
 * footage, so a frame saved without it may wait for someone who has it.
 * @returns {string[]}
 */
export function citeLacks(cite) {
  const lacks = [];
  if (Object.hasOwn(SERIES, cite.work)) {
    if (cite.episode === undefined) lacks.push("episode");
  } else if (cite.release === undefined) {
    lacks.push("release");
  }
  if (cite.time === undefined) lacks.push("time");
  return lacks;
}

/** A citation on one line, as a page prints it. */
export function formatCite(cite) {
  const parts = [cite.work];
  if (cite.episode) parts.push(cite.episode);
  if (cite.release) parts.push(`(${cite.release})`);
  if (cite.chapter) parts.push(`ch. ${cite.chapter}`);
  if (cite.time) parts.push(cite.time);
  return parts.join(" ");
}

// A designer's published piece is not in a production at a time: it is on a
// public page. It is cited by its maker's initials and the address of that
// page, and of the image where the page serves one by itself. The makers'
// full names are in NOTICE. Initials may collide; the address settles it.
//
//   { "by": "ST", "page": "https://...", "which": "image 1 of 3" }

const ADDRESS = /^https:\/\/[^\s"<>]+$/;

/**
 * What is wrong with the record of a published piece.
 * @param {{ by?: string, page?: string, image?: string, which?: string }} published
 * @returns {string[]}
 */
export function publishedProblems(published) {
  const problems = [];
  if (published === null || typeof published !== "object" || Array.isArray(published)) return ["a published piece is an object"];
  for (const key of Object.keys(published)) {
    if (!["by", "page", "image", "which"].includes(key)) problems.push(`a published piece has no "${key}"`);
  }
  if (!/^[A-Z]{2,4}$/.test(published.by ?? "")) problems.push("a published piece names its maker by initials; the full name is in NOTICE");
  if (!ADDRESS.test(published.page ?? "")) problems.push("a published piece gives the address of its public page");
  if (published.image !== undefined && !ADDRESS.test(published.image)) problems.push("an image address starts with https://");
  if (published.which !== undefined && (typeof published.which !== "string" || published.which.trim() === "")) {
    problems.push("which image on the page is a few words");
  }
  if (published.image === undefined && published.which === undefined) {
    problems.push("a published piece says which image: its address, or its place on the page");
  }
  return problems;
}
