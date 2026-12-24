import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const LABELS = {
  context: "Context",
  amount: (used: string, total: string) => `${used} of ${total}`,
  value: (percent: number) => `${percent} percent used`,
  /** Announced once when 80% is reached, and once when it is full. */
  high: "The context is almost full",
  full: "The context is full",
};

export type ContextMeterProps = Omit<ComponentProps<"div">, "children"> & {
  /** Tokens in use. */
  used: number;
  /** The most the model can hold. */
  total: number;
  variant?: "ring" | "bar";
  labels?: Partial<typeof LABELS>;
};

const FILL = { low: "bg-primary", high: "bg-warning", full: "bg-danger" };
const STROKE = { low: "stroke-primary", high: "stroke-warning", full: "stroke-danger" };

/** 64000 as "64k", 1500000 as "1.5M". */
function formatTokens(value: number) {
  if (value >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
  return value >= 1000 ? `${Math.round(value / 1000)}k` : String(value);
}

/**
 * Figma `Web / Context Meter`: how much of the memory of a conversation is used. A 16px ring with a percent, or a 4px
 * bar with the amount. `primary` below 80%, `warning` from 80%, `danger` when it is full.
 */
export function ContextMeter({ used, total, variant = "ring", labels, className, ...props }: ContextMeterProps) {
  const l = { ...LABELS, ...labels };
  const percent = total > 0 ? Math.min(100, Math.max(0, Math.round((used / total) * 100))) : 0;
  const level = percent >= 100 ? "full" : percent >= 80 ? "high" : "low";
  const meter = {
    role: "meter",
    "aria-label": l.context,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": percent,
    "aria-valuetext": l.value(percent),
  };
  return (
    <div
      data-slot="context-meter"
      data-level={level}
      className={cn("text-caption text-fg-muted", variant === "ring" ? "inline-flex w-fit" : "w-full max-w-55", className)}
      {...props}
    >
      {variant === "ring" ? (
        <div {...meter} className="flex h-5 items-center gap-1.5">
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" strokeWidth="2.2" className="size-4 shrink-0 -rotate-90">
            <circle cx="8" cy="8" r="6.9" className="stroke-line" />
            <circle
              cx="8"
              cy="8"
              r="6.9"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100 - percent}
              className={cn("transition-[stroke-dashoffset,stroke] duration-(--duration-slower)", STROKE[level])}
            />
          </svg>
          <span className="tabular-nums">{percent}%</span>
        </div>
      ) : (
        <div {...meter} className="flex flex-col gap-1.5">
          <span className="flex justify-between gap-3">
            <span className="text-fg">{l.context}</span>
            <span className="tabular-nums">{l.amount(formatTokens(used), formatTokens(total))}</span>
          </span>
          <span className="h-1 overflow-hidden rounded-full bg-line">
            <span
              className={cn("block h-full rounded-full transition-[width,background-color] duration-(--duration-slower)", FILL[level])}
              style={{ width: `${percent}%` }}
            />
          </span>
        </div>
      )}
      <span role="status" className="sr-only">
        {level === "low" ? "" : l[level]}
      </span>
    </div>
  );
}
