import type { StatusTone } from "../chart-utils/chart-utils";

export type GaugeZone = {
  /** The zone ends at this value and starts where the one before it ends. */
  to: number;
  tone: StatusTone;
  /** What the zone means, such as "Good". */
  label: string;
};
export const R = 44;
export const HALF = Math.PI * R;
export const arc = `M ${50 - R} 50 A ${R} ${R} 0 0 1 ${50 + R} 50`;
