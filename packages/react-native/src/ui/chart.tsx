import type { ChartCardProps } from "@/lib/chart-parts";
import { AreaChart } from "./area-chart";
import { BarChart } from "./bar-chart";

export type ChartDatum = { label: string; value: number };

export type ChartProps = ChartCardProps & {
  type?: "bar" | "line";
  /** What the numbers are, such as "This year". */
  series: string;
  data: ChartDatum[];
  /** Height of the plot. */
  height?: number;
};

/** One series as bars or a line. `AreaChart` and `BarChart` take more than one. */
export function Chart({ type = "bar", series, data, height = 140, ...props }: ChartProps) {
  const Kind = type === "bar" ? BarChart : AreaChart;
  return <Kind description={series} series={[series]} data={data.map((d) => ({ label: d.label, values: [d.value] }))} height={height} {...props} />;
}
