/**
 * What a screen says of the frames it had no room for, and whether it did.
 * They are always said: a screen that leaves a thing out and is silent
 * misleads whoever reads it.
 */

/** What a screen says that has room for none of its frames. */
export const NONE = "No room on this screen";

/** What was left out, in every way there is to say it: whole, then with
 *  fewer and fewer names and how many more, then only how many. `unmet` is
 *  what was asked for and is not in the data, `off` the names of the frames
 *  there was no room for. */
export function leftOut(unmet: string[], off: string[]): string[] {
  const missing = unmet.length ? `${unmet.length} not shown` : "";
  const joined = (...parts: string[]) => parts.filter(Boolean).join(" - ");
  const whole = joined(...unmet.map((u) => `Not shown: ${u}`), off.length ? `No room: ${off.join(", ")}` : "");
  if (!whole) return [];
  const fewer = off.slice(1).map((_, i) => off.length - 1 - i).map((k) => joined(missing, `No room: ${off.slice(0, k).join(", ")} and ${off.length - k} more`));
  const ways = [whole, off.length ? joined(missing, `No room: ${off.join(", ")}`) : missing, ...fewer, joined(missing, off.length ? `${off.length} left out` : "")];
  // Each shorter than all before it
  return ways.filter((words, i) => words && ways.slice(0, i).every((before) => words.length < before.length));
}

/** Whether the words that can be read on a screen say that these frames were
 *  left out: each by its name, or how many more there are. */
export function saysLeftOut(words: string[], off: string[]): boolean {
  if (!off.length) return true;
  const more = (text: string) => Number(text.match(/\band (\d+) more$/)?.[1] ?? 0);
  if (words.includes(NONE)) return off.filter((name) => words.includes(name)).length + Math.max(0, ...words.map(more)) >= off.length;
  return words.some((text) => {
    const counted = text.match(/(?:^| - )(\d+) left out$/);
    if (counted) return Number(counted[1]) === off.length;
    let names = text.match(/(?:^| - )No room: (.*)$/)?.[1];
    if (names === undefined) return false;
    // The longest first, each taken out as it is found: one name may be part of another
    const said = [...off].sort((a, b) => b.length - a.length).filter((name) => {
      const at = names!.indexOf(name);
      if (at >= 0) names = names!.slice(0, at) + names!.slice(at + name.length);
      return at >= 0;
    });
    return said.length + more(names) >= off.length;
  });
}
