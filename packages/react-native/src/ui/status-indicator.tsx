import type { ReactNode } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { content } from "@/lib/content";
import { useLoop } from "@/lib/motion";
import { plain } from "@/lib/named";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

const TONES = { success: "success", warning: "warning", danger: "danger", info: "link", neutral: "fgMuted" } as const;
const SIZES = { sm: { gap: 1.5, variant: "caption", dot: 6 }, md: { gap: 2, variant: "small", dot: 8 }, lg: { gap: 2.5, variant: "body", dot: 10 } } as const;

export type StatusIndicatorProps = Omit<BoxProps, "size"> & {
  tone?: keyof typeof TONES;
  /** The state in words, such as "Online". Screen readers always hear it. */
  children: ReactNode;
  /** Shows the dot alone, on an Avatar or in a tight list. */
  hideLabel?: boolean;
  /** Waves around the dot, for something that happens right now. */
  pulse?: boolean;
  size?: keyof typeof SIZES;
};

function Wave({ color, size }: { color: string; size: number }) {
  const at = useLoop(true, 1600, { linear: false });
  const wave = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - at.value), transform: [{ scale: 1 + at.value * 1.8 }] }));
  return <Animated.View style={[{ position: "absolute", width: size, height: size, borderRadius: size, backgroundColor: color }, wave]} />;
}

/** A dot with a word: is it online, does it work, is it live. The neutral dot is an open ring, so "off" does not depend on its color. */
export function StatusIndicator({ tone = "neutral", hideLabel = false, pulse = false, size = "md", children, ...props }: StatusIndicatorProps) {
  const colors = useColors();
  const { gap, variant, dot } = SIZES[size];
  const color = colors[TONES[tone]];
  return (
    <Box row self="start" align="center" gap={gap} accessible aria-label={plain(children)} {...props}>
      <Box size={dot}>
        {pulse && <Wave color={color} size={dot} />}
        <Box size={dot} radius="full" style={tone === "neutral" ? { borderWidth: 1.5, borderColor: color } : { backgroundColor: color }} />
      </Box>
      {!hideLabel && content(children, { variant }, colors.fg)}
    </Box>
  );
}
