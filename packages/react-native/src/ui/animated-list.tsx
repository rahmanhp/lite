import { Children, isValidElement, useEffect, useRef, useState, type ComponentRef } from "react";
import type { View } from "react-native";
import Animated, { FadeInDown, FadeInUp, FadeOut, LinearTransition } from "react-native-reanimated";
import { useSeen } from "@/lib/effects";
import { TIMING } from "@/lib/motion";
import { useStill } from "@/lib/theme";
import { Box, type BoxProps } from "./box";

export type AnimatedListProps = BoxProps & {
  /** Milliseconds between two items. Leave it out to show what is there, and only move in new ones. */
  interval?: number;
  /** New items come in at the top, or at the bottom. */
  from?: "top" | "bottom";
};

const PUSH = LinearTransition.duration(TIMING.slower.duration);
const IN = { top: FadeInUp.duration(TIMING.slower.duration), bottom: FadeInDown.duration(TIMING.slower.duration) };
const OUT = FadeOut.duration(TIMING.fast.duration);

/**
 * A list whose items come in one after the other and push the rest away, such as notes or orders. Give each child a
 * `key`: a child you add later moves in the same way.
 */
export function AnimatedList({ interval, from = "top", children, ...props }: AnimatedListProps) {
  const ref = useRef<ComponentRef<typeof View>>(null);
  const seen = useSeen(ref);
  const still = useStill();
  const items = Children.toArray(children);
  const [count, setCount] = useState(1);
  const waiting = interval !== undefined && !still && count < items.length;

  useEffect(() => {
    if (!seen || !waiting) return;
    const timer = setTimeout(() => setCount((n) => n + 1), interval);
    return () => clearTimeout(timer);
  }, [seen, waiting, count, interval]);

  const shown = waiting ? items.slice(0, count) : items;
  return (
    <Box ref={ref} role="list" gap={2} {...props}>
      {(from === "top" ? [...shown].reverse() : shown).map((child, i) => (
        <Animated.View key={isValidElement(child) ? child.key : i} layout={PUSH} entering={IN[from]} exiting={OUT}>
          <Box role="listitem">{child}</Box>
        </Animated.View>
      ))}
    </Box>
  );
}
