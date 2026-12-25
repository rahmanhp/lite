import type { ReactNode } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { content } from "@/lib/content";
import { useMoving } from "@/lib/motion";
import { plain } from "@/lib/named";
import { colorOf, useColors, type Color } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

/** The bar alone: `value` is 0 to 100. */
export function Bar({ value, color = "primary", height = 6, track = "muted" }: { value: number; color?: Color; height?: number; track?: Color }) {
  const colors = useColors();
  const width = useMoving(Math.min(100, Math.max(0, value)));
  const grow = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  return (
    <Box h={height} radius="full" bg={track} style={{ overflow: "hidden" }}>
      <Animated.View style={[{ height: "100%", borderRadius: height, backgroundColor: colorOf(colors, color) }, grow]} />
    </Box>
  );
}

export type ProgressProps = BoxProps & {
  /** 0 to 100. */
  value: number;
  /** Shown above the bar with the percentage. Without it, give an `aria-label`. */
  label?: ReactNode;
};

/** How far something is. The bar turns green when it is done. */
export function Progress({ value, label, ...props }: ProgressProps) {
  const colors = useColors();
  const now = Math.round(value);
  return (
    <Box gap={1.5} accessible role="progressbar" aria-label={plain(label)} aria-valuemin={0} aria-valuemax={100} aria-valuenow={now} {...props}>
      {label && (
        <Box row align="center" justify="between" gap={2}>
          {content(label, { variant: "caption", weight: "medium" }, colors.fg)}
          <Text variant="caption" color="fgMuted" tabular>
            {now}%
          </Text>
        </Box>
      )}
      <Bar value={value} color={value >= 100 ? "success" : "primary"} />
    </Box>
  );
}
