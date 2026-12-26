import type { HTMLAttributes } from "svelte/elements";

export const LABELS = {
  context: "Context",
  amount: (used: string, total: string) => `${used} of ${total}`,
  value: (percent: number) => `${percent} percent used`,
  /** Announced once when 80% is reached, and once when it is full. */
  high: "The context is almost full",
  full: "The context is full",
};

export type ContextMeterProps = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Tokens in use. */
  used: number;
  /** The most the model can hold. */
  total: number;
  variant?: "ring" | "bar";
  labels?: Partial<typeof LABELS>;
};

export const FILL = { low: "bg-primary", high: "bg-warning", full: "bg-danger" };

export const STROKE = { low: "stroke-primary", high: "stroke-warning", full: "stroke-danger" };

/** 64000 as "64k", 1500000 as "1.5M". */
export function formatTokens(value: number) {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);
}
