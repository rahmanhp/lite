import { border, platform, radius, type LiteColors } from "@liteds/tokens-react-native";
import { Platform, type DimensionValue, type ViewStyle } from "react-native";
import { colorOf, type Color } from "./theme";

export const ALIGN = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch", baseline: "baseline" } as const;
const JUSTIFY = { start: "flex-start", center: "center", end: "flex-end", between: "space-between", around: "space-around", evenly: "space-evenly" } as const;
/** `control` and `card` are the corners of the device; buttons are round on Android. */
const RADIUS = { ...radius, control: platform.radiusControl, card: platform.radiusCard, sheet: platform.radiusSheet, button: Platform.OS === "android" ? 9999 : platform.radiusControl };

export type Radius = keyof typeof RADIUS;
export const radiusOf = (name: Radius | number) => (typeof name === "number" ? name : RADIUS[name]);

/** Layout in Lite steps: every space is a number of 4 dp steps, as on the web (`gap={3}` is 12). */
export type LayoutProps = {
  /** Children next to each other instead of under each other. */
  row?: boolean;
  wrap?: boolean;
  align?: keyof typeof ALIGN;
  self?: keyof typeof ALIGN;
  justify?: keyof typeof JUSTIFY;
  gap?: number;
  gapX?: number;
  gapY?: number;
  p?: number;
  px?: number;
  py?: number;
  pt?: number;
  pb?: number;
  pl?: number;
  pr?: number;
  m?: number;
  mx?: number;
  my?: number;
  mt?: number;
  mb?: number;
  ml?: number;
  mr?: number;
  /** `true` is 1: take the room that is left. */
  flex?: number | true;
  shrink?: boolean;
  /** Width and height in dp. */
  size?: number;
  w?: DimensionValue;
  h?: DimensionValue;
  /** The smallest and largest size in dp. */
  minW?: DimensionValue;
  maxW?: DimensionValue;
  minH?: DimensionValue;
  maxH?: DimensionValue;
  bg?: Color;
  radius?: Radius | number;
  /** A 1 dp line: `true` for `line`, or a color. */
  border?: Color | boolean;
  /** The same line on one side only. */
  borderTop?: Color | boolean;
  borderBottom?: Color | boolean;
  /** Fills the parent. */
  fill?: boolean;
};

const step = (n: number | undefined) => (n === undefined ? undefined : n * 4);
const KEYS = new Set<string>(
  "row,wrap,align,self,justify,gap,gapX,gapY,p,px,py,pt,pb,pl,pr,m,mx,my,mt,mb,ml,mr,flex,shrink,size,w,h,minW,maxW,minH,maxH,bg,radius,border,borderTop,borderBottom,fill".split(","),
);

/** Splits the layout props from the rest, and gives them as a style. */
export function takeLayout<P extends LayoutProps>(props: P, colors: LiteColors): [ViewStyle, Omit<P, keyof LayoutProps>] {
  const rest: Record<string, unknown> = {};
  let used = false;
  for (const key in props) {
    if (KEYS.has(key)) used = true;
    else rest[key] = props[key];
  }
  const others = rest as Omit<P, keyof LayoutProps>;
  if (!used) return [{}, others];
  const p: LayoutProps = props;
  const line = (color: Color | boolean | undefined) => (color ? colorOf(colors, color === true ? "line" : color) : undefined);
  const style: ViewStyle = {
    flexDirection: p.row ? "row" : undefined,
    flexWrap: p.wrap ? "wrap" : undefined,
    alignItems: p.align && ALIGN[p.align],
    alignSelf: p.self && ALIGN[p.self],
    justifyContent: p.justify && JUSTIFY[p.justify],
    gap: step(p.gap),
    columnGap: step(p.gapX),
    rowGap: step(p.gapY),
    padding: step(p.p),
    paddingHorizontal: step(p.px),
    paddingVertical: step(p.py),
    paddingTop: step(p.pt),
    paddingBottom: step(p.pb),
    paddingStart: step(p.pl),
    paddingEnd: step(p.pr),
    margin: step(p.m),
    marginHorizontal: step(p.mx),
    marginVertical: step(p.my),
    marginTop: step(p.mt),
    marginBottom: step(p.mb),
    marginStart: step(p.ml),
    marginEnd: step(p.mr),
    flex: p.flex === true ? 1 : p.flex,
    flexShrink: p.shrink === undefined ? undefined : p.shrink ? 1 : 0,
    width: p.w ?? p.size,
    height: p.h ?? p.size,
    minWidth: p.minW,
    maxWidth: p.maxW,
    minHeight: p.minH,
    maxHeight: p.maxH,
    backgroundColor: p.bg && colorOf(colors, p.bg),
    borderRadius: p.radius === undefined ? undefined : radiusOf(p.radius),
    borderWidth: p.border ? border.default : undefined,
    borderColor: line(p.border),
    borderTopWidth: p.borderTop ? border.default : undefined,
    borderTopColor: line(p.borderTop),
    borderBottomWidth: p.borderBottom ? border.default : undefined,
    borderBottomColor: line(p.borderBottom),
    ...(p.fill ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 } : null),
  };
  // An `undefined` would undo a value from an earlier style in the array.
  for (const key in style) if (style[key as keyof ViewStyle] === undefined) delete style[key as keyof ViewStyle];
  return [style, others];
}
