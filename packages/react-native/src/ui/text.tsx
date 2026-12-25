import { createContext, useContext } from "react";
import { Text as NativeText, type TextProps as NativeTextProps, type TextStyle } from "react-native";
import { colorOf, fontOf, isHeading, TYPE, useLiteTheme, type Color, type FontWeight, type TextVariant } from "@/lib/theme";

const InsideText = createContext(false);

export type TextProps = NativeTextProps & {
  /** The size, from the type scale of the device. Text inside other text keeps the size around it. */
  variant?: TextVariant;
  color?: Color;
  weight?: FontWeight;
  mono?: boolean;
  align?: "left" | "center" | "right";
  /** Digits of equal width, for numbers that change or stand in columns. */
  tabular?: boolean;
  /** One line that ends in "…". The same as `numberOfLines={1}`. */
  truncate?: boolean;
};

/** Text in the Lite type scale. Headings are read as headings. It scales with the text size people set on their device. */
export function Text({ variant, color, weight, mono, align, tabular, truncate, style, ...props }: TextProps) {
  const { colors, fonts } = useLiteTheme();
  const inside = useContext(InsideText);
  const size = variant ?? (inside ? undefined : "body");
  const heading = size !== undefined && isHeading(size);
  const face = weight ?? (inside && !mono ? undefined : heading ? "semibold" : "regular");
  const base: TextStyle = {
    ...(size && TYPE[size]),
    ...(face && fontOf(fonts, face, mono ?? size === "code")),
    ...((color || !inside) && { color: colorOf(colors, color ?? "fg") }),
    ...(align && { textAlign: align }),
    ...(tabular && { fontVariant: ["tabular-nums"] }),
    ...(!inside && { flexShrink: 1 }),
  };
  const text = (
    <NativeText role={heading ? "heading" : undefined} numberOfLines={truncate ? 1 : undefined} style={[base, style]} {...props} />
  );
  return inside ? text : <InsideText.Provider value={true}>{text}</InsideText.Provider>;
}
