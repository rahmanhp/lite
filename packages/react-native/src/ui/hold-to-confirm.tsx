import { CheckStrokeIcon } from "@liteds/icons-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { content } from "@/lib/content";
import { plain } from "@/lib/named";
import { colorOf, useColors } from "@/lib/theme";
import { Pressable, type PressableProps } from "./pressable";

const LABELS = {
  /** After a press that was too short. */
  hint: "Keep holding",
  /** After a press from a screen reader, which can't hold. */
  again: "Press again to confirm",
  done: "Done",
};

export type HoldToConfirmProps = Omit<PressableProps, "onPress" | "children" | "size"> & {
  /** What happens, such as "Hold to delete". */
  children: ReactNode;
  icon?: ReactNode;
  onConfirm: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  tone?: "danger" | "primary";
  size?: "sm" | "md" | "lg";
  labels?: Partial<typeof LABELS>;
};
const SIZES = { sm: { h: 36, px: 3.5, variant: "small", iconSize: 18 }, md: { h: 44, px: 4.5, variant: "small", iconSize: 20 }, lg: { h: 50, px: 5.5, variant: "body", iconSize: 22 } } as const;
const TONES = { danger: ["dangerSubtle", "danger", "dangerSolid"], primary: ["primarySubtle", "link", "primary"] } as const;
/** How long a hint or "Done" stays, in milliseconds. */
const STAY = 2000;

/** A button that needs a long press, for something that can't be undone. It fills while people hold it and empties when they let go early. */
export function HoldToConfirm({ children, icon, onConfirm, duration = 1200, tone = "danger", size = "md", labels, style, ...props }: HoldToConfirmProps) {
  const l = { ...LABELS, ...labels };
  const colors = useColors();
  const { h, px, ...text } = SIZES[size];
  const [bg, fg, solid] = TONES[tone];
  const [state, setState] = useState<"idle" | "hint" | "again" | "done">("idle");
  const [width, setWidth] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const holding = useRef(false);
  const share = useSharedValue(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const later = (next: typeof state) => {
    setState(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setState("idle");
      share.value = withTiming(0, { duration: 200 });
    }, STAY);
  };
  const finish = () => {
    holding.current = false;
    share.value = 1;
    later("done");
    AccessibilityInfo.announceForAccessibility(l.done);
    onConfirm();
  };
  const start = () => {
    if (state === "done") return;
    holding.current = true;
    setState("idle");
    share.value = withTiming(1, { duration, easing: Easing.linear });
    clearTimeout(timer.current);
    timer.current = setTimeout(finish, duration);
  };
  const stop = () => {
    if (!holding.current) return;
    holding.current = false;
    share.value = withTiming(0, { duration: 200 });
    later("hint");
  };
  const press = () => {
    // A screen reader presses without holding: ask for a second press instead.
    if (state === "again") return finish();
    later("again");
    AccessibilityInfo.announceForAccessibility(l.again);
  };
  const grow = useAnimatedStyle(() => ({ width: `${share.value * 100}%` }));
  const words = state === "done" ? l.done : state === "hint" ? l.hint : state === "again" ? l.again : children;
  const face = (color: string) => content([state === "done" ? <CheckStrokeIcon key="done" /> : icon, words], { ...text, weight: "medium", truncate: true }, color);
  const row = { height: h, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingHorizontal: px * 4 } as const;
  return (
    <Pressable
      self="start"
      radius="button"
      bg={bg}
      hitSlop={{ top: (44 - h) / 2, bottom: (44 - h) / 2 }}
      aria-label={plain(children)}
      onPressIn={start}
      onPressOut={stop}
      accessibilityActions={[{ name: "activate" }]}
      onAccessibilityAction={press}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      pressedBg={bg}
      style={[{ overflow: "hidden" }, style]}
      {...props}
    >
      <Animated.View style={row}>{face(colorOf(colors, fg))}</Animated.View>
      {/* The same words again in white, inside the part that grows, so they are readable on both colors. */}
      <Animated.View pointerEvents="none" aria-hidden style={[StyleSheet.absoluteFill, { right: undefined, overflow: "hidden", backgroundColor: colorOf(colors, solid) }, grow]}>
        <Animated.View style={[row, { width }]}>{face(colors.primaryFg)}</Animated.View>
      </Animated.View>
    </Pressable>
  );
}
