import { cn } from "@/lib/cn";
import type { ChartCardProps } from "./chart-parts";
import { formatter, percent, round, seriesTone, STATUS_TONES, type StatusTone } from "./chart-utils";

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

const R = 44;
const HALF = Math.PI * R;
const arc = `M ${50 - R} 50 A ${R} ${R} 0 0 1 ${50 + R} 50`;

/** Gauge Chart: one value between its lowest and highest, with zones that say if it is good. */
export function GaugeChart({ value, min = 0, max = 100, zones = [], title, description, format, locale, className, ...props }: GaugeChartProps) {
  const write = formatter(format, locale);
  const place = (n: number) => Math.min(100, Math.max(0, percent(n, min, max)));
  const zone = zones.find((z) => value <= z.to) ?? zones.at(-1);
  const length = (place(value) / 100) * HALF;

  return (
    <figure data-slot="gauge-chart" className={cn("flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left", className)} {...props}>
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-small font-semibold text-fg">{title}</span>
        {description && <span className="text-caption text-fg-muted">{description}</span>}
      </figcaption>
      <div
        role="meter"
        aria-label={title}
        aria-valuenow={value}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={[write(value), zone?.label].filter(Boolean).join(", ")}
        className="mx-auto flex w-full max-w-55 flex-col gap-1"
      >
        <div aria-hidden="true" className="relative">
          <svg viewBox="0 0 100 54" className={cn("w-full", zone ? STATUS_TONES[zone.tone] : seriesTone(0))}>
            <path d={arc} className="fill-none stroke-muted" strokeWidth={8} strokeLinecap="round" />
            {length > 0 && <path d={arc} className="fill-none stroke-current" strokeWidth={8} strokeLinecap="round" strokeDasharray={`${length} ${HALF * 2}`} />}
            {zones.slice(0, -1).map((z) => {
              const turn = (place(z.to) / 100) * Math.PI;
              const at = (radius: number) => [round(50 - radius * Math.cos(turn)), round(50 - radius * Math.sin(turn))];
              const [x1, y1] = at(R - 4);
              const [x2, y2] = at(R + 4);
              return <line key={z.to} x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-bg" strokeWidth={1.25} />;
            })}
          </svg>
          <span className="absolute inset-x-0 bottom-0 flex flex-col items-center">
            <span className="text-h2 text-fg">{write(value)}</span>
          </span>
        </div>
        <div aria-hidden="true" className="flex items-center justify-between text-caption text-fg-muted tabular-nums">
          <span>{write(min)}</span>
          {zone && (
            <span className="flex items-center gap-1.5 font-medium text-fg">
              <span className={cn("size-2 rounded-full bg-current", STATUS_TONES[zone.tone])} />
              {zone.label}
            </span>
          )}
          <span>{write(max)}</span>
        </div>
      </div>
    </figure>
  );
}
