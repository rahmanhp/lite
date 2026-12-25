import type { ReactNode } from "react";
import { onEveryPlatform } from "./every-platform";

/** The charts, which look the same on every platform but for their corners. */
const CHARTS = [
  "area-chart",
  "bar-chart",
  "donut-chart",
  "sparkline",
  "radar-chart",
  "radial-chart",
  "scatter-chart",
  "heatmap",
  "funnel-chart",
  "gauge-chart",
  "treemap",
  "waterfall-chart",
  "sankey-chart",
  "candlestick-chart",
  "bullet-chart",
  "box-plot",
] as const;

/** The drawings of the Web tiles, with the corners of the native kits. */
export const CHART_PREVIEWS: Record<string, ReactNode> = onEveryPlatform(CHARTS);
