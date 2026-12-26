import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useMoving } from "./motion";

/** Comes in once: fades while it moves up a little, or `pop`s to its size. */
export function Enter({ delay = 0, pop = false, distance = 8, style, children }: { delay?: number; pop?: boolean; distance?: number; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const at = useMoving(1, pop ? "snappy" : "slow", 0, delay);
  const move = useAnimatedStyle(() => ({ opacity: Math.min(1, at.value), transform: [pop ? { scale: 0.8 + 0.2 * at.value } : { translateY: (1 - at.value) * distance }] }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
