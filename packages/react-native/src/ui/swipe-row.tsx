import type { ReactNode } from "react";
import { useState } from "react";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming, type SharedValue } from "react-native-reanimated";
import { content } from "@/lib/content";
import { SPRING, TIMING } from "@/lib/motion";
import { colorOf, useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Pressable } from "./pressable";

export type SwipeRowAction = { label: string; icon: ReactNode; tone?: "neutral" | "primary" | "success" | "warning" | "danger"; onSelect: () => void };
export type SwipeRowProps = BoxProps & {
  /** Shown when the row goes to the right. */
  leading?: readonly SwipeRowAction[];
  /** Shown when the row goes to the left. The last one runs on a full swipe. */
  trailing?: readonly SwipeRowAction[];
  /** Whether a long swipe runs the outer action at once. */
  fullSwipe?: boolean;
};
const TONES = {
  neutral: ["muted", "fg"],
  primary: ["primary", "primaryFg"],
  success: ["successSubtle", "success"],
  warning: ["warningSubtle", "warning"],
  danger: ["dangerSolid", "primaryFg"],
} as const;
/** The width of one action, in dp. */
const ACTION = 76;
/** How much of the row a full swipe has to cross. */
const FULL = 0.6;

/** A row of a list with actions behind it: swipe to the side to see them, swipe all the way to run the outer one. Screen readers get them as actions of the row. */
export function SwipeRow({ leading = [], trailing = [], fullSwipe = true, children, style, ...props }: SwipeRowProps) {
  const colors = useColors();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const from = useSharedValue(0);
  const actions = [...leading, ...trailing];
  const close = () => {
    x.value = withSpring(0, SPRING.snappy);
  };
  const run = (action: SwipeRowAction | undefined) => {
    close();
    action?.onSelect();
  };
  const left = leading.length * ACTION;
  const right = trailing.length * ACTION;
  const runOuter = (side: "leading" | "trailing") => run(side === "leading" ? leading[0] : trailing[trailing.length - 1]);
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onStart(() => {
      from.value = x.value;
    })
    .onUpdate((event) => {
      const to = from.value + event.translationX;
      const most = fullSwipe ? width : undefined;
      // Without a full swipe, the row pulls back a little past its actions.
      const past = (n: number, limit: number) => (most !== undefined ? Math.min(n, limit ? most : 0) : n > limit ? limit + (n - limit) * 0.2 : n);
      x.value = to > 0 ? past(to, left) : -past(-to, right);
    })
    .onEnd((event, success) => {
      const side = x.value > 0 ? "leading" : "trailing";
      const gone = Math.abs(x.value);
      const room = side === "leading" ? left : right;
      if (success && fullSwipe && room > 0 && gone > width * FULL) {
        x.value = withTiming(side === "leading" ? width : -width, TIMING.normal);
        runOnJS(runOuter)(side);
        return;
      }
      const sign = side === "leading" ? 1 : -1;
      const open = event.velocityX * sign > 500 || (gone > room / 2 && event.velocityX * sign > -500);
      x.value = withSpring(open ? room * sign : 0, SPRING.snappy);
    });
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const side = (list: readonly SwipeRowAction[], start: boolean) => (
    <Behind x={x} start={start}>
      {list.map((action, i) => {
        const [bg, fg] = TONES[action.tone ?? "neutral"];
        return (
          <Pressable key={action.label} flex align="center" justify="center" gap={1} hitSlop={0} bg={bg} aria-label={action.label} onPress={() => run(action)} style={{ minWidth: ACTION, flexGrow: (start ? i === 0 : i === list.length - 1) ? 100 : 1 }}>
            {content([action.icon, action.label], { variant: "caption", weight: "medium", iconSize: 20, truncate: true }, colorOf(colors, fg))}
          </Pressable>
        );
      })}
    </Behind>
  );
  return (
    <GestureDetector gesture={pan}>
      <Box
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        accessibilityActions={actions.map(({ label }) => ({ name: label, label }))}
        onAccessibilityAction={(event) => run(actions.find((action) => action.label === event.nativeEvent.actionName))}
        style={[{ overflow: "hidden" }, style]}
        {...props}
      >
        {leading.length > 0 && side(leading, true)}
        {trailing.length > 0 && side(trailing, false)}
        <Animated.View style={[{ backgroundColor: colors.bg }, slide]}>{children}</Animated.View>
      </Box>
    </GestureDetector>
  );
}

/** The actions, as wide as the row has moved away. Hidden from screen readers, which have them on the row. */
function Behind({ x, start, children }: { x: SharedValue<number>; start: boolean; children: ReactNode }) {
  const width = useAnimatedStyle(() => ({ width: Math.max(0, start ? x.value : -x.value) }));
  return (
    <Animated.View aria-hidden style={[{ position: "absolute", top: 0, bottom: 0, flexDirection: "row", overflow: "hidden", justifyContent: start ? "flex-start" : "flex-end" }, start ? { left: 0 } : { right: 0 }, width]}>
      {children}
    </Animated.View>
  );
}
