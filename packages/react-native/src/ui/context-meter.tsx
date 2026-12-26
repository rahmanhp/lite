import Animated, { useAnimatedProps } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { useAnnounce } from "@/lib/announce";
import { formatTokens } from "@/lib/format";
import { useMoving } from "@/lib/motion";
import { colorOf, useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Bar } from "./progress";
import { Text } from "./text";

const LABELS = {
  context: "Context",
  amount: (used: string, total: string) => `${used} of ${total}`,
  value: (percent: number) => `${percent} percent used`,
  /** Announced once when 80% is reached, and once when it is full. */
  high: "The context is almost full",
  full: "The context is full",
};
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A ring that fills to a percent. */
export function Ring({ percent, size = 18, width = 2.5, color, track = "line" }: { percent: number; size?: number; width?: number; color: Color; track?: Color }) {
  const colors = useColors();
  const r = (size - width) / 2;
  const length = 2 * Math.PI * r;
  const at = useMoving(percent, "slower");
  const fill = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - Math.min(100, Math.max(0, at.value)) / 100) }));
  const ring = { cx: size / 2, cy: size / 2, r, strokeWidth: width, fill: "none" } as const;
  return (
    <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
      <Circle {...ring} stroke={colorOf(colors, track)} />
      {percent > 0 && <AnimatedCircle {...ring} stroke={colorOf(colors, color)} strokeDasharray={length} strokeLinecap="round" animatedProps={fill} />}
    </Svg>
  );
}

export type ContextMeterProps = Omit<BoxProps, "children"> & {
  /** Tokens in use. */
  used: number;
  /** The most the model can hold. */
  total: number;
  variant?: "ring" | "bar";
  labels?: Partial<typeof LABELS>;
};

/** How much of the memory of a conversation is used: orange from 80%, red when it is full. */
export function ContextMeter({ used, total, variant = "ring", labels, ...props }: ContextMeterProps) {
  const l = { ...LABELS, ...labels };
  const percent = total > 0 ? Math.min(100, Math.max(0, Math.round((used / total) * 100))) : 0;
  const level = percent >= 100 ? "full" : percent >= 80 ? "high" : "low";
  const color = { low: "primary", high: "warning", full: "danger" }[level];
  useAnnounce(level === "low" ? undefined : l[level]);
  const meter = { accessible: true, role: "meter", "aria-label": l.context, "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": percent, "aria-valuetext": l.value(percent) } as const;
  if (variant === "ring") {
    return (
      <Box row align="center" self="start" gap={1.5} h={24} {...meter} {...props}>
        <Ring percent={percent} color={color} />
        <Text variant="caption" color="fgMuted" tabular>
          {percent}%
        </Text>
      </Box>
    );
  }
  return (
    <Box gap={1.5} style={{ width: "100%", maxWidth: 240 }} {...meter} {...props}>
      <Box row justify="between" gap={3}>
        <Text variant="caption">{l.context}</Text>
        <Text variant="caption" color="fgMuted" tabular>
          {l.amount(formatTokens(used), formatTokens(total))}
        </Text>
      </Box>
      <Bar value={percent} height={4} track="line" color={color} />
    </Box>
  );
}
