import { useId, useState } from "react";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import { useLoop } from "@/lib/motion";
import { useStill } from "@/lib/theme";
import { Box } from "./box";
import { Button, useButtonColors, type ButtonProps } from "./button";

export type ShimmerButtonProps = ButtonProps & {
  /** Seconds from one pass of the light to the next. */
  duration?: number;
};

/** A button with a light that passes over it now and then, for the one main action of a screen. */
export function ShimmerButton({ duration = 4, style, children, ...props }: ShimmerButtonProps) {
  const id = useId().replace(/\W/g, "");
  const still = useStill();
  const light = useButtonColors(props.variant ?? "primary").text;
  const [width, setWidth] = useState(0);
  const at = useLoop(width > 0, duration * 1000);
  // It passes in the first half and is away in the second.
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: width * (-0.5 + Math.min(1, at.value * 2) * 1.5) }] }));
  return (
    <Button style={[{ overflow: "hidden" }, style]} {...props}>
      {/* Under the words, so they stay easy to read. */}
      {!still && !props.loading && (
        <Box fill aria-hidden pointerEvents="none" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <Animated.View style={[{ width: "50%", height: "100%" }, move]}>
            <Svg width="100%" height="100%">
              <Defs>
                <LinearGradient id={id} x1="0" y1="0" x2="1" y2="0.2">
                  <Stop offset="0" stopColor={light} stopOpacity="0" />
                  <Stop offset="0.5" stopColor={light} stopOpacity="0.25" />
                  <Stop offset="1" stopColor={light} stopOpacity="0" />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill={`url(#${id})`} />
            </Svg>
          </Animated.View>
        </Box>
      )}
      {children}
    </Button>
  );
}
