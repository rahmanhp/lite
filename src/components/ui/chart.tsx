import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export type ChartDatum = { label: string; value: number };

export type ChartProps = Omit<ComponentProps<"figure">, "children" | "title"> & {
  type?: "bar" | "line";
  title: string;
  /** The series name shown in the legend, such as "This year". */
  series: string;
  data: ChartDatum[];
  /** Formats values for the data table read by screen readers. */
  format?: (value: number) => string;
};

const W = 360;
const H = 140;
const GRID = [0, 1, 2, 3];
const BAR = 36;

/**
 * Figma `Web / Chart`: an r12 `bg` card with a title, 140px plot on 4 `line` grid rules, `primary` bars or a 2px
 * `link` line, and a legend. The SVG is decorative; a visually hidden table carries the numbers.
 */
export function Chart({ type = "bar", title, series, data, format = String, className, ...props }: ChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = W / Math.max(data.length, 1);
  const y = (value: number) => H - (value / max) * (H - 8);
  const x = (i: number) => step * i + step / 2;

  return (
    <figure
      data-slot="chart"
      className={cn("flex w-full max-w-100 flex-col gap-3 rounded-lg border border-line bg-bg p-5", className)}
      {...props}
    >
      <figcaption className="text-small font-semibold text-fg">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-35 w-full overflow-visible" preserveAspectRatio="none" aria-hidden="true">
        {GRID.map((i) => (
          <line key={i} x1={0} x2={W} y1={(H / 3) * i} y2={(H / 3) * i} className="stroke-line" strokeWidth={1} vectorEffect="non-scaling-stroke" />
        ))}
        {type === "bar" ? (
          data.map((d, i) => (
            <rect key={d.label} x={x(i) - BAR / 2} y={y(d.value)} width={BAR} height={H - y(d.value)} className="fill-primary" />
          ))
        ) : (
          <polyline
            points={data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ")}
            fill="none"
            className="stroke-link"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      <div aria-hidden="true" className="flex items-center gap-1.5 text-caption text-fg-muted">
        <span className={cn("size-2 rounded-sm", type === "bar" ? "bg-primary" : "bg-link")} />
        {series}
      </div>
      <table className="sr-only">
        <caption>{`${title}, ${series}`}</caption>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.label}</th>
              <td>{format(d.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
