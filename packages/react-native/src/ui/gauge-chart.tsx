import Svg, { Line, Path } from "react-native-svg";
import { ChartFrame, type ChartCardProps } from "@/lib/chart-parts";
import { arcPath, formatter, percent, polar, useSeriesColor, type StatusTone } from "@/lib/charts";
import { useColors } from "@/lib/theme";
import { Box } from "./box";
import { Text } from "./text";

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
/** The arc goes from a quarter turn left of the top to a quarter turn right of it. */
const turn = (share: number) => (share - 50) / 200;

/** One value between its lowest and highest, with zones that say if it is good. */
export function GaugeChart({ value, min = 0, max = 100, zones = [], format, locale, ...props }: GaugeChartProps) {
  const colors = useColors();
  const series = useSeriesColor();
  const write = formatter(format, locale);
  const place = (n: number) => Math.min(100, Math.max(0, percent(n, min, max)));
  const zone = zones.find((z) => value <= z.to) ?? zones.at(-1);
  const color = zone ? colors[zone.tone] : series(0);

  return (
    <ChartFrame {...props}>
      <Box
        accessible
        role="progressbar"
        aria-label={props.title}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={[write(value), zone?.label].filter(Boolean).join(", ")}
        gap={1}
        self="center"
        style={{ width: "100%", maxWidth: 220 }}
      >
        <Box style={{ width: "100%", aspectRatio: 100 / 54 }}>
          <Svg width="100%" height="100%" viewBox="0 0 100 54">
            <Path d={arcPath(50, R, turn(0), turn(100))} fill="none" stroke={colors.muted} strokeWidth={8} strokeLinecap="round" />
            {place(value) > 0 && <Path d={arcPath(50, R, turn(0), turn(place(value)))} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />}
            {zones.slice(0, -1).map((z) => {
              const inner = polar(50, R - 4, turn(place(z.to)));
              const outer = polar(50, R + 4, turn(place(z.to)));
              return <Line key={z.to} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} stroke={colors.bg} strokeWidth={1.25} />;
            })}
          </Svg>
          <Box align="center" style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
            <Text variant="h2" role="presentation" maxFontSizeMultiplier={1.3}>
              {write(value)}
            </Text>
          </Box>
        </Box>
        <Box row align="center" justify="between">
          <Text variant="caption" color="fgMuted" tabular>
            {write(min)}
          </Text>
          {zone && (
            <Box row align="center" gap={1.5}>
              <Box size={8} radius="full" bg={color} />
              <Text variant="caption" weight="medium">
                {zone.label}
              </Text>
            </Box>
          )}
          <Text variant="caption" color="fgMuted" tabular>
            {write(max)}
          </Text>
        </Box>
      </Box>
    </ChartFrame>
  );
}
