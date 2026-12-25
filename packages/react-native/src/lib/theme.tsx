import { darkColors, lightColors, platform, type LiteColors } from "@liteds/tokens-react-native";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { Platform, StyleSheet, useColorScheme, type TextStyle } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useReducedMotion } from "react-native-reanimated";

export type ColorName = keyof LiteColors;
/** A Lite color by name, or any other color. */
export type Color = ColorName | (string & {});
export type FontWeight = "regular" | "medium" | "semibold" | "bold";
export type FontFamilies = {
  /** The family of all text, such as "LiteSans". The system font when left out. */
  sans?: string;
  /** The family of code and numbers in columns, such as "LiteMono". */
  mono?: string;
};
export type Theme = { colors: LiteColors; dark: boolean; fonts: FontFamilies };

const ThemeContext = createContext<Theme | null>(null);

export type LiteProviderProps = {
  /** `system` follows the device. */
  theme?: "system" | "light" | "dark";
  /** Your own values for some of the colors, the same for Light and Dark or one set for each. */
  colors?: Partial<LiteColors> | { light?: Partial<LiteColors>; dark?: Partial<LiteColors> };
  /** Font families that the app has loaded, with a file per weight (`LiteSans-SemiBold`). */
  fonts?: FontFamilies;
  children: ReactNode;
};

const perTheme = (colors: NonNullable<LiteProviderProps["colors"]>): colors is { light?: Partial<LiteColors>; dark?: Partial<LiteColors> } =>
  "light" in colors || "dark" in colors;
const NO_FONTS: FontFamilies = {};

/**
 * Sets the theme and the fonts for everything inside, and gives the components the root that gestures need. Put it
 * around the app; one inside another only changes the theme of a part.
 */
export function LiteProvider({ theme = "system", colors, fonts = NO_FONTS, children }: LiteProviderProps) {
  const system = useColorScheme();
  const dark = theme === "system" ? system === "dark" : theme === "dark";
  const value = useMemo(() => {
    const own = colors && (perTheme(colors) ? colors[dark ? "dark" : "light"] : colors);
    return { colors: { ...(dark ? darkColors : lightColors), ...own }, dark, fonts };
  }, [dark, colors, fonts]);
  const nested = useContext(ThemeContext) !== null;
  return (
    <ThemeContext.Provider value={value}>
      {nested ? children : <GestureHandlerRootView style={styles.root}>{children}</GestureHandlerRootView>}
    </ThemeContext.Provider>
  );
}
const styles = StyleSheet.create({ root: { flex: 1 } });

const LIGHT: Theme = { colors: lightColors, dark: false, fonts: NO_FONTS };
const DARK: Theme = { colors: darkColors, dark: true, fonts: NO_FONTS };

export function useLiteTheme(): Theme {
  const system = useColorScheme();
  return useContext(ThemeContext) ?? (system === "dark" ? DARK : LIGHT);
}

export const useColors = () => useLiteTheme().colors;

/** Whether people asked their device for less motion. */
export const useStill = () => useReducedMotion();

export const colorOf = (colors: LiteColors, color: Color) => (color in colors ? colors[color as ColorName] : color);

/** The color at an opacity from 0 to 1. Takes the `#rrggbb` values of the tokens. */
export const alpha = (color: string, opacity: number) =>
  /^#[0-9a-f]{6}$/i.test(color) ? color + Math.round(opacity * 255).toString(16).padStart(2, "0") : color;

const WEIGHTS = { regular: "400", medium: "500", semibold: "600", bold: "700" } as const;
const FILES = { regular: "Regular", medium: "Medium", semibold: "SemiBold", bold: "Bold" } as const;
const MONO = Platform.select({ ios: "Menlo", macos: "Menlo", android: "monospace", default: "ui-monospace, Menlo, monospace" });

/** The font of a weight: a file of its own for a loaded family, else the system font at that weight. */
export function fontOf(fonts: FontFamilies, weight: FontWeight, mono = false): TextStyle {
  const family = mono ? fonts.mono : fonts.sans;
  if (family) return { fontFamily: `${family}-${FILES[weight]}` };
  return mono ? { fontFamily: MONO, fontWeight: WEIGHTS[weight] } : { fontWeight: WEIGHTS[weight] };
}

const phone = platform;
/** The type sizes of the device, with a line height that fits. */
export const TYPE = {
  display: { fontSize: phone.typeDisplay, lineHeight: Math.round(phone.typeDisplay * 1.2), letterSpacing: -0.02 * phone.typeDisplay },
  h1: { fontSize: phone.typeH1, lineHeight: Math.round(phone.typeH1 * 1.22), letterSpacing: -0.02 * phone.typeH1 },
  h2: { fontSize: phone.typeH2, lineHeight: Math.round(phone.typeH2 * 1.27), letterSpacing: -0.02 * phone.typeH2 },
  h3: { fontSize: 20, lineHeight: 26, letterSpacing: -0.2 },
  h4: { fontSize: 18, lineHeight: 24 },
  h5: { fontSize: 17, lineHeight: 24 },
  h6: { fontSize: 16, lineHeight: 22 },
  bodyLg: { fontSize: phone.typeBody + 2, lineHeight: Math.round((phone.typeBody + 2) * 1.4) },
  body: { fontSize: phone.typeBody, lineHeight: Math.round(phone.typeBody * 1.4) },
  small: { fontSize: phone.typeBodySm, lineHeight: Math.round(phone.typeBodySm * 1.4) },
  caption: { fontSize: phone.typeCaption, lineHeight: 16 },
  captionSm: { fontSize: 10, lineHeight: 12 },
  captionXs: { fontSize: 8, lineHeight: 12 },
  code: { fontSize: 13, lineHeight: 20 },
} as const satisfies Record<string, TextStyle>;
export type TextVariant = keyof typeof TYPE;
export const isHeading = (variant: TextVariant) => /^(h\d|display)$/.test(variant);
