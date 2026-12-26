/**
 * Shared numbers of the chart components (Area Chart, Donut Chart, Heatmap…): colors, number formats and scales. The
 * drawing parts live in `chart-parts.tsx`.
 */

/**
 * Series colors in a fixed order, checked for color blindness and against the background in Light and Dark. A series
 * keeps its place, so it keeps its color. Marks read it with `bg-current`, `fill-current` or `stroke-current`.
 */
export const SERIES_TONES = [
  "text-primary dark:text-(--liteds-blue-500)",
  "text-(--liteds-amber-400)",
  "text-(--liteds-cyan-600)",
  "text-(--liteds-green-400)",
  "text-(--liteds-red-600)",
] as const;

/** Everything after the fifth series is gray: combine it into "Other". */
export const seriesTone = (index: number) => SERIES_TONES[index] ?? "text-(--liteds-neutral-400)";

export type StatusTone = "success" | "warning" | "danger";
export const STATUS_TONES: Record<StatusTone, string> = { success: "text-success", warning: "text-warning", danger: "text-danger" };

/** `Intl.NumberFormat` options, such as `{ style: "percent" }`, or a function. Options also work from a Server Component. */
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

/** Node and the browser differ in the last digits of a sine, which would break hydration. */
export const round = (value: number) => Math.round(value * 1000) / 1000;

/** A point on a circle; 0 is the top and a full turn is 1. */
export const polar = (center: number, radius: number, turn: number) => ({
  x: round(center + radius * Math.sin(turn * Math.PI * 2)),
  y: round(center - radius * Math.cos(turn * Math.PI * 2)),
});

/** The class of a mark while another one is active. */
export const dim = (active: number | null, index: number) => (active !== null && active !== index ? "opacity-40" : undefined);
