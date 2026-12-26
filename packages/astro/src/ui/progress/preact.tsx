/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { Content } from "@/lib/content";
import { useId } from "@/lib/id";
import { Progress as ProgressPrimitive } from "@/lib/primitives";
import type { ComponentProps } from "@/lib/props";

export type ProgressProps = Omit<ComponentProps<typeof ProgressPrimitive.Root>, "max"> & {
  /** 0 to 100. */
  value: number;
  /** Visible label above the bar, with the percentage. Without it, pass `aria-label`. */
  label?: Content;
};
/** Figma `Web / Progress`: 6px `muted` track, `primary` bar (`success` at 100%), optional label row. */
export function Progress({ className, value, label, ...props }: ProgressProps) {
  const labelId = useId();
  const done = value >= 100;
  const bar = (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={100}
      aria-labelledby={label ? labelId : undefined}
      className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-muted", !label && className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn("h-full rounded-full transition-[width]", done ? "bg-success" : "bg-primary")}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </ProgressPrimitive.Root>
  );
  if (!label) return bar;
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-2 text-caption">
        <span id={labelId} className="font-medium text-fg">
          {label}
        </span>
        <span aria-hidden="true" className="text-fg-muted">
          {Math.round(value)}%
        </span>
      </div>
      {bar}
    </div>
  );
}
