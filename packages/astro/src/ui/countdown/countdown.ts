export const LABELS = {
  days: ["day", "days"],
  hours: ["hour", "hours"],
  minutes: ["minute", "minutes"],
  seconds: ["second", "seconds"],
  ended: "Time is up",
} as const;
export type Unit = "days" | "hours" | "minutes" | "seconds";
export const SECONDS: Record<Unit, number> = { days: 86400, hours: 3600, minutes: 60, seconds: 1 };
export const listeners = new Set<() => void>();
