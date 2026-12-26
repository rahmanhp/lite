import { primitives } from "@liteds/tokens-react-native";
import { useLiteTheme } from "./theme";

/**
 * Series colors in a fixed order, checked for color blindness and against the background in Light and Dark. A series
 * keeps its place, so it keeps its color. Everything after the fifth is gray: combine it into "Other".
 */
const SERIES = [primitives.amber400, primitives.cyan600, primitives.green400, primitives.red600];

/** Gives the color of a series by its place. */
export function useSeriesColor() {
  const { colors, dark } = useLiteTheme();
  const first: string = dark ? primitives.blue500 : colors.primary;
  return (index: number): string => (index === 0 ? first : (SERIES[index - 1] ?? primitives.neutral400));
}

export type StatusTone = "success" | "warning" | "danger";

/** `Intl.NumberFormat` options, such as `{ style: "percent" }`, or a function. */
export type ChartFormat = Intl.NumberFormatOptions | ((value: number) => string);

export function formatter(format: ChartFormat = {}, locale = "en-US") {
  return typeof format === "function" ? format : new Intl.NumberFormat(locale, format).format;
}

/** The same format, shortened from 10,000 up (20K), so the numbers beside an axis stay narrow. */
export function axisFormatter(format: ChartFormat = {}, locale = "en-US", max = 0) {
  if (typeof format === "function" || max < 10000) return formatter(format, locale);
  return new Intl.NumberFormat(locale, { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }).format;
}

/** Round, evenly spaced numbers that cover `min` to `max`: 0, 20, 40, 60. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1];
  if (min === max) return min === 0 ? [0, 1] : niceTicks(Math.min(0, min), Math.max(0, max), count);
  const rough = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = ([1, 2, 2.5, 5, 10].find((size) => size * power >= rough * 0.999) ?? 10) * power;
  const first = Math.floor(min / step + 1e-9);
  const last = Math.ceil(max / step - 1e-9);
  return Array.from({ length: last - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

/** Where a value sits between two ends, in percent of the way. */
export const percent = (value: number, min: number, max: number) => (max === min ? 0 : ((value - min) / (max - min)) * 100);

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** A point on a circle; 0 is the top and a full turn is 1. */
export const polar = (center: number, radius: number, turn: number) => ({
  x: center + radius * Math.sin(turn * Math.PI * 2),
  y: center - radius * Math.cos(turn * Math.PI * 2),
});

/** The opacity of a mark while another one is read. */
export const dim = (active: number | null, index: number) => (active !== null && active !== index ? 0.4 : 1);

/** A line along a circle, from one turn to another (0 is the top, 1 a full turn). Less than a full circle. */
export function arcPath(center: number, radius: number, from: number, to: number) {
  const start = polar(center, radius, from);
  const end = polar(center, radius, to);
  return `M${start.x} ${start.y}A${radius} ${radius} 0 ${to - from > 0.5 ? 1 : 0} 1 ${end.x} ${end.y}`;
}

/** A bar with two round corners, at the end that is away from zero. */
export function barPath(x: number, y: number, width: number, height: number, round: "top" | "bottom" | "none") {
  const r = round === "none" ? 0 : Math.min(4, width / 2, height);
  if (round === "bottom") return `M${x} ${y}h${width}v${height - r}q0 ${r} ${-r} ${r}h${2 * r - width}q${-r} 0 ${-r} ${-r}z`;
  return `M${x} ${y + height}v${r - height}q0 ${-r} ${r} ${-r}h${width - 2 * r}q${r} 0 ${r} ${r}v${height - r}z`;
}
