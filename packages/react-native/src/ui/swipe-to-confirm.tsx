import { ArrowRightStrokeIcon, CheckStrokeIcon } from "@liteds/icons-react-native";
import { shadow } from "@liteds/tokens-react-native";
import { useState, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { interpolate, runOnJS, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { content } from "@/lib/content";
import { SPRING } from "@/lib/motion";
import { useColors } from "@/lib/theme";
import { Box, type BoxProps } from "./box";
import { Spinner } from "./spinner";
import { Text } from "./text";

const LABELS = { loading: "Working on it", done: "Done" };

export type SwipeToConfirmProps = Omit<BoxProps, "children"> & {
  /** What the swipe does, such as "Swipe to pay $24.00". */
  label: string;
  /** Return a promise to show a spinner until it settles. When it fails, the handle goes back. */
  onConfirm: () => void | Promise<unknown>;
  /** The icon on the handle. */
  icon?: ReactNode;
  disabled?: boolean;
  labels?: Partial<typeof LABELS>;
};
/** The handle and the space around it, in dp. */
const HANDLE = 48;
const PAD = 4;
/** How much of the way counts as all of it. */
const ENOUGH = 0.9;

/** A handle that people pull across to say yes, for a payment or an order. With a screen reader, a double tap is enough. */
export function SwipeToConfirm({ label, onConfirm, icon = <ArrowRightStrokeIcon />, disabled = false, labels, style, ...props }: SwipeToConfirmProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [room, setRoom] = useState(1);
  const x = useSharedValue(0);
  const confirm = async () => {
    x.value = withSpring(room, SPRING.snappy);
    try {
      const result = onConfirm();
      if (result instanceof Promise) {
        setState("loading");
        AccessibilityInfo.announceForAccessibility(l.loading);
        await result;
      }
      setState("done");
      AccessibilityInfo.announceForAccessibility(l.done);
    } catch {
      setState("idle");
      x.value = withSpring(0, SPRING.snappy);
    }
  };
  const active = !disabled && state === "idle";
  const pan = Gesture.Pan()
    .enabled(active)
    .activeOffsetX(4)
    .failOffsetY([-24, 24])
    .onUpdate((event) => {
      x.value = Math.min(room, Math.max(0, event.translationX));
    })
    // Without success, the system took the drag away: nothing is confirmed.
    .onEnd((_, success) => {
      if (success && x.value >= room * ENOUGH) runOnJS(confirm)();
      else x.value = withSpring(0, SPRING.snappy);
    });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const behind = useAnimatedStyle(() => ({ width: x.value + HANDLE + PAD * 2 }));
  const fade = useAnimatedStyle(() => ({ opacity: interpolate(x.value, [0, room * 0.6], [1, 0], "clamp") }));
  const done = state === "done";
  return (
    <GestureDetector gesture={pan}>
      <Box
        h={HANDLE + PAD * 2}
        justify="center"
        radius="full"
        bg="muted"
        accessible
        role="button"
        aria-label={state === "loading" ? l.loading : done ? l.done : label}
        aria-disabled={disabled}
        aria-busy={state === "loading"}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={() => active && void confirm()}
        onLayout={(event) => setRoom(Math.max(1, event.nativeEvent.layout.width - HANDLE - PAD * 2))}
        style={[{ overflow: "hidden" }, disabled && { opacity: 0.5 }, style]}
        {...props}
      >
        <Animated.View style={[{ position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 999, backgroundColor: done ? colors.successSubtle : colors.primarySubtle }, behind]} />
        <Animated.View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center", paddingHorizontal: HANDLE + 12 }, state === "idle" && fade]}>
          <Text variant="small" weight="medium" align="center" numberOfLines={2} color={done ? "success" : "fg"}>
            {state === "loading" ? l.loading : done ? l.done : label}
          </Text>
        </Animated.View>
        <Animated.View style={[{ position: "absolute", left: PAD, width: HANDLE, height: HANDLE, borderRadius: HANDLE, alignItems: "center", justifyContent: "center", backgroundColor: done ? colors.success : colors.primary, boxShadow: shadow.sm }, move]}>
          {state === "loading" ? <Spinner size={20} color="primaryFg" /> : content(done ? <CheckStrokeIcon /> : icon, { iconSize: 22 }, colors.primaryFg)}
        </Animated.View>
      </Box>
    </GestureDetector>
  );
}
