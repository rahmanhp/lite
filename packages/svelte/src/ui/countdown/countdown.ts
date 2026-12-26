import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  days: ["day", "days"],
  hours: ["hour", "hours"],
  minutes: ["minute", "minutes"],
  seconds: ["second", "seconds"],
  ended: "Time is up",
} as const;

export type Unit = "days" | "hours" | "minutes" | "seconds";

export const SECONDS: Record<Unit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };

export type CountdownProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** The moment it counts down to. */
  to: Date | number | string;
  /** The units to show, from big to small. The first one takes what is left above it. */
  units?: readonly Unit[];
  /** Big numbers in boxes with their names under them, or one line such as 04:32. */
  variant?: "boxes" | "inline";
  /** Called once when it gets to zero. */
  onEnd?: () => void;
  labels?: Partial<Record<Unit, readonly [one: string, many: string]> & { ended: string }>;
};
