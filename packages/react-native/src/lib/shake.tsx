import { useEffect, useRef, type ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useStill } from "./theme";

/** Shakes its content each time `count` goes up. */
export function Shake({ count, style, children }: { count: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const still = useStill();
  const x = useSharedValue(0);
  const last = useRef(count);
  useEffect(() => {
    if (count > last.current && !still) x.value = withSequence(...[-6, 6, -4, 4, 0].map((to) => withTiming(to, { duration: 60 })));
    last.current = count;
  }, [count, still, x]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return <Animated.View style={[style, move]}>{children}</Animated.View>;
}
