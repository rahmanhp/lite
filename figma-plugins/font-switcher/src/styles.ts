/** Matches the styles of two font families by what their names mean: weight, italic and width. */

/** Longer names first, so "Extra Light" is not read as "Light". */
const WEIGHTS: [RegExp, number][] = [
  [/(extra|ultra)[\s-]*black/, 950],
  [/(extra|ultra)[\s-]*light/, 200],
  [/(extra|ultra)[\s-]*bold/, 800],
  [/(semi|demi)[\s-]*bold/, 600],
  [/hairline|thin/, 100],
  [/light/, 300],
  [/regular|normal|roman|book/, 400],
  [/medium/, 500],
  [/black|heavy/, 900],
  [/bold/, 700],
  [/\bdemi\b/, 600],
];
const ITALIC = /italic|oblique|slanted/;

/** What a style name says. `rest` is what is left of it, such as "condensed" or "display". */
export function parseStyle(style: string) {
  let rest = style.toLowerCase();
  const italic = ITALIC.test(rest);
  rest = rest.replace(ITALIC, " ");
  const found = WEIGHTS.find(([name]) => name.test(rest));
  if (found) rest = rest.replace(found[0], " ");
  return { weight: found ? found[1] : 400, italic, rest: rest.replace(/[^\p{L}\p{N}]+/gu, "") };
}

/** The style of `styles` that means the same as `style`, or null: then the person picks one. */
export function matchStyle(style: string, styles: readonly string[]) {
  if (styles.includes(style)) return style;
  const want = parseStyle(style);
  return (
    styles.find((s) => {
      const has = parseStyle(s);
      return has.weight === want.weight && has.italic === want.italic && has.rest === want.rest;
    }) ?? null
  );
}

/** The styles with the nearest first: same width, same slant, then the closest weight. */
export function byCloseness(style: string, styles: readonly string[]) {
  const want = parseStyle(style);
  const distance = (s: string) => {
    const has = parseStyle(s);
    return (has.rest === want.rest ? 0 : 10_000) + (has.italic === want.italic ? 0 : 2_000) + Math.abs(has.weight - want.weight);
  };
  return [...styles].sort((a, b) => distance(a) - distance(b));
}
