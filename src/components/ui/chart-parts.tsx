"use client";

import { useState, type ComponentProps, type KeyboardEvent, type PointerEvent, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { percent, type ChartFormat } from "./chart-utils";

/**
 * Shared parts of the chart components: the card with its title, legend and table, the axes, and the plot that shows
 * the values of a mark on hover, on touch and with the arrow keys. Everything is placed in percent, so a chart is
 * complete in the server's HTML and needs no measuring.
 */

const LABELS = {
  /** Read after the title when the plot gets focus. */
  hint: "Use the arrow keys to read the values",
  name: "Name",
  value: "Value",
  total: "Total",
};
export type ChartLabels = typeof LABELS;
export const chartLabels = (labels?: Partial<ChartLabels>): ChartLabels => ({ ...LABELS, ...labels });

/** Props that every chart in a card takes. */
export type ChartCardProps = Omit<ComponentProps<"figure">, "children" | "title"> & {
  /** Says what the chart measures, such as "Visitors". */
  title: string;
  /** One line under the title, such as the period. */
  description?: ReactNode;
  /** How numbers are written: `Intl.NumberFormat` options or a function. */
  format?: ChartFormat;
  locale?: string;
  /** Shows the table with the numbers under the chart. Screen readers always get it. */
  showTable?: boolean;
  /** Replaces the built-in words. */
  labels?: Partial<ChartLabels>;
};

export type ChartTableData = { columns: string[]; rows: { label: string; cells: string[] }[] };

type ChartFrameProps = Omit<ChartCardProps, "format" | "locale" | "labels"> & { table: ChartTableData; children: ReactNode };

/** The card: title, plot, legend and the table with every number. */
export function ChartFrame({ title, description, showTable, table, className, children, ...props }: ChartFrameProps) {
  return (
    <figure className={cn("relative flex w-full max-w-100 min-w-0 flex-col gap-4 rounded-lg border border-line bg-bg p-5 text-left", className)} {...props}>
      <figcaption className="flex flex-col gap-0.5">
        <span className="text-small font-semibold text-fg">{title}</span>
        {description && <span className="text-caption text-fg-muted">{description}</span>}
      </figcaption>
      {children}
      <div className={showTable ? "overflow-x-auto" : "sr-only"}>
        <table className="w-full text-caption text-fg-muted">
          <caption className="sr-only">{title}</caption>
          <thead>
            <tr className="border-b border-line">
              {table.columns.map((column, i) => (
                <th key={i} scope="col" className={cn("py-1.5 font-medium", i === 0 ? "pr-3 text-left" : "pl-3 text-right")}>
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                <th scope="row" className="py-1.5 pr-3 text-left font-regular text-fg">
                  {row.label}
                </th>
                {row.cells.map((cell, j) => (
                  <td key={j} className="py-1.5 pl-3 text-right tabular-nums">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

export type LegendItem = { label: string; tone: string; value?: string };

/** Names of the series; the table says the same, so it is hidden from screen readers. */
export function ChartLegend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <ul aria-hidden="true" className={cn("flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-fg-muted", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex min-w-0 items-center gap-1.5">
          <span className={cn("size-2 shrink-0 rounded-sm bg-current", item.tone)} />
          <span className="min-w-0 flex-1">{item.label}</span>
          {item.value && <span className="pl-2 font-medium text-fg tabular-nums">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/** A mark or a position on the axis that can be read: where its tooltip sits (in percent of the plot) and what it says. */
export type ChartPoint = { x: number; y: number; label: string; rows: { label?: string; value: string; tone?: string }[] };

type ChartPlotProps = {
  title: string;
  hint: string;
  points: ChartPoint[];
  /** What the pointer picks: the mark under it (`data-point`), or else the nearest point across, down or both ways. */
  track?: "mark" | "x" | "y" | "xy";
  /** How many points the up and down keys move, for a grid. */
  step?: number;
  className?: string;
  children: (active: number | null) => ReactNode;
};

const NEAR = 32;

/** The plot: finds the active point and shows its tooltip. */
export function ChartPlot({ title, hint, points, track = "mark", step = 1, className, children }: ChartPlotProps) {
  const [state, setState] = useState<{ index: number; keys: boolean } | null>(null);
  const active = state && state.index < points.length ? state.index : null;
  const point = active === null ? null : points[active];

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const mark = (event.target as Element).closest("[data-point]");
    let index = mark ? Number(mark.getAttribute("data-point")) : -1;
    if (index < 0 && track !== "mark") {
      const box = event.currentTarget.getBoundingClientRect();
      const distances = points.map((p) => {
        const across = track === "y" ? 0 : (p.x / 100) * box.width - (event.clientX - box.left);
        const down = track === "x" ? 0 : (p.y / 100) * box.height - (event.clientY - box.top);
        return Math.hypot(across, down);
      });
      const nearest = Math.min(...distances);
      if (track !== "xy" || nearest <= NEAR) index = distances.indexOf(nearest);
    }
    setState(index < 0 ? null : { index, keys: false });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") return setState(null);
    const last = points.length - 1;
    const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: step, ArrowUp: -step, Home: -Infinity, End: Infinity };
    const move = moves[event.key];
    if (move === undefined || last < 0) return;
    event.preventDefault();
    const next = active === null ? (event.key === "End" ? last : 0) : active + move;
    if (Math.abs(move) === step && step > 1 && (next < 0 || next > last)) return;
    setState({ index: Math.min(last, Math.max(0, next)), keys: true });
  };

  return (
    <div
      role="group"
      aria-label={`${title}. ${hint}`}
      tabIndex={0}
      data-slot="chart-plot"
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      onPointerLeave={() => setState(null)}
      onFocus={() => setState((current) => current ?? (points.length ? { index: 0, keys: true } : null))}
      onBlur={() => setState(null)}
      onKeyDown={onKeyDown}
      className={cn("relative touch-pan-y rounded-sm outline-offset-4", className)}
    >
      <div aria-hidden="true" className="contents">
        {children(active)}
        {point && (
          <div
            data-slot="chart-tooltip"
            className="pointer-events-none absolute z-10 flex w-max max-w-55 flex-col gap-1 rounded-md border border-line bg-bg px-2.5 py-2 text-caption shadow-md"
            style={{
              left: `${point.x}%`,
              top: `${point.y}%`,
              translate: `${point.x < 30 ? "0" : point.x > 70 ? "-100%" : "-50%"} ${point.y < 12 ? "12px" : "calc(-100% - 12px)"}`,
            }}
          >
            <span className="text-fg-muted">{point.label}</span>
            {point.rows.map((row, i) => (
              <span key={i} className="flex items-center gap-2">
                {row.tone && <span className={cn("h-0.5 w-2.5 shrink-0 rounded-full bg-current", row.tone)} />}
                <span className="font-semibold text-fg tabular-nums">{row.value}</span>
                {row.label && <span className="text-fg-muted">{row.label}</span>}
              </span>
            ))}
          </div>
        )}
      </div>
      <span role="status" className="sr-only">
        {point && state?.keys && `${point.label}: ${point.rows.map((row) => [row.label, row.value].filter(Boolean).join(" ")).join(", ")}`}
      </span>
    </div>
  );
}

export type AxisLabel = { at: number; text: string };

type ChartAxesProps = {
  /** Ticks of the vertical axis, lowest first and evenly spaced. */
  ticks: number[];
  tickFormat: (value: number) => string;
  /** Labels under the plot, placed in percent. */
  across: AxisLabel[];
  /** Height of the plot in pixels. */
  height: number;
  /** Leaves out every other label where they do not fit. For points in time, not for names. */
  thin?: boolean;
  children: ReactNode;
};

const MAX_ACROSS = 7;
/** Width in pixels that a row of labels needs, and what to do with the labels in a plot that is narrower. */
const THIN = [
  { upTo: 200, hide: "", grow: "" },
  { upTo: 256, hide: "@max-[16rem]:hidden", grow: "@max-[16rem]:max-w-[calc(var(--room)*2)]" },
  { upTo: 336, hide: "@max-[21rem]:hidden", grow: "@max-[21rem]:max-w-[calc(var(--room)*2)]" },
  { upTo: Infinity, hide: "@max-[31rem]:hidden", grow: "@max-[31rem]:max-w-[calc(var(--room)*2)]" },
];

/** Numbers on the left and labels underneath. Long rows of labels show every second, third… one. */
export function ChartAxes({ ticks, tickFormat, across, height, thin = false, children }: ChartAxesProps) {
  const every = Math.ceil(across.length / MAX_ACROSS);
  const room = (100 / Math.max(across.length, 1)) * every;
  const shown = across.filter((_, i) => i % every === 0);
  const longest = Math.max(0, ...shown.map((label) => label.text.length));
  const { hide, grow } = THIN.find(({ upTo }) => !thin || shown.length * (longest * 6.2 + 10) <= upTo) ?? THIN[0];
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-1.5 text-caption text-fg-muted">
      <div aria-hidden="true" className="flex flex-col-reverse justify-between text-right tabular-nums" style={{ height }}>
        {ticks.map((tick) => (
          <span key={tick} className="flex h-0 items-center justify-end">
            {tickFormat(tick)}
          </span>
        ))}
      </div>
      <div className="relative" style={{ height }}>
        {children}
      </div>
      <div aria-hidden="true" className="relative col-start-2 h-4 @container">
        {shown.map((label, i) => (
          <span
            key={i}
            className={cn("absolute max-w-(--room) truncate text-center", i % 2 === 1 ? hide : grow)}
            style={
              {
                "--room": `${room}%`,
                left: `${label.at}%`,
                translate: label.at < 3 ? undefined : label.at > 97 ? "-100%" : "-50%",
              } as CSSProperties
            }
          >
            {label.text}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Hairlines at the ticks; the one at zero is stronger. */
export function ChartGrid({ ticks }: { ticks: number[] }) {
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  return ticks.map((tick) => (
    <div
      key={tick}
      className={cn("absolute inset-x-0 h-px", tick === 0 ? "bg-line-strong" : "bg-line")}
      style={{ bottom: `${percent(tick, min, max)}%` }}
    />
  ));
}

/** The column behind the active band of a bar-like chart. */
export function ChartBand({ index, count }: { index: number | null; count: number }) {
  if (index === null) return null;
  return <div className="absolute inset-y-0 rounded-sm bg-muted" style={{ left: `${(index / count) * 100}%`, width: `${100 / count}%` }} />;
}
