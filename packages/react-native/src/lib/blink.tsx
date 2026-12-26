import type { ViewStyle } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useLoop } from "./motion";

/** A shape that fades out and in: a text cursor, a placeholder, a live dot. */
export function Blink({ style, low = 0, ms = 600 }: { style: ViewStyle; low?: number; ms?: number }) {
  const at = useLoop(true, ms, { back: true });
  const fade = useAnimatedStyle(() => ({ opacity: 1 - (1 - low) * at.value }));
  return <Animated.View aria-hidden style={[style, fade]} />;
}
