export const LABELS = { country: "Country code", placeholder: "Choose a country", search: "Search countries", empty: "No country found" };

/** How people in a country group the digits of a mobile number. Others get groups of 3, 3 and 4. */
export const GROUPS: Record<string, number[]> = {
  AU: [3, 3, 3],
  BR: [2, 5, 4],
  CN: [3, 4, 4],
  DE: [3, 4, 4],
  DK: [2, 2, 2, 2],
  ES: [3, 3, 3],
  FR: [1, 2, 2, 2, 2],
  GB: [4, 6],
  HK: [4, 4],
  ID: [3, 4, 5],
  IN: [5, 5],
  IT: [3, 3, 4],
  JP: [2, 4, 4],
  KR: [2, 4, 4],
  MY: [2, 4, 4],
  NL: [1, 4, 4],
  NO: [3, 2, 3],
  NZ: [2, 3, 4],
  PL: [3, 3, 3],
  PT: [3, 3, 3],
  RU: [3, 3, 2, 2],
  SE: [2, 3, 2, 2],
  SG: [4, 4],
  TH: [2, 3, 4],
  TW: [3, 3, 3],
  VN: [3, 3, 3],
};

/** Longest number the phone network allows, with the calling code (E.164). */
export const MAX_DIGITS = 15;

export function format(country: string, digits: string) {
  const parts: string[] = [];
  let at = 0;
  for (const size of GROUPS[country] ?? [3, 3, 4]) {
    if (at >= digits.length) break;
    parts.push(digits.slice(at, at + size));
    at += size;
  }
  // Digits past the usual length stay readable: they join the last group.
  if (at < digits.length) parts[parts.length - 1] += digits.slice(at);
  return parts.join(" ");
}
