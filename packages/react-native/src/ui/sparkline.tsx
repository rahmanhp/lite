import { useState } from "react";
import Svg, { Circle, Polygon, Polyline } from "react-native-svg";
import { percent, useSeriesColor, type StatusTone } from "@/lib/charts";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type SparklineProps = Omit<BoxProps, "children"> & {
  data: number[];
  type?: "line" | "area" | "bar";
  /** `success` or `danger` only when the trend itself is good or bad. */
  tone?: "primary" | "muted" | StatusTone;
  /** Says the trend in words, such as "Visitors, up 12% in 7 days". Leave it out when the text beside it says so. */
  "aria-label"?: string;
};

const EDGE = 4;

/** A word-sized trend without axes, for a table row or a stat card. It is 80 × 24 unless you set `w` and `h`. */
export function Sparkline({ data, type = "line", tone = "primary", "aria-label": label, ...props }: SparklineProps) {
  const colors = useColors();
  const series = useSeriesColor();
  const [size, setSize] = useState({ width: 80, height: 24 });
  const { width, height } = size;
  const low = type === "line" ? Math.min(...data) : Math.min(0, ...data);
  const high = Math.max(...data);
  const color = tone === "primary" ? series(0) : tone === "muted" ? colors.fgSubtle : colors[tone];
  const x = (i: number) => EDGE + (data.length > 1 ? i / (data.length - 1) : 0.5) * (width - 2 * EDGE);
  const y = (value: number) => EDGE + (high === low ? 0.5 : 1 - percent(value, low, high) / 100) * (height - 2 * EDGE);
  const line = data.map((value, i) => `${x(i)},${y(value)}`).join(" ");
  const last = data[data.length - 1];

  return (
    <Box
      w={80}
      h={24}
      role={label ? "img" : undefined}
      accessible={!!label}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      {...props}
    >
      {type === "bar" ? (
        <Box fill row align="end" gap={0.5}>
          {data.map((value, i) => (
            <Box
              key={i}
              flex
              bg={color}
              style={{ height: `${Math.max(4, percent(value, low, high))}%`, opacity: i < data.length - 1 ? 0.4 : 1, borderTopLeftRadius: 2, borderTopRightRadius: 2 }}
            />
          ))}
        </Box>
      ) : (
        <Svg width={width} height={height}>
          {type === "area" && <Polygon points={`${line} ${x(data.length - 1)},${height - EDGE} ${x(0)},${height - EDGE}`} fill={color} fillOpacity={0.1} />}
          <Polyline points={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          {last !== undefined && <Circle cx={x(data.length - 1)} cy={y(last)} r={3} fill={color} />}
        </Svg>
      )}
    </Box>
  );
}
