import type { StyleProp, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useLoop } from "@/lib/motion";
import { takeLayout, type LayoutProps } from "@/lib/style";
import { useColors } from "@/lib/theme";

export type SkeletonProps = LayoutProps & { style?: StyleProp<ViewStyle> };

/** A block in the shape of what is loading: `<Skeleton h={16} w="60%" />`, `<Skeleton size={40} radius="full" />`. */
export function Skeleton({ style, ...props }: SkeletonProps) {
  const [layout] = takeLayout({ radius: "sm" as const, bg: "muted", ...props }, useColors());
  const beat = useLoop(true, 1000, { back: true });
  const pulse = useAnimatedStyle(() => ({ opacity: 1 - 0.5 * beat.value }));
  return <Animated.View aria-hidden style={[layout, pulse, style]} />;
}
