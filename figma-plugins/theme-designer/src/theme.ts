import {
  contrast,
  formatRatio,
  generateScale,
  level,
  LITE_COLORS,
  nearestPassing,
  parseHex,
  toHex,
  type Level,
  type Mode,
  type Rgb,
} from "@/lib/tools/color";
import { BASE_THEME, themeColors } from "@/lib/tools/theme";

export type Check = { role: string; detail: string; ratio: number; level: Level };
export type ModeTheme = { colors: Record<string, string>; checks: Check[] };
export type DesignedTheme = { brand: string; light: ModeTheme; dark: ModeTheme; notes: string[] };

/** `blue-600` for a Lite color, `white` for white, otherwise the hex. */
export function colorName(hex: string) {
  const h = hex.toUpperCase();
  if (h === "#FFFFFF") return "white";
  return LITE_COLORS.find((c) => c.hex === h)?.name ?? h;
}

const MIN = 4.5;
const MODE_LABEL: Record<Mode, string> = { light: "Light", dark: "Dark" };

/**
 * A full Light and Dark Lite theme from one brand color: primary and its hover, text color, link, ring and subtle
 * background, every other role from Lite. When the brand color fails as text on a mode's background, that mode uses
 * the nearest Lite color that passes, and a note says so.
 */
export function designTheme(input: string): DesignedTheme | null {
  const brand = parseHex(input);
  if (!brand) return null;
  const notes: string[] = [];
  const modes = {} as Record<Mode, ModeTheme>;
  for (const mode of ["light", "dark"] as Mode[]) {
    const bg = parseHex(BASE_THEME[mode].bg)!;
    let primary: Rgb = brand;
    const ratio = contrast(brand, bg);
    if (ratio < MIN) {
      const near = nearestPassing(brand, bg, MIN);
      if (near) {
        primary = near.rgb;
        notes.push(`This color fails as text in ${MODE_LABEL[mode]} (${formatRatio(ratio)}:1). Lite uses ${near.name} for ${MODE_LABEL[mode]} instead.`);
      }
    }
    const colors = themeColors(mode, { light: {}, dark: {}, [mode]: { primary: toHex(primary) } });
    colors["primary-subtle"] = generateScale(primary, "11")[mode === "light" ? 0 : 10].hex;
    const pair = (role: string, fg: string, on: string, onName: string): Check => {
      const r = contrast(parseHex(fg)!, parseHex(colors[on])!);
      return { role, detail: `${colorName(fg)} on ${onName} · ${formatRatio(r)}:1`, ratio: r, level: level(r) };
    };
    modes[mode] = {
      colors,
      checks: [pair("primary", colors.primary, "bg", "bg"), pair("primary-fg", colors["primary-fg"], "primary", "primary"), pair("link", colors.link, "bg", "bg")],
    };
  }
  return { brand: toHex(brand), ...modes, notes };
}
