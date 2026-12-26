import { primitives } from "@liteds/tokens-react-native";
import { useEffect } from "react";
import { StyleSheet } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { useAnnounce } from "@/lib/announce";
import { useLoop } from "@/lib/motion";
import { useColors, useStill } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Text } from "./text";

export type VoiceOrbStatus = "idle" | "listening" | "thinking" | "speaking";
const LABELS: Record<VoiceOrbStatus, string> = { idle: "Ready", listening: "Listening", thinking: "Thinking", speaking: "Speaking" };
const SIZES = { sm: 64, md: 128, lg: 192 };
/** Seconds for one turn of the colors. */
const TURN: Record<VoiceOrbStatus, number> = { idle: 18, listening: 9, thinking: 2.5, speaking: 6 };
const CLOUDS = [
  [primitives.blue700, 32, 78, 52, 1],
  [primitives.cyan400, 72, 74, 46, -1.4],
  [primitives.blue200, 72, 22, 48, 0.7],
  [primitives.cyan200, 26, 28, 40, -0.8],
] as const;

export type VoiceOrbProps = Omit<BoxProps, "children" | "size"> & {
  status?: VoiceOrbStatus;
  /** 64, 128 or 192 dp. */
  size?: keyof typeof SIZES;
  /** The loudness from 0 to 1, of the person or of the assistant. The orb swells with it. */
  level?: number;
  /** Writes the state under the orb. Screen readers always hear it. */
  showLabel?: boolean;
  labels?: Partial<typeof LABELS>;
};

function Cloud({ index, seconds }: { index: number; seconds: number }) {
  const [color, cx, cy, r, speed] = CLOUDS[index]!;
  const at = useLoop(true, (seconds * 1000) / Math.abs(speed), { linear: true });
  const turn = useAnimatedStyle(() => ({ transform: [{ rotate: `${Math.sign(speed) * at.value * 360}deg` }] }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, turn]}>
      <Svg viewBox="0 0 100 100" width="100%" height="100%">
        <Defs>
          <RadialGradient id={`cloud${index}`} cx={cx} cy={cy} r={r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={color} stopOpacity={0.95} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={cx} cy={cy} r={r} fill={`url(#cloud${index})`} />
      </Svg>
    </Animated.View>
  );
}

/** A soft ball of light for talking with the assistant: it moves with the voice, and turns fast while it thinks. */
export function VoiceOrb({ status = "idle", size = "md", level = 0, showLabel = false, labels, ...props }: VoiceOrbProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const still = useStill();
  const side = SIZES[size];
  const active = status === "listening" || status === "speaking";
  const loud = useSharedValue(0);
  const breath = useLoop(status === "idle", 2000, { back: true });
  useEffect(() => {
    loud.value = withSpring(active && !still ? Math.min(1, level) : 0, { stiffness: 260, damping: 22 });
  }, [active, still, level, loud]);
  const thinking = status === "thinking" ? 0.92 : 1;
  const body = useAnimatedStyle(() => ({ transform: [{ scale: thinking * (1 + 0.14 * loud.value + 0.04 * breath.value) }] }));
  const halo = useAnimatedStyle(() => ({ opacity: 0.12 + 0.2 * loud.value, transform: [{ scale: 1 + 0.5 * loud.value }] }));
  useAnnounce(l[status]);
  return (
    <Box align="center" gap={5} self="center" accessible role="img" aria-label={l[status]} {...props}>
      <Box size={side} style={{ margin: side * 0.12 }}>
        <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: side, backgroundColor: colors.primary }, halo]} />
        <Animated.View style={[{ flex: 1, borderRadius: side, overflow: "hidden", backgroundColor: primitives.blue500 }, body]}>
          {CLOUDS.map((_, i) => (
            // A new speed starts a new turn.
            <Cloud key={i} index={i} seconds={TURN[status]} />
          ))}
          {/* Light from above. */}
          <Svg viewBox="0 0 100 100" width="100%" height="100%" style={StyleSheet.absoluteFill}>
            <Defs>
              <RadialGradient id="light" cx={35} cy={22} r={45} gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#ffffff" stopOpacity={0.55} />
                <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={50} cy={50} r={50} fill="url(#light)" />
          </Svg>
        </Animated.View>
      </Box>
      {showLabel && (
        <Text variant="small" weight="medium" color="fgMuted">
          {l[status]}
        </Text>
      )}
    </Box>
  );
}
