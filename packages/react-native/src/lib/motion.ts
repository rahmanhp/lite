import { duration, easing, spring } from "@liteds/tokens-react-native";
import { useEffect } from "react";
import { cancelAnimation, Easing, useSharedValue, withDelay, withRepeat, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { useStill } from "./theme";

export const easeOut = Easing.bezier(...easing.out);
export const easeInOut = Easing.bezier(...easing.inOut);

export const TIMING = {
  fast: { duration: duration.fast, easing: easeOut },
  normal: { duration: duration.normal, easing: easeOut },
  slow: { duration: duration.slow, easing: easeOut },
  slower: { duration: duration.slower, easing: easeOut },
  slowest: { duration: duration.slowest, easing: easeOut },
} as const;
export const SPRING = { snappy: { ...spring.snappy }, gentle: { ...spring.gentle } };

/** A number that moves to its new value; it is there at once when people want less motion. */
export function useMoving(to: number, speed: keyof typeof TIMING | keyof typeof SPRING = "slow", from = to, delay = 0): SharedValue<number> {
  const still = useStill();
  const value = useSharedValue(still ? to : from);
  useEffect(() => {
    if (still) {
      value.value = to;
      return;
    }
    const move = speed in SPRING ? withSpring(to, SPRING[speed as "snappy"]) : withTiming(to, TIMING[speed as "slow"]);
    value.value = delay ? withDelay(delay, move) : move;
  }, [to, speed, delay, still, value]);
  return value;
}

/** Runs from 0 to 1 again and again while `on`. Stands still at `rest` with reduced motion. */
export function useLoop(on = true, ms: number = duration.loop, { back = false, linear = false, rest = 0, delay = 0 } = {}): SharedValue<number> {
  const still = useStill();
  const value = useSharedValue(rest);
  useEffect(() => {
    if (!on || still) {
      value.value = rest;
      return;
    }
    value.value = 0;
    value.value = withDelay(delay, withRepeat(withTiming(1, { duration: ms, easing: linear ? Easing.linear : easeInOut }), -1, back));
    return () => cancelAnimation(value);
  }, [on, still, ms, back, linear, rest, delay, value]);
  return value;
}
