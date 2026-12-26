/** @jsxImportSource preact */
import { cn } from "@/lib/cn";
import type { ComponentProps } from "@/lib/props";
import { percent, seriesTone, STATUS_TONES, type StatusTone } from "../chart-utils/chart-utils";

export type SparklineProps = Omit<ComponentProps<"span">, "children"> & {
  data: number[];
  type?: "line" | "area" | "bar";
  /** `success` or `danger` only when the trend itself is good or bad. */
  tone?: "primary" | "muted" | StatusTone;
  /** Says the trend in words, such as "Visitors, up 12% in 7 days". Leave it out when the text beside it says so. */
  "aria-label"?: string;
};
/** Sparkline: a word-sized trend without axes, for a table row, a stat card or a sentence. */
export function Sparkline({ data, type = "line", tone = "primary", className, "aria-label": label, ...props }: SparklineProps) {
  const low = type === "line" ? Math.min(...data) : Math.min(0, ...data);
  const high = Math.max(...data);
  const y = (value: number) => (high === low ? 50 : 100 - percent(value, low, high));
  const x = (i: number) => (data.length > 1 ? (i / (data.length - 1)) * 100 : 50);
  const line = data.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  const color = tone === "primary" ? seriesTone(0) : tone === "muted" ? "text-fg-subtle" : STATUS_TONES[tone];

  return (
    <span
      data-slot="sparkline"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("relative inline-block h-6 w-20 align-middle", color, className)}
      {...props}
    >
      {type === "bar" ? (
        <span className="absolute inset-0 flex items-end gap-0.5">
          {data.map((value, i) => (
            <span
              key={i}
              className={cn("min-w-0 flex-1 rounded-t-sm bg-current", i < data.length - 1 && "opacity-40")}
              style={{ height: `${Math.max(4, percent(value, low, high))}%` }}
            />
          ))}
        </span>
      ) : (
        <span className="absolute inset-1">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {type === "area" && <polygon points={`${line} 100,100 0,100`} className="fill-current opacity-10" />}
            <polyline points={line} className="fill-none stroke-current" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {data.length > 0 && (
            <span className="absolute size-1.5 -translate-1/2 rounded-full bg-current" style={{ left: `${x(data.length - 1)}%`, top: `${y(data[data.length - 1])}%` }} />
          )}
        </span>
      )}
    </span>
  );
}
