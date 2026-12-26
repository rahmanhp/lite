import { useRef, type ComponentRef } from "react";
import type { View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSeen } from "@/lib/effects";
import { useMoving } from "@/lib/motion";
import { Box, type BoxProps } from "./box";

const FROM = { up: [0, 12], down: [0, -12], left: [12, 0], right: [-12, 0], none: [0, 0] } as const;

export type BlurFadeProps = BoxProps & {
  /** Milliseconds to wait. Count up in a group: 0, 80, 160… */
  delay?: number;
  /** The way it moves while it comes in. */
  direction?: keyof typeof FROM;
};

/** Brings its content in once it is on the screen. Phones can't blur a part of a page smoothly, so here it fades and moves. */
export function BlurFade({ delay = 0, direction = "up", children, ...props }: BlurFadeProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const seen = useSeen(ref);
  const at = useMoving(seen ? 1 : 0, "slowest", 0, delay);
  const [x, y] = FROM[direction];
  const move = useAnimatedStyle(() => ({ opacity: at.value, transform: [{ translateX: (1 - at.value) * x }, { translateY: (1 - at.value) * y }] }));
  return (
    <Box ref={ref} {...props}>
      <Animated.View style={[{ flexGrow: 1 }, move]}>{children}</Animated.View>
    </Box>
  );
}
