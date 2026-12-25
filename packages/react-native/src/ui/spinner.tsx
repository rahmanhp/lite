import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";
import type { StyleProp, ViewStyle } from "react-native";
import { useLoop } from "@/lib/motion";
import { colorOf, useColors, type Color } from "@/lib/theme";

export type SpinnerProps = {
  size?: number;
  /** What is loading, for screen readers. Leave it out only when text next to it already says it. */
  label?: string;
  color?: Color;
  style?: StyleProp<ViewStyle>;
};

/** A ring with an arc that turns. */
export function Spinner({ size = 20, label, color = "primary", style }: SpinnerProps) {
  const colors = useColors();
  const turn = useLoop(true, 900, { linear: true });
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 360}deg` }] }));
  return (
    <Animated.View
      role={label ? "progressbar" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      aria-live={label ? "polite" : undefined}
      accessible={Boolean(label)}
      style={[{ width: size, height: size }, spin, style]}
    >
      <Svg viewBox="0 0 24 24" width={size} height={size} fill="none">
        <Circle cx="12" cy="12" r="10" strokeWidth="3" stroke={colorOf(colors, color)} strokeOpacity={0.2} />
        <Path d="M12 2a10 10 0 0 1 10 10" strokeWidth="3" strokeLinecap="round" stroke={colorOf(colors, color)} />
      </Svg>
    </Animated.View>
  );
}
