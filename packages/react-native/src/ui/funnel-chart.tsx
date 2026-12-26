import Svg, { Polygon } from "react-native-svg";
import { ChartFrame, ChartPlot, chartLabels, type ChartCardProps, type ChartLabels } from "@/lib/chart-parts";
import { dim, formatter, useSeriesColor } from "@/lib/charts";
import { Box } from "./box";
import type { ChartItem } from "./donut-chart";
import { Text } from "./text";

const LABELS = { ofFirst: "of all", ofPrevious: "of the step before" };

export type FunnelChartProps = Omit<ChartCardProps, "labels"> & {
  /** The steps in order, the largest first. */
  data: ChartItem[];
  labels?: Partial<ChartLabels & typeof LABELS>;
};

const STEP = 48;

/** How many people are left at every step, and where most of them stop. */
export function FunnelChart({ data, format, locale, labels, ...props }: FunnelChartProps) {
  const words = { ...LABELS, ...chartLabels(labels), ...labels };
  const color = useSeriesColor()(0);
  const write = formatter(format, locale);
  const share = formatter({ style: "percent" }, locale);
  const first = data[0]?.value || 1;
  const steps = data.map((d, i) => {
    const before = data[i - 1]?.value ?? 0;
    return { ...d, width: d.value / first, next: (data[i + 1]?.value ?? d.value) / first, ofFirst: share(d.value / first), ofPrevious: before > 0 ? share(d.value / before) : "–" };
  });

  return (
    <ChartFrame
      table={{
        columns: [words.name, words.value, `% ${words.ofFirst}`, `% ${words.ofPrevious}`],
        rows: steps.map((step) => ({ label: step.label, cells: [write(step.value), step.ofFirst, step.ofPrevious] })),
      }}
      {...props}
    >
      <ChartPlot
        title={props.title}
        hint={words.hint}
        track="y"
        h={STEP * steps.length}
        points={steps.map((step, i) => ({
          x: 50,
          y: ((i + 0.5) / steps.length) * 100,
          label: step.label,
          rows: [{ value: write(step.value) }, { value: step.ofFirst, label: words.ofFirst }, ...(i > 0 ? [{ value: step.ofPrevious, label: words.ofPrevious }] : [])],
        }))}
      >
        {(active, size) => {
          const width = size.width / 2;
          return steps.map((step, i) => (
            <Box key={i} row align="center" gap={2} h={STEP} style={{ opacity: dim(active, i) }}>
              <Text variant="caption" color="fgMuted" style={{ flex: 1 }} numberOfLines={2} maxFontSizeMultiplier={1.3}>
                {step.label}
              </Text>
              <Svg width={width} height={STEP}>
                <Polygon
                  points={`${(width * (1 - step.width)) / 2},0 ${(width * (1 + step.width)) / 2},0 ${(width * (1 + step.next)) / 2},${STEP - 2} ${(width * (1 - step.next)) / 2},${STEP - 2}`}
                  fill={color}
                />
              </Svg>
              <Box flex align="end">
                <Text variant="caption" weight="semibold" tabular maxFontSizeMultiplier={1.3}>
                  {write(step.value)}
                </Text>
                <Text variant="caption" color="fgMuted" tabular maxFontSizeMultiplier={1.3}>
                  {step.ofFirst}
                </Text>
              </Box>
            </Box>
          ));
        }}
      </ChartPlot>
    </ChartFrame>
  );
}
