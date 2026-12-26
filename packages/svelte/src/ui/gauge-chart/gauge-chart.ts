import type { ChartCardProps } from "../chart-parts";
import type { StatusTone } from "../chart-utils";

export type GaugeZone = {
  /** The zone ends at this value and starts where the one before it ends. */
  to: number;
  tone: StatusTone;
  /** What the zone means, such as "Good". */
  label: string;
};

export type GaugeChartProps = Omit<ChartCardProps, "showTable" | "labels"> & {
  value: number;
  min?: number;
  max?: number;
  /** Zones from low to high. The arc takes the color of the zone the value is in, and its label is written below. */
  zones?: GaugeZone[];
};

export const R = 44;

export const HALF = Math.PI * R;

export const arc = `M ${50 - R} 50 A ${R} ${R} 0 0 1 ${50 + R} 50`;
