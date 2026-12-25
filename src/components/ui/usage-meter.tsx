import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const LABELS = {
  of: "{used} of {limit}",
  left: "{left} left",
  full: "Limit reached",
  over: "{over} over the limit",
};

/** One part of the bar. */
export type UsagePart = { label: string; value: number };

export type UsageMeterProps = Omit<ComponentProps<"div">, "children"> & {
  /** What is counted, such as "Storage". */
  label: string;
  used: number;
  limit: number;
  /** Writes a number the way people read it: `(n) => `${n} GB``. */
  format?: (value: number) => string;
  /** What the use is made of. The bar shows the parts, with a legend under it. */
  parts?: readonly UsagePart[];
  /** From here on, a share of the limit from 0 to 1, the bar turns to the warning color. */
  warnAt?: number;
  /** A line at the bottom, such as when the count starts again. */
  note?: ReactNode;
  /** A small button or link next to the note, such as "Upgrade". */
  action?: ReactNode;
  labels?: Partial<typeof LABELS>;
};

const PARTS = ["bg-primary", "bg-info", "bg-success", "bg-warning", "bg-fg-muted"];

/**
 * How much of a plan is used up: storage, seats or messages. The color changes near the limit, and the words say the same,
 * so nobody has to read the color.
 */
export function UsageMeter({
  label,
  used,
  limit,
  format = (value) => value.toLocaleString("en-US"),
  parts,
  warnAt = 0.8,
  note,
  action,
  labels,
  className,
  ...props
}: UsageMeterProps) {
  const l = { ...LABELS, ...labels };
  const id = useId();
  const share = limit > 0 ? used / limit : 1;
  const state = share >= 1 ? "full" : share >= warnAt ? "near" : "fine";
  const rest =
    used > limit ? l.over.replace("{over}", format(used - limit)) : used === limit ? l.full : l.left.replace("{left}", format(limit - used));
  const amount = l.of.replace("{used}", format(used)).replace("{limit}", format(limit));
  // Over the limit, the parts still fit in the bar.
  const whole = Math.max(limit, used, 1);
  return (
    <div data-slot="usage-meter" data-state={state} className={cn("flex w-full flex-col gap-2 text-left", className)} {...props}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <span id={id} className="text-small font-medium text-fg">
          {label}
        </span>
        <span className="text-caption text-fg-muted tabular-nums">{amount}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={id}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={`${amount}, ${rest}`}
        className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted"
      >
        {parts ? (
          parts.map((part, i) => (
            <span
              key={part.label}
              style={{ width: `${(part.value / whole) * 100}%` }}
              className={cn("h-full animate-grow-x transition-[width] duration-(--duration-slower)", PARTS[i % PARTS.length])}
            />
          ))
        ) : (
          <span
            style={{ width: `${Math.min(1, share) * 100}%` }}
            className={cn(
              "h-full animate-grow-x rounded-full transition-[width,background-color] duration-(--duration-slower)",
              { fine: "bg-primary", near: "bg-warning", full: "bg-danger" }[state],
            )}
          />
        )}
      </div>
      {parts && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {parts.map((part, i) => (
            <li key={part.label} className="flex items-center gap-1.5 text-caption text-fg-muted">
              <span aria-hidden="true" className={cn("size-2 rounded-full", PARTS[i % PARTS.length])} />
              {part.label}
              <span className="text-fg tabular-nums">{format(part.value)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-caption">
        <span
          className={cn(
            "tabular-nums",
            { fine: "text-fg-muted", near: "font-medium text-warning", full: "font-medium text-danger" }[state],
          )}
        >
          {rest}
          {note && <span className="font-regular text-fg-muted"> · {note}</span>}
        </span>
        {action}
      </div>
    </div>
  );
}
