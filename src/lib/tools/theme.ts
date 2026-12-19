import { contrast, parseHex, semanticColors, shift, toHex, type Mode } from "./color";

/** The colors a theme can change; primary also sets its hover, link, ring and text color. */
export const THEME_ROLES = ["primary", "bg", "surface", "fg", "line"] as const;
export type ThemeRole = (typeof THEME_ROLES)[number];
export type ThemeEdits = Record<Mode, Partial<Record<ThemeRole, string>>>;

/** Lite's semantic colors in Light and Dark, as hex. */
export const BASE_THEME: Record<Mode, Record<string, string>> = { light: semanticColors("light"), dark: semanticColors("dark") };

/**
 * Every semantic color of one mode with the edits applied; primary also sets its hover, link, ring and text color.
 * Shared by the Theme editor tool and the Theme Designer Figma plugin.
 */
export function themeColors(mode: Mode, edits: ThemeEdits): Record<string, string> {
  const colors = { ...BASE_THEME[mode], ...edits[mode] };
  const primary = edits[mode].primary && parseHex(edits[mode].primary);
  if (primary) {
    const hex = toHex(primary);
    const white = { r: 1, g: 1, b: 1 };
    const black = parseHex(BASE_THEME.light.fg)!;
    Object.assign(colors, {
      "primary-hover": toHex(shift(primary, mode === "light" ? -0.07 : 0.07)),
      "primary-fg": contrast(white, primary) >= contrast(black, primary) ? "#FFFFFF" : toHex(black),
      link: hex,
      ring: hex,
    });
  }
  return colors;
}
