"use client";

import { cn } from "@/lib/cn";
import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "./chart-parts";
import { formatter } from "./chart-utils";

const LABELS = { less: "Less", more: "More" };

export type HeatmapProps = Omit<ChartCardProps, "labels"> & {
  /** Names across the top, such as hours. */
  columns: string[];
  /** A row per name; `null` leaves a cell empty. */
  rows: { label: string; values: (number | null)[] }[];
  /** Writes the number in every cell. Use it with eight columns or fewer. */
  showValues?: boolean;
  labels?: Partial<ChartLabels & typeof LABELS>;
};

/** Five steps of one color, light to dark; the text color of each reads well on it in Light and Dark. */
const STEPS = [
  "bg-primary/10 text-fg",
  "bg-primary/25 text-fg",
  "bg-primary/45 text-fg",
  "bg-primary/60 text-fg",
  "bg-primary text-primary-fg",
];

/** Heatmap: a grid where a darker cell is a higher number, to find busy hours or how groups come back over time. */
export function Heatmap({ columns, rows, showValues = false, format, locale, labels, ...props }: HeatmapProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const write = formatter(format, locale);
  const values = rows.flatMap((row) => row.values.filter((value) => value !== null));
  const low = Math.min(...values);
  const high = Math.max(...values);
  const step = (value: number) => (high === low ? 0 : Math.min(STEPS.length - 1, Math.floor(((value - low) / (high - low)) * STEPS.length)));
  const every = showValues ? 1 : Math.ceil(columns.length / 12);

  const points = rows.flatMap((row, r) =>
    columns.map((column, c) => ({
      x: ((c + 0.5) / columns.length) * 100,
      y: ((r + 0.5) / rows.length) * 100,
      label: `${row.label}, ${column}`,
      rows: [{ value: row.values[c] == null ? "–" : write(row.values[c]) }],
    })),
  );

  return (
    <ChartFrame
      data-slot="heatmap"
      table={{ columns: [words.name, ...columns], rows: rows.map((row) => ({ label: row.label, cells: columns.map((_, c) => (row.values[c] == null ? "–" : write(row.values[c]))) })) }}
      {...props}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-caption text-fg-muted">
        <div aria-hidden="true" className="col-start-2 flex">
          {columns.map(
            (column, c) =>
              c % every === 0 && (
                <span key={c} className="min-w-0 text-center whitespace-nowrap" style={{ width: `${(100 / columns.length) * every}%`, textAlign: every > 1 ? "left" : undefined }}>
                  {column}
                </span>
              ),
          )}
        </div>
        <div aria-hidden="true" className="flex flex-col">
          {rows.map((row, r) => (
            <span key={r} className="flex flex-1 items-center whitespace-nowrap">
              {row.label}
            </span>
          ))}
        </div>
        <ChartPlot title={props.title} hint={words.hint} points={points} step={columns.length}>
          {(active) =>
            rows.map((row, r) => (
              <div key={r} className="flex">
                {columns.map((_, c) => {
                  const value = row.values[c];
                  const index = r * columns.length + c;
                  return (
                    <span key={c} data-point={value == null ? undefined : index} className={cn("flex min-w-0 flex-1 p-px", showValues ? "h-8" : "h-6")}>
                      <span
                        className={cn(
                          "flex min-w-0 flex-1 items-center justify-center rounded-sm tabular-nums",
                          value == null ? "" : STEPS[step(value)],
                          active === index && "outline-2 outline-fg",
                        )}
                      >
                        {showValues && value != null && write(value)}
                      </span>
                    </span>
                  );
                })}
              </div>
            ))
          }
        </ChartPlot>
        <div aria-hidden="true" className="col-start-2 flex items-center justify-end gap-1 pt-1.5">
          <span className="pr-1">{words.less}</span>
          {STEPS.map((color) => (
            <span key={color} className={cn("size-3 rounded-sm", color)} />
          ))}
          <span className="pl-1">{words.more}</span>
        </div>
      </div>
    </ChartFrame>
  );
}
